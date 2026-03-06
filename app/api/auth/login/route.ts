import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { comparePassword, signAdminJwt, adminCookieName } from "@/lib/auth";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  if (!body || !body.email || !body.password) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }
  const user = await prisma.user.findUnique({ where: { email: body.email } });
  if (!user || !(await comparePassword(body.password, user.password))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const token = await signAdminJwt({ id: user.id, email: user.email });
  const res = NextResponse.json({ ok: true });
  res.cookies.set(adminCookieName(), token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 7,
  });
  return res;
}
