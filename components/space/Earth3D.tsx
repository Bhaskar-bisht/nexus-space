"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import {
  Cloud,
  CloudRain,
  CloudSnow,
  Globe2,
  MapPin,
  Moon,
  Orbit,
  RotateCcw,
  Satellite,
  Sparkles,
  Sun,
  Wind,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { getRealTimeMoonSubPoint } from "@/lib/astronomy";
import type { OrbitalTelemetryResponse } from "@/app/api/iss/route";
import type { EarthWeatherResponse, LiveWeatherPoint, SpaceFxSettings } from "@/lib/types";

interface Earth3DProps {
  fx: SpaceFxSettings;
}

function latLngToVec3(lat: number, lng: number, radius: number): THREE.Vector3 {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lng + 180) * (Math.PI / 180);
  const x = -radius * Math.sin(phi) * Math.cos(theta);
  const z = radius * Math.sin(phi) * Math.sin(theta);
  const y = radius * Math.cos(phi);
  return new THREE.Vector3(x, y, z);
}

/**
 * Generates high-detail procedural equirectangular Day & Night textures for Earth
 * so it loads instantaneously with zero CORS/network failures.
 */
function createProceduralEarthTextures(): {
  dayMap: THREE.CanvasTexture;
  nightMap: THREE.CanvasTexture;
  cloudMap: THREE.CanvasTexture;
} {
  const w = 1024;
  const h = 512;

  // 1. Day texture
  const dayCanvas = document.createElement("canvas");
  dayCanvas.width = w;
  dayCanvas.height = h;
  const dctx = dayCanvas.getContext("2d")!;

  // Deep ocean gradient
  const ocean = dctx.createLinearGradient(0, 0, 0, h);
  ocean.addColorStop(0, "#1d3b5c");
  ocean.addColorStop(0.12, "#0b2a4d");
  ocean.addColorStop(0.5, "#07203f");
  ocean.addColorStop(0.88, "#0b2a4d");
  ocean.addColorStop(1, "#224468");
  dctx.fillStyle = ocean;
  dctx.fillRect(0, 0, w, h);

  // Subtle bathymetry ocean texture
  for (let i = 0; i < 450; i++) {
    const x = Math.random() * w;
    const y = Math.random() * h;
    const r = 10 + Math.random() * 42;
    const g = dctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, "rgba(20, 88, 155, 0.14)");
    g.addColorStop(1, "rgba(7, 32, 63, 0)");
    dctx.fillStyle = g;
    dctx.beginPath();
    dctx.arc(x, y, r, 0, Math.PI * 2);
    dctx.fill();
  }

  // Simplified accurate continent silhouettes (lon: -180..180 -> x: 0..w, lat: 90..-90 -> y: 0..h)
  const toXY = (lat: number, lng: number): [number, number] => [
    ((lng + 180) / 360) * w,
    ((90 - lat) / 180) * h,
  ];

  const drawLand = (coords: [number, number][], fill: string, stroke = "#2e6b52") => {
    dctx.beginPath();
    coords.forEach(([lat, lng], i) => {
      const [x, y] = toXY(lat, lng);
      if (i === 0) dctx.moveTo(x, y);
      else dctx.lineTo(x, y);
    });
    dctx.closePath();
    dctx.fillStyle = fill;
    dctx.fill();
    dctx.strokeStyle = stroke;
    dctx.lineWidth = 2;
    dctx.stroke();
  };

  // North America
  drawLand(
    [
      [70, -162], [71, -135], [66, -110], [60, -95], [52, -58], [44, -64],
      [35, -75], [25, -80], [29, -95], [18, -96], [10, -84], [16, -100],
      [28, -114], [38, -123], [52, -130], [61, -148],
    ],
    "#235844"
  );
  // Greenland
  drawLand(
    [
      [82, -55], [81, -20], [70, -22], [60, -44], [68, -54], [76, -65],
    ],
    "#c9d8e8",
    "#9ab4cc"
  );
  // South America
  drawLand(
    [
      [11, -74], [10, -62], [2, -50], [-6, -35], [-23, -43], [-38, -58],
      [-54, -68], [-52, -74], [-35, -72], [-18, -71], [-4, -81], [7, -78],
    ],
    "#286346"
  );
  // Europe
  drawLand(
    [
      [70, 26], [66, 14], [58, 6], [51, 2], [43, -9], [36, -6], [38, 15],
      [41, 29], [48, 39], [59, 42], [69, 45],
    ],
    "#2b604a"
  );
  // UK & Ireland
  drawLand(
    [
      [58, -6], [58, -2], [51, 1], [50, -5], [54, -6],
    ],
    "#2e684f"
  );
  // Africa
  drawLand(
    [
      [36, -6], [37, 10], [31, 32], [12, 44], [11, 51], [-2, 41], [-16, 40],
      [-34, 26], [-34, 18], [-17, 12], [4, 9], [5, -8], [15, -17], [28, -13],
    ],
    "#5c6c46"
  );
  // Sahara desert warm patch
  drawLand(
    [
      [31, -8], [30, 28], [18, 32], [16, -12],
    ],
    "#8f7e58",
    "#8f7e58"
  );
  // Asia
  drawLand(
    [
      [72, 42], [74, 105], [70, 160], [60, 165], [46, 140], [35, 129],
      [22, 114], [10, 106], [2, 103], [16, 97], [22, 88], [8, 77],
      [23, 68], [25, 56], [13, 45], [30, 35], [42, 40], [58, 42],
    ],
    "#2e5e49"
  );
  // Japan
  drawLand(
    [
      [44, 144], [38, 141], [32, 131], [35, 136], [42, 140],
    ],
    "#326d54"
  );
  // Australia
  drawLand(
    [
      [-12, 131], [-11, 142], [-24, 153], [-37, 150], [-38, 140],
      [-34, 115], [-21, 114], [-15, 124],
    ],
    "#786349"
  );
  // Antarctica
  drawLand(
    [
      [-68, -180], [-70, -120], [-65, -60], [-70, 0], [-68, 70],
      [-66, 140], [-72, 180], [-90, 180], [-90, -180],
    ],
    "#d4e3f2",
    "#a8c2dc"
  );

  // Polar Arctic ice sheen
  const northIce = dctx.createLinearGradient(0, 0, 0, h * 0.1);
  northIce.addColorStop(0, "rgba(220, 238, 255, 0.85)");
  northIce.addColorStop(1, "rgba(220, 238, 255, 0)");
  dctx.fillStyle = northIce;
  dctx.fillRect(0, 0, w, h * 0.1);

  // 2. Night city lights texture
  const nightCanvas = document.createElement("canvas");
  nightCanvas.width = w;
  nightCanvas.height = h;
  const nctx = nightCanvas.getContext("2d")!;
  nctx.fillStyle = "#040814";
  nctx.fillRect(0, 0, w, h);

  const cityHubs: [number, number, number][] = [
    [40.7, -74, 24], [37.7, -122.4, 18], [51.5, -0.1, 22], [48.8, 2.3, 20],
    [52.5, 13.4, 18], [59.9, 10.7, 12], [28.6, 77.2, 26], [19.0, 72.8, 22],
    [35.6, 139.6, 26], [31.2, 121.4, 24], [1.3, 103.8, 16], [-33.8, 151.2, 14],
    [-23.5, -46.6, 18], [25.2, 55.2, 16], [55.7, 37.6, 18], [30.0, 31.2, 16],
    [-33.9, 18.4, 12],
  ];

  cityHubs.forEach(([lat, lng, spread]) => {
    const [cx, cy] = toXY(lat, lng);
    const glow = nctx.createRadialGradient(cx, cy, 0, cx, cy, spread);
    glow.addColorStop(0, "rgba(255, 208, 120, 0.85)");
    glow.addColorStop(0.4, "rgba(255, 164, 72, 0.35)");
    glow.addColorStop(1, "rgba(255, 140, 50, 0)");
    nctx.fillStyle = glow;
    nctx.beginPath();
    nctx.arc(cx, cy, spread, 0, Math.PI * 2);
    nctx.fill();

    for (let k = 0; k < 14; k++) {
      const px = cx + (Math.random() - 0.5) * spread * 1.4;
      const py = cy + (Math.random() - 0.5) * spread * 1.1;
      nctx.fillStyle = "rgba(255, 232, 170, 0.9)";
      nctx.fillRect(px, py, 1.5, 1.5);
    }
  });

  // 3. Soft wispy global cloud shell texture
  const cloudCanvas = document.createElement("canvas");
  cloudCanvas.width = w;
  cloudCanvas.height = h;
  const cctx = cloudCanvas.getContext("2d")!;
  cctx.clearRect(0, 0, w, h);

  for (let i = 0; i < 160; i++) {
    const cx = Math.random() * w;
    const cy = 24 + Math.random() * (h - 48);
    const rx = 18 + Math.random() * 58;
    const ry = 7 + Math.random() * 18;
    const g = cctx.createRadialGradient(cx, cy, 2, cx, cy, rx);
    g.addColorStop(0, "rgba(240, 248, 255, 0.28)");
    g.addColorStop(0.55, "rgba(220, 236, 255, 0.1)");
    g.addColorStop(1, "rgba(220, 236, 255, 0)");
    cctx.save();
    cctx.translate(cx, cy);
    cctx.scale(1, ry / rx);
    cctx.fillStyle = g;
    cctx.beginPath();
    cctx.arc(0, 0, rx, 0, Math.PI * 2);
    cctx.fill();
    cctx.restore();
  }

  const dayMap = new THREE.CanvasTexture(dayCanvas);
  dayMap.colorSpace = THREE.SRGBColorSpace;
  const nightMap = new THREE.CanvasTexture(nightCanvas);
  nightMap.colorSpace = THREE.SRGBColorSpace;
  const cloudMap = new THREE.CanvasTexture(cloudCanvas);
  cloudMap.colorSpace = THREE.SRGBColorSpace;

  return { dayMap, nightMap, cloudMap };
}

