import { NextResponse } from "next/server";
import { getFallbackIssPosition, getRealTimeMoonSubPoint } from "@/lib/astronomy";

export interface OrbitalTelemetryResponse {
  updatedAt: string;
  iss: {
    lat: number;
    lng: number;
    altitudeKm: number;
    velocityKmh: number;
    source: "wheretheiss-live" | "orbital-propagator";
  };
  moon: {
    lat: number;
    lng: number;
  };
}

let cachedIss: { expiresAt: number; payload: OrbitalTelemetryResponse } | null = null;

export async function GET() {
  if (cachedIss && Date.now() < cachedIss.expiresAt) {
    return NextResponse.json(cachedIss.payload);
  }

  const now = new Date();
  const moon = getRealTimeMoonSubPoint(now);

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    const res = await fetch("https://api.wheretheiss.at/v1/satellites/25544", {
      signal: controller.signal,
      headers: { Accept: "application/json" },
    });
    clearTimeout(timer);

    if (!res.ok) throw new Error(`ISS API ${res.status}`);
    const json = await res.json();

    const payload: OrbitalTelemetryResponse = {
      updatedAt: now.toISOString(),
      iss: {
        lat: Number(json.latitude),
        lng: Number(json.longitude),
        altitudeKm: Math.round(Number(json.altitude ?? 420)),
        velocityKmh: Math.round(Number(json.velocity ?? 27580)),
        source: "wheretheiss-live",
      },
      moon,
    };

    cachedIss = {
      expiresAt: Date.now() + 5 * 1000, // 5s cache
      payload,
    };

    return NextResponse.json(payload);
  } catch {
    const fallback = getFallbackIssPosition(now);
    const payload: OrbitalTelemetryResponse = {
      updatedAt: now.toISOString(),
      iss: {
        ...fallback,
        source: "orbital-propagator",
      },
      moon,
    };
    return NextResponse.json(payload);
  }
}
