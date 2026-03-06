import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const q = url.searchParams.get("q") || undefined;
  const category = url.searchParams.get("category") || undefined;
  const tag = url.searchParams.get("tag") || undefined;
  const maxTime = url.searchParams.get("maxTime");
  const page = parseInt(url.searchParams.get("page") || "1", 10);
  const perPage = parseInt(url.searchParams.get("perPage") || "12", 10);

  const AND: Record<string, unknown>[] = [];
  if (q) {
    AND.push({
      OR: [
        { name: { contains: q, mode: "insensitive" } },
        { shortDesc: { contains: q, mode: "insensitive" } },
        { longDesc: { contains: q, mode: "insensitive" } },
      ],
    });
  }
  if (category) {
    AND.push({ category: { slug: category } });
  }
  if (tag) {
    AND.push({ tags: { some: { tag: { slug: tag } } } });
  }
  if (maxTime && maxTime !== "nolimit") {
    const limit =
      maxTime === "15" ? 15 : maxTime === "30" ? 30 : maxTime === "60" ? 60 : undefined;
    if (limit) {
      AND.push({
        OR: [
          { prepTimeMin: { lte: limit } },
          { cookTimeMin: { lte: limit } },
        ],
      });
    }
  }

  const where = AND.length ? { AND } : {};
  const total = await prisma.recipe.count({ where });
  const items = await prisma.recipe.findMany({
    where,
    include: { category: true, tags: { include: { tag: true } } },
    orderBy: { createdAt: "desc" },
    skip: (page - 1) * perPage,
    take: perPage,
  });
  return NextResponse.json({ total, items, page, perPage });
}

export async function POST(req: Request) {
  const data = await req.json();
  const category = await prisma.category.findUnique({ where: { id: data.categoryId } });
  if (!category) {
    return NextResponse.json({ error: "Invalid relations" }, { status: 400 });
  }

  const created = await prisma.recipe.create({
    data: {
      name: data.name,
      slug: data.slug,
      shortDesc: data.shortDesc,
      longDesc: data.longDesc,
      imageUrl: data.imageUrl || null,
      prepTimeMin: data.prepTimeMin,
      cookTimeMin: data.cookTimeMin,
      portions: data.portions,
      difficulty: data.difficulty,
      categoryId: category.id,
      ingredients: { create: (data.ingredients || []).map((text: string) => ({ text })) },
      steps: {
        create: (data.steps || []).map((text: string, i: number) => ({
          text,
          order: i + 1,
        })),
      },
      nutrition: data.nutrition
        ? {
            create: {
              calories: data.nutrition.calories,
              proteins: data.nutrition.proteins,
              carbs: data.nutrition.carbs,
              fats: data.nutrition.fats,
              fibers: data.nutrition.fibers,
            },
          }
        : undefined,
      tags: {
        create: (data.tagIds || []).map((tagId: number) => ({
          tag: { connect: { id: tagId } },
        })),
      },
    },
  });

  return NextResponse.json(created, { status: 201 });
}
