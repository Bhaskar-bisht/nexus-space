"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Eye, EyeOff, Lock, Mail, Shield, Sparkles } from "lucide-react";
import { Button, Card, Input, Label } from "@/components/ui/primitives";

export function AdminLogin({ brandName }: { brandName: string }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(json.error || "Invalid credentials");
      }
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-[#060913] px-4 py-12 text-[#f4f6fc]">
      {/* Subtle cosmic radial glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0"
        style={{
          background:
            "radial-gradient(circle at 50% 30%, rgba(255, 77, 90, 0.12), rgba(0, 229, 255, 0.05) 35%, transparent 70%)",
        }}
      />

      <div className="relative z-10 w-full max-w-md space-y-6">
        <div className="text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#ff4d5a]/40 bg-[#ff4d5a]/15 text-[#ff4d5a] shadow-[0_0_30px_rgba(255,77,90,0.3)]">
            <Shield className="h-7 w-7" />
          </div>
          <div className="font-mono text-[11px] uppercase tracking-[0.28em] text-[#00e5ff]">
            {brandName} // COMMAND ACCESS
          </div>
          <h1 className="mt-2 font-[family-name:var(--font-space-grotesk)] text-3xl font-semibold text-white">
            Admin Login
          </h1>
          <p className="mt-1.5 text-sm text-[#98a4c7]">
            Sign in to manage projects, experience, education, and space settings.
          </p>
        </div>

        <Card className="border-white/12 bg-[#0d1324]/95 p-6 sm:p-8">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="admin-email">Email / Username</Label>
              <div className="relative">
                <Mail className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#677394]" />
                <Input
                  id="admin-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="bhaskar@gmail.com"
                  className="pl-10"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="admin-password">Password</Label>
              <div className="relative">
                <Lock className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#677394]" />
                <Input
                  id="admin-password"
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="pr-10 pl-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute top-1/2 right-3 -translate-y-1/2 text-[#677394] hover:text-white"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="rounded-xl border border-[#ff4d5a]/40 bg-[#ff4d5a]/10 px-3.5 py-2.5 text-xs text-[#ff4d5a]">
                {error}
              </div>
            )}

            <Button type="submit" disabled={loading} className="w-full">
              <Sparkles className="h-4 w-4" />
              <span>{loading ? "Authenticating..." : "Sign In to Admin"}</span>
            </Button>
          </form>
        </Card>

        <div className="text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 font-mono text-xs text-[#98a4c7] transition hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Portfolio</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
