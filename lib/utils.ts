import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatMonthYear(value: string): string {
  if (!value) return "";
  if (value.toLowerCase() === "present") return "Present";
  const parts = value.split("-");
  if (parts.length < 2) return value;
  const year = Number(parts[0]);
  const month = Number(parts[1]);
  if (Number.isNaN(year) || Number.isNaN(month) || month < 1 || month > 12) {
    return value;
  }
  const date = new Date(year, month - 1, 1);
  return date.toLocaleDateString("en-US", { month: "short", year: "numeric" });
}

export function computeDuration(startDate: string, endDate: string): string {
  if (!startDate) return "";
  const [sy, sm] = startDate.split("-").map(Number);
  if (!sy || !sm) return "";
  let ey: number;
  let em: number;
  if (!endDate || endDate.toLowerCase() === "present") {
    const now = new Date();
    ey = now.getFullYear();
    em = now.getMonth() + 1;
  } else {
    const parts = endDate.split("-").map(Number);
    ey = parts[0];
    em = parts[1];
  }
  if (!ey || !em) return "";
  const totalMonths = Math.max(1, (ey - sy) * 12 + (em - sm) + 1);
  const years = Math.floor(totalMonths / 12);
  const months = totalMonths % 12;
  if (years > 0 && months > 0) return `${years}y ${months}m`;
  if (years > 0) return `${years} yr${years > 1 ? "s" : ""}`;
  return `${months} mo${months > 1 ? "s" : ""}`;
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
