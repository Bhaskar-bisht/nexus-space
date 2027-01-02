import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Briefcase,
  Building2,
  Calendar,
  Clock,
  ExternalLink,
  Globe,
  MapPin,
  Sparkles,
} from "lucide-react";
import { GithubIcon } from "@/components/ui/SocialIcons";
import { readPortfolioData } from "@/lib/store";
import { SpaceCanvas } from "@/components/space/SpaceCanvas";
import { ImageLightbox } from "@/components/portfolio/ImageLightbox";
import { computeDuration, formatMonthYear } from "@/lib/utils";

async function ProjectSingleContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await connection();
  const { slug } = await params;
  const data = await readPortfolioData();
  const sorted = [...data.projects].sort((a, b) => a.order - b.order);
  const idx = sorted.findIndex((p) => p.slug === slug);

  if (idx === -1) notFound();

  const project = sorted[idx];
  const prevProject = sorted[(idx - 1 + sorted.length) % sorted.length];
  const nextProject = sorted[(idx + 1) % sorted.length];

  return (
    <div className="relative min-h-screen">
      <SpaceCanvas fx={data.settings.spaceFx} />

      <header className="sticky top-0 z-30 border-b border-white/[0.06] bg-[#060913]/75 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link
            href="/projects"
            className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-[#c8d0ec] transition hover:text-[#ff4d5a]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>All Projects</span>
          </Link>
          <div className="flex items-center gap-3">
            {project.repoUrl && (
              <a
                href={project.repoUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-1.5 font-mono text-[11px] text-white transition hover:border-white/40"
              >
                <GithubIcon className="h-3.5 w-3.5" />
                <span>Code</span>
              </a>
            )}
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#ff4d5a] px-4 py-1.5 font-mono text-[11px] font-semibold text-white transition hover:bg-[#ff3646]"
              >
                <span>Live Preview</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        {/* Hero Title & Tags */}
        <div className="mb-8">
          <div className="mb-3 flex flex-wrap items-center gap-2.5 font-mono text-xs">
            <span className="rounded-full border border-[#ff4d5a]/40 bg-[#ff4d5a]/15 px-3 py-1 text-[#ff4d5a]">
              {project.category}
            </span>
            <span className="rounded-full border border-[#00f5a0]/35 bg-[#00f5a0]/10 px-3 py-1 text-[#00f5a0]">
              {project.status}
            </span>
            <span className="text-[#98a4c7]">
              {formatMonthYear(project.startDate)} — {formatMonthYear(project.endDate)}
            </span>
          </div>

          <h1 className="font-[family-name:var(--font-space-grotesk)] text-4xl font-semibold tracking-tight text-white sm:text-6xl">
            {project.title}
          </h1>
          <p className="mt-3 max-w-3xl text-base text-[#b4bfde] sm:text-xl">
            {project.tagline || project.summary}
          </p>
        </div>

        {/* Cover Image Banner */}
        <div className="space-glass mb-10 overflow-hidden rounded-3xl p-2">
          <div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl bg-[#0b1121]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={project.coverImage}
              alt={project.title}
              className="h-full w-full object-cover"
            />
          </div>
        </div>

        {/* NASA-Style Mission Telemetry Metadata Grid (Client, Location, Start/End Dates, Role) */}
        <section className="mb-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-glass rounded-2xl p-5">
            <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-[#98a4c7]">
              <Building2 className="h-3.5 w-3.5 text-[#ff4d5a]" />
              <span>Client</span>
            </div>
            <div className="mt-2 font-[family-name:var(--font-space-grotesk)] text-lg font-semibold text-white">
              {project.clientName}
            </div>
            <div className="mt-0.5 text-xs text-[#98a4c7]">{project.clientIndustry}</div>
          </div>

          <div className="space-glass rounded-2xl p-5">
            <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-[#98a4c7]">
              <MapPin className="h-3.5 w-3.5 text-[#00e5ff]" />
              <span>Client Location</span>
            </div>
            <div className="mt-2 font-[family-name:var(--font-space-grotesk)] text-lg font-semibold text-white">
              {project.clientCity}, {project.clientCountry}
            </div>
            <div className="mt-0.5 font-mono text-[11px] text-[#98a4c7]">
              {project.clientLat.toFixed(2)}°, {project.clientLng.toFixed(2)}°
            </div>
          </div>

          <div className="space-glass rounded-2xl p-5">
            <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-[#98a4c7]">
              <Calendar className="h-3.5 w-3.5 text-[#00f5a0]" />
              <span>Start &amp; End Date</span>
            </div>
            <div className="mt-2 font-[family-name:var(--font-space-grotesk)] text-base font-semibold text-white">
              {formatMonthYear(project.startDate)} → {formatMonthYear(project.endDate)}
            </div>
            <div className="mt-0.5 flex items-center gap-1 font-mono text-[11px] text-[#00f5a0]">
              <Clock className="h-3 w-3" />
              <span>Duration: {computeDuration(project.startDate, project.endDate)}</span>
            </div>
          </div>

          <div className="space-glass rounded-2xl p-5">
            <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-[#98a4c7]">
              <Briefcase className="h-3.5 w-3.5 text-[#ff9ef5]" />
              <span>My Role</span>
            </div>
            <div className="mt-2 font-[family-name:var(--font-space-grotesk)] text-base font-semibold text-white">
              {project.role}
            </div>
            <div className="mt-0.5 flex items-center gap-1 font-mono text-[11px] text-[#98a4c7]">
              <Globe className="h-3 w-3" />
              <span>{project.status}</span>
            </div>
          </div>
        </section>

        {/* Case Study Deep Dive */}
        <section className="mb-14 grid gap-6 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-8">
            <div className="space-glass rounded-3xl p-6 sm:p-8">
              <h2 className="mb-3 font-mono text-xs uppercase tracking-[0.25em] text-[#ff4d5a]">
                01 // Project Overview
              </h2>
              <p className="text-sm leading-relaxed text-[#d8ddf0] sm:text-base">
                {project.overview || project.summary}
              </p>
            </div>

            {project.challenge && (
              <div className="space-glass rounded-3xl p-6 sm:p-8">
                <h2 className="mb-3 font-mono text-xs uppercase tracking-[0.25em] text-[#00e5ff]">
                  02 // The Challenge
                </h2>
                <p className="text-sm leading-relaxed text-[#d8ddf0] sm:text-base">
                  {project.challenge}
                </p>
              </div>
            )}

            {project.solution && (
              <div className="space-glass rounded-3xl p-6 sm:p-8">
                <h2 className="mb-3 font-mono text-xs uppercase tracking-[0.25em] text-[#00f5a0]">
                  03 // Architecture &amp; Solution
                </h2>
                <p className="text-sm leading-relaxed text-[#d8ddf0] sm:text-base">
                  {project.solution}
                </p>
              </div>
            )}

            {project.outcome && (
              <div className="space-glass rounded-3xl border-[#00f5a0]/25 p-6 sm:p-8">
                <h2 className="mb-3 flex items-center gap-2 font-mono text-xs uppercase tracking-[0.25em] text-[#fff033]">
                  <Sparkles className="h-4 w-4" />
                  <span>04 // Impact &amp; Outcome</span>
                </h2>
                <p className="text-sm leading-relaxed text-white sm:text-base">
                  {project.outcome}
                </p>
              </div>
            )}
          </div>

          {/* Tech Stack Sidebar */}
          <aside className="space-y-6 lg:col-span-4">
            <div className="space-glass sticky top-24 rounded-3xl p-6">
              <h3 className="mb-4 font-mono text-xs uppercase tracking-[0.25em] text-[#98a4c7]">
                Tech Stack Used
              </h3>
              <div className="flex flex-wrap gap-2">
                {project.techStack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-full border border-white/15 bg-white/[0.05] px-3.5 py-1.5 font-mono text-xs text-white"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          </aside>
        </section>

        {/* Project Images Gallery with Lightbox */}
        {project.images && project.images.length > 0 && (
          <section className="mb-16">
            <div className="mb-6">
              <div className="mb-1 font-mono text-xs uppercase tracking-[0.25em] text-[#00e5ff]">
                VISUAL GALLERY // {project.images.length} SCREENSHOTS
              </div>
              <h2 className="font-[family-name:var(--font-space-grotesk)] text-2xl font-semibold text-white sm:text-3xl">
                Project Screenshots &amp; Captures
              </h2>
            </div>
            <ImageLightbox images={project.images} title={project.title} />
          </section>
        )}

        {/* Prev / Next Project Navigation */}
        {sorted.length > 1 && (
          <nav className="grid gap-4 border-t border-white/10 pt-10 sm:grid-cols-2">
            <Link
              href={`/projects/${prevProject.slug}`}
              className="space-glass space-glass-hover flex items-center gap-4 rounded-2xl p-5"
            >
              <ArrowLeft className="h-5 w-5 shrink-0 text-[#ff4d5a]" />
              <div>
                <div className="font-mono text-[10px] uppercase tracking-widest text-[#98a4c7]">
                  Previous Project
                </div>
                <div className="mt-0.5 font-[family-name:var(--font-space-grotesk)] text-base font-semibold text-white">
                  {prevProject.title}
                </div>
              </div>
            </Link>

            <Link
              href={`/projects/${nextProject.slug}`}
              className="space-glass space-glass-hover flex items-center justify-end gap-4 rounded-2xl p-5 text-right"
            >
              <div>
                <div className="font-mono text-[10px] uppercase tracking-widest text-[#98a4c7]">
                  Next Project
                </div>
                <div className="mt-0.5 font-[family-name:var(--font-space-grotesk)] text-base font-semibold text-white">
                  {nextProject.title}
                </div>
              </div>
              <ArrowRight className="h-5 w-5 shrink-0 text-[#ff4d5a]" />
            </Link>
          </nav>
        )}
      </main>
    </div>
  );
}

export default function ProjectSinglePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#060913] font-mono text-xs text-[#98a4c7]">
          Loading Project Case Study...
        </div>
      }
    >
      <ProjectSingleContent params={params} />
    </Suspense>
  );
}
