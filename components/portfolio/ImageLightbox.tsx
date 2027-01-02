"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, X, ZoomIn } from "lucide-react";
import type { GalleryImage } from "@/lib/types";

interface ImageLightboxProps {
  images: GalleryImage[];
  title: string;
}

export function ImageLightbox({ images, title }: ImageLightboxProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  useEffect(() => {
    if (activeIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveIndex(null);
      if (e.key === "ArrowRight") {
        setActiveIndex((prev) => (prev === null ? null : (prev + 1) % images.length));
      }
      if (e.key === "ArrowLeft") {
        setActiveIndex((prev) =>
          prev === null ? null : (prev - 1 + images.length) % images.length
        );
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeIndex, images.length]);

  if (!images || images.length === 0) return null;

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {images.map((img, idx) => (
          <button
            key={`${img.url}-${idx}`}
            type="button"
            onClick={() => setActiveIndex(idx)}
            className="group space-glass space-glass-hover relative overflow-hidden rounded-2xl text-left"
          >
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#0b1121]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={img.url}
                alt={img.caption || `${title} screenshot ${idx + 1}`}
                className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 flex items-center justify-center bg-black/0 transition group-hover:bg-black/35">
                <span className="flex items-center gap-1.5 rounded-full border border-white/25 bg-black/60 px-3 py-1.5 font-mono text-[11px] text-white opacity-0 backdrop-blur-md transition group-hover:opacity-100">
                  <ZoomIn className="h-3.5 w-3.5" /> Inspect
                </span>
              </div>
            </div>
            {img.caption && (
              <p className="p-3.5 text-xs leading-relaxed text-[#a9b3cf]">
                {img.caption}
              </p>
            )}
          </button>
        ))}
      </div>

      {activeIndex !== null && images[activeIndex] && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/88 p-4 backdrop-blur-md"
          onClick={() => setActiveIndex(null)}
        >
          <div
            className="relative flex max-h-[90vh] w-full max-w-5xl flex-col items-center"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setActiveIndex(null)}
              aria-label="Close lightbox"
              className="absolute -top-12 right-0 flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition hover:bg-[#ff4d5a]"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="relative flex w-full items-center justify-center">
              {images.length > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    setActiveIndex((activeIndex - 1 + images.length) % images.length)
                  }
                  aria-label="Previous image"
                  className="absolute left-2 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-black/60 text-white transition hover:border-[#ff4d5a] hover:bg-[#ff4d5a]"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
              )}

              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={images[activeIndex].url}
                alt={images[activeIndex].caption || title}
                className="max-h-[75vh] w-auto rounded-2xl border border-white/15 object-contain shadow-2xl"
              />

              {images.length > 1 && (
                <button
                  type="button"
                  onClick={() => setActiveIndex((activeIndex + 1) % images.length)}
                  aria-label="Next image"
                  className="absolute right-2 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-black/60 text-white transition hover:border-[#ff4d5a] hover:bg-[#ff4d5a]"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              )}
            </div>

            <div className="mt-4 flex items-center justify-between gap-4 text-center">
              <p className="text-sm text-[#d8ddf0]">{images[activeIndex].caption}</p>
              <span className="font-mono text-xs text-[#98a4c7]">
                {activeIndex + 1} / {images.length}
              </span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
