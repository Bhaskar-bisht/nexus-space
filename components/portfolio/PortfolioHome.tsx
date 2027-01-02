"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import {
  ArrowRight,
  ArrowUpRight,
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  Cpu,
  Download,
  ExternalLink,
  Globe,
  GraduationCap,
  Layers,
  Mail,
  MapPin,
  Orbit,
  Send,
  Shield,
  Sparkles,
  X,
} from "lucide-react";
import { GithubIcon, LinkedinIcon, TwitterIcon } from "@/components/ui/SocialIcons";
import { SpaceCanvas } from "@/components/space/SpaceCanvas";
import { HeroMoon } from "@/components/space/HeroMoon";
import { WeLivedGraffiti, XEyesSmileyGraffiti } from "@/components/space/GraffitiDecals";
import { computeDuration, formatMonthYear } from "@/lib/utils";
import type { PortfolioData } from "@/lib/types";

const Earth3D = dynamic(
  () => import("@/components/space/Earth3D").then((m) => m.Earth3D),
  {
    ssr: false,
    loading: () => (
      <div className="space-glass flex h-[420px] items-center justify-center rounded-3xl font-mono text-xs uppercase tracking-widest text-[#98a4c7]">
        Initializing 3D Live-Weather Earth &amp; Polar Auroras...
      </div>
    ),
  }
);

const SECTIONS = [
  { id: "hero", label: "01 / Orbit" },
  { id: "about", label: "02 / Profile" },
  { id: "earth", label: "03 / Live Earth" },
  { id: "experience", label: "04 / Experience" },
  { id: "projects", label: "05 / Projects" },
  { id: "education", label: "06 / Education" },
  { id: "skills", label: "07 / Skills" },
  { id: "contact", label: "08 / Contact" },
];

function getCapabilityIcon(name: string) {
  switch (name) {
    case "Layers":
      return <Layers className="h-5 w-5" />;
    case "Sparkles":
      return <Sparkles className="h-5 w-5" />;
    case "Orbit":
      return <Orbit className="h-5 w-5" />;
    default:
      return <Cpu className="h-5 w-5" />;
  }
}