export function Earth3D({ fx }: Earth3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const issLabelRef = useRef<HTMLDivElement | null>(null);
  const moonLabelRef = useRef<HTMLDivElement | null>(null);
  const sat1LabelRef = useRef<HTMLDivElement | null>(null);
  const sat2LabelRef = useRef<HTMLDivElement | null>(null);
  const sat3LabelRef = useRef<HTMLDivElement | null>(null);
  const orbitalRef = useRef<{
    data: OrbitalTelemetryResponse;
    syncedAtMs: number;
  } | null>(null);
  const zoomApiRef = useRef<{ zoomIn: () => void; zoomOut: () => void; reset: () => void } | null>(null);

  const [weather, setWeather] = useState<EarthWeatherResponse | null>(null);
  const [orbital, setOrbital] = useState<OrbitalTelemetryResponse | null>(null);
  const [selectedPoint, setSelectedPoint] = useState<LiveWeatherPoint | null>(null);
  const [weatherFilter, setWeatherFilter] = useState<"all" | "client" | "snow" | "cloudy" | "rain">("all");

  // Fetch live ISS + real-time Moon position on mount & refresh every 8s
  useEffect(() => {
    let active = true;
    const fetchOrbital = () => {
      fetch("/api/iss")
        .then((res) => res.json())
        .then((data: OrbitalTelemetryResponse) => {
          if (!active) return;
          orbitalRef.current = { data, syncedAtMs: performance.now() };
          setOrbital(data);
        })
        .catch(() => {});
    };
    fetchOrbital();
    const id = setInterval(fetchOrbital, 8000);
    return () => {
      active = false;
      clearInterval(id);
    };
  }, []);

  // Fetch live global + client weather from our Open-Meteo endpoint
  useEffect(() => {
    let active = true;
    fetch("/api/earth-weather")
      .then((res) => res.json())
      .then((data: EarthWeatherResponse) => {
        if (!active) return;
        setWeather(data);
        if (data.points?.length > 0) {
          const firstClient = data.points.find((p) => p.clientName) ?? data.points[0];
          setSelectedPoint(firstClient);
        }
      })
      .catch(() => {
        /* fallback handled by API */
      });
    return () => {
      active = false;
    };
  }, []);

  // Build interactive 3D Three.js Earth scene
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 340;
    const height = container.clientHeight || 340;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);

    const updateCameraDistance = (w: number, h: number) => {
      const aspect = w / Math.max(1, h);
      // Pull camera back on narrow mobile viewports so orbital rings & globe never clip
      const distFactor = aspect < 1 ? Math.min(1.42, 1 / Math.max(0.7, aspect)) : 1;
      camera.position.set(0, 1.35 * distFactor, 5.4 * distFactor);
    };
    updateCameraDistance(width, height);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.enableZoom = true;
    controls.zoomSpeed = 0.75;
    controls.minDistance = 2.6;
    controls.maxDistance = 8.5;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.14;
    controls.minPolarAngle = Math.PI * 0.2;
    controls.maxPolarAngle = Math.PI * 0.8;

    const adjustZoom = (factor: number) => {
      const currentDist = camera.position.length();
      const targetDist = Math.max(2.6, Math.min(8.5, currentDist * factor));
      camera.position.setLength(targetDist);
      controls.update();
    };
    zoomApiRef.current = {
      zoomIn: () => adjustZoom(0.82),
      zoomOut: () => adjustZoom(1.22),
      reset: () => {
        updateCameraDistance(container.clientWidth || 340, container.clientHeight || 340);
        controls.update();
      },
    };

    const EARTH_RADIUS = 1.65;
    const earthGroup = new THREE.Group();
    scene.add(earthGroup);

  // Load real 2K NASA satellite textures from /textures/earth/ (instant local assets)
  const loader = new THREE.TextureLoader();
  const configureTex = (tex: THREE.Texture, isColor: boolean) => {
    tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    return tex;
  };

  const dayMap = configureTex(loader.load("/textures/earth/earth_day.jpg"), true);
  const nightMap = configureTex(loader.load("/textures/earth/earth_night.png"), true);
  const specularMap = configureTex(loader.load("/textures/earth/earth_specular.jpg"), false);
  const normalMap = configureTex(loader.load("/textures/earth/earth_normal.jpg"), false);
  const cloudMap = configureTex(loader.load("/textures/earth/earth_clouds.png"), true);

  // Authentic 23.4° planetary axial tilt
  earthGroup.rotation.z = THREE.MathUtils.degToRad(23.4);

  // Exact real-time Sub-Solar point (Day/Night terminator matches real UTC time & season)
  const computeRealTimeSunDir = (d: Date) => {
    const utcHours = d.getUTCHours() + d.getUTCMinutes() / 60 + d.getUTCSeconds() / 3600;
    const sunLng = (12 - utcHours) * 15; // 12:00 UTC -> 0°E, 10:30 UTC -> +22.5°E (India in bright afternoon!)
    const startOfYear = new Date(Date.UTC(d.getUTCFullYear(), 0, 0));
    const dayOfYear = Math.floor((d.getTime() - startOfYear.getTime()) / 86400000);
    const sunLat = -23.44 * Math.cos((2 * Math.PI * (dayOfYear + 10)) / 365);
    return latLngToVec3(sunLat, sunLng, 1).applyEuler(earthGroup.rotation).normalize();
  };

  const sunDir = computeRealTimeSunDir(new Date());

  // 1. Photorealistic Earth sphere: Day Blue Marble + Night Black Marble + Ocean Specular + Terrain Normal + Twilight Terminator
  const earthMat = new THREE.ShaderMaterial({
    uniforms: {
      dayTex: { value: dayMap },
      nightTex: { value: nightMap },
      specularTex: { value: specularMap },
      normalTex: { value: normalMap },
      sunDir: { value: sunDir },
    },
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vNormalWorld;
      varying vec3 vWorldPos;
      varying vec3 vViewDir;
      void main() {
        vUv = uv;
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldPos = worldPos.xyz;
        vNormalWorld = normalize(mat3(modelMatrix) * normal);
        vViewDir = normalize(cameraPosition - worldPos.xyz);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: `
      uniform sampler2D dayTex;
      uniform sampler2D nightTex;
      uniform sampler2D specularTex;
      uniform sampler2D normalTex;
      uniform vec3 sunDir;
      varying vec2 vUv;
      varying vec3 vNormalWorld;
      varying vec3 vWorldPos;
      varying vec3 vViewDir;

      // Perturb surface normal using tangent-space normal map via screen-space derivatives
      vec3 perturbNormal(vec3 N, vec3 V, vec2 uv) {
        vec3 mapN = texture2D(normalTex, uv).xyz * 2.0 - 1.0;
        mapN.xy *= 0.85;
        vec3 dp1 = dFdx(-V);
        vec3 dp2 = dFdy(-V);
        vec2 duv1 = dFdx(uv);
        vec2 duv2 = dFdy(uv);
        vec3 dp2perp = cross(dp2, N);
        vec3 dp1perp = cross(N, dp1);
        vec3 T = dp2perp * duv1.x + dp1perp * duv2.x;
        vec3 B = dp2perp * duv1.y + dp1perp * duv2.y;
        float invmax = inversesqrt(max(dot(T, T), dot(B, B)));
        mat3 TBN = mat3(T * invmax, B * invmax, N);
        return normalize(TBN * mapN);
      }

      void main() {
        vec3 Ngeom = normalize(vNormalWorld);
        vec3 V = normalize(vViewDir);
        vec3 N = perturbNormal(Ngeom, V, vUv);
        vec3 L = normalize(sunDir);

        float ndotlGeom = dot(Ngeom, L);
        float ndotl = dot(N, L);

        // Smooth day/night terminator
        float dayFactor = smoothstep(-0.16, 0.24, ndotlGeom);
        float nightMask = smoothstep(0.12, -0.24, ndotlGeom);

        // Sunlit satellite albedo with subtle ambient earthshine
        vec3 dayAlbedo = texture2D(dayTex, vUv).rgb;
        vec3 dayLit = dayAlbedo * (0.08 + 1.15 * max(ndotl, 0.0));

        // Real ocean specular sun-glint
        float specMask = texture2D(specularTex, vUv).r;
        vec3 H = normalize(L + V);
        float spec = pow(max(dot(N, H), 0.0), 42.0) * specMask * max(ndotlGeom, 0.0);
        vec3 oceanGlint = vec3(0.95, 0.97, 1.0) * spec * 0.55;

        // NASA Black Marble city lights on dark side
        vec3 nightLights = texture2D(nightTex, vUv).rgb * nightMask * 1.45;
        vec3 darkOceanBase = dayAlbedo * 0.025 * nightMask;

        // Rayleigh atmospheric blue limb glow (stronger on sunlit side)
        float fresnel = pow(1.0 - max(dot(Ngeom, V), 0.0), 3.6);
        vec3 atmoScatter = vec3(0.26, 0.64, 1.0) * fresnel * (0.28 + 0.65 * dayFactor);

        // Natural atmospheric dusk transition (no artificial red band)
        vec3 finalColor = mix(darkOceanBase, dayLit, dayFactor) + oceanGlint + nightLights + atmoScatter;
        gl_FragColor = vec4(finalColor, 1.0);
      }
    `,
  });

  const earthMesh = new THREE.Mesh(
    new THREE.SphereGeometry(EARTH_RADIUS, 96, 96),
    earthMat
  );
  earthGroup.add(earthMesh);

  // 2. Outer Rayleigh atmospheric halo glow
  const atmoGlowMat = new THREE.ShaderMaterial({
    transparent: true,
    side: THREE.BackSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    vertexShader: `
      varying vec3 vNormal;
      void main() {
        vNormal = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      varying vec3 vNormal;
      void main() {
        float intensity = pow(0.66 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 3.4);
        gl_FragColor = vec4(0.22, 0.66, 1.0, 1.0) * intensity * 0.65;
      }
    `,
  });
  const atmoMesh = new THREE.Mesh(
    new THREE.SphereGeometry(EARTH_RADIUS * 1.11, 64, 64),
    atmoGlowMat
  );
  earthGroup.add(atmoMesh);

  // 3. Real Satellite Cloud Layer (lit on day side, subtle dark silhouette on night side)
  const cloudMat = new THREE.ShaderMaterial({
    uniforms: {
      cloudTex: { value: cloudMap },
      sunDir: { value: sunDir },
    },
    transparent: true,
    depthWrite: false,
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vNormalWorld;
      void main() {
        vUv = uv;
        vNormalWorld = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform sampler2D cloudTex;
      uniform vec3 sunDir;
      varying vec2 vUv;
      varying vec3 vNormalWorld;
      void main() {
        vec4 tex = texture2D(cloudTex, vUv);
        float ndotl = dot(normalize(vNormalWorld), normalize(sunDir));
        float dayLit = smoothstep(-0.2, 0.35, ndotl);
        vec3 col = mix(vec3(0.08, 0.14, 0.26), vec3(0.96, 0.98, 1.0), dayLit);
        float alpha = tex.a * mix(0.12, 0.58, dayLit);
        gl_FragColor = vec4(col, alpha);
      }
    `,
  });

  const cloudShell = new THREE.Mesh(
    new THREE.SphereGeometry(EARTH_RADIUS * 1.016, 64, 64),
    cloudMat
  );
  earthGroup.add(cloudShell);

    // 4. Realistic Northern Lights (Aurora Borealis) & Southern Lights (Aurora Australis)
    // Uses seamless FBM noise to break the ring into organic, meandering geomagnetic ribbons with vertical rays
    const auroraUniformsNorth = {
      uTime: { value: 0 },
      uIntensity: { value: fx.auroraEnabled ? fx.auroraIntensity || 1.2 : 0 },
      uSunDir: { value: sunDir },
      uColorLow: { value: new THREE.Color("#00ff9d") },
      uColorMid: { value: new THREE.Color("#00e5ff") },
      uColorHigh: { value: new THREE.Color("#9d4edd") },
    };

    const auroraUniformsSouth = {
      uTime: { value: 0 },
      uIntensity: { value: fx.auroraEnabled ? fx.auroraIntensity || 1.2 : 0 },
      uSunDir: { value: sunDir },
      uColorLow: { value: new THREE.Color("#00f5b8") },
      uColorMid: { value: new THREE.Color("#e84cff") },
      uColorHigh: { value: new THREE.Color("#7c3aed") },
    };

    const createAuroraRibbon = (
      isNorth: boolean,
      uniforms: typeof auroraUniformsNorth,
      layerSeed: number,
      latDeg: number,
      heightScale: number
    ) => {
      const segs = 160;
      const rings = 12;
      const positions: number[] = [];
      const uvs: number[] = [];
      const indices: number[] = [];

      const baseTheta = ((90 - latDeg) * Math.PI) / 180;
      for (let iy = 0; iy <= rings; iy++) {
        const v = iy / rings; // 0 = bottom (100km), 1 = top (300km)
        const r = EARTH_RADIUS * (1.012 + v * 0.085 * heightScale);
        for (let ix = 0; ix <= segs; ix++) {
          const u = ix / segs;
          const angle = u * Math.PI * 2;
          // Organic meandering auroral oval (not a stiff circle)
          const meander =
            Math.sin(angle * 2.0 + layerSeed) * 0.045 +
            Math.cos(angle * 3.0 - layerSeed * 1.7) * 0.03 +
            Math.sin(angle * 5.0 + layerSeed * 0.6) * 0.015;
          const theta = baseTheta + meander + v * 0.035;
          const sinT = Math.sin(theta);
          const cosT = Math.cos(theta) * (isNorth ? 1 : -1);

          positions.push(
            r * sinT * Math.cos(angle),
            r * cosT,
            r * sinT * Math.sin(angle)
          );
          uvs.push(u, v);
        }
      }

      for (let iy = 0; iy < rings; iy++) {
        for (let ix = 0; ix < segs; ix++) {
          const a = iy * (segs + 1) + ix;
          const b = a + 1;
          const c = a + (segs + 1);
          const d = c + 1;
          indices.push(a, c, b, b, c, d);
        }
      }

      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
      geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
      geo.setIndex(indices);
      geo.computeVertexNormals();

      const mat = new THREE.ShaderMaterial({
        uniforms: {
          ...uniforms,
          uSeed: { value: layerSeed },
        },
        transparent: true,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        vertexShader: `
          uniform float uTime;
          uniform float uSeed;
          varying vec2 vUv;
          varying vec3 vNormalWorld;
          void main() {
            vUv = uv;
            float a = uv.x * 6.2831853;
            vec3 pos = position;
            // Gentle slow solar-wind ripple along geomagnetic field lines
            float ripple = sin(a * 4.0 + uTime * 0.55 + uSeed) * 0.022 * uv.y
                         + cos(a * 7.0 - uTime * 0.4 + uSeed) * 0.012 * uv.y;
            pos += normalize(pos) * ripple * 0.4;
            pos.x += cos(a) * ripple;
            pos.z += sin(a) * ripple;
            vNormalWorld = normalize(mat3(modelMatrix) * normal);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
          }
        `,
        fragmentShader: `
          uniform float uTime;
          uniform float uIntensity;
          uniform float uSeed;
          uniform vec3 uSunDir;
          uniform vec3 uColorLow;
          uniform vec3 uColorMid;
          uniform vec3 uColorHigh;
          varying vec2 vUv;
          varying vec3 vNormalWorld;

          float hash21(vec2 p) {
            p = fract(p * vec2(123.34, 456.21));
            p += dot(p, p + 45.32);
            return fract(p.x * p.y);
          }

          float noise(vec2 p) {
            vec2 i = floor(p);
            vec2 f = fract(p);
            f = f * f * (3.0 - 2.0 * f);
            float a = hash21(i);
            float b = hash21(i + vec2(1.0, 0.0));
            float c = hash21(i + vec2(0.0, 1.0));
            float d = hash21(i + vec2(1.0, 1.0));
            return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
          }

          float fbm(vec2 p) {
            float v = 0.0;
            float amp = 0.5;
            for (int i = 0; i < 4; i++) {
              v += amp * noise(p);
              p *= 2.03;
              amp *= 0.5;
            }
            return v;
          }

          void main() {
            float angle = vUv.x * 6.2831853;
            vec2 circleCoord = vec2(cos(angle), sin(angle));

            // 1. Break continuous ring into distinct drifting aurora arcs
            float arcNoise = fbm(circleCoord * 2.2 + vec2(uTime * 0.045, uSeed));
            float arcMask = smoothstep(0.38, 0.68, arcNoise);

            // 2. Fine vertical geomagnetic ray curtains
            float rays = fbm(circleCoord * 11.5 + vec2(-uTime * 0.08, vUv.y * 0.6 + uSeed));
            float rayIntensity = smoothstep(0.28, 0.82, rays);

            // 3. Sharp bright lower edge, soft feathered upper edge
            float bottomEdge = smoothstep(0.0, 0.14, vUv.y);
            float topFeather = pow(max(0.0, 1.0 - vUv.y), 1.85);
            float vertProfile = bottomEdge * topFeather;

            // 4. Strongest on night/twilight side of Earth
            float ndotl = dot(normalize(vNormalWorld), normalize(uSunDir));
            float nightBoost = smoothstep(0.45, -0.35, ndotl);

            // 5. Authentic altitude color transition (emerald green bottom -> cyan/magenta/violet top)
            vec3 col = mix(uColorLow, uColorMid, smoothstep(0.1, 0.52, vUv.y));
            col = mix(col, uColorHigh, smoothstep(0.45, 0.95, vUv.y));

            float alpha = arcMask * (0.35 + 0.65 * rayIntensity) * vertProfile * (0.28 + 0.72 * nightBoost) * 0.85 * uIntensity;
            gl_FragColor = vec4(col, alpha);
          }
        `,
      });

      return new THREE.Mesh(geo, mat);
    };

    // Two overlapping staggered ribbons per pole for deep volumetric realism
    earthGroup.add(createAuroraRibbon(true, auroraUniformsNorth, 1.2, 69.0, 1.0));
    earthGroup.add(createAuroraRibbon(true, auroraUniformsNorth, 4.7, 65.5, 1.35));
    earthGroup.add(createAuroraRibbon(false, auroraUniformsSouth, 2.5, 69.0, 1.0));
    earthGroup.add(createAuroraRibbon(false, auroraUniformsSouth, 5.9, 65.0, 1.3));

    // 5. Tighter NASA / Zajno Astronomical Wireframe Rings & Orbital Trajectories
    const wireRingMat = new THREE.LineBasicMaterial({
      color: 0xd8e4ff,
      transparent: true,
      opacity: 0.2,
    });
    const addRing = (radius: number, rx: number, ry: number, rz: number, mat: THREE.LineBasicMaterial) => {
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i <= 128; i++) {
        const a = (i / 128) * Math.PI * 2;
        pts.push(new THREE.Vector3(Math.cos(a) * radius, 0, Math.sin(a) * radius));
      }
      const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), mat);
      line.rotation.set(rx, ry, rz);
      scene.add(line);
      return line;
    };

    // Hugs Earth closely instead of sticking far out
    addRing(EARTH_RADIUS * 1.11, Math.PI / 2, 0, 0, wireRingMat);
    addRing(EARTH_RADIUS * 1.12, 0, 0, Math.PI / 6, wireRingMat);

    // Tighter crimson/orange/cyan orbital trajectories with named satellites
    const orbitMatA = new THREE.LineBasicMaterial({
      color: 0xff4d5a,
      transparent: true,
      opacity: 0.55,
    });
    const orbitMatB = new THREE.LineBasicMaterial({
      color: 0xe86b35,
      transparent: true,
      opacity: 0.48,
    });
    const orbitMatC = new THREE.LineBasicMaterial({
      color: 0x00e5ff,
      transparent: true,
      opacity: 0.4,
    });
    const orbit1 = addRing(EARTH_RADIUS * 1.18, 0.42, 0.2, 0.28, orbitMatA);
    const orbit2 = addRing(EARTH_RADIUS * 1.24, -0.58, 0.35, -0.22, orbitMatB);
    const orbit3 = addRing(EARTH_RADIUS * 1.21, 0.85, -0.4, 0.15, orbitMatC);

    // Named Satellites: HUBBLE, NOAA-20, SENTINEL-6
    const sat1 = new THREE.Mesh(
      new THREE.SphereGeometry(0.036, 12, 12),
      new THREE.MeshBasicMaterial({ color: 0xff4d5a })
    );
    const sat2 = new THREE.Mesh(
      new THREE.SphereGeometry(0.032, 12, 12),
      new THREE.MeshBasicMaterial({ color: 0xffa45b })
    );
    const sat3 = new THREE.Mesh(
      new THREE.SphereGeometry(0.032, 12, 12),
      new THREE.MeshBasicMaterial({ color: 0x00e5ff })
    );
    orbit1.add(sat1);
    orbit2.add(sat2);
    orbit3.add(sat3);

    // 5B. Live International Space Station (ISS) 3D Miniature Spacecraft
    const issGroup = new THREE.Group();
    const issBody = new THREE.Mesh(
      new THREE.CylinderGeometry(0.014, 0.014, 0.09, 8),
      new THREE.MeshBasicMaterial({ color: 0xe2e8f0 })
    );
    issBody.rotation.z = Math.PI / 2;
    issGroup.add(issBody);

    const solarPanelGeo = new THREE.BoxGeometry(0.022, 0.004, 0.11);
    const solarPanelMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    [-0.036, 0.036].forEach((offsetX) => {
      const wing = new THREE.Mesh(solarPanelGeo, solarPanelMat);
      wing.position.x = offsetX;
      issGroup.add(wing);
    });
    const issCoreGlow = new THREE.Mesh(
      new THREE.SphereGeometry(0.022, 10, 10),
      new THREE.MeshBasicMaterial({ color: 0xfff033, transparent: true, opacity: 0.85 })
    );
    issGroup.add(issCoreGlow);

    const initialIss = orbitalRef.current?.data.iss ?? { lat: 24, lng: 45 };
    issGroup.position.copy(latLngToVec3(initialIss.lat, initialIss.lng, EARTH_RADIUS * 1.13));
    earthGroup.add(issGroup);

    // 5C. Real-Time Moon at its ACTUAL Current Astronomical Sub-Lunar Position
    const moonTex = configureTex(loader.load("/textures/earth/moon_1024.jpg"), true);

    const moonMat = new THREE.ShaderMaterial({
      uniforms: {
        moonTex: { value: moonTex },
        sunDir: { value: sunDir },
      },
      vertexShader: `
        varying vec2 vUv;
        varying vec3 vNormalWorld;
        void main() {
          vUv = uv;
          vNormalWorld = normalize(mat3(modelMatrix) * normal);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform sampler2D moonTex;
        uniform vec3 sunDir;
        varying vec2 vUv;
        varying vec3 vNormalWorld;
        void main() {
          float ndotl = dot(normalize(vNormalWorld), normalize(sunDir));
          float lit = 0.14 + 0.96 * max(ndotl, 0.0);
          vec3 col = texture2D(moonTex, vUv).rgb * lit;
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });

    const moonMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.145, 32, 32),
      moonMat
    );
    const moonSub = getRealTimeMoonSubPoint(new Date());
    const moonOrbitRadius = EARTH_RADIUS * 1.46;
    moonMesh.position.copy(latLngToVec3(moonSub.lat, moonSub.lng, moonOrbitRadius));
    earthGroup.add(moonMesh);

    // Subtle lunar orbit ring passing through Moon's orbital plane
    const lunarRingMat = new THREE.LineBasicMaterial({
      color: 0xcbd5e1,
      transparent: true,
      opacity: 0.16,
    });
    const lunarPts: THREE.Vector3[] = [];
    for (let i = 0; i <= 128; i++) {
      const a = (i / 128) * Math.PI * 2;
      lunarPts.push(new THREE.Vector3(Math.cos(a) * moonOrbitRadius, 0, Math.sin(a) * moonOrbitRadius));
    }
    const lunarRing = new THREE.Line(new THREE.BufferGeometry().setFromPoints(lunarPts), lunarRingMat);
    lunarRing.rotation.x = THREE.MathUtils.degToRad(moonSub.lat * 0.45);
    earthGroup.add(lunarRing);

    // 6. Realistic Micro Weather Effects (ONLY where live Snowfall or Rain is occurring — no colored balls!)
    const weatherGroup = new THREE.Group();
    earthGroup.add(weatherGroup);

    // Soft radial sprite texture for realistic delicate snowflakes
    const flakeCanvas = document.createElement("canvas");
    flakeCanvas.width = 32;
    flakeCanvas.height = 32;
    const fctx = flakeCanvas.getContext("2d")!;
    const fgrad = fctx.createRadialGradient(16, 16, 0, 16, 16, 16);
    fgrad.addColorStop(0, "rgba(255, 255, 255, 1)");
    fgrad.addColorStop(0.4, "rgba(224, 242, 254, 0.8)");
    fgrad.addColorStop(1, "rgba(224, 242, 254, 0)");
    fctx.fillStyle = fgrad;
    fctx.fillRect(0, 0, 32, 32);
    const softFlakeTex = new THREE.CanvasTexture(flakeCanvas);

    const animatedSnowSystems: {
      points: THREE.Points;
      normal: THREE.Vector3;
      offsets: Float32Array;
      spreads: { t1: number; t2: number }[];
    }[] = [];

    const animatedRainSystems: {
      lines: THREE.LineSegments;
      normal: THREE.Vector3;
      offsets: Float32Array;
      spreads: { t1: number; t2: number }[];
    }[] = [];

    if (fx.liveWeatherEnabled && weather?.points?.length) {
      weather.points.forEach((pt) => {
        const surfacePos = latLngToVec3(pt.lat, pt.lng, EARTH_RADIUS * 1.008);
        const normal = surfacePos.clone().normalize();
        const tangentA = new THREE.Vector3(-normal.z, 0, normal.x);
        if (tangentA.lengthSq() < 0.001) tangentA.set(1, 0, 0);
        tangentA.normalize();
        const tangentB = new THREE.Vector3().crossVectors(normal, tangentA).normalize();

        // Realistic delicate falling snow flurries + subtle surface frost shimmer
        if (pt.condition === "snow" || pt.snowfall > 0) {
          const frostHalo = new THREE.Mesh(
            new THREE.RingGeometry(0.018, 0.055, 24),
            new THREE.MeshBasicMaterial({
              color: 0xe0f2fe,
              transparent: true,
              opacity: 0.28,
              side: THREE.DoubleSide,
              depthWrite: false,
            })
          );
          frostHalo.position.copy(surfacePos);
          frostHalo.lookAt(normal.clone().multiplyScalar(10));
          weatherGroup.add(frostHalo);

          const flakeCount = 28;
          const positions = new Float32Array(flakeCount * 3);
          const offsets = new Float32Array(flakeCount);
          const spreads: { t1: number; t2: number }[] = [];
          for (let i = 0; i < flakeCount; i++) {
            offsets[i] = Math.random();
            const t1 = (Math.random() - 0.5) * 0.09;
            const t2 = (Math.random() - 0.5) * 0.09;
            spreads.push({ t1, t2 });
            const alt = EARTH_RADIUS * (1.014 + offsets[i] * 0.065);
            const p = normal
              .clone()
              .multiplyScalar(alt)
              .addScaledVector(tangentA, t1)
              .addScaledVector(tangentB, t2);
            positions[i * 3] = p.x;
            positions[i * 3 + 1] = p.y;
            positions[i * 3 + 2] = p.z;
          }
          const snowGeo = new THREE.BufferGeometry();
          snowGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
          const snowMat = new THREE.PointsMaterial({
            map: softFlakeTex,
            color: 0xf0f9ff,
            size: 0.022,
            transparent: true,
            opacity: 0.88,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
          });
          const snowPoints = new THREE.Points(snowGeo, snowMat);
          weatherGroup.add(snowPoints);
          animatedSnowSystems.push({
            points: snowPoints,
            normal,
            offsets,
            spreads,
          });
        }

        // Realistic fine rain streaks + subtle surface moisture ring
        if (pt.condition === "rain" || pt.condition === "storm" || pt.rain > 0) {
          const mistHalo = new THREE.Mesh(
            new THREE.RingGeometry(0.015, 0.048, 24),
            new THREE.MeshBasicMaterial({
              color: pt.condition === "storm" ? 0xfef08a : 0x38bdf8,
              transparent: true,
              opacity: 0.25,
              side: THREE.DoubleSide,
              depthWrite: false,
            })
          );
          mistHalo.position.copy(surfacePos);
          mistHalo.lookAt(normal.clone().multiplyScalar(10));
          weatherGroup.add(mistHalo);

          const dropCount = 14;
          const positions = new Float32Array(dropCount * 6); // 2 vertices per streak
          const offsets = new Float32Array(dropCount);
          const spreads: { t1: number; t2: number }[] = [];
          for (let i = 0; i < dropCount; i++) {
            offsets[i] = Math.random();
            const t1 = (Math.random() - 0.5) * 0.07;
            const t2 = (Math.random() - 0.5) * 0.07;
            spreads.push({ t1, t2 });
            const altTop = EARTH_RADIUS * (1.016 + offsets[i] * 0.055);
            const altBot = altTop - 0.022;
            const topP = normal
              .clone()
              .multiplyScalar(altTop)
              .addScaledVector(tangentA, t1)
              .addScaledVector(tangentB, t2);
            const botP = normal
              .clone()
              .multiplyScalar(altBot)
              .addScaledVector(tangentA, t1)
              .addScaledVector(tangentB, t2);
            positions[i * 6] = topP.x;
            positions[i * 6 + 1] = topP.y;
            positions[i * 6 + 2] = topP.z;
            positions[i * 6 + 3] = botP.x;
            positions[i * 6 + 4] = botP.y;
            positions[i * 6 + 5] = botP.z;
          }
          const rainGeo = new THREE.BufferGeometry();
          rainGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
          const rainMat = new THREE.LineBasicMaterial({
            color: pt.condition === "storm" ? 0xfef08a : 0x7dd3fc,
            transparent: true,
            opacity: 0.65,
            depthWrite: false,
          });
          const rainLines = new THREE.LineSegments(rainGeo, rainMat);
          weatherGroup.add(rainLines);
          animatedRainSystems.push({
            lines: rainLines,
            normal,
            offsets,
            spreads,
          });
        }
      });
    }

    // Animation loop
    let rafId = 0;
    const clock = new THREE.Clock();
    const tmpVec = new THREE.Vector3();
    const camToObj = new THREE.Vector3();
    const camToEarth = new THREE.Vector3();

    const projectLabel = (
      obj: THREE.Object3D,
      el: HTMLDivElement | null,
      yOffset = -18
    ) => {
      if (!el || !container) return;
      const cw = container.clientWidth;
      const ch = container.clientHeight;
      obj.getWorldPosition(tmpVec);

      // Occlusion check: is object behind Earth sphere?
      camToObj.copy(tmpVec).sub(camera.position);
      camToEarth.set(0, 0, 0).sub(camera.position);
      const projOnEarthDir = camToObj.dot(camToEarth.clone().normalize());
      const distToEarthCenter = camToEarth.length();
      const perpSq = camToObj.lengthSq() - projOnEarthDir * projOnEarthDir;
      const occluded =
        projOnEarthDir > distToEarthCenter &&
        perpSq < EARTH_RADIUS * EARTH_RADIUS * 0.96;

      tmpVec.project(camera);
      const inFront = tmpVec.z < 1;
      const sx = (tmpVec.x * 0.5 + 0.5) * cw;
      const sy = (-tmpVec.y * 0.5 + 0.5) * ch + yOffset;

      if (!inFront || sx < 12 || sx > cw - 12 || sy < 12 || sy > ch - 12) {
        el.style.opacity = "0";
        return;
      }
      el.style.opacity = occluded ? "0.22" : "1";
      el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -100%)`;
    };

    const animate = () => {
      const dt = Math.min(0.05, clock.getDelta());
      const t = clock.getElapsedTime();

      cloudShell.rotation.y += dt * 0.014;
      auroraUniformsNorth.uTime.value = t;
      auroraUniformsSouth.uTime.value = t * 1.05;

      // Orbit named satellites along tighter orbits
      const r1 = EARTH_RADIUS * 1.18;
      sat1.position.set(Math.cos(t * 0.32) * r1, 0, Math.sin(t * 0.32) * r1);
      const r2 = EARTH_RADIUS * 1.24;
      sat2.position.set(Math.cos(-t * 0.25 + 1.5) * r2, 0, Math.sin(-t * 0.25 + 1.5) * r2);
      const r3 = EARTH_RADIUS * 1.21;
      sat3.position.set(Math.cos(t * 0.2 + 3.8) * r3, 0, Math.sin(t * 0.2 + 3.8) * r3);

      // Smoothly propagate live ISS position every frame so motion is clearly visible
      if (orbitalRef.current?.data.iss) {
        const { data: orb, syncedAtMs } = orbitalRef.current;
        const elapsedSec = Math.min(20, (performance.now() - syncedAtMs) / 1000);
        // Real ISS moves ~0.065°/sec eastward; subtle visual boost (0.28°/sec) between 8s API syncs makes glide smooth & readable
        const liveLng = ((orb.iss.lng + elapsedSec * 0.28 + 540) % 360) - 180;
        const liveLat = Math.max(
          -51.6,
          Math.min(51.6, orb.iss.lat + Math.sin(t * 0.4) * 0.25)
        );
        const targetIss = latLngToVec3(liveLat, liveLng, EARTH_RADIUS * 1.13);
        issGroup.position.lerp(targetIss, 0.08);
        issGroup.lookAt(0, 0, 0);
        issCoreGlow.scale.setScalar(1 + Math.sin(t * 4.5) * 0.25);
      }

      // Smoothly update real-time Moon position
      if (orbitalRef.current?.data.moon) {
        const targetMoon = latLngToVec3(
          orbitalRef.current.data.moon.lat,
          orbitalRef.current.data.moon.lng,
          moonOrbitRadius
        );
        moonMesh.position.lerp(targetMoon, 0.05);
      }
      moonMesh.rotation.y += dt * 0.04;

      // Animate delicate falling 3D snowflakes toward Earth surface
      animatedSnowSystems.forEach((sys) => {
        const attr = sys.points.geometry.getAttribute("position") as THREE.BufferAttribute;
        const tangentA = new THREE.Vector3(-sys.normal.z, 0, sys.normal.x);
        if (tangentA.lengthSq() < 0.001) tangentA.set(1, 0, 0);
        tangentA.normalize();
        const tangentB = new THREE.Vector3().crossVectors(sys.normal, tangentA).normalize();

        for (let i = 0; i < sys.offsets.length; i++) {
          sys.offsets[i] -= dt * 0.24;
          if (sys.offsets[i] < 0) sys.offsets[i] = 1;
          const alt = EARTH_RADIUS * (1.012 + sys.offsets[i] * 0.065);
          const swirl = Math.sin(t * 1.8 + i) * 0.014;
          const p = sys.normal
            .clone()
            .multiplyScalar(alt)
            .addScaledVector(tangentA, sys.spreads[i].t1 + swirl)
            .addScaledVector(tangentB, sys.spreads[i].t2);
          attr.setXYZ(i, p.x, p.y, p.z);
        }
        attr.needsUpdate = true;
      });

      // Animate fine falling 3D rain streaks toward Earth surface
      animatedRainSystems.forEach((sys) => {
        const attr = sys.lines.geometry.getAttribute("position") as THREE.BufferAttribute;
        const tangentA = new THREE.Vector3(-sys.normal.z, 0, sys.normal.x);
        if (tangentA.lengthSq() < 0.001) tangentA.set(1, 0, 0);
        tangentA.normalize();
        const tangentB = new THREE.Vector3().crossVectors(sys.normal, tangentA).normalize();

        for (let i = 0; i < sys.offsets.length; i++) {
          sys.offsets[i] -= dt * 0.85;
          if (sys.offsets[i] < 0) sys.offsets[i] = 1;
          const altTop = EARTH_RADIUS * (1.014 + sys.offsets[i] * 0.055);
          const altBot = altTop - 0.022;
          const topP = sys.normal
            .clone()
            .multiplyScalar(altTop)
            .addScaledVector(tangentA, sys.spreads[i].t1)
            .addScaledVector(tangentB, sys.spreads[i].t2);
          const botP = sys.normal
            .clone()
            .multiplyScalar(altBot)
            .addScaledVector(tangentA, sys.spreads[i].t1)
            .addScaledVector(tangentB, sys.spreads[i].t2);
          attr.setXYZ(i * 2, topP.x, topP.y, topP.z);
          attr.setXYZ(i * 2 + 1, botP.x, botP.y, botP.z);
        }
        attr.needsUpdate = true;
      });

      controls.update();
      renderer.render(scene, camera);

      // Update moving 3D-projected labels for ISS, Moon & Satellites
      projectLabel(issGroup, issLabelRef.current, -14);
      projectLabel(moonMesh, moonLabelRef.current, -20);
      projectLabel(sat1, sat1LabelRef.current, -12);
      projectLabel(sat2, sat2LabelRef.current, -12);
      projectLabel(sat3, sat3LabelRef.current, -12);

      rafId = window.requestAnimationFrame(animate);
    };

    animate();

    const handleResize = () => {
      if (!container) return;
      const nw = container.clientWidth || 340;
      const nh = container.clientHeight || 340;
      camera.aspect = nw / nh;
      updateCameraDistance(nw, nh);
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);
    window.addEventListener("resize", handleResize);

    return () => {
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      window.removeEventListener("resize", handleResize);
      controls.dispose();
      renderer.dispose();
      dayMap.dispose();
      nightMap.dispose();
      specularMap.dispose();
      normalMap.dispose();
      cloudMap.dispose();
      moonTex.dispose();
      softFlakeTex.dispose();
    };
  }, [weather, fx.auroraEnabled, fx.auroraIntensity, fx.liveWeatherEnabled]);

  const filteredPoints = (weather?.points ?? []).filter((p) => {
    if (weatherFilter === "all") return true;
    if (weatherFilter === "client") return Boolean(p.clientName);
    if (weatherFilter === "snow") return p.condition === "snow" || p.snowfall > 0;
    if (weatherFilter === "rain") return p.condition === "rain" || p.condition === "storm";
    return p.cloudCover >= 45;
  });

  const conditionIcon = (c: LiveWeatherPoint["condition"]) => {
    if (c === "snow") return <CloudSnow className="h-3.5 w-3.5 text-sky-300" />;
    if (c === "rain" || c === "storm") return <CloudRain className="h-3.5 w-3.5 text-[#00e5ff]" />;
    if (c === "cloudy") return <Cloud className="h-3.5 w-3.5 text-slate-300" />;
    return <Sun className="h-3.5 w-3.5 text-[#fff033]" />;
  };

  return (
    <div className="grid items-center gap-6 lg:grid-cols-12 lg:gap-8">
      {/* 3D Interactive Earth Viewport */}
      <div className="relative min-w-0 lg:col-span-7">
        <div className="space-glass relative overflow-hidden rounded-2xl p-3 sm:rounded-3xl sm:p-4">
          {/* Top NASA Telemetry Bar (flows above canvas on mobile, overlays cleanly on sm+) */}
          <div className="pointer-events-none z-10 mb-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 font-mono text-[10px] uppercase tracking-widest text-[#98a4c7] sm:absolute sm:top-4 sm:right-5 sm:left-5 sm:mb-0 sm:text-[11px]">
            <div className="flex items-center gap-2">
              <span className="inline-block h-2 w-2 shrink-0 animate-pulse rounded-full bg-[#00f5a0]" />
              <span className="truncate">
                {weather?.source === "open-meteo-live"
                  ? "LIVE WEATHER • OPEN-METEO"
                  : "ORBITAL WEATHER TELEMETRY"}
              </span>
            </div>
            <div className="flex items-center gap-2.5 sm:gap-3">
              <span className="text-[#00f5a0]">AURORA N/S</span>
              <span>KP {weather?.auroraKpIndex ?? 5.4}</span>
            </div>
          </div>

          {/* 3D WebGL Canvas Mount + Moving 3D-Projected Tooltips (ISS, MOON, Satellites) */}
          <div className="relative h-[300px] w-full sm:h-[440px] lg:h-[520px]">
            <div
              ref={mountRef}
              className="h-full w-full touch-pan-y cursor-grab active:cursor-grabbing"
              aria-label="Interactive 3D Earth with live weather clouds, snowfall, polar auroras, ISS, and Moon"
            />

            {/* Moving Live ISS Tooltip */}
            <div
              ref={issLabelRef}
              style={{ opacity: 0 }}
              className="pointer-events-none absolute top-0 left-0 z-20 flex items-center gap-1 rounded-full border border-[#fff033]/50 bg-[#060913]/85 px-2 py-0.5 font-mono text-[9px] font-semibold tracking-wider text-[#fff033] shadow-lg backdrop-blur-sm transition-opacity duration-150"
            >
              <Orbit className="h-2.5 w-2.5" />
              <span>ISS</span>
            </div>

            {/* Moving Real-Time Moon Tooltip */}
            <div
              ref={moonLabelRef}
              style={{ opacity: 0 }}
              className="pointer-events-none absolute top-0 left-0 z-20 flex items-center gap-1 rounded-full border border-slate-300/45 bg-[#060913]/85 px-2 py-0.5 font-mono text-[9px] font-semibold tracking-wider text-slate-200 shadow-lg backdrop-blur-sm transition-opacity duration-150"
            >
              <Moon className="h-2.5 w-2.5" />
              <span>MOON</span>
            </div>

            {/* Moving Named Satellite Labels */}
            <div
              ref={sat1LabelRef}
              style={{ opacity: 0 }}
              className="pointer-events-none absolute top-0 left-0 z-20 flex items-center gap-1 rounded-full border border-[#ff4d5a]/45 bg-[#060913]/80 px-1.5 py-0.5 font-mono text-[8px] tracking-wider text-[#ff8b94] backdrop-blur-sm transition-opacity duration-150"
            >
              <Satellite className="h-2 w-2" />
              <span>HUBBLE</span>
            </div>
            <div
              ref={sat2LabelRef}
              style={{ opacity: 0 }}
              className="pointer-events-none absolute top-0 left-0 z-20 flex items-center gap-1 rounded-full border border-[#ffa45b]/45 bg-[#060913]/80 px-1.5 py-0.5 font-mono text-[8px] tracking-wider text-[#ffb980] backdrop-blur-sm transition-opacity duration-150"
            >
              <Satellite className="h-2 w-2" />
              <span>NOAA-20</span>
            </div>
            <div
              ref={sat3LabelRef}
              style={{ opacity: 0 }}
              className="pointer-events-none absolute top-0 left-0 z-20 flex items-center gap-1 rounded-full border border-[#00e5ff]/45 bg-[#060913]/80 px-1.5 py-0.5 font-mono text-[8px] tracking-wider text-[#00e5ff] backdrop-blur-sm transition-opacity duration-150"
            >
              <Satellite className="h-2 w-2" />
              <span>SENTINEL-6</span>
            </div>

            {/* Floating Zoom In / Out / Reset Controls */}
            <div className="absolute right-2 bottom-2 z-20 flex items-center gap-1 rounded-full border border-white/15 bg-[#060913]/80 p-1 backdrop-blur-md">
              <button
                type="button"
                onClick={() => zoomApiRef.current?.zoomIn()}
                aria-label="Zoom in 3D Earth"
                title="Zoom In"
                className="flex h-7 w-7 items-center justify-center rounded-full text-[#c8d0ec] transition hover:bg-white/10 hover:text-white"
              >
                <ZoomIn className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => zoomApiRef.current?.zoomOut()}
                aria-label="Zoom out 3D Earth"
                title="Zoom Out"
                className="flex h-7 w-7 items-center justify-center rounded-full text-[#c8d0ec] transition hover:bg-white/10 hover:text-white"
              >
                <ZoomOut className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => zoomApiRef.current?.reset()}
                aria-label="Reset 3D Earth zoom"
                title="Reset View"
                className="flex h-7 w-7 items-center justify-center rounded-full text-[#c8d0ec] transition hover:bg-white/10 hover:text-[#ff4d5a]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Live ISS & Moon Telemetry Strip */}
          {orbital && (
            <div className="pointer-events-none z-10 mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-2 font-mono text-[9px] text-[#98a4c7] sm:text-[10px]">
              <span className="flex items-center gap-1.5 text-[#fff033]">
                <Orbit className="h-3 w-3" />
                ISS LIVE: {orbital.iss.lat.toFixed(1)}°, {orbital.iss.lng.toFixed(1)}° • {orbital.iss.altitudeKm} km
              </span>
              <span className="flex items-center gap-1.5 text-slate-300">
                <Moon className="h-3 w-3" />
                MOON POS: {orbital.moon.lat.toFixed(1)}°, {orbital.moon.lng.toFixed(1)}°
              </span>
            </div>
          )}

          {/* Bottom Legend Bar */}
          <div className="pointer-events-none z-10 mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-2.5 font-mono text-[10px] uppercase tracking-wider text-[#98a4c7]">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-sky-200" /> Snowfall
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-sky-400" /> Rain
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#00f5a0]" /> Aurora N
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#ff4fd8]" /> Aurora S
              </span>
            </div>
            <span className="hidden sm:inline">DRAG TO ROTATE • SCROLL/PINCH TO ZOOM</span>
          </div>
        </div>
      </div>

      {/* Live Weather & Global Client Telemetry Inspector */}
      <div className="flex min-w-0 flex-col gap-4 sm:gap-5 lg:col-span-5">
        <div className="space-glass rounded-2xl p-4 sm:p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-widest text-[#00e5ff] sm:text-xs">
              <Globe2 className="h-4 w-4 shrink-0" />
              <span>Active Station Readout</span>
            </div>
            {selectedPoint?.clientName && (
              <span className="rounded-full border border-[#ff4d5a]/40 bg-[#ff4d5a]/15 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[#ff4d5a]">
                Client Location
              </span>
            )}
          </div>

          {selectedPoint ? (
            <div className="space-y-4">
              <div>
                <h3 className="font-[family-name:var(--font-space-grotesk)] text-xl font-semibold text-white sm:text-2xl">
                  {selectedPoint.name}, {selectedPoint.country}
                </h3>
                {selectedPoint.clientName && (
                  <p className="mt-1 text-xs leading-relaxed text-[#ff9ef5] sm:text-sm">
                    Client: <span className="font-medium text-white">{selectedPoint.clientName}</span>
                    {selectedPoint.projectTitle ? ` — ${selectedPoint.projectTitle}` : ""}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2.5 font-mono text-xs sm:gap-3">
                <div className="rounded-xl border border-white/10 bg-white/[0.03] p-2.5 sm:p-3">
                  <div className="text-[10px] uppercase text-[#98a4c7]">Temperature</div>
                  <div className="mt-1 flex items-center gap-1.5 text-base font-semibold text-white sm:text-lg">
                    {conditionIcon(selectedPoint.condition)}
                    <span>{selectedPoint.temperature}°C</span>
                  </div>
                </div>
                <div className="rounded-xl border border-white/10 bg-white/[0.03] p-2.5 sm:p-3">
                  <div className="text-[10px] uppercase text-[#98a4c7]">Cloud Cover</div>
                  <div className="mt-1 flex items-center gap-1.5 text-base font-semibold text-white sm:text-lg">
                    <Cloud className="h-4 w-4 text-slate-300" />
                    <span>{selectedPoint.cloudCover}%</span>
                  </div>
                </div>
                <div className="rounded-xl border border-white/10 bg-white/[0.03] p-2.5 sm:p-3">
                  <div className="text-[10px] uppercase text-[#98a4c7]">Snow / Rain</div>
                  <div className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-white sm:text-sm">
                    {selectedPoint.snowfall > 0 ? (
                      <>
                        <CloudSnow className="h-4 w-4 shrink-0 text-sky-300" />
                        <span className="truncate">{selectedPoint.snowfall} cm snow</span>
                      </>
                    ) : selectedPoint.rain > 0 ? (
                      <>
                        <CloudRain className="h-4 w-4 shrink-0 text-[#00e5ff]" />
                        <span className="truncate">{selectedPoint.rain} mm rain</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-4 w-4 shrink-0 text-[#00f5a0]" />
                        <span className="truncate capitalize">{selectedPoint.condition}</span>
                      </>
                    )}
                  </div>
                </div>
                <div className="rounded-xl border border-white/10 bg-white/[0.03] p-2.5 sm:p-3">
                  <div className="text-[10px] uppercase text-[#98a4c7]">Wind Speed</div>
                  <div className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-white sm:text-sm">
                    <Wind className="h-4 w-4 shrink-0 text-[#98a4c7]" />
                    <span>{selectedPoint.windSpeed} km/h</span>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="py-8 text-center font-mono text-xs text-[#98a4c7]">
              Syncing live orbital weather feed...
            </div>
          )}
        </div>

        {/* Station Filter & List */}
        <div className="space-glass rounded-2xl p-3.5 sm:p-4">
          <div className="mb-3 flex flex-wrap gap-1.5">
            {(
              [
                { id: "all", label: "All" },
                { id: "client", label: "Clients" },
                { id: "cloudy", label: "Clouds" },
                { id: "snow", label: "Snow" },
                { id: "rain", label: "Rain" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setWeatherFilter(tab.id)}
                className={`rounded-full px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider transition sm:px-3 sm:text-[11px] ${
                  weatherFilter === tab.id
                    ? "bg-[#ff4d5a] text-white"
                    : "border border-white/10 bg-white/[0.03] text-[#98a4c7] hover:border-white/25 hover:text-white"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="grid max-h-[240px] grid-cols-1 gap-1.5 overflow-y-auto pr-1 sm:max-h-[210px] sm:grid-cols-2">
            {filteredPoints.map((pt) => {
              const active = selectedPoint?.id === pt.id;
              return (
                <button
                  key={pt.id}
                  type="button"
                  onClick={() => setSelectedPoint(pt)}
                  className={`flex items-center justify-between rounded-xl border px-3 py-2 text-left transition ${
                    active
                      ? "border-[#ff4d5a]/60 bg-[#ff4d5a]/10 text-white"
                      : "border-white/8 bg-white/[0.02] text-[#c8d0ec] hover:border-white/20 hover:bg-white/[0.05]"
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 truncate text-xs font-medium">
                      {pt.clientName && <MapPin className="h-3 w-3 shrink-0 text-[#ff4d5a]" />}
                      <span className="truncate">{pt.name}</span>
                    </div>
                    <div className="truncate font-mono text-[10px] text-[#98a4c7]">
                      {pt.cloudCover}% clouds
                      {pt.snowfall > 0 ? " • snow" : pt.rain > 0 ? " • rain" : ""}
                    </div>
                  </div>
                  <div className="ml-2 flex shrink-0 items-center gap-1 font-mono text-xs">
                    {conditionIcon(pt.condition)}
                    <span>{Math.round(pt.temperature)}°</span>
                  </div>
                </button>
              );
            })}
            {filteredPoints.length === 0 && (
              <div className="col-span-full py-6 text-center font-mono text-xs text-[#98a4c7]">
                No stations currently matching this live weather filter.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
