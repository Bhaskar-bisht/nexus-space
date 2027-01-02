import { NextRequest, NextResponse } from "next/server";
import {
  ADMIN_SESSION_COOKIE,
  createSessionToken,
  verifySessionToken,
} from "@/lib/auth/crypto";
import { updateAdminCredentials } from "@/lib/db/admin-user-repository";

export async function PUT(request: NextRequest) {
  const token = request.cookies.get(ADMIN_SESSION_COOKIE)?.value;
  const session = verifySessionToken(token);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const currentPassword = String(body?.currentPassword ?? "");
    const newEmail = body?.newEmail ? String(body.newEmail) : undefined;
    const newPassword = body?.newPassword ? String(body.newPassword) : undefined;

    if (!currentPassword) {
      return NextResponse.json(
        { error: "Current password is required to update account settings." },
        { status: 400 }
      );
    }

    const result = await updateAdminCredentials({
      currentPassword,
      newEmail,
      newPassword,
    });

    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    const nextToken = createSessionToken(result.email);
    const response = NextResponse.json({ ok: true, email: result.email });
    response.cookies.set(ADMIN_SESSION_COOKIE, nextToken, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 7 * 24 * 60 * 60,
    });
    return response;
  } catch (err) {
    console.error("PUT /api/admin/account error:", err);
    return NextResponse.json(
      { error: "Failed to update admin account." },
      { status: 500 }
    );
  }
}