export function PortfolioHome({ initialData }: { initialData: PortfolioData }) {
  const { settings, profile, projects, experiences, education, skills } = initialData;

  const [activeSection, setActiveSection] = useState("hero");
  const [menuOpen, setMenuOpen] = useState(false);
  const [clockText, setClockText] = useState("");
  const [visitorCount, setVisitorCount] = useState(settings.visitorCount);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [mascotIdx, setMascotIdx] = useState(0);

  // Contact form state
  const [contactForm, setContactForm] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [sending, setSending] = useState(false);
  const [sentOk, setSentOk] = useState(false);
  const [sendError, setSendError] = useState("");

  // Live telemetry clock (NASA Ref #6)
  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setClockText(
        now.toLocaleString("en-US", {
          month: "2-digit",
          day: "2-digit",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: true,
        })
      );
    };
    updateClock();
    const id = setInterval(updateClock, 1000);
    return () => clearInterval(id);
  }, []);

  // Increment visitor counter once per browser session
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (sessionStorage.getItem("nexus_visited")) return;
    sessionStorage.setItem("nexus_visited", "1");
    fetch("/api/portfolio", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "increment_visitor" }),
    })
      .then((r) => r.json())
      .then((res) => {
        if (typeof res?.visitorCount === "number") {
          setVisitorCount(res.visitorCount);
        }
      })
      .catch(() => {});
  }, []);

  // Track active section on scroll for left-rail dashes (Kuon Yagi Ref #2)
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      { rootMargin: "-35% 0px -45% 0px" }
    );
    SECTIONS.forEach((s) => {
      const el = document.getElementById(s.id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  const sortedProjects = useMemo(
    () => [...projects].sort((a, b) => a.order - b.order),
    [projects]
  );

  const categories = useMemo(() => {
    const set = new Set<string>(["All"]);
    sortedProjects.forEach((p) => {
      if (p.category) set.add(p.category);
    });
    return Array.from(set);
  }, [sortedProjects]);

  const filteredProjects = useMemo(() => {
    if (selectedCategory === "All") return sortedProjects;
    return sortedProjects.filter((p) => p.category === selectedCategory);
  }, [sortedProjects, selectedCategory]);

  const sortedExperiences = useMemo(
    () => [...experiences].sort((a, b) => a.order - b.order),
    [experiences]
  );

  const sortedEducation = useMemo(
    () => [...education].sort((a, b) => a.order - b.order),
    [education]
  );

  const sortedSkills = useMemo(
    () => [...skills].sort((a, b) => a.order - b.order),
    [skills]
  );

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    setSendError("");
    setSentOk(false);

    try {
      const res = await fetch("/api/portfolio", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "contact_message",
          ...contactForm,
        }),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d.error || "Failed to send message");
      }
      setSentOk(true);
      setContactForm({ name: "", email: "", subject: "", message: "" });
    } catch (err) {
      setSendError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="relative min-h-screen overflow-x-hidden">
      {/* Persistent Global Space Canvas: Moving Milky Way + Click Starfall + Black Holes */}
      <SpaceCanvas fx={settings.spaceFx} />

      {/* Top Minimal Telemetry Header (Ref #2 Kuon Yagi + Ref #6 NASA) */}
      <header className="fixed top-0 right-0 left-0 z-40 border-b border-white/[0.06] bg-[#060913]/70 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <a
              href="#hero"
              className="font-[family-name:var(--font-space-grotesk)] text-base font-semibold tracking-wider text-white transition hover:text-[#ff4d5a]"
            >
              {settings.brandName}
            </a>
            <div className="hidden items-center gap-3 border-l border-white/10 pl-4 font-mono text-[11px] text-[#98a4c7] md:flex">
              <span className="text-[#00e5ff]">{settings.telemetryCode}</span>
              <span>CYCLE • #{visitorCount.toLocaleString()}</span>
              {clockText && <span className="hidden lg:inline">TIME • {clockText}</span>}
            </div>
          </div>

          <div className="flex items-center gap-3 sm:gap-4">
            <nav className="hidden items-center gap-5 text-xs font-medium tracking-wider text-[#b4bfde] uppercase lg:flex">
              <a href="#about" className="transition hover:text-white">
                About
              </a>
              <a href="#earth" className="transition hover:text-white">
                Earth
              </a>
              <a href="#experience" className="transition hover:text-white">
                Work
              </a>
              <a href="#projects" className="transition hover:text-white">
                Projects
              </a>
              <a href="#education" className="transition hover:text-white">
                Education
              </a>
              <a href="#contact" className="transition hover:text-white">
                Contact
              </a>
            </nav>

            {/* Quick Admin Panel Link */}
            <Link
              href="/admin"
              className="hidden items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-3 py-1.5 font-mono text-[11px] text-[#d8ddf0] transition hover:border-[#ff4d5a]/60 hover:bg-[#ff4d5a]/15 hover:text-white sm:inline-flex"
            >
              <Shield className="h-3.5 w-3.5 text-[#ff4d5a]" />
              <span>Admin</span>
            </Link>

            {/* Minimal 2-Line Hamburger Menu Button (Ref #2 Kuon Yagi) */}
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              className="group flex h-10 w-10 flex-col items-end justify-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-2.5 transition hover:border-[#ff4d5a]/60"
            >
              <span
                className={`h-[1.5px] w-5 bg-white transition-all duration-300 ${
                  menuOpen ? "translate-y-[4.5px] rotate-45 bg-[#ff4d5a]" : ""
                }`}
              />
              <span
                className={`h-[1.5px] bg-white transition-all duration-300 ${
                  menuOpen ? "w-5 -translate-y-[4.5px] -rotate-45 bg-[#ff4d5a]" : "w-3.5 group-hover:w-5"
                }`}
              />
            </button>
          </div>
        </div>
      </header>

      {/* Fullscreen Cosmic Nav Overlay */}
      {menuOpen && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#060913]/95 px-6 backdrop-blur-xl">
          <div className="w-full max-w-2xl">
            <div className="mb-8 flex items-center justify-between font-mono text-xs uppercase tracking-widest text-[#98a4c7]">
              <span>Navigation Matrix</span>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                className="flex items-center gap-1 text-white hover:text-[#ff4d5a]"
              >
                <X className="h-4 w-4" /> Close
              </button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {SECTIONS.map((s) => (
                <a
                  key={s.id}
                  href={`#${s.id}`}
                  onClick={() => setMenuOpen(false)}
                  className="space-glass space-glass-hover flex items-center justify-between rounded-2xl px-5 py-4 font-[family-name:var(--font-space-grotesk)] text-lg font-medium text-white"
                >
                  <span>{s.label}</span>
                  <ArrowUpRight className="h-4 w-4 text-[#ff4d5a]" />
                </a>
              ))}
              <Link
                href="/projects"
                onClick={() => setMenuOpen(false)}
                className="space-glass space-glass-hover flex items-center justify-between rounded-2xl px-5 py-4 font-[family-name:var(--font-space-grotesk)] text-lg font-medium text-[#00e5ff]"
              >
                <span>All Projects Archive</span>
                <ArrowUpRight className="h-4 w-4" />
              </Link>
              <Link
                href="/admin"
                onClick={() => setMenuOpen(false)}
                className="space-glass space-glass-hover flex items-center justify-between rounded-2xl px-5 py-4 font-[family-name:var(--font-space-grotesk)] text-lg font-medium text-[#ff4d5a]"
              >
                <span>Admin Command Center</span>
                <Shield className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Far-Left Vertical Section Indicator Rail (Ref #2 Kuon Yagi) */}
      <aside
        aria-label="Section progress"
        className="fixed top-1/2 left-5 z-20 hidden -translate-y-1/2 flex-col gap-4 xl:flex"
      >
        {SECTIONS.map((s) => {
          const isActive = activeSection === s.id;
          return (
            <a
              key={s.id}
              href={`#${s.id}`}
              title={s.label}
              className="group flex items-center gap-2 py-0.5"
            >
              <span
                className={`block h-[2px] transition-all duration-300 ${
                  isActive
                    ? "w-8 bg-[#ff4d5a] shadow-[0_0_12px_rgba(255,77,90,0.8)]"
                    : "w-3.5 bg-white/35 group-hover:w-6 group-hover:bg-white/80"
                }`}
              />
            </a>
          );
        })}
      </aside>

      {/* Bottom-Left Vertical SCROLLDOWN Indicator (Ref #2) */}
      <div className="pointer-events-none fixed bottom-6 left-5 z-20 hidden flex-col items-center gap-3 xl:flex">
        <span className="writing-vertical font-mono text-[10px] tracking-[0.35em] text-[#98a4c7] uppercase">
          SCROLLDOWN
        </span>
        <span className="h-12 w-[1px] overflow-hidden bg-white/15">
          <span className="animate-scroll-line block h-full w-full bg-[#ff4d5a]" />
        </span>
      </div>

      {/* Main Content Container */}
      <main className="relative z-10 mx-auto max-w-7xl px-4 pt-20 pb-28 sm:px-6 lg:px-12">
        {/* ================= SECTION 1: HERO (Ref #2 Kuon Yagi + Ref #5 Pop Pill) ================= */}
        <section
          id="hero"
          className="relative flex min-h-[calc(100vh-5rem)] flex-col justify-center py-10 lg:py-16"
        >
          <div className="grid items-center gap-12 lg:grid-cols-12">
            {/* Left Column: Bold Display Name + Staggered Coral Dashes + Role */}
            <div className="order-2 flex flex-col items-start lg:order-1 lg:col-span-6">
              {/* Interactive Space Tip Pill */}
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-1.5 font-mono text-[11px] text-[#c8d0ec] backdrop-blur-md">
                <Sparkles className="h-3.5 w-3.5 text-[#fff033]" />
                <span>Click anywhere in space for falling stars • Try near a Black Hole</span>
              </div>

              <h1 className="font-[family-name:var(--font-space-grotesk)] text-5xl leading-[0.98] font-semibold tracking-[0.06em] text-white sm:text-7xl lg:text-[78px]">
                <span className="block">{profile.displayLine1}</span>
                <span className="block">{profile.displayLine2}</span>
              </h1>

              {/* Signature Staggered Coral-Red Accent Lines (Ref #2) */}
              <div className="my-6 flex flex-col gap-2">
                <span className="h-[3px] w-16 rounded-full bg-[#ff4d5a]" />
                <span className="ml-8 h-[3px] w-16 rounded-full bg-[#ff4d5a]" />
              </div>

              <p className="font-[family-name:var(--font-space-grotesk)] text-xl font-light tracking-wide text-[#e2e8f8] sm:text-2xl">
                {profile.role} /
                <br />
                <span className="text-[#98a4c7]">{profile.subRole}</span>
              </p>

              <p className="mt-5 max-w-lg text-sm leading-relaxed text-[#98a4c7] sm:text-base">
                {profile.shortBio}
              </p>

              {/* Action Buttons */}
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <a
                  href="#projects"
                  className="inline-flex items-center gap-2 rounded-full bg-[#ff4d5a] px-6 py-3 text-sm font-semibold text-white shadow-[0_10px_30px_-8px_rgba(255,77,90,0.65)] transition hover:scale-[1.02] hover:bg-[#ff3646]"
                >
                  <span>Explore Projects</span>
                  <ArrowRight className="h-4 w-4" />
                </a>
                <a
                  href="#earth"
                  className="space-glass inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-medium text-white transition hover:border-[#00e5ff]/60 hover:text-[#00e5ff]"
                >
                  <Globe className="h-4 w-4 text-[#00e5ff]" />
                  <span>Live 3D Earth</span>
                </a>
              </div>

              {/* Pop-Styled Availability & Visitor Counter Pill (Ref #5 Shelby's Desk) */}
              <div className="mt-8 flex flex-wrap items-center gap-3">
                {profile.available && (
                  <div className="inline-flex items-center gap-2.5 rounded-full border border-[#00f5a0]/30 bg-[#00f5a0]/10 px-4 py-1.5 text-xs text-[#d8fdf0]">
                    <span className="h-2 w-2 animate-pulse rounded-full bg-[#00f5a0]" />
                    <span>{profile.availabilityText}</span>
                  </div>
                )}
                <div className="inline-flex items-center gap-2 rounded-full border border-[#ff9ef5]/30 bg-[#ff9ef5]/10 px-3.5 py-1.5 font-mono text-[11px] text-[#ff9ef5]">
                  <span>Visitor #{visitorCount.toLocaleString()}</span>
                </div>
              </div>
            </div>

            {/* Right Column: Kuon Yagi Glowing Moon + Parallax Clouds */}
            <div className="order-1 lg:order-2 lg:col-span-6">
              <HeroMoon badgeText={settings.heroBadgeText} />
            </div>
          </div>
        </section>

        {/* ================= SECTION 2: ABOUT & PROFILE ("Mere Bare Mein / Main Kya Karta Hu") ================= */}
        <section id="about" className="scroll-mt-24 py-20 lg:py-28">
          <div className="mb-12 flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="mb-2 flex items-center gap-2 font-mono text-xs uppercase tracking-[0.25em] text-[#ff4d5a]">
                <span>02 // PROFILE &amp; CAPABILITIES</span>
              </div>
              <h2 className="font-[family-name:var(--font-space-grotesk)] text-3xl font-light tracking-tight text-white sm:text-5xl">
                Who I am &amp; <span className="font-semibold text-white">what I craft</span>
              </h2>
            </div>

            {profile.resumeUrl && profile.resumeUrl !== "#" && (
              <a
                href={profile.resumeUrl}
                target="_blank"
                rel="noreferrer"
                className="space-glass inline-flex items-center gap-2 rounded-full px-4 py-2 font-mono text-xs text-white transition hover:border-[#ff4d5a]"
              >
                <Download className="h-3.5 w-3.5 text-[#ff4d5a]" />
                <span>Download Resume</span>
              </a>
            )}
          </div>

          <div className="grid gap-8 lg:grid-cols-12">
            {/* Profile Bio Card */}
            <div className="space-glass relative overflow-hidden rounded-3xl p-6 sm:p-8 lg:col-span-5">
              {/* Subtle Street-Art Graffiti Watermark (Ref #1) */}
              {settings.spaceFx.graffitiEasterEggsEnabled && (
                <div className="pointer-events-none absolute -right-4 -bottom-4 opacity-[0.11] text-white">
                  <WeLivedGraffiti className="h-28 w-52" />
                </div>
              )}

              <div className="flex items-center gap-4">
                <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl border border-white/20 bg-[#0b1121]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={profile.avatarUrl}
                    alt={profile.fullName}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div>
                  <h3 className="font-[family-name:var(--font-space-grotesk)] text-xl font-semibold text-white">
                    {profile.fullName}
                  </h3>
                  <p className="mt-0.5 text-sm text-[#00e5ff]">{profile.role}</p>
                  <div className="mt-1.5 flex items-center gap-1.5 font-mono text-xs text-[#98a4c7]">
                    <MapPin className="h-3.5 w-3.5 text-[#ff4d5a]" />
                    <span>{profile.location}</span>
                  </div>
                </div>
              </div>

              <p className="mt-6 text-sm leading-relaxed text-[#c4cde6] sm:text-[15px]">
                {profile.longBio}
              </p>

              {/* Key Stats Row */}
              <div className="mt-7 grid grid-cols-3 gap-3 border-t border-white/10 pt-6">
                <div>
                  <div className="font-[family-name:var(--font-space-grotesk)] text-2xl font-bold text-white sm:text-3xl">
                    {profile.yearsExperience}
                  </div>
                  <div className="font-mono text-[10px] uppercase tracking-wider text-[#98a4c7]">
                    Years Exp
                  </div>
                </div>
                <div>
                  <div className="font-[family-name:var(--font-space-grotesk)] text-2xl font-bold text-[#ff4d5a] sm:text-3xl">
                    {profile.projectsDelivered}
                  </div>
                  <div className="font-mono text-[10px] uppercase tracking-wider text-[#98a4c7]">
                    Shipped
                  </div>
                </div>
                <div>
                  <div className="font-[family-name:var(--font-space-grotesk)] text-2xl font-bold text-[#00e5ff] sm:text-3xl">
                    {profile.countriesServed}
                  </div>
                  <div className="font-mono text-[10px] uppercase tracking-wider text-[#98a4c7]">
                    Countries
                  </div>
                </div>
              </div>

              {/* Interactive Mini Mascot Speech Bubble (Ref #5 Shelby's Desk) */}
              {profile.mascotMessages.length > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    setMascotIdx((prev) => (prev + 1) % profile.mascotMessages.length)
                  }
                  className="mt-6 w-full rounded-2xl border border-[#00e5ff]/25 bg-[#00e5ff]/[0.06] p-3.5 text-left transition hover:border-[#00e5ff]/60"
                >
                  <div className="mb-1 flex items-center justify-between font-mono text-[10px] uppercase tracking-widest">
                    <span className="rounded bg-[#00e5ff]/20 px-2 py-0.5 text-[#00e5ff]">
                      {profile.mascotName}
                    </span>
                    <span className="text-[#98a4c7]">
                      {mascotIdx + 1} / {profile.mascotMessages.length} • tap
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed text-[#e2e8f8]">
                    {profile.mascotMessages[mascotIdx]}
                  </p>
                </button>
              )}
            </div>

            {/* What I Do — Capability Cards (NO Pricing!) */}
            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
              {profile.capabilities.map((cap) => (
                <div
                  key={cap.id}
                  className="space-glass space-glass-hover flex flex-col justify-between rounded-2xl p-6"
                >
                  <div>
                    <div
                      className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl border border-white/15"
                      style={{
                        color: cap.accentColor,
                        backgroundColor: `${cap.accentColor}18`,
                      }}
                    >
                      {getCapabilityIcon(cap.icon)}
                    </div>
                    <h3 className="font-[family-name:var(--font-space-grotesk)] text-lg font-semibold text-white">
                      {cap.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#98a4c7]">
                      {cap.description}
                    </p>
                  </div>
                  <div className="mt-5 h-[2px] w-10 rounded-full" style={{ backgroundColor: cap.accentColor }} />
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ================= SECTION 3: 3D LIVE-WEATHER EARTH + AURORAS (Ref #6 & #7) ================= */}
        <section id="earth" className="scroll-mt-24 py-20 lg:py-28">
          <div className="mb-10 max-w-2xl">
            <div className="mb-2 font-mono text-xs uppercase tracking-[0.25em] text-[#00f5a0]">
              03 // ORBITAL TELEMETRY &amp; LIVE EARTH
            </div>
            <h2 className="font-[family-name:var(--font-space-grotesk)] text-3xl font-light tracking-tight text-white sm:text-5xl">
              Live 3D Earth, <span className="font-semibold">Auroras &amp; Global Clients</span>
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#98a4c7] sm:text-base">
              Powered by live global weather telemetry — real-time 3D clouds, Arctic &amp; mountain snowfall,
              day/night city lights, shimmering Northern &amp; Southern Lights, and glowing client hubs.
            </p>
          </div>

          <Earth3D fx={settings.spaceFx} />
        </section>

        {/* ================= SECTION 4: EXPERIENCE & WORK TIMELINE ================= */}
        <section id="experience" className="scroll-mt-24 py-20 lg:py-28">
          <div className="mb-12">
            <div className="mb-2 font-mono text-xs uppercase tracking-[0.25em] text-[#00e5ff]">
              04 // EXPERIENCE &amp; WORK
            </div>
            <h2 className="font-[family-name:var(--font-space-grotesk)] text-3xl font-light tracking-tight text-white sm:text-5xl">
              Mission <span className="font-semibold">History</span>
            </h2>
          </div>

          <div className="relative space-y-6 before:absolute before:top-4 before:bottom-4 before:left-5 before:hidden before:w-[1px] before:bg-gradient-to-b before:from-[#ff4d5a] before:via-[#00e5ff]/40 before:to-transparent md:before:block">
            {sortedExperiences.map((exp) => (
              <div key={exp.id} className="relative md:pl-14">
                {/* Orbital timeline node */}
                <div
                  className="absolute top-7 left-3 hidden h-4 w-4 rounded-full border-2 border-[#060913] md:block"
                  style={{
                    backgroundColor: exp.accentColor || "#ff4d5a",
                    boxShadow: `0 0 16px ${exp.accentColor || "#ff4d5a"}`,
                  }}
                />

                <div className="space-glass space-glass-hover rounded-3xl p-6 sm:p-8">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="flex items-start gap-4">
                      <div
                        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white/15 font-[family-name:var(--font-space-grotesk)] text-sm font-bold text-white"
                        style={{ backgroundColor: `${exp.accentColor || "#ff4d5a"}22` }}
                      >
                        {exp.logoInitials || <Briefcase className="h-5 w-5" />}
                      </div>
                      <div>
                        <h3 className="font-[family-name:var(--font-space-grotesk)] text-xl font-semibold text-white">
                          {exp.role}
                        </h3>
                        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-[#c8d0ec]">
                          <span className="font-medium text-white">{exp.company}</span>
                          <span className="text-white/25">•</span>
                          <span className="text-[#98a4c7]">{exp.employmentType}</span>
                          <span className="text-white/25">•</span>
                          <span className="inline-flex items-center gap-1 text-[#98a4c7]">
                            <MapPin className="h-3.5 w-3.5 text-[#ff4d5a]" />
                            {exp.location}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col items-start font-mono text-xs sm:items-end">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-white">
                        <Calendar className="h-3.5 w-3.5 text-[#00e5ff]" />
                        {formatMonthYear(exp.startDate)} — {formatMonthYear(exp.endDate)}
                      </span>
                      <span className="mt-1.5 text-[11px] text-[#98a4c7]">
                        {computeDuration(exp.startDate, exp.endDate)}
                      </span>
                    </div>
                  </div>

                  <p className="mt-4 text-sm leading-relaxed text-[#b4bfde]">{exp.summary}</p>

                  {exp.highlights.length > 0 && (
                    <ul className="mt-4 space-y-2">
                      {exp.highlights.map((h, i) => (
                        <li
                          key={i}
                          className="flex items-start gap-2.5 text-sm text-[#d8ddf0]"
                        >
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#00f5a0]" />
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  {exp.techStack.length > 0 && (
                    <div className="mt-5 flex flex-wrap gap-2">
                      {exp.techStack.map((tech) => (
                        <span
                          key={tech}
                          className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 font-mono text-[11px] text-[#c8d0ec]"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ================= SECTION 5: PROJECTS SHOWCASE ================= */}
        <section id="projects" className="scroll-mt-24 py-20 lg:py-28">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
            <div>
              <div className="mb-2 font-mono text-xs uppercase tracking-[0.25em] text-[#ff4d5a]">
                05 // SELECTED WORK
              </div>
              <h2 className="font-[family-name:var(--font-space-grotesk)] text-3xl font-light tracking-tight text-white sm:text-5xl">
                Featured <span className="font-semibold">Projects</span>
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`rounded-full px-4 py-1.5 font-mono text-xs transition ${
                    selectedCategory === cat
                      ? "bg-[#ff4d5a] text-white shadow-[0_0_18px_rgba(255,77,90,0.45)]"
                      : "border border-white/12 bg-white/[0.03] text-[#a9b3cf] hover:border-white/30 hover:text-white"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {filteredProjects.map((project) => (
              <article
                key={project.id}
                className="group space-glass space-glass-hover flex flex-col overflow-hidden rounded-3xl"
              >
                <Link
                  href={`/projects/${project.slug}`}
                  className="relative block aspect-[16/10] w-full overflow-hidden bg-[#0b1121]"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={project.coverImage}
                    alt={project.title}
                    className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#060913] via-transparent to-transparent opacity-85" />

                  <div className="absolute top-4 right-4 left-4 flex items-center justify-between gap-2">
                    <span className="rounded-full border border-white/20 bg-black/55 px-3 py-1 font-mono text-[11px] text-white backdrop-blur-md">
                      {project.category}
                    </span>
                    <span className="rounded-full border border-[#00f5a0]/30 bg-black/60 px-3 py-1 font-mono text-[11px] text-[#00f5a0] backdrop-blur-md">
                      {project.status}
                    </span>
                  </div>

                  {/* Client Location + Dates Ribbon */}
                  <div className="absolute right-4 bottom-3 left-4 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-[#d8ddf0]">
                    <span className="inline-flex items-center gap-1.5">
                      <Building2 className="h-3.5 w-3.5 text-[#ff4d5a]" />
                      <span>
                        {project.clientName} • {project.clientCity}, {project.clientCountry}
                      </span>
                    </span>
                    <span className="inline-flex items-center gap-1 text-[#00e5ff]">
                      <Calendar className="h-3 w-3" />
                      {formatMonthYear(project.startDate)} – {formatMonthYear(project.endDate)}
                    </span>
                  </div>
                </Link>

                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <Link href={`/projects/${project.slug}`}>
                      <h3 className="font-[family-name:var(--font-space-grotesk)] text-2xl font-semibold text-white transition group-hover:text-[#ff4d5a]">
                        {project.title}
                      </h3>
                    </Link>
                    <p className="mt-2 text-sm leading-relaxed text-[#a9b3cf]">
                      {project.summary}
                    </p>

                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {project.techStack.slice(0, 5).map((t) => (
                        <span
                          key={t}
                          className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 font-mono text-[11px] text-[#c8d0ec]"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4">
                    <Link
                      href={`/projects/${project.slug}`}
                      className="inline-flex items-center gap-1.5 text-sm font-medium text-white transition hover:text-[#ff4d5a]"
                    >
                      <span>View Case Study</span>
                      <ArrowUpRight className="h-4 w-4 text-[#ff4d5a]" />
                    </Link>

                    <div className="flex items-center gap-2">
                      {project.repoUrl && (
                        <a
                          href={project.repoUrl}
                          target="_blank"
                          rel="noreferrer"
                          aria-label={`${project.title} GitHub`}
                          className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-[#c8d0ec] transition hover:border-white/30 hover:text-white"
                        >
                          <GithubIcon className="h-3.5 w-3.5" />
                        </a>
                      )}
                      {project.liveUrl && (
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noreferrer"
                          aria-label={`${project.title} Live Site`}
                          className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-[#c8d0ec] transition hover:border-[#00e5ff] hover:text-[#00e5ff]"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <div className="mt-10 text-center">
            <Link
              href="/projects"
              className="space-glass inline-flex items-center gap-2 rounded-full px-6 py-3 font-mono text-xs uppercase tracking-widest text-white transition hover:border-[#ff4d5a] hover:text-[#ff4d5a]"
            >
              <span>Browse All Projects Archive</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>

        {/* ================= SECTION 6: EDUCATION ================= */}
        <section id="education" className="scroll-mt-24 py-20 lg:py-28">
          <div className="mb-12">
            <div className="mb-2 font-mono text-xs uppercase tracking-[0.25em] text-[#ff9ef5]">
              06 // EDUCATION &amp; ACADEMIC CREDENTIALS
            </div>
            <h2 className="font-[family-name:var(--font-space-grotesk)] text-3xl font-light tracking-tight text-white sm:text-5xl">
              Academic <span className="font-semibold">Foundations</span>
            </h2>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {sortedEducation.map((edu) => (
              <Link
                key={edu.id}
                href={`/education/${edu.slug}`}
                className="group space-glass space-glass-hover flex flex-col justify-between rounded-3xl p-6 sm:p-8"
              >
                <div>
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-[#ff9ef5]/30 bg-[#ff9ef5]/10 text-[#ff9ef5]">
                      <GraduationCap className="h-5 w-5" />
                    </span>
                    <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 font-mono text-xs text-[#00e5ff]">
                      {formatMonthYear(edu.startDate)} — {formatMonthYear(edu.endDate)}
                    </span>
                  </div>

                  <h3 className="font-[family-name:var(--font-space-grotesk)] text-2xl font-semibold text-white transition group-hover:text-[#ff9ef5]">
                    {edu.degree}
                  </h3>
                  <p className="mt-1 text-sm font-medium text-[#d8ddf0]">
                    {edu.fieldOfStudy}
                  </p>
                  <p className="mt-1.5 flex items-center gap-1.5 font-mono text-xs text-[#98a4c7]">
                    <span>{edu.institution}</span>
                    <span>•</span>
                    <span>{edu.location}</span>
                  </p>

                  <p className="mt-4 text-sm leading-relaxed text-[#a9b3cf]">
                    {edu.summary}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4">
                  <span className="font-mono text-xs text-[#00f5a0]">{edu.grade}</span>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-white transition group-hover:text-[#ff9ef5]">
                    <span>Full Details</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* ================= SECTION 7: SKILLS & TECH STACK ================= */}
        <section id="skills" className="scroll-mt-24 py-20 lg:py-28">
          <div className="mb-12">
            <div className="mb-2 font-mono text-xs uppercase tracking-[0.25em] text-[#fff033]">
              07 // TECH CONSTELLATION
            </div>
            <h2 className="font-[family-name:var(--font-space-grotesk)] text-3xl font-light tracking-tight text-white sm:text-5xl">
              Skills &amp; <span className="font-semibold">Stack</span>
            </h2>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            {sortedSkills.map((cat) => (
              <div key={cat.id} className="space-glass rounded-3xl p-6">
                <div className="mb-5 flex items-center gap-2.5">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{
                      backgroundColor: cat.accentColor,
                      boxShadow: `0 0 12px ${cat.accentColor}`,
                    }}
                  />
                  <h3 className="font-[family-name:var(--font-space-grotesk)] text-lg font-semibold text-white">
                    {cat.name}
                  </h3>
                </div>

                <div className="space-y-4">
                  {cat.skills.map((sk) => (
                    <div key={sk.name}>
                      <div className="mb-1.5 flex items-center justify-between text-xs">
                        <span className="font-medium text-[#e2e8f8]">{sk.name}</span>
                        <span className="font-mono text-[#98a4c7]">{sk.level}%</span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                        <div
                          className="h-full rounded-full transition-all duration-700"
                          style={{
                            width: `${sk.level}%`,
                            backgroundColor: cat.accentColor,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ================= SECTION 8: CONTACT & COSMIC FOOTER (Ref #8 + Ref #1 Graffiti) ================= */}
        <section id="contact" className="scroll-mt-24 py-20 lg:py-28">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="relative flex flex-col justify-between lg:col-span-5">
              <div>
                <div className="mb-3 font-mono text-xs uppercase tracking-[0.25em] text-[#ff4d5a]">
                  08 // TRANSMIT SIGNAL
                </div>
                <h2 className="font-[family-name:var(--font-space-grotesk)] text-4xl leading-tight font-light tracking-tight text-white sm:text-5xl">
                  Let&apos;s build something
                  <br />
                  <span className="font-semibold text-[#ff4d5a]">out of this world.</span>
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-[#a9b3cf] sm:text-base">
                  Have a product, interactive web experience, or engineering challenge in mind?
                  Drop a signal below — it lands straight in my live Admin Inbox.
                </p>

                <div className="mt-8 space-y-3 font-mono text-xs text-[#d8ddf0]">
                  <a
                    href={`mailto:${profile.email}`}
                    className="flex items-center gap-3 transition hover:text-[#ff4d5a]"
                  >
                    <Mail className="h-4 w-4 text-[#ff4d5a]" />
                    <span>{profile.email}</span>
                  </a>
                  <div className="flex items-center gap-3 text-[#98a4c7]">
                    <MapPin className="h-4 w-4 text-[#00e5ff]" />
                    <span>{profile.location}</span>
                  </div>
                </div>

                {/* Colorful Pop Social Circles (Ref #5) */}
                <div className="mt-8 flex flex-wrap items-center gap-3">
                  {profile.socials.github && (
                    <a
                      href={profile.socials.github}
                      target="_blank"
                      rel="noreferrer"
                      aria-label="GitHub"
                      className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/[0.05] text-white transition hover:border-[#fff033] hover:bg-[#fff033]/20 hover:text-[#fff033]"
                    >
                      <GithubIcon className="h-4 w-4" />
                    </a>
                  )}
                  {profile.socials.linkedin && (
                    <a
                      href={profile.socials.linkedin}
                      target="_blank"
                      rel="noreferrer"
                      aria-label="LinkedIn"
                      className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/[0.05] text-white transition hover:border-[#00e5ff] hover:bg-[#00e5ff]/20 hover:text-[#00e5ff]"
                    >
                      <LinkedinIcon className="h-4 w-4" />
                    </a>
                  )}
                  {profile.socials.twitter && (
                    <a
                      href={profile.socials.twitter}
                      target="_blank"
                      rel="noreferrer"
                      aria-label="Twitter"
                      className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/[0.05] text-white transition hover:border-[#ff9ef5] hover:bg-[#ff9ef5]/20 hover:text-[#ff9ef5]"
                    >
                      <TwitterIcon className="h-4 w-4" />
                    </a>
                  )}
                </div>
              </div>

              {/* Street-Art X-Eyes Smiley Easter Egg (Ref #1) */}
              {settings.spaceFx.graffitiEasterEggsEnabled && (
                <div className="mt-10 flex items-center gap-4 opacity-45">
                  <XEyesSmileyGraffiti className="h-14 w-14 text-white" />
                  <WeLivedGraffiti className="h-14 w-28 text-white" />
                </div>
              )}
            </div>

            {/* Dynamic Contact Form */}
            <div className="space-glass rounded-3xl p-6 sm:p-8 lg:col-span-7">
              <form onSubmit={handleContactSubmit} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-[#98a4c7]">
                      Your Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={contactForm.name}
                      onChange={(e) =>
                        setContactForm((f) => ({ ...f, name: e.target.value }))
                      }
                      placeholder="Alex Mercer"
                      className="w-full rounded-xl border border-white/12 bg-white/[0.04] px-4 py-3 text-sm text-white placeholder:text-[#677394] focus:border-[#ff4d5a] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-[#98a4c7]">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      value={contactForm.email}
                      onChange={(e) =>
                        setContactForm((f) => ({ ...f, email: e.target.value }))
                      }
                      placeholder="alex@studio.io"
                      className="w-full rounded-xl border border-white/12 bg-white/[0.04] px-4 py-3 text-sm text-white placeholder:text-[#677394] focus:border-[#ff4d5a] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-[#98a4c7]">
                    Subject
                  </label>
                  <input
                    type="text"
                    value={contactForm.subject}
                    onChange={(e) =>
                      setContactForm((f) => ({ ...f, subject: e.target.value }))
                    }
                    placeholder="Project collaboration / Full-time opportunity"
                    className="w-full rounded-xl border border-white/12 bg-white/[0.04] px-4 py-3 text-sm text-white placeholder:text-[#677394] focus:border-[#ff4d5a] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-[#98a4c7]">
                    Message *
                  </label>
                  <textarea
                    required
                    rows={5}
                    value={contactForm.message}
                    onChange={(e) =>
                      setContactForm((f) => ({ ...f, message: e.target.value }))
                    }
                    placeholder="Tell me about your mission, timeline, and goals..."
                    className="w-full resize-none rounded-xl border border-white/12 bg-white/[0.04] px-4 py-3 text-sm text-white placeholder:text-[#677394] focus:border-[#ff4d5a] focus:outline-none"
                  />
                </div>

                {sentOk && (
                  <div className="rounded-xl border border-[#00f5a0]/40 bg-[#00f5a0]/10 px-4 py-3 text-xs text-[#00f5a0]">
                    Signal transmitted! Your message is now live in the Admin Inbox.
                  </div>
                )}

                {sendError && (
                  <div className="rounded-xl border border-[#ff4d5a]/40 bg-[#ff4d5a]/10 px-4 py-3 text-xs text-[#ff4d5a]">
                    {sendError}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={sending}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#ff4d5a] px-6 py-3.5 text-sm font-semibold text-white shadow-[0_10px_30px_-8px_rgba(255,77,90,0.6)] transition hover:bg-[#ff3646] disabled:opacity-60 sm:w-auto"
                >
                  <Send className="h-4 w-4" />
                  <span>{sending ? "Transmitting..." : "Send Signal"}</span>
                </button>
              </form>
            </div>
          </div>

          {/* Minimal Footer */}
          <footer className="mt-20 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-8 font-mono text-xs text-[#98a4c7]">
            <div>
              © {new Date().getFullYear()} {profile.fullName} • {settings.brandName}
            </div>
            <div className="flex items-center gap-5">
              <span>CYCLE #{visitorCount.toLocaleString()}</span>
              <Link href="/projects" className="transition hover:text-white">
                Archive
              </Link>
              <Link href="/admin" className="text-[#ff4d5a] transition hover:underline">
                Admin Panel →
              </Link>
            </div>
          </footer>
        </section>
      </main>
    </div>
  );
}
