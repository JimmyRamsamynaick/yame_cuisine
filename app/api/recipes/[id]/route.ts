import { NextResponse, NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: idStr } = await params;
  const id = parseInt(idStr, 10);
  const data = await req.json();

  const updated = await prisma.recipe.update({
    where: { id },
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
      categoryId: data.categoryId,
      ingredients: {
        deleteMany: {},
        create: (data.ingredients || []).map((text: string) => ({ text })),
      },
      steps: {
        deleteMany: {},
        create: (data.steps || []).map((text: string, i: number) => ({
          text,
          order: i + 1,
        })),
      },
      nutrition: data.nutrition
        ? {
            upsert: {
              update: {
                calories: data.nutrition.calories,
                proteins: data.nutrition.proteins,
                carbs: data.nutrition.carbs,
                fats: data.nutrition.fats,
                fibers: data.nutrition.fibers,
              },
              create: {
                calories: data.nutrition.calories,
                proteins: data.nutrition.proteins,
                carbs: data.nutrition.carbs,
                fats: data.nutrition.fats,
                fibers: data.nutrition.fibers,
              },
            },
          }
        : undefined,
      tags: {
        deleteMany: {},
        create: (data.tagIds || []).map((tagId: number) => ({
          tag: { connect: { id: tagId } },
        })),
      },
    },
    include: { category: true, tags: { include: { tag: true } } },
  });

  return NextResponse.json(updated);
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: idStr } = await params;
  const id = parseInt(idStr, 10);
  await prisma.recipe.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
