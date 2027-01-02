import { NextRequest, NextResponse } from "next/server";
import { ADMIN_SESSION_COOKIE, verifySessionToken } from "@/lib/auth/crypto";
import { readPortfolioData, writePortfolioData } from "@/lib/store";
import type { ContactMessage, PortfolioData } from "@/lib/types";

export async function GET() {
  try {
    const data = await readPortfolioData();
    return NextResponse.json(data, {
      headers: {
        "Cache-Control": "no-store, max-age=0",
      },
    });
  } catch (err) {
    console.error("GET /api/portfolio error:", err);
    return NextResponse.json(
      { error: "Failed to load portfolio data" },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  const token = request.cookies.get(ADMIN_SESSION_COOKIE)?.value;
  if (!verifySessionToken(token)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as Partial<PortfolioData>;
    const current = await readPortfolioData();
    const updated: PortfolioData = {
      settings: body.settings
        ? {
            ...current.settings,
            ...body.settings,
            spaceFx: {
              ...current.settings.spaceFx,
              ...(body.settings.spaceFx ?? {}),
            },
          }
        : current.settings,
      profile: body.profile
        ? {
            ...current.profile,
            ...body.profile,
            socials: {
              ...current.profile.socials,
              ...(body.profile.socials ?? {}),
            },
          }
        : current.profile,
      projects: body.projects ?? current.projects,
      experiences: body.experiences ?? current.experiences,
      education: body.education ?? current.education,
      skills: body.skills ?? current.skills,
      messages: body.messages ?? current.messages,
      media: body.media ?? current.media,
    };

    const saved = await writePortfolioData(updated);
    return NextResponse.json(saved);
  } catch (err) {
    console.error("PUT /api/portfolio error:", err);
    return NextResponse.json(
      { error: "Failed to save portfolio data" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const current = await readPortfolioData();

    if (body?.action === "increment_visitor") {
      current.settings.visitorCount = (current.settings.visitorCount || 2974) + 1;
      await writePortfolioData(current);
      return NextResponse.json({ visitorCount: current.settings.visitorCount });
    }

    if (body?.action === "contact_message") {
      const name = String(body.name ?? "").trim();
      const email = String(body.email ?? "").trim();
      const subject = String(body.subject ?? "Portfolio Inquiry").trim();
      const message = String(body.message ?? "").trim();

      if (!name || !email || !message) {
        return NextResponse.json(
          { error: "Name, email, and message are required." },
          { status: 400 }
        );
      }

      const newMessage: ContactMessage = {
        id: `msg-${Date.now()}`,
        name,
        email,
        subject,
        message,
        createdAt: new Date().toISOString(),
        read: false,
      };

      current.messages = [newMessage, ...current.messages];
      await writePortfolioData(current);
      return NextResponse.json({ ok: true, message: newMessage }, { status: 201 });
    }

    return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  } catch (err) {
    console.error("POST /api/portfolio error:", err);
    return NextResponse.json(
      { error: "Failed to process request" },
      { status: 500 }
    );
  }
}
