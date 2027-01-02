import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Building2, Calendar, ExternalLink, Shield } from "lucide-react";
import { GithubIcon } from "@/components/ui/SocialIcons";
import { readPortfolioData } from "@/lib/store";
import { SpaceCanvas } from "@/components/space/SpaceCanvas";
import { computeDuration, formatMonthYear } from "@/lib/utils";

async function ProjectsArchiveContent() {
  await connection();
  const data = await readPortfolioData();
  const projects = [...data.projects].sort((a, b) => a.order - b.order);

  return (
    <div className="relative min-h-screen">
      <SpaceCanvas fx={data.settings.spaceFx} />

      <header className="sticky top-0 z-30 border-b border-white/[0.06] bg-[#060913]/75 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-[#c8d0ec] transition hover:text-[#ff4d5a]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to {data.settings.brandName}</span>
          </Link>
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-1.5 font-mono text-[11px] text-white transition hover:border-[#ff4d5a]"
          >
            <Shield className="h-3.5 w-3.5 text-[#ff4d5a]" />
            <span>Manage Projects</span>
          </Link>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="mb-12">
          <div className="mb-2 font-mono text-xs uppercase tracking-[0.25em] text-[#ff4d5a]">
            MISSION ARCHIVE // {projects.length} PROJECTS
          </div>
          <h1 className="font-[family-name:var(--font-space-grotesk)] text-4xl font-light text-white sm:text-6xl">
            All <span className="font-semibold">Projects</span>
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-[#98a4c7] sm:text-base">
            Complete catalog of shipped client products, interactive web experiences, and
            full-stack engineering case studies — dynamically managed from the Admin Panel.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {projects.map((project) => (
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
                <div className="absolute top-4 right-4 left-4 flex items-center justify-between">
                  <span className="rounded-full border border-white/20 bg-black/55 px-3 py-1 font-mono text-[11px] text-white backdrop-blur-md">
                    {project.category}
                  </span>
                  <span className="rounded-full border border-[#00f5a0]/35 bg-black/60 px-3 py-1 font-mono text-[11px] text-[#00f5a0]">
                    {project.status}
                  </span>
                </div>
              </Link>

              <div className="flex flex-1 flex-col justify-between p-6">
                <div>
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-[#98a4c7]">
                    <span className="inline-flex items-center gap-1.5 text-[#d8ddf0]">
                      <Building2 className="h-3.5 w-3.5 text-[#ff4d5a]" />
                      {project.clientName} ({project.clientCity}, {project.clientCountry})
                    </span>
                    <span className="inline-flex items-center gap-1 text-[#00e5ff]">
                      <Calendar className="h-3 w-3" />
                      {formatMonthYear(project.startDate)} – {formatMonthYear(project.endDate)} (
                      {computeDuration(project.startDate, project.endDate)})
                    </span>
                  </div>

                  <Link href={`/projects/${project.slug}`}>
                    <h2 className="font-[family-name:var(--font-space-grotesk)] text-2xl font-semibold text-white transition group-hover:text-[#ff4d5a]">
                      {project.title}
                    </h2>
                  </Link>
                  <p className="mt-2 text-sm leading-relaxed text-[#a9b3cf]">
                    {project.summary}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {project.techStack.map((t) => (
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
                    <span>Open Single Page</span>
                    <ArrowUpRight className="h-4 w-4 text-[#ff4d5a]" />
                  </Link>
                  <div className="flex items-center gap-2">
                    {project.repoUrl && (
                      <a
                        href={project.repoUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-[#c8d0ec] hover:text-white"
                      >
                        <GithubIcon className="h-3.5 w-3.5" />
                      </a>
                    )}
                    {project.liveUrl && (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-[#c8d0ec] hover:text-[#00e5ff]"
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
      </main>
    </div>
  );
}

export default function ProjectsArchivePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#060913] font-mono text-xs text-[#98a4c7]">
          Loading Projects Archive...
        </div>
      }
    >
      <ProjectsArchiveContent />
    </Suspense>
  );
}
