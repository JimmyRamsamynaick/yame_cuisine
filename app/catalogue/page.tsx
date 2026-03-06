import { prisma } from "@/lib/prisma";
import type { Recipe, Category, RecipeTag, Tag } from "@prisma/client";
import FilterSidebar from "@/components/FilterSidebar";
import RecipeCard from "@/components/RecipeCard";

export default async function Catalogue({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const sp = await searchParams;
  const q = sp.q;
  const category = sp.category;
  const tag = sp.tag;
  const maxTime = sp.maxTime;
  const page = parseInt(sp.page || "1", 10);
  const perPage = 12;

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
  if (category) AND.push({ category: { slug: category } });
  if (tag) AND.push({ tags: { some: { tag: { slug: tag } } } });
  if (maxTime && maxTime !== "nolimit") {
    const limit =
      maxTime === "15" ? 15 : maxTime === "30" ? 30 : maxTime === "60" ? 60 : undefined;
    if (limit) {
      AND.push({
        OR: [{ prepTimeMin: { lte: limit } }, { cookTimeMin: { lte: limit } }],
      });
    }
  }
  const where = AND.length ? { AND } : {};

  type RecipeWith = Recipe & {
    category: Category;
    tags: (RecipeTag & { tag: Tag })[];
  };
  const items: RecipeWith[] = await prisma.recipe.findMany({
    where,
    include: { category: true, tags: { include: { tag: true } } },
    orderBy: { createdAt: "desc" },
    skip: (page - 1) * perPage,
    take: perPage,
  });
  const total = await prisma.recipe.count({ where });
  const categoriesList: Category[] = await prisma.category.findMany({ orderBy: { name: "asc" } });
  const tagsList: Tag[] = await prisma.tag.findMany({ orderBy: { name: "asc" } });

  const pages = Array.from({ length: Math.ceil(total / perPage) }, (_, i) => i + 1);

  return (
    <div className="py-8">
      <h1 className="sr-only">Catalogue</h1>
      <div className="grid gap-8 md:grid-cols-[260px_1fr]">
        <FilterSidebar
          categories={categoriesList.map((c: Category) => ({ slug: c.slug, name: c.name }))}
          tags={tagsList.map((t: Tag) => ({ slug: t.slug, name: t.name }))}
        />
        <div>
          <div className="mb-4 text-zinc-600">{total} recettes</div>
          <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((r: RecipeWith) => (
              <RecipeCard key={r.id} recipe={r} />
            ))}
          </div>
          <div className="mt-8 flex items-center gap-2">
            {pages.map((pageNum) => {
              const params = new URLSearchParams(
                Object.entries(sp)
                  .filter(([, v]) => v)
                  .map(([k, v]) => [k, v as string])
              );
              params.set("page", String(pageNum));
              return (
                <a
                  key={pageNum}
                  href={`/catalogue?${params.toString()}`}
                  className={`px-3 py-2 rounded-lg ${
                    pageNum === page ? "bg-black text-white" : "bg-white"
                  }`}
                >
                  {pageNum}
                </a>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
