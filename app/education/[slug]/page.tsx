import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  ExternalLink,
  GraduationCap,
  MapPin,
  Sparkles,
} from "lucide-react";
import { readPortfolioData } from "@/lib/store";
import { SpaceCanvas } from "@/components/space/SpaceCanvas";
import { ImageLightbox } from "@/components/portfolio/ImageLightbox";
import { computeDuration, formatMonthYear } from "@/lib/utils";

async function EducationSingleContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await connection();
  const { slug } = await params;
  const data = await readPortfolioData();
  const sorted = [...data.education].sort((a, b) => a.order - b.order);
  const idx = sorted.findIndex((e) => e.slug === slug);

  if (idx === -1) notFound();

  const edu = sorted[idx];
  const prevEdu = sorted[(idx - 1 + sorted.length) % sorted.length];
  const nextEdu = sorted[(idx + 1) % sorted.length];

  return (
    <div className="relative min-h-screen">
      <SpaceCanvas fx={data.settings.spaceFx} />

      <header className="sticky top-0 z-30 border-b border-white/[0.06] bg-[#060913]/75 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link
            href="/#education"
            className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-[#c8d0ec] transition hover:text-[#ff9ef5]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Education</span>
          </Link>
          <span className="font-mono text-xs text-[#98a4c7]">
            {formatMonthYear(edu.startDate)} — {formatMonthYear(edu.endDate)}
          </span>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        {/* Hero Header */}
        <div className="space-glass mb-10 rounded-3xl p-6 sm:p-10">
          <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-[#ff9ef5]/35 bg-[#ff9ef5]/15 text-[#ff9ef5]">
            <GraduationCap className="h-6 w-6" />
          </div>

          <h1 className="font-[family-name:var(--font-space-grotesk)] text-3xl font-semibold text-white sm:text-5xl">
            {edu.degree}
          </h1>
          <p className="mt-2 text-lg text-[#ff9ef5] sm:text-xl">{edu.fieldOfStudy}</p>

          <div className="mt-5 flex flex-wrap items-center gap-4 font-mono text-xs text-[#c8d0ec]">
            <span className="inline-flex items-center gap-1.5">
              <BookOpen className="h-4 w-4 text-[#00e5ff]" />
              {edu.institution}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-4 w-4 text-[#ff4d5a]" />
              {edu.location}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-4 w-4 text-[#00f5a0]" />
              {formatMonthYear(edu.startDate)} – {formatMonthYear(edu.endDate)} (
              {computeDuration(edu.startDate, edu.endDate)})
            </span>
          </div>

          {edu.grade && (
            <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-[#00f5a0]/35 bg-[#00f5a0]/10 px-4 py-1.5 font-mono text-xs text-[#00f5a0]">
              <Award className="h-3.5 w-3.5" />
              <span>{edu.grade}</span>
            </div>
          )}

          <p className="mt-6 text-sm leading-relaxed text-[#d8ddf0] sm:text-base">
            {edu.overview || edu.summary}
          </p>
        </div>

        {/* Coursework & Achievements */}
        <div className="mb-10 grid gap-6 md:grid-cols-2">
          {edu.coursework.length > 0 && (
            <div className="space-glass rounded-3xl p-6">
              <h2 className="mb-4 font-mono text-xs uppercase tracking-[0.25em] text-[#00e5ff]">
                Core Coursework &amp; Modules
              </h2>
              <div className="flex flex-wrap gap-2">
                {edu.coursework.map((c) => (
                  <span
                    key={c}
                    className="rounded-full border border-white/12 bg-white/[0.04] px-3 py-1.5 font-mono text-xs text-[#e2e8f8]"
                  >
                    {c}
                  </span>
                ))}
              </div>
            </div>
          )}

          {edu.achievements.length > 0 && (
            <div className="space-glass rounded-3xl p-6">
              <h2 className="mb-4 font-mono text-xs uppercase tracking-[0.25em] text-[#00f5a0]">
                Honors &amp; Achievements
              </h2>
              <ul className="space-y-3">
                {edu.achievements.map((a, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-sm text-[#d8ddf0]">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#00f5a0]" />
                    <span>{a}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Academic Projects / Thesis */}
        {edu.academicProjects.length > 0 && (
          <section className="mb-10">
            <h2 className="mb-4 font-mono text-xs uppercase tracking-[0.25em] text-[#ff4d5a]">
              Academic Projects &amp; Research
            </h2>
            <div className="grid gap-4 md:grid-cols-2">
              {edu.academicProjects.map((ap, i) => (
                <div key={i} className="space-glass rounded-2xl p-6">
                  <div className="mb-2 flex items-center gap-2 font-[family-name:var(--font-space-grotesk)] text-lg font-semibold text-white">
                    <Sparkles className="h-4 w-4 text-[#fff033]" />
                    <span>{ap.title}</span>
                  </div>
                  <p className="text-sm leading-relaxed text-[#a9b3cf]">{ap.description}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Certificates */}
        {edu.certificates.length > 0 && (
          <section className="mb-12">
            <h2 className="mb-4 font-mono text-xs uppercase tracking-[0.25em] text-[#ff9ef5]">
              Certificates &amp; Credentials
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              {edu.certificates.map((cert, i) => (
                <div
                  key={i}
                  className="space-glass flex items-center justify-between rounded-2xl p-5"
                >
                  <div>
                    <div className="font-medium text-white">{cert.title}</div>
                    <div className="mt-1 font-mono text-xs text-[#98a4c7]">
                      {cert.issuer} • {formatMonthYear(cert.date)}
                    </div>
                  </div>
                  {cert.url && cert.url !== "#" && (
                    <a
                      href={cert.url}
                      target="_blank"
                      rel="noreferrer"
                      className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-white hover:border-[#ff9ef5]"
                    >
                      <ExternalLink className="h-4 w-4" />
                    </a>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Campus / Academic Images Gallery */}
        {edu.images && edu.images.length > 0 && (
          <section className="mb-14">
            <h2 className="mb-4 font-mono text-xs uppercase tracking-[0.25em] text-[#00e5ff]">
              Gallery &amp; Moments
            </h2>
            <ImageLightbox images={edu.images} title={edu.degree} />
          </section>
        )}

        {/* Prev / Next Education */}
        {sorted.length > 1 && (
          <nav className="grid gap-4 border-t border-white/10 pt-8 sm:grid-cols-2">
            <Link
              href={`/education/${prevEdu.slug}`}
              className="space-glass space-glass-hover flex items-center gap-3 rounded-2xl p-5"
            >
              <ArrowLeft className="h-4 w-4 text-[#ff9ef5]" />
              <div>
                <div className="font-mono text-[10px] uppercase text-[#98a4c7]">Previous</div>
                <div className="text-sm font-semibold text-white">{prevEdu.degree}</div>
              </div>
            </Link>
            <Link
              href={`/education/${nextEdu.slug}`}
              className="space-glass space-glass-hover flex items-center justify-end gap-3 rounded-2xl p-5 text-right"
            >
              <div>
                <div className="font-mono text-[10px] uppercase text-[#98a4c7]">Next</div>
                <div className="text-sm font-semibold text-white">{nextEdu.degree}</div>
              </div>
              <ArrowRight className="h-4 w-4 text-[#ff9ef5]" />
            </Link>
          </nav>
        )}
      </main>
    </div>
  );
}

export default function EducationSinglePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#060913] font-mono text-xs text-[#98a4c7]">
          Loading Education Record...
        </div>
      }
    >
      <EducationSingleContent params={params} />
    </Suspense>
  );
}
