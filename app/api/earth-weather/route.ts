import { NextResponse } from "next/server";
import { readPortfolioData } from "@/lib/store";
import type { EarthWeatherResponse, LiveWeatherPoint } from "@/lib/types";

interface StationDef {
  id: string;
  name: string;
  country: string;
  lat: number;
  lng: number;
  clientName?: string;
  projectTitle?: string;
}

const GLOBAL_STATIONS: StationDef[] = [
  { id: "tromso", name: "Tromsø", country: "Norway", lat: 69.6492, lng: 18.9553 },
  { id: "reykjavik", name: "Reykjavik", country: "Iceland", lat: 64.1466, lng: -21.9426 },
  { id: "anchorage", name: "Anchorage", country: "USA", lat: 61.2181, lng: -149.9003 },
  { id: "yakutsk", name: "Yakutsk", country: "Russia", lat: 62.0355, lng: 129.6755 },
  { id: "new-york", name: "New York", country: "USA", lat: 40.7128, lng: -74.006 },
  { id: "zurich", name: "Zurich", country: "Switzerland", lat: 47.3769, lng: 8.5417 },
  { id: "new-delhi", name: "New Delhi", country: "India", lat: 28.6139, lng: 77.209 },
  { id: "singapore", name: "Singapore", country: "Singapore", lat: 1.3521, lng: 103.8198 },
  { id: "sydney", name: "Sydney", country: "Australia", lat: -33.8688, lng: 151.2093 },
  { id: "sao-paulo", name: "São Paulo", country: "Brazil", lat: -23.5505, lng: -46.6333 },
  { id: "cape-town", name: "Cape Town", country: "South Africa", lat: -33.9249, lng: 18.4241 },
  { id: "ushuaia", name: "Ushuaia", country: "Argentina", lat: -54.8019, lng: -68.303 },
  { id: "mcmurdo", name: "McMurdo", country: "Antarctica", lat: -77.8419, lng: 166.6863 },
];

let cachedWeather: { expiresAt: number; payload: EarthWeatherResponse } | null = null;

function classifyCondition(
  weatherCode: number,
  cloudCover: number,
  snowfall: number,
  rain: number
): LiveWeatherPoint["condition"] {
  if (snowfall > 0.05 || (weatherCode >= 71 && weatherCode <= 77) || weatherCode === 85 || weatherCode === 86) {
    return "snow";
  }
  if (weatherCode >= 95) return "storm";
  if (rain > 0.1 || (weatherCode >= 51 && weatherCode <= 67) || (weatherCode >= 80 && weatherCode <= 82)) {
    return "rain";
  }
  if (cloudCover >= 45 || weatherCode === 2 || weatherCode === 3 || weatherCode === 45 || weatherCode === 48) {
    return "cloudy";
  }
  return "clear";
}

function buildFallbackPoints(stations: StationDef[]): LiveWeatherPoint[] {
  return stations.map((s) => {
    const absLat = Math.abs(s.lat);
    const isPolarSnow = absLat >= 55;
    const isRainyTropics = absLat < 20;
    const cloudCover = isPolarSnow ? 78 : isRainyTropics ? 84 : 52;
    const snowfall = isPolarSnow ? 1.4 : 0;
    const rain = isRainyTropics ? 2.6 : absLat > 45 && absLat < 55 ? 0.8 : 0;
    const temp = isPolarSnow ? -8 : isRainyTropics ? 27 : 14;
    const condition: LiveWeatherPoint["condition"] =
      snowfall > 0 ? "snow" : rain > 0.5 ? "rain" : cloudCover >= 45 ? "cloudy" : "clear";

    return {
      id: s.id,
      name: s.name,
      country: s.country,
      lat: s.lat,
      lng: s.lng,
      temperature: temp,
      cloudCover,
      snowfall,
      rain,
      windSpeed: isPolarSnow ? 24 : 12,
      weatherCode: snowfall > 0 ? 73 : rain > 0 ? 61 : 3,
      condition,
      clientName: s.clientName,
      projectTitle: s.projectTitle,
    };
  });
}

export async function GET() {
  if (cachedWeather && Date.now() < cachedWeather.expiresAt) {
    return NextResponse.json(cachedWeather.payload);
  }

  const portfolio = await readPortfolioData();

  // Merge client cities from dynamic projects with global weather stations
  const clientStations: StationDef[] = portfolio.projects
    .filter((p) => Number.isFinite(p.clientLat) && Number.isFinite(p.clientLng))
    .map((p) => ({
      id: `client-${p.id}`,
      name: p.clientCity || p.clientCountry,
      country: p.clientCountry,
      lat: p.clientLat,
      lng: p.clientLng,
      clientName: p.clientName,
      projectTitle: p.title,
    }));

  const stations: StationDef[] = [...clientStations, ...GLOBAL_STATIONS];

  try {
    const lats = stations.map((s) => s.lat.toFixed(4)).join(",");
    const lngs = stations.map((s) => s.lng.toFixed(4)).join(",");
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lats}&longitude=${lngs}&current=temperature_2m,cloud_cover,snowfall,rain,wind_speed_10m,weather_code&timezone=UTC`;

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);

    const res = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: "application/json" },
    });
    clearTimeout(timeout);

    if (!res.ok) {
      throw new Error(`Open-Meteo HTTP ${res.status}`);
    }

    const raw = await res.json();
    const entries = Array.isArray(raw) ? raw : [raw];

    const points: LiveWeatherPoint[] = stations.map((s, idx) => {
      const current = entries[idx]?.current ?? {};
      const temperature = Number(current.temperature_2m ?? 12);
      const cloudCover = Number(current.cloud_cover ?? 40);
      const snowfall = Number(current.snowfall ?? 0);
      const rain = Number(current.rain ?? 0);
      const windSpeed = Number(current.wind_speed_10m ?? 10);
      const weatherCode = Number(current.weather_code ?? 0);

      return {
        id: s.id,
        name: s.name,
        country: s.country,
        lat: s.lat,
        lng: s.lng,
        temperature: Math.round(temperature * 10) / 10,
        cloudCover: Math.round(cloudCover),
        snowfall: Math.round(snowfall * 100) / 100,
        rain: Math.round(rain * 100) / 100,
        windSpeed: Math.round(windSpeed),
        weatherCode,
        condition: classifyCondition(weatherCode, cloudCover, snowfall, rain),
        clientName: s.clientName,
        projectTitle: s.projectTitle,
      };
    });

    const payload: EarthWeatherResponse = {
      updatedAt: new Date().toISOString(),
      source: "open-meteo-live",
      auroraKpIndex: 5.4,
      points,
    };

    cachedWeather = {
      expiresAt: Date.now() + 10 * 60 * 1000,
      payload,
    };

    return NextResponse.json(payload);
  } catch {
    const payload: EarthWeatherResponse = {
      updatedAt: new Date().toISOString(),
      source: "telemetry-fallback",
      auroraKpIndex: 5.2,
      points: buildFallbackPoints(stations),
    };
    return NextResponse.json(payload);
  }
}
