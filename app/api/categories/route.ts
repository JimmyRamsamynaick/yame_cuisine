import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

function slugify(str: string) {
  return str
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export async function GET() {
  const items = await prisma.category.findMany({ orderBy: { name: "asc" } });
  return NextResponse.json(items);
}

export async function POST(req: Request) {
  const body = await req.json();
  const created = await prisma.category.create({
    data: { name: body.name, slug: slugify(body.name) },
  });
  return NextResponse.json(created, { status: 201 });
}
