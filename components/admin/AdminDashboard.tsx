"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Briefcase,
  Check,
  ExternalLink,
  FolderKanban,
  GraduationCap,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  Plus,
  Save,
  Search,
  Settings,
  Shield,
  Sparkles,
  Trash2,
  User,
  Wrench,
  X,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Button, Card, Input, Label, Switch, Textarea } from "@/components/ui/primitives";
import { formatMonthYear, slugify } from "@/lib/utils";
import type {
  EducationItem,
  ExperienceItem,
  PortfolioData,
  ProjectItem,
  SkillCategory,
} from "@/lib/types";

type AdminTab =
  | "dashboard"
  | "profile"
  | "projects"
  | "experience"
  | "education"
  | "skills"
  | "messages"
  | "settings"
  | "account";

const TRAFFIC_DATA = [
  { day: "Mon", visits: 320, stars: 840 },
  { day: "Tue", visits: 410, stars: 1120 },
  { day: "Wed", visits: 390, stars: 980 },
  { day: "Thu", visits: 520, stars: 1490 },
  { day: "Fri", visits: 610, stars: 1820 },
  { day: "Sat", visits: 540, stars: 1610 },
  { day: "Sun", visits: 685, stars: 2140 },
];

export function AdminDashboard({
  initialData,
  adminEmail,
}: {
  initialData: PortfolioData;
  adminEmail: string;
}) {
  const router = useRouter();
  const [data, setData] = useState<PortfolioData>(initialData);
  const [activeTab, setActiveTab] = useState<AdminTab>("dashboard");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [projectSearch, setProjectSearch] = useState("");
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);
  const [editingExpId, setEditingExpId] = useState<string | null>(null);
  const [editingEduId, setEditingEduId] = useState<string | null>(null);

  // Admin account update state
  const [currentAdminEmail, setCurrentAdminEmail] = useState(adminEmail);
  const [accountForm, setAccountForm] = useState({
    currentPassword: "",
    newEmail: adminEmail,
    newPassword: "",
    confirmPassword: "",
  });
  const [accountSaving, setAccountSaving] = useState(false);
  const [accountMsg, setAccountMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    router.refresh();
  };

  const handleAccountUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setAccountMsg(null);
    if (accountForm.newPassword && accountForm.newPassword !== accountForm.confirmPassword) {
      setAccountMsg({ type: "err", text: "New passwords do not match." });
      return;
    }
    setAccountSaving(true);
    try {
      const res = await fetch("/api/admin/account", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword: accountForm.currentPassword,
          newEmail: accountForm.newEmail,
          newPassword: accountForm.newPassword || undefined,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || "Update failed");
      setCurrentAdminEmail(json.email);
      setAccountForm((f) => ({
        ...f,
        currentPassword: "",
        newEmail: json.email,
        newPassword: "",
        confirmPassword: "",
      }));
      setAccountMsg({ type: "ok", text: "Admin credentials updated in database!" });
    } catch (err) {
      setAccountMsg({
        type: "err",
        text: err instanceof Error ? err.message : "Failed to update account",
      });
    } finally {
      setAccountSaving(false);
    }
  };

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const persistData = async (nextData: PortfolioData, label = "Changes saved live!") => {
    setSaving(true);
    try {
      const res = await fetch("/api/portfolio", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(nextData),
      });
      if (!res.ok) throw new Error("Save failed");
      const saved = (await res.json()) as PortfolioData;
      setData(saved);
      showToast(label);
    } catch {
      showToast("Error saving changes. Please retry.");
    } finally {
      setSaving(false);
    }
  };

  const unreadCount = useMemo(
    () => data.messages.filter((m) => !m.read).length,
    [data.messages]
  );

  const navItems: { id: AdminTab; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: "dashboard", label: "Dashboard", icon: <LayoutDashboard className="h-4 w-4" /> },
    { id: "profile", label: "Profile & About", icon: <User className="h-4 w-4" /> },
    {
      id: "projects",
      label: "Projects",
      icon: <FolderKanban className="h-4 w-4" />,
      badge: data.projects.length,
    },
    {
      id: "experience",
      label: "Experience & Work",
      icon: <Briefcase className="h-4 w-4" />,
      badge: data.experiences.length,
    },
    {
      id: "education",
      label: "Education",
      icon: <GraduationCap className="h-4 w-4" />,
      badge: data.education.length,
    },
    { id: "skills", label: "Skills & Stack", icon: <Wrench className="h-4 w-4" /> },
    {
      id: "messages",
      label: "Messages Inbox",
      icon: <Inbox className="h-4 w-4" />,
      badge: unreadCount > 0 ? unreadCount : undefined,
    },
    { id: "settings", label: "Space FX & Settings", icon: <Settings className="h-4 w-4" /> },
    { id: "account", label: "Admin Account", icon: <Shield className="h-4 w-4" /> },
  ];

  // Helper: Add new Project
  const handleAddProject = () => {
    const newProj: ProjectItem = {
      id: `proj-${Date.now()}`,
      slug: `new-project-${Date.now().toString().slice(-4)}`,
      title: "Untitled Space Project",
      tagline: "Short impactful tagline",
      summary: "Brief project summary displayed on cards.",
      overview: "Detailed project overview for the single page.",
      challenge: "",
      solution: "",
      outcome: "",
      category: "Full-Stack",
      role: "Lead Engineer",
      status: "Completed",
      startDate: "2026-01",
      endDate: "2026-06",
      clientName: "Client Name",
      clientCity: "London",
      clientCountry: "United Kingdom",
      clientLat: 51.5074,
      clientLng: -0.1278,
      clientIndustry: "Technology",
      coverImage:
        "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1400&q=80",
      images: [
        {
          url: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1400&q=80",
          caption: "Main preview screen",
        },
      ],
      techStack: ["Next.js", "TypeScript", "Tailwind CSS"],
      liveUrl: "",
      repoUrl: "",
      featured: true,
      order: data.projects.length + 1,
    };
    setData((d) => ({ ...d, projects: [newProj, ...d.projects] }));
    setEditingProjectId(newProj.id);
  };

  const handleAddExperience = () => {
    const newExp: ExperienceItem = {
      id: `exp-${Date.now()}`,
      company: "New Company",
      role: "Software Engineer",
      employmentType: "Full-Time",
      location: "Remote",
      startDate: "2025-01",
      endDate: "Present",
      current: true,
      summary: "Key role summary...",
      highlights: ["Delivered key architectural improvements."],
      techStack: ["Next.js", "TypeScript"],
      logoInitials: "NC",
      accentColor: "#00e5ff",
      order: data.experiences.length + 1,
    };
    setData((d) => ({ ...d, experiences: [newExp, ...d.experiences] }));
    setEditingExpId(newExp.id);
  };

  const handleAddEducation = () => {
    const newEdu: EducationItem = {
      id: `edu-${Date.now()}`,
      slug: `education-${Date.now().toString().slice(-4)}`,
      degree: "New Degree / Certification",
      fieldOfStudy: "Computer Science",
      institution: "University / Institute",
      location: "India",
      startDate: "2022-08",
      endDate: "2026-05",
      grade: "Distinction",
      summary: "Short education summary.",
      overview: "Full details shown on the Education Single Page.",
      coursework: ["Algorithms", "Web Engineering"],
      academicProjects: [],
      achievements: [],
      certificates: [],
      images: [],
      order: data.education.length + 1,
    };
    setData((d) => ({ ...d, education: [newEdu, ...d.education] }));
    setEditingEduId(newEdu.id);
  };

  const handleAddSkillCategory = () => {
    const newCat: SkillCategory = {
      id: `skill-cat-${Date.now()}`,
      name: "New Category",
      accentColor: "#00e5ff",
      order: data.skills.length + 1,
      skills: [{ name: "New Skill", level: 85 }],
    };
    setData((d) => ({ ...d, skills: [...d.skills, newCat] }));
  };

  const filteredProjects = data.projects.filter(
    (p) =>
      p.title.toLowerCase().includes(projectSearch.toLowerCase()) ||
      p.clientName.toLowerCase().includes(projectSearch.toLowerCase()) ||
      p.clientCountry.toLowerCase().includes(projectSearch.toLowerCase())
  );

  const editingProject = data.projects.find((p) => p.id === editingProjectId) ?? null;
  const editingExp = data.experiences.find((e) => e.id === editingExpId) ?? null;
  const editingEdu = data.education.find((e) => e.id === editingEduId) ?? null;

  return (
    <div className="flex min-h-screen bg-[#060913] text-[#f4f6fc]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-white/10 bg-[#090e1c] lg:flex">
        <div className="flex h-16 items-center justify-between border-b border-white/10 px-5">
          <div>
            <div className="font-[family-name:var(--font-space-grotesk)] text-sm font-bold tracking-wider text-white">
              {data.settings.brandName}
            </div>
            <div className="font-mono text-[10px] uppercase tracking-widest text-[#ff4d5a]">
              Admin Command
            </div>
          </div>
          <Sparkles className="h-4 w-4 text-[#ff4d5a]" />
        </div>

        <nav className="flex-1 space-y-1 p-3">
          {navItems.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                  active
                    ? "bg-[#ff4d5a]/15 text-white ring-1 ring-[#ff4d5a]/40"
                    : "text-[#98a4c7] hover:bg-white/[0.04] hover:text-white"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <span className={active ? "text-[#ff4d5a]" : ""}>{item.icon}</span>
                  <span>{item.label}</span>
                </span>
                {item.badge !== undefined && (
                  <span className="rounded-full bg-white/10 px-2 py-0.5 font-mono text-[10px] text-white">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="space-y-2 border-t border-white/10 p-4">
          <div className="truncate px-1 font-mono text-[10px] text-[#98a4c7]">
            Signed in: <span className="text-white">{currentAdminEmail}</span>
          </div>
          <Link
            href="/"
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/12 bg-white/[0.04] px-3 py-2.5 font-mono text-xs text-white transition hover:border-[#00e5ff] hover:text-[#00e5ff]"
          >
            <span>View Live Portfolio</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-500/25 bg-red-500/10 px-3 py-2 font-mono text-xs text-red-300 transition hover:bg-red-500/20"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Mobile Drawer Sidebar */}
      {mobileNavOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileNavOpen(false)}
        >
          <aside
            className="flex h-full w-72 flex-col border-r border-white/10 bg-[#090e1c] p-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <span className="font-[family-name:var(--font-space-grotesk)] font-bold text-white">
                {data.settings.brandName} Admin
              </span>
              <button type="button" onClick={() => setMobileNavOpen(false)}>
                <X className="h-5 w-5 text-[#98a4c7]" />
              </button>
            </div>
            <nav className="flex-1 space-y-1">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.id);
                    setMobileNavOpen(false);
                  }}
                  className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm ${
                    activeTab === item.id
                      ? "bg-[#ff4d5a]/15 text-white"
                      : "text-[#98a4c7]"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    {item.icon}
                    <span>{item.label}</span>
                  </span>
                  {item.badge !== undefined && (
                    <span className="rounded-full bg-white/10 px-2 py-0.5 font-mono text-[10px]">
                      {item.badge}
                    </span>
                  )}
                </button>
              ))}
            </nav>
            <Link
              href="/"
              className="mt-4 flex items-center justify-center gap-2 rounded-xl border border-white/15 py-2.5 font-mono text-xs text-white"
            >
              <span>View Live Site</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          </aside>
        </div>
      )}

      {/* Main Workspace */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Action Bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-white/10 bg-[#060913]/90 px-4 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/12 lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <h1 className="font-[family-name:var(--font-space-grotesk)] text-lg font-semibold capitalize text-white">
              {navItems.find((n) => n.id === activeTab)?.label}
            </h1>
          </div>

          <div className="flex items-center gap-2.5">
            {toast && (
              <span className="hidden items-center gap-1.5 rounded-full border border-[#00f5a0]/40 bg-[#00f5a0]/15 px-3 py-1 font-mono text-xs text-[#00f5a0] sm:inline-flex">
                <Check className="h-3.5 w-3.5" />
                {toast}
              </span>
            )}
            <Button
              type="button"
              disabled={saving}
              onClick={() => persistData(data, "All dynamic changes published!")}
            >
              <Save className="h-4 w-4" />
              <span>{saving ? "Saving..." : "Save & Publish"}</span>
            </Button>
          </div>
        </header>

        {/* Tab Body */}
        <main className="mx-auto w-full max-w-6xl flex-1 p-4 sm:p-6 lg:p-8">
          {/* ================= 1. DASHBOARD OVERVIEW ================= */}
          {activeTab === "dashboard" && (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <Card>
                  <div className="font-mono text-[11px] uppercase text-[#98a4c7]">
                    Total Visits
                  </div>
                  <div className="mt-2 font-[family-name:var(--font-space-grotesk)] text-3xl font-bold text-white">
                    {data.settings.visitorCount.toLocaleString()}
                  </div>
                  <div className="mt-1 font-mono text-xs text-[#00f5a0]">Live Counter</div>
                </Card>
                <Card>
                  <div className="font-mono text-[11px] uppercase text-[#98a4c7]">
                    Projects Published
                  </div>
                  <div className="mt-2 font-[family-name:var(--font-space-grotesk)] text-3xl font-bold text-[#ff4d5a]">
                    {data.projects.length}
                  </div>
                  <div className="mt-1 font-mono text-xs text-[#98a4c7]">
                    With client &amp; date metadata
                  </div>
                </Card>
                <Card>
                  <div className="font-mono text-[11px] uppercase text-[#98a4c7]">
                    Experience &amp; Education
                  </div>
                  <div className="mt-2 font-[family-name:var(--font-space-grotesk)] text-3xl font-bold text-[#00e5ff]">
                    {data.experiences.length} / {data.education.length}
                  </div>
                  <div className="mt-1 font-mono text-xs text-[#98a4c7]">
                    Work &amp; Academic records
                  </div>
                </Card>
                <Card>
                  <div className="font-mono text-[11px] uppercase text-[#98a4c7]">
                    Unread Messages
                  </div>
                  <div className="mt-2 font-[family-name:var(--font-space-grotesk)] text-3xl font-bold text-[#ff9ef5]">
                    {unreadCount}
                  </div>
                  <div className="mt-1 font-mono text-xs text-[#98a4c7]">
                    {data.messages.length} total signals
                  </div>
                </Card>
              </div>

              <div className="grid gap-6 lg:grid-cols-12">
                <Card className="lg:col-span-8">
                  <div className="mb-4 flex items-center justify-between">
                    <div>
                      <h2 className="font-[family-name:var(--font-space-grotesk)] text-base font-semibold text-white">
                        Weekly Visits &amp; Starfall Interactions
                      </h2>
                      <p className="font-mono text-xs text-[#98a4c7]">
                        Portfolio traffic telemetry overview
                      </p>
                    </div>
                  </div>
                  <div className="h-[260px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={TRAFFIC_DATA}>
                        <defs>
                          <linearGradient id="visitsGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#ff4d5a" stopOpacity={0.45} />
                            <stop offset="95%" stopColor="#ff4d5a" stopOpacity={0} />
                          </linearGradient>
                          <linearGradient id="starsGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#00e5ff" stopOpacity={0.35} />
                            <stop offset="95%" stopColor="#00e5ff" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                        <XAxis dataKey="day" stroke="#98a4c7" fontSize={12} />
                        <YAxis stroke="#98a4c7" fontSize={12} />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: "#0b1121",
                            border: "1px solid rgba(255,255,255,0.12)",
                            borderRadius: "12px",
                          }}
                        />
                        <Area
                          type="monotone"
                          dataKey="stars"
                          stroke="#00e5ff"
                          fill="url(#starsGrad)"
                          strokeWidth={2}
                        />
                        <Area
                          type="monotone"
                          dataKey="visits"
                          stroke="#ff4d5a"
                          fill="url(#visitsGrad)"
                          strokeWidth={2}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </Card>

                <Card className="flex flex-col justify-between lg:col-span-4">
                  <div>
                    <h2 className="mb-3 font-[family-name:var(--font-space-grotesk)] text-base font-semibold text-white">
                      Recent Inbox Signals
                    </h2>
                    <div className="space-y-3">
                      {data.messages.slice(0, 4).map((msg) => (
                        <div
                          key={msg.id}
                          className="rounded-xl border border-white/10 bg-white/[0.02] p-3"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-white">{msg.name}</span>
                            {!msg.read && (
                              <span className="h-2 w-2 rounded-full bg-[#ff4d5a]" />
                            )}
                          </div>
                          <div className="mt-0.5 truncate text-xs text-[#98a4c7]">
                            {msg.subject}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  <Button
                    type="button"
                    variant="secondary"
                    className="mt-4 w-full"
                    onClick={() => setActiveTab("messages")}
                  >
                    Open Full Inbox
                  </Button>
                </Card>
              </div>
            </div>
          )}

          {/* ================= 2. PROFILE & ABOUT MANAGER ================= */}
          {activeTab === "profile" && (
            <div className="space-y-6">
              <Card className="space-y-4">
                <h2 className="font-[family-name:var(--font-space-grotesk)] text-base font-semibold text-white">
                  Hero &amp; Identity
                </h2>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <div>
                    <Label>Full Name</Label>
                    <Input
                      value={data.profile.fullName}
                      onChange={(e) =>
                        setData((d) => ({
                          ...d,
                          profile: { ...d.profile, fullName: e.target.value },
                        }))
                      }
                    />
                  </div>
                  <div>
                    <Label>Hero Big Text Line 1</Label>
                    <Input
                      value={data.profile.displayLine1}
                      onChange={(e) =>
                        setData((d) => ({
                          ...d,
                          profile: { ...d.profile, displayLine1: e.target.value },
                        }))
                      }
                    />
                  </div>
                  <div>
                    <Label>Hero Big Text Line 2</Label>
                    <Input
                      value={data.profile.displayLine2}
                      onChange={(e) =>
                        setData((d) => ({
                          ...d,
                          profile: { ...d.profile, displayLine2: e.target.value },
                        }))
                      }
                    />
                  </div>
                  <div>
                    <Label>Primary Role</Label>
                    <Input
                      value={data.profile.role}
                      onChange={(e) =>
                        setData((d) => ({
                          ...d,
                          profile: { ...d.profile, role: e.target.value },
                        }))
                      }
                    />
                  </div>
                  <div>
                    <Label>Secondary Role / Sub-Role</Label>
                    <Input
                      value={data.profile.subRole}
                      onChange={(e) =>
                        setData((d) => ({
                          ...d,
                          profile: { ...d.profile, subRole: e.target.value },
                        }))
                      }
                    />
                  </div>
                  <div>
                    <Label>Location</Label>
                    <Input
                      value={data.profile.location}
                      onChange={(e) =>
                        setData((d) => ({
                          ...d,
                          profile: { ...d.profile, location: e.target.value },
                        }))
                      }
                    />
                  </div>
                  <div>
                    <Label>Email</Label>
                    <Input
                      value={data.profile.email}
                      onChange={(e) =>
                        setData((d) => ({
                          ...d,
                          profile: { ...d.profile, email: e.target.value },
                        }))
                      }
                    />
                  </div>
                  <div>
                    <Label>Avatar Image URL</Label>
                    <Input
                      value={data.profile.avatarUrl}
                      onChange={(e) =>
                        setData((d) => ({
                          ...d,
                          profile: { ...d.profile, avatarUrl: e.target.value },
                        }))
                      }
                    />
                  </div>
                  <div>
                    <Label>Resume PDF URL</Label>
                    <Input
                      value={data.profile.resumeUrl}
                      onChange={(e) =>
                        setData((d) => ({
                          ...d,
                          profile: { ...d.profile, resumeUrl: e.target.value },
                        }))
                      }
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <Label>Short Bio (Hero)</Label>
                    <Textarea
                      value={data.profile.shortBio}
                      onChange={(e) =>
                        setData((d) => ({
                          ...d,
                          profile: { ...d.profile, shortBio: e.target.value },
                        }))
                      }
                    />
                  </div>
                  <div>
                    <Label>Long Bio (About Section)</Label>
                    <Textarea
                      value={data.profile.longBio}
                      onChange={(e) =>
                        setData((d) => ({
                          ...d,
                          profile: { ...d.profile, longBio: e.target.value },
                        }))
                      }
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <Label>Years Experience Stat</Label>
                    <Input
                      value={data.profile.yearsExperience}
                      onChange={(e) =>
                        setData((d) => ({
                          ...d,
                          profile: { ...d.profile, yearsExperience: e.target.value },
                        }))
                      }
                    />
                  </div>
                  <div>
                    <Label>Projects Delivered Stat</Label>
                    <Input
                      value={data.profile.projectsDelivered}
                      onChange={(e) =>
                        setData((d) => ({
                          ...d,
                          profile: { ...d.profile, projectsDelivered: e.target.value },
                        }))
                      }
                    />
                  </div>
                  <div>
                    <Label>Countries Served Stat</Label>
                    <Input
                      value={data.profile.countriesServed}
                      onChange={(e) =>
                        setData((d) => ({
                          ...d,
                          profile: { ...d.profile, countriesServed: e.target.value },
                        }))
                      }
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-white/10 bg-white/[0.02] p-4">
                  <div className="flex items-center gap-3">
                    <Switch
                      checked={data.profile.available}
                      onCheckedChange={(checked) =>
                        setData((d) => ({
                          ...d,
                          profile: { ...d.profile, available: checked },
                        }))
                      }
                    />
                    <span className="text-sm text-white">Show Availability Status Pill</span>
                  </div>
                  <Input
                    className="max-w-md"
                    value={data.profile.availabilityText}
                    onChange={(e) =>
                      setData((d) => ({
                        ...d,
                        profile: { ...d.profile, availabilityText: e.target.value },
                      }))
                    }
                  />
                </div>
              </Card>

              {/* What I Do Capabilities */}
              <Card className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-[family-name:var(--font-space-grotesk)] text-base font-semibold text-white">
                    What I Do (Capabilities — No Pricing)
                  </h2>
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    onClick={() =>
                      setData((d) => ({
                        ...d,
                        profile: {
                          ...d.profile,
                          capabilities: [
                            ...d.profile.capabilities,
                            {
                              id: `cap-${Date.now()}`,
                              title: "New Capability",
                              description: "Describe what you build...",
                              icon: "Sparkles",
                              accentColor: "#00e5ff",
                            },
                          ],
                        },
                      }))
                    }
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Card
                  </Button>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  {data.profile.capabilities.map((cap, idx) => (
                    <div
                      key={cap.id}
                      className="space-y-3 rounded-xl border border-white/10 bg-white/[0.02] p-4"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <Input
                          value={cap.title}
                          onChange={(e) => {
                            const next = [...data.profile.capabilities];
                            next[idx] = { ...cap, title: e.target.value };
                            setData((d) => ({
                              ...d,
                              profile: { ...d.profile, capabilities: next },
                            }));
                          }}
                        />
                        <Button
                          type="button"
                          size="icon"
                          variant="destructive"
                          onClick={() =>
                            setData((d) => ({
                              ...d,
                              profile: {
                                ...d.profile,
                                capabilities: d.profile.capabilities.filter(
                                  (c) => c.id !== cap.id
                                ),
                              },
                            }))
                          }
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                      <Textarea
                        value={cap.description}
                        onChange={(e) => {
                          const next = [...data.profile.capabilities];
                          next[idx] = { ...cap, description: e.target.value };
                          setData((d) => ({
                            ...d,
                            profile: { ...d.profile, capabilities: next },
                          }));
                        }}
                      />
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          )}

          {/* ================= 3. PROJECTS MANAGER (CLIENT, DATES, MULTI-IMAGES) ================= */}
          {activeTab === "projects" && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="relative w-full max-w-sm">
                  <Search className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#677394]" />
                  <Input
                    className="pl-10"
                    placeholder="Search project, client, country..."
                    value={projectSearch}
                    onChange={(e) => setProjectSearch(e.target.value)}
                  />
                </div>
                <Button type="button" onClick={handleAddProject}>
                  <Plus className="h-4 w-4" /> New Project
                </Button>
              </div>

              {editingProject ? (
                <Card className="space-y-5">
                  <div className="flex items-center justify-between border-b border-white/10 pb-4">
                    <h2 className="font-[family-name:var(--font-space-grotesk)] text-lg font-semibold text-white">
                      Editing: {editingProject.title}
                    </h2>
                    <div className="flex items-center gap-2">
                      <Link
                        href={`/projects/${editingProject.slug}`}
                        target="_blank"
                        className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-3 py-1.5 font-mono text-xs text-[#00e5ff]"
                      >
                        Preview <ExternalLink className="h-3 w-3" />
                      </Link>
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        onClick={() => setEditingProjectId(null)}
                      >
                        Done Editing
                      </Button>
                    </div>
                  </div>

                  {(() => {
                    const updateProj = (patch: Partial<ProjectItem>) => {
                      setData((d) => ({
                        ...d,
                        projects: d.projects.map((p) =>
                          p.id === editingProject.id ? { ...p, ...patch } : p
                        ),
                      }));
                    };

                    return (
                      <>
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                          <div>
                            <Label>Project Title</Label>
                            <Input
                              value={editingProject.title}
                              onChange={(e) =>
                                updateProj({
                                  title: e.target.value,
                                  slug: slugify(e.target.value) || editingProject.slug,
                                })
                              }
                            />
                          </div>
                          <div>
                            <Label>URL Slug</Label>
                            <Input
                              value={editingProject.slug}
                              onChange={(e) => updateProj({ slug: slugify(e.target.value) })}
                            />
                          </div>
                          <div>
                            <Label>Category</Label>
                            <Input
                              value={editingProject.category}
                              onChange={(e) => updateProj({ category: e.target.value })}
                            />
                          </div>
                          <div>
                            <Label>Start Date (YYYY-MM)</Label>
                            <Input
                              placeholder="2025-02"
                              value={editingProject.startDate}
                              onChange={(e) => updateProj({ startDate: e.target.value })}
                            />
                          </div>
                          <div>
                            <Label>End Date (YYYY-MM or Present)</Label>
                            <Input
                              placeholder="2025-09 or Present"
                              value={editingProject.endDate}
                              onChange={(e) => updateProj({ endDate: e.target.value })}
                            />
                          </div>
                          <div>
                            <Label>My Role</Label>
                            <Input
                              value={editingProject.role}
                              onChange={(e) => updateProj({ role: e.target.value })}
                            />
                          </div>
                        </div>

                        {/* Client Details & 3D Earth Coordinates */}
                        <div className="rounded-2xl border border-[#ff4d5a]/25 bg-[#ff4d5a]/[0.04] p-4">
                          <div className="mb-3 font-mono text-xs uppercase tracking-widest text-[#ff4d5a]">
                            Client Metadata &amp; 3D Earth Pin Location
                          </div>
                          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            <div>
                              <Label>Client Name</Label>
                              <Input
                                value={editingProject.clientName}
                                onChange={(e) => updateProj({ clientName: e.target.value })}
                              />
                            </div>
                            <div>
                              <Label>Client City</Label>
                              <Input
                                value={editingProject.clientCity}
                                onChange={(e) => updateProj({ clientCity: e.target.value })}
                              />
                            </div>
                            <div>
                              <Label>Client Country</Label>
                              <Input
                                value={editingProject.clientCountry}
                                onChange={(e) => updateProj({ clientCountry: e.target.value })}
                              />
                            </div>
                            <div>
                              <Label>Client Industry</Label>
                              <Input
                                value={editingProject.clientIndustry}
                                onChange={(e) => updateProj({ clientIndustry: e.target.value })}
                              />
                            </div>
                            <div>
                              <Label>Latitude (for 3D Earth)</Label>
                              <Input
                                type="number"
                                step="0.01"
                                value={editingProject.clientLat}
                                onChange={(e) =>
                                  updateProj({ clientLat: Number(e.target.value) || 0 })
                                }
                              />
                            </div>
                            <div>
                              <Label>Longitude (for 3D Earth)</Label>
                              <Input
                                type="number"
                                step="0.01"
                                value={editingProject.clientLng}
                                onChange={(e) =>
                                  updateProj({ clientLng: Number(e.target.value) || 0 })
                                }
                              />
                            </div>
                          </div>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                          <div>
                            <Label>Cover Image URL</Label>
                            <Input
                              value={editingProject.coverImage}
                              onChange={(e) => updateProj({ coverImage: e.target.value })}
                            />
                          </div>
                          <div>
                            <Label>Tech Stack (comma separated)</Label>
                            <Input
                              value={editingProject.techStack.join(", ")}
                              onChange={(e) =>
                                updateProj({
                                  techStack: e.target.value
                                    .split(",")
                                    .map((s) => s.trim())
                                    .filter(Boolean),
                                })
                              }
                            />
                          </div>
                          <div>
                            <Label>Live URL</Label>
                            <Input
                              value={editingProject.liveUrl}
                              onChange={(e) => updateProj({ liveUrl: e.target.value })}
                            />
                          </div>
                          <div>
                            <Label>GitHub / Repo URL</Label>
                            <Input
                              value={editingProject.repoUrl}
                              onChange={(e) => updateProj({ repoUrl: e.target.value })}
                            />
                          </div>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                          <div>
                            <Label>Short Summary</Label>
                            <Textarea
                              value={editingProject.summary}
                              onChange={(e) => updateProj({ summary: e.target.value })}
                            />
                          </div>
                          <div>
                            <Label>Overview (Single Page)</Label>
                            <Textarea
                              value={editingProject.overview}
                              onChange={(e) => updateProj({ overview: e.target.value })}
                            />
                          </div>
                          <div>
                            <Label>Challenge</Label>
                            <Textarea
                              value={editingProject.challenge}
                              onChange={(e) => updateProj({ challenge: e.target.value })}
                            />
                          </div>
                          <div>
                            <Label>Solution &amp; Outcome</Label>
                            <Textarea
                              value={editingProject.solution}
                              onChange={(e) => updateProj({ solution: e.target.value })}
                            />
                          </div>
                        </div>

                        {/* Multi-Image Project Gallery Editor */}
                        <div className="space-y-3 rounded-2xl border border-white/10 bg-white/[0.02] p-4">
                          <div className="flex items-center justify-between">
                            <Label className="mb-0">
                              Project Images Gallery ({editingProject.images.length})
                            </Label>
                            <Button
                              type="button"
                              size="sm"
                              variant="secondary"
                              onClick={() =>
                                updateProj({
                                  images: [
                                    ...editingProject.images,
                                    { url: "", caption: "" },
                                  ],
                                })
                              }
                            >
                              <Plus className="h-3.5 w-3.5" /> Add Image
                            </Button>
                          </div>
                          {editingProject.images.map((img, i) => (
                            <div key={i} className="grid gap-2 sm:grid-cols-12">
                              <Input
                                className="sm:col-span-6"
                                placeholder="Image URL"
                                value={img.url}
                                onChange={(e) => {
                                  const next = [...editingProject.images];
                                  next[i] = { ...img, url: e.target.value };
                                  updateProj({ images: next });
                                }}
                              />
                              <Input
                                className="sm:col-span-5"
                                placeholder="Caption"
                                value={img.caption}
                                onChange={(e) => {
                                  const next = [...editingProject.images];
                                  next[i] = { ...img, caption: e.target.value };
                                  updateProj({ images: next });
                                }}
                              />
                              <Button
                                type="button"
                                size="icon"
                                variant="destructive"
                                onClick={() =>
                                  updateProj({
                                    images: editingProject.images.filter(
                                      (_, idx) => idx !== i
                                    ),
                                  })
                                }
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          ))}
                        </div>
                      </>
                    );
                  })()}
                </Card>
              ) : (
                <div className="grid gap-4 md:grid-cols-2">
                  {filteredProjects.map((proj) => (
                    <Card key={proj.id} className="flex flex-col justify-between gap-4">
                      <div className="flex gap-4">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={proj.coverImage}
                          alt={proj.title}
                          className="h-20 w-28 shrink-0 rounded-xl border border-white/10 object-cover"
                        />
                        <div className="min-w-0">
                          <div className="truncate font-[family-name:var(--font-space-grotesk)] text-base font-semibold text-white">
                            {proj.title}
                          </div>
                          <div className="mt-0.5 truncate font-mono text-xs text-[#ff4d5a]">
                            {proj.clientName} • {proj.clientCity}, {proj.clientCountry}
                          </div>
                          <div className="mt-1 font-mono text-[11px] text-[#98a4c7]">
                            {formatMonthYear(proj.startDate)} – {formatMonthYear(proj.endDate)}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center justify-between border-t border-white/10 pt-3">
                        <span className="font-mono text-[11px] text-[#00e5ff]">
                          {proj.images.length} images
                        </span>
                        <div className="flex items-center gap-2">
                          <Button
                            type="button"
                            size="sm"
                            variant="secondary"
                            onClick={() => setEditingProjectId(proj.id)}
                          >
                            Edit
                          </Button>
                          <Button
                            type="button"
                            size="icon"
                            variant="destructive"
                            onClick={() =>
                              setData((d) => ({
                                ...d,
                                projects: d.projects.filter((p) => p.id !== proj.id),
                              }))
                            }
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ================= 4. EXPERIENCE & WORK MANAGER ================= */}
          {activeTab === "experience" && (
            <div className="space-y-6">
              <div className="flex justify-end">
                <Button type="button" onClick={handleAddExperience}>
                  <Plus className="h-4 w-4" /> Add Experience
                </Button>
              </div>

              {editingExp ? (
                <Card className="space-y-4">
                  <div className="flex items-center justify-between border-b border-white/10 pb-3">
                    <h2 className="font-semibold text-white">
                      Editing: {editingExp.role} @ {editingExp.company}
                    </h2>
                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      onClick={() => setEditingExpId(null)}
                    >
                      Done
                    </Button>
                  </div>
                  {(() => {
                    const updateExp = (patch: Partial<ExperienceItem>) => {
                      setData((d) => ({
                        ...d,
                        experiences: d.experiences.map((item) =>
                          item.id === editingExp.id ? { ...item, ...patch } : item
                        ),
                      }));
                    };
                    return (
                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <Label>Company</Label>
                          <Input
                            value={editingExp.company}
                            onChange={(e) => updateExp({ company: e.target.value })}
                          />
                        </div>
                        <div>
                          <Label>Role / Title</Label>
                          <Input
                            value={editingExp.role}
                            onChange={(e) => updateExp({ role: e.target.value })}
                          />
                        </div>
                        <div>
                          <Label>Employment Type</Label>
                          <Input
                            value={editingExp.employmentType}
                            onChange={(e) => updateExp({ employmentType: e.target.value })}
                          />
                        </div>
                        <div>
                          <Label>Location</Label>
                          <Input
                            value={editingExp.location}
                            onChange={(e) => updateExp({ location: e.target.value })}
                          />
                        </div>
                        <div>
                          <Label>Start Date (YYYY-MM)</Label>
                          <Input
                            value={editingExp.startDate}
                            onChange={(e) => updateExp({ startDate: e.target.value })}
                          />
                        </div>
                        <div>
                          <Label>End Date (YYYY-MM or Present)</Label>
                          <Input
                            value={editingExp.endDate}
                            onChange={(e) => updateExp({ endDate: e.target.value })}
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <Label>Summary</Label>
                          <Textarea
                            value={editingExp.summary}
                            onChange={(e) => updateExp({ summary: e.target.value })}
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <Label>Key Highlights (one per line)</Label>
                          <Textarea
                            value={editingExp.highlights.join("\n")}
                            onChange={(e) =>
                              updateExp({
                                highlights: e.target.value
                                  .split("\n")
                                  .map((s) => s.trim())
                                  .filter(Boolean),
                              })
                            }
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <Label>Tech Stack (comma separated)</Label>
                          <Input
                            value={editingExp.techStack.join(", ")}
                            onChange={(e) =>
                              updateExp({
                                techStack: e.target.value
                                  .split(",")
                                  .map((s) => s.trim())
                                  .filter(Boolean),
                              })
                            }
                          />
                        </div>
                      </div>
                    );
                  })()}
                </Card>
              ) : (
                <div className="space-y-3">
                  {data.experiences.map((exp) => (
                    <Card key={exp.id} className="flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <div className="font-semibold text-white">
                          {exp.role} — <span className="text-[#00e5ff]">{exp.company}</span>
                        </div>
                        <div className="mt-1 font-mono text-xs text-[#98a4c7]">
                          {formatMonthYear(exp.startDate)} – {formatMonthYear(exp.endDate)} •{" "}
                          {exp.location}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          type="button"
                          size="sm"
                          variant="secondary"
                          onClick={() => setEditingExpId(exp.id)}
                        >
                          Edit
                        </Button>
                        <Button
                          type="button"
                          size="icon"
                          variant="destructive"
                          onClick={() =>
                            setData((d) => ({
                              ...d,
                              experiences: d.experiences.filter((x) => x.id !== exp.id),
                            }))
                          }
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ================= 5. EDUCATION MANAGER ================= */}
          {activeTab === "education" && (
            <div className="space-y-6">
              <div className="flex justify-end">
                <Button type="button" onClick={handleAddEducation}>
                  <Plus className="h-4 w-4" /> Add Education
                </Button>
              </div>

              {editingEdu ? (
                <Card className="space-y-4">
                  <div className="flex items-center justify-between border-b border-white/10 pb-3">
                    <h2 className="font-semibold text-white">Editing: {editingEdu.degree}</h2>
                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      onClick={() => setEditingEduId(null)}
                    >
                      Done
                    </Button>
                  </div>
                  {(() => {
                    const updateEdu = (patch: Partial<EducationItem>) => {
                      setData((d) => ({
                        ...d,
                        education: d.education.map((item) =>
                          item.id === editingEdu.id ? { ...item, ...patch } : item
                        ),
                      }));
                    };
                    return (
                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <Label>Degree / Certification</Label>
                          <Input
                            value={editingEdu.degree}
                            onChange={(e) =>
                              updateEdu({
                                degree: e.target.value,
                                slug: slugify(e.target.value) || editingEdu.slug,
                              })
                            }
                          />
                        </div>
                        <div>
                          <Label>Single Page Slug</Label>
                          <Input
                            value={editingEdu.slug}
                            onChange={(e) => updateEdu({ slug: slugify(e.target.value) })}
                          />
                        </div>
                        <div>
                          <Label>Field of Study</Label>
                          <Input
                            value={editingEdu.fieldOfStudy}
                            onChange={(e) => updateEdu({ fieldOfStudy: e.target.value })}
                          />
                        </div>
                        <div>
                          <Label>Institution</Label>
                          <Input
                            value={editingEdu.institution}
                            onChange={(e) => updateEdu({ institution: e.target.value })}
                          />
                        </div>
                        <div>
                          <Label>Location</Label>
                          <Input
                            value={editingEdu.location}
                            onChange={(e) => updateEdu({ location: e.target.value })}
                          />
                        </div>
                        <div>
                          <Label>Grade / Distinction</Label>
                          <Input
                            value={editingEdu.grade}
                            onChange={(e) => updateEdu({ grade: e.target.value })}
                          />
                        </div>
                        <div>
                          <Label>Start Date (YYYY-MM)</Label>
                          <Input
                            value={editingEdu.startDate}
                            onChange={(e) => updateEdu({ startDate: e.target.value })}
                          />
                        </div>
                        <div>
                          <Label>End Date (YYYY-MM)</Label>
                          <Input
                            value={editingEdu.endDate}
                            onChange={(e) => updateEdu({ endDate: e.target.value })}
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <Label>Overview (Single Page)</Label>
                          <Textarea
                            value={editingEdu.overview}
                            onChange={(e) => updateEdu({ overview: e.target.value })}
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <Label>Coursework (comma separated)</Label>
                          <Input
                            value={editingEdu.coursework.join(", ")}
                            onChange={(e) =>
                              updateEdu({
                                coursework: e.target.value
                                  .split(",")
                                  .map((s) => s.trim())
                                  .filter(Boolean),
                              })
                            }
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <Label>Achievements (one per line)</Label>
                          <Textarea
                            value={editingEdu.achievements.join("\n")}
                            onChange={(e) =>
                              updateEdu({
                                achievements: e.target.value
                                  .split("\n")
                                  .map((s) => s.trim())
                                  .filter(Boolean),
                              })
                            }
                          />
                        </div>
                      </div>
                    );
                  })()}
                </Card>
              ) : (
                <div className="space-y-3">
                  {data.education.map((edu) => (
                    <Card key={edu.id} className="flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <div className="font-semibold text-white">
                          {edu.degree} — <span className="text-[#ff9ef5]">{edu.institution}</span>
                        </div>
                        <div className="mt-1 font-mono text-xs text-[#98a4c7]">
                          {formatMonthYear(edu.startDate)} – {formatMonthYear(edu.endDate)} •{" "}
                          {edu.grade}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Link
                          href={`/education/${edu.slug}`}
                          target="_blank"
                          className="rounded-lg border border-white/12 px-2.5 py-1.5 font-mono text-xs text-[#00e5ff]"
                        >
                          Single Page ↗
                        </Link>
                        <Button
                          type="button"
                          size="sm"
                          variant="secondary"
                          onClick={() => setEditingEduId(edu.id)}
                        >
                          Edit
                        </Button>
                        <Button
                          type="button"
                          size="icon"
                          variant="destructive"
                          onClick={() =>
                            setData((d) => ({
                              ...d,
                              education: d.education.filter((x) => x.id !== edu.id),
                            }))
                          }
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ================= 6. SKILLS MANAGER ================= */}
          {activeTab === "skills" && (
            <div className="space-y-6">
              <div className="flex justify-end">
                <Button type="button" onClick={handleAddSkillCategory}>
                  <Plus className="h-4 w-4" /> Add Skill Group
                </Button>
              </div>
              <div className="grid gap-5 md:grid-cols-2">
                {data.skills.map((cat, cIdx) => (
                  <Card key={cat.id} className="space-y-4">
                    <div className="flex items-center gap-2">
                      <Input
                        value={cat.name}
                        onChange={(e) => {
                          const next = [...data.skills];
                          next[cIdx] = { ...cat, name: e.target.value };
                          setData((d) => ({ ...d, skills: next }));
                        }}
                      />
                      <Button
                        type="button"
                        size="icon"
                        variant="destructive"
                        onClick={() =>
                          setData((d) => ({
                            ...d,
                            skills: d.skills.filter((s) => s.id !== cat.id),
                          }))
                        }
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>

                    <div className="space-y-2.5">
                      {cat.skills.map((sk, sIdx) => (
                        <div key={sIdx} className="flex items-center gap-2">
                          <Input
                            value={sk.name}
                            onChange={(e) => {
                              const next = [...data.skills];
                              const nextSkills = [...cat.skills];
                              nextSkills[sIdx] = { ...sk, name: e.target.value };
                              next[cIdx] = { ...cat, skills: nextSkills };
                              setData((d) => ({ ...d, skills: next }));
                            }}
                          />
                          <Input
                            type="number"
                            min={10}
                            max={100}
                            className="w-20"
                            value={sk.level}
                            onChange={(e) => {
                              const next = [...data.skills];
                              const nextSkills = [...cat.skills];
                              nextSkills[sIdx] = {
                                ...sk,
                                level: Math.min(100, Math.max(0, Number(e.target.value) || 0)),
                              };
                              next[cIdx] = { ...cat, skills: nextSkills };
                              setData((d) => ({ ...d, skills: next }));
                            }}
                          />
                          <Button
                            type="button"
                            size="icon"
                            variant="ghost"
                            onClick={() => {
                              const next = [...data.skills];
                              next[cIdx] = {
                                ...cat,
                                skills: cat.skills.filter((_, i) => i !== sIdx),
                              };
                              setData((d) => ({ ...d, skills: next }));
                            }}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      ))}
                    </div>

                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      onClick={() => {
                        const next = [...data.skills];
                        next[cIdx] = {
                          ...cat,
                          skills: [...cat.skills, { name: "New Skill", level: 80 }],
                        };
                        setData((d) => ({ ...d, skills: next }));
                      }}
                    >
                      <Plus className="h-3.5 w-3.5" /> Add Skill
                    </Button>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* ================= 7. MESSAGES INBOX ================= */}
          {activeTab === "messages" && (
            <div className="space-y-4">
              {data.messages.length === 0 ? (
                <Card className="py-12 text-center font-mono text-xs text-[#98a4c7]">
                  No incoming contact signals yet.
                </Card>
              ) : (
                data.messages.map((msg) => (
                  <Card
                    key={msg.id}
                    className={`space-y-3 ${
                      !msg.read ? "border-[#ff4d5a]/45 bg-[#ff4d5a]/[0.05]" : ""
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-white">{msg.name}</span>
                          <span className="font-mono text-xs text-[#00e5ff]">{msg.email}</span>
                          {!msg.read && (
                            <span className="rounded-full bg-[#ff4d5a] px-2 py-0.5 font-mono text-[10px] text-white">
                              NEW
                            </span>
                          )}
                        </div>
                        <div className="mt-0.5 text-sm font-medium text-[#d8ddf0]">
                          {msg.subject}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          type="button"
                          size="sm"
                          variant="secondary"
                          onClick={() => {
                            const updated = {
                              ...data,
                              messages: data.messages.map((m) =>
                                m.id === msg.id ? { ...m, read: !m.read } : m
                              ),
                            };
                            persistData(updated, "Inbox updated");
                          }}
                        >
                          {msg.read ? "Mark Unread" : "Mark Read"}
                        </Button>
                        <Button
                          type="button"
                          size="icon"
                          variant="destructive"
                          onClick={() => {
                            const updated = {
                              ...data,
                              messages: data.messages.filter((m) => m.id !== msg.id),
                            };
                            persistData(updated, "Message deleted");
                          }}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    <p className="text-sm leading-relaxed text-[#b4bfde]">{msg.message}</p>
                    <div className="font-mono text-[11px] text-[#677394]">
                      Received: {new Date(msg.createdAt).toLocaleString()}
                    </div>
                  </Card>
                ))
              )}
            </div>
          )}

          {/* ================= 8. SPACE FX & GLOBAL SITE SETTINGS ================= */}
          {activeTab === "settings" && (
            <div className="space-y-6">
              <Card className="space-y-4">
                <h2 className="font-[family-name:var(--font-space-grotesk)] text-base font-semibold text-white">
                  Global Branding &amp; Telemetry
                </h2>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <div>
                    <Label>Brand Name</Label>
                    <Input
                      value={data.settings.brandName}
                      onChange={(e) =>
                        setData((d) => ({
                          ...d,
                          settings: { ...d.settings, brandName: e.target.value },
                        }))
                      }
                    />
                  </div>
                  <div>
                    <Label>Hero Moon Text</Label>
                    <Input
                      value={data.settings.heroBadgeText}
                      onChange={(e) =>
                        setData((d) => ({
                          ...d,
                          settings: { ...d.settings, heroBadgeText: e.target.value },
                        }))
                      }
                    />
                  </div>
                  <div>
                    <Label>Telemetry Mission Code</Label>
                    <Input
                      value={data.settings.telemetryCode}
                      onChange={(e) =>
                        setData((d) => ({
                          ...d,
                          settings: { ...d.settings, telemetryCode: e.target.value },
                        }))
                      }
                    />
                  </div>
                  <div>
                    <Label>Visitor Counter</Label>
                    <Input
                      type="number"
                      value={data.settings.visitorCount}
                      onChange={(e) =>
                        setData((d) => ({
                          ...d,
                          settings: {
                            ...d.settings,
                            visitorCount: Number(e.target.value) || 0,
                          },
                        }))
                      }
                    />
                  </div>
                </div>
              </Card>

              <Card className="space-y-5">
                <h2 className="font-[family-name:var(--font-space-grotesk)] text-base font-semibold text-white">
                  Interactive Space Physics &amp; 3D Earth Controls
                </h2>

                <div className="grid gap-4 sm:grid-cols-2">
                  {[
                    {
                      key: "milkyWayEnabled" as const,
                      title: "Moving Milky Way Galaxy",
                      desc: "Drifting diagonal nebula band & star dust",
                    },
                    {
                      key: "starfallEnabled" as const,
                      title: "Click-to-Spawn Falling Stars",
                      desc: "Click anywhere to shoot randomized downward stars",
                    },
                    {
                      key: "auroraEnabled" as const,
                      title: "Northern & Southern Lights (Auroras)",
                      desc: "GLSL volumetric polar ribbons on 3D Earth",
                    },
                    {
                      key: "liveWeatherEnabled" as const,
                      title: "Live 3D Earth Weather (Clouds & Snow)",
                      desc: "Real-time Open-Meteo clouds, snowfall & rain overlays",
                    },
                    {
                      key: "hudGridEnabled" as const,
                      title: "NASA Grid & Retro '+' HUD Reticles",
                      desc: "Coordinate grid and subtle glowing crosshairs",
                    },
                    {
                      key: "graffitiEasterEggsEnabled" as const,
                      title: "Street-Art Graffiti Easter Eggs",
                      desc: "'WE LIVED' & X-eyes smiley decals in About/Footer",
                    },
                  ].map((ctrl) => (
                    <div
                      key={ctrl.key}
                      className="flex items-center justify-between gap-4 rounded-xl border border-white/10 bg-white/[0.02] p-4"
                    >
                      <div>
                        <div className="text-sm font-medium text-white">{ctrl.title}</div>
                        <div className="text-xs text-[#98a4c7]">{ctrl.desc}</div>
                      </div>
                      <Switch
                        checked={data.settings.spaceFx[ctrl.key]}
                        onCheckedChange={(checked) =>
                          setData((d) => ({
                            ...d,
                            settings: {
                              ...d.settings,
                              spaceFx: { ...d.settings.spaceFx, [ctrl.key]: checked },
                            },
                          }))
                        }
                      />
                    </div>
                  ))}
                </div>

                <div className="grid gap-4 pt-2 sm:grid-cols-3">
                  <div>
                    <Label>Black Holes Count ({data.settings.spaceFx.blackHoleCount})</Label>
                    <input
                      type="range"
                      min={0}
                      max={4}
                      step={1}
                      value={data.settings.spaceFx.blackHoleCount}
                      onChange={(e) =>
                        setData((d) => ({
                          ...d,
                          settings: {
                            ...d.settings,
                            spaceFx: {
                              ...d.settings.spaceFx,
                              blackHoleCount: Number(e.target.value),
                            },
                          },
                        }))
                      }
                      className="w-full accent-[#ff4d5a]"
                    />
                  </div>
                  <div>
                    <Label>
                      Black Hole Gravity ({data.settings.spaceFx.blackHoleGravity.toFixed(1)}x)
                    </Label>
                    <input
                      type="range"
                      min={0.5}
                      max={2.2}
                      step={0.1}
                      value={data.settings.spaceFx.blackHoleGravity}
                      onChange={(e) =>
                        setData((d) => ({
                          ...d,
                          settings: {
                            ...d.settings,
                            spaceFx: {
                              ...d.settings.spaceFx,
                              blackHoleGravity: Number(e.target.value),
                            },
                          },
                        }))
                      }
                      className="w-full accent-[#ff4d5a]"
                    />
                  </div>
                  <div>
                    <Label>
                      Milky Way Speed ({data.settings.spaceFx.milkyWaySpeed.toFixed(1)}x)
                    </Label>
                    <input
                      type="range"
                      min={0.2}
                      max={2.5}
                      step={0.1}
                      value={data.settings.spaceFx.milkyWaySpeed}
                      onChange={(e) =>
                        setData((d) => ({
                          ...d,
                          settings: {
                            ...d.settings,
                            spaceFx: {
                              ...d.settings.spaceFx,
                              milkyWaySpeed: Number(e.target.value),
                            },
                          },
                        }))
                      }
                      className="w-full accent-[#00e5ff]"
                    />
                  </div>
                </div>
              </Card>
            </div>
          )}

          {/* ================= 9. ADMIN ACCOUNT & CREDENTIALS ================= */}
          {activeTab === "account" && (
            <div className="max-w-2xl space-y-6">
              <Card className="space-y-5">
                <div>
                  <h2 className="font-[family-name:var(--font-space-grotesk)] text-base font-semibold text-white">
                    Admin Login Credentials (Database-Backed)
                  </h2>
                  <p className="mt-1 text-xs text-[#98a4c7]">
                    Update your admin email/username or password. Changes are hashed and saved
                    directly to MongoDB (<code className="text-[#00e5ff]">admin_users</code>).
                  </p>
                </div>

                <form onSubmit={handleAccountUpdate} className="space-y-4">
                  <div>
                    <Label>Current Password *</Label>
                    <Input
                      type="password"
                      required
                      value={accountForm.currentPassword}
                      onChange={(e) =>
                        setAccountForm((f) => ({ ...f, currentPassword: e.target.value }))
                      }
                      placeholder="Enter current password to confirm"
                    />
                  </div>

                  <div>
                    <Label>Admin Email / Username</Label>
                    <Input
                      type="email"
                      required
                      value={accountForm.newEmail}
                      onChange={(e) =>
                        setAccountForm((f) => ({ ...f, newEmail: e.target.value }))
                      }
                    />
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <Label>New Password (optional)</Label>
                      <Input
                        type="password"
                        value={accountForm.newPassword}
                        onChange={(e) =>
                          setAccountForm((f) => ({ ...f, newPassword: e.target.value }))
                        }
                        placeholder="Leave blank to keep current"
                      />
                    </div>
                    <div>
                      <Label>Confirm New Password</Label>
                      <Input
                        type="password"
                        value={accountForm.confirmPassword}
                        onChange={(e) =>
                          setAccountForm((f) => ({ ...f, confirmPassword: e.target.value }))
                        }
                        placeholder="Re-enter new password"
                      />
                    </div>
                  </div>

                  {accountMsg && (
                    <div
                      className={`rounded-xl border px-4 py-2.5 text-xs ${
                        accountMsg.type === "ok"
                          ? "border-[#00f5a0]/40 bg-[#00f5a0]/10 text-[#00f5a0]"
                          : "border-[#ff4d5a]/40 bg-[#ff4d5a]/10 text-[#ff4d5a]"
                      }`}
                    >
                      {accountMsg.text}
                    </div>
                  )}

                  <Button type="submit" disabled={accountSaving}>
                    <Shield className="h-4 w-4" />
                    <span>{accountSaving ? "Updating..." : "Update Login Credentials"}</span>
                  </Button>
                </form>
              </Card>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
