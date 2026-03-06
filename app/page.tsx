import Image from "next/image";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import RecipeCard from "@/components/RecipeCard";
import type { Recipe, Category, RecipeTag, Tag } from "@prisma/client";
type RecipeWith = Recipe & { category: Category; tags: (RecipeTag & { tag: Tag })[] };

export default async function Home() {
  const popular: RecipeWith[] = await prisma.recipe.findMany({
    take: 6,
    include: { category: true, tags: { include: { tag: true } } },
    orderBy: { createdAt: "desc" },
  });
  return (
    <div className="py-10">
      <section className="relative overflow-hidden rounded-3xl bg-white">
        <div className="grid md:grid-cols-2">
          <div className="p-10 md:p-16">
            <h1 className="font-serif text-4xl md:text-5xl">Bienvenue dans l&#39;atelier recettes</h1>
            <p className="mt-4 text-zinc-600">
              Inspirez-vous et cuisinez avec des recettes gourmandes et modernes.
            </p>
            <div className="mt-6">
              <Link
                href="/catalogue"
                className="inline-block rounded-full bg-black text-white px-6 py-3"
              >
                Voir le catalogue
              </Link>
            </div>
          </div>
          <div className="relative h-64 md:h-full">
            <Image
              src="/window.svg"
              alt="Hero image"
              fill
              className="object-cover"
              priority
            />
          </div>
        </div>
      </section>

      <section className="mt-12">
        <h2 className="font-serif text-2xl mb-6">Recettes populaires</h2>
        <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
          {popular.map((r: RecipeWith) => (
            <RecipeCard key={r.id} recipe={r} />
          ))}
        </div>
      </section>
    </div>
  );
}
