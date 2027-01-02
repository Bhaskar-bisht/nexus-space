export interface SpaceFxSettings {
  milkyWayEnabled: boolean;
  milkyWaySpeed: number; // 0.2 to 2.5
  starfallEnabled: boolean;
  blackHoleCount: number; // 0 to 4
  blackHoleGravity: number; // 0.5 to 2.5
  auroraEnabled: boolean;
  auroraIntensity: number; // 0.3 to 2.0
  liveWeatherEnabled: boolean;
  hudGridEnabled: boolean;
  graffitiEasterEggsEnabled: boolean;
}

export interface SiteSettings {
  brandName: string;
  heroBadgeText: string;
  telemetryCode: string;
  seoTitle: string;
  seoDescription: string;
  visitorCount: number;
  spaceFx: SpaceFxSettings;
}

export interface CapabilityItem {
  id: string;
  title: string;
  description: string;
  icon: string;
  accentColor: string;
}

export interface ProfileData {
  fullName: string;
  displayLine1: string;
  displayLine2: string;
  role: string;
  subRole: string;
  shortBio: string;
  longBio: string;
  location: string;
  email: string;
  avatarUrl: string;
  resumeUrl: string;
  yearsExperience: string;
  projectsDelivered: string;
  countriesServed: string;
  available: boolean;
  availabilityText: string;
  mascotName: string;
  mascotMessages: string[];
  socials: {
    github: string;
    linkedin: string;
    twitter: string;
    dribbble: string;
    instagram: string;
  };
  capabilities: CapabilityItem[];
}

export interface GalleryImage {
  url: string;
  caption: string;
}

export interface ProjectItem {
  id: string;
  slug: string;
  title: string;
  tagline: string;
  summary: string;
  overview: string;
  challenge: string;
  solution: string;
  outcome: string;
  category: string;
  role: string;
  status: "Completed" | "Ongoing" | "Live";
  startDate: string; // e.g. "2025-01"
  endDate: string; // e.g. "2025-04" or "Present"
  clientName: string;
  clientCity: string;
  clientCountry: string;
  clientLat: number;
  clientLng: number;
  clientIndustry: string;
  coverImage: string;
  images: GalleryImage[];
  techStack: string[];
  liveUrl: string;
  repoUrl: string;
  featured: boolean;
  order: number;
}

export interface ExperienceItem {
  id: string;
  company: string;
  role: string;
  employmentType: string;
  location: string;
  startDate: string;
  endDate: string;
  current: boolean;
  summary: string;
  highlights: string[];
  techStack: string[];
  logoInitials: string;
  accentColor: string;
  order: number;
}

export interface EducationItem {
  id: string;
  slug: string;
  degree: string;
  fieldOfStudy: string;
  institution: string;
  location: string;
  startDate: string;
  endDate: string;
  grade: string;
  summary: string;
  overview: string;
  coursework: string[];
  academicProjects: { title: string; description: string }[];
  achievements: string[];
  certificates: { title: string; issuer: string; date: string; url: string }[];
  images: GalleryImage[];
  order: number;
}

export interface SkillEntry {
  name: string;
  level: number; // 1-100
}

export interface SkillCategory {
  id: string;
  name: string;
  accentColor: string;
  skills: SkillEntry[];
  order: number;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
  read: boolean;
}

export interface MediaAsset {
  id: string;
  name: string;
  url: string;
  type: "image" | "document";
  createdAt: string;
}

export interface PortfolioData {
  settings: SiteSettings;
  profile: ProfileData;
  projects: ProjectItem[];
  experiences: ExperienceItem[];
  education: EducationItem[];
  skills: SkillCategory[];
  messages: ContactMessage[];
  media: MediaAsset[];
}

export interface LiveWeatherPoint {
  id: string;
  name: string;
  country: string;
  lat: number;
  lng: number;
  temperature: number;
  cloudCover: number; // 0 - 100
  snowfall: number; // cm
  rain: number; // mm
  windSpeed: number;
  weatherCode: number;
  condition: "clear" | "cloudy" | "snow" | "rain" | "storm";
  clientName?: string;
  projectTitle?: string;
}

export interface EarthWeatherResponse {
  updatedAt: string;
  source: "open-meteo-live" | "telemetry-fallback";
  auroraKpIndex: number;
  points: LiveWeatherPoint[];
}
