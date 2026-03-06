import Link from "next/link";
import Image from "next/image";
import type { Recipe, Category, RecipeTag, Tag } from "@prisma/client";

type RecipeWith = Recipe & {
  category: Category;
  tags: (RecipeTag & { tag: Tag })[];
};

export default function RecipeCard({ recipe }: { recipe: RecipeWith }) {
  return (
    <Link
      href={`/recette/${recipe.slug}`}
      className="rounded-2xl bg-white shadow-sm hover:shadow-md transition overflow-hidden"
    >
      <div className="relative h-48 w-full">
        <Image
          src={recipe.imageUrl || "/window.svg"}
          alt={recipe.name}
          fill
          className="object-cover"
        />
      </div>
      <div className="p-4">
        <div className="mb-2 flex gap-2">
          <span className="rounded-full bg-zinc-100 px-2 py-1 text-xs">
            {recipe.category.name}
          </span>
          {recipe.tags.slice(0, 2).map((t) => (
            <span key={t.tagId} className="rounded-full bg-zinc-100 px-2 py-1 text-xs">
              {t.tag.name}
            </span>
          ))}
        </div>
        <h3 className="font-serif text-lg leading-6">{recipe.name}</h3>
        <p className="text-sm text-zinc-600 mt-1">{recipe.shortDesc}</p>
        <div className="mt-3 text-xs text-zinc-500">
          {recipe.prepTimeMin} min ·{" "}
          {
            {
              FACILE: "Facile",
              INTERMEDIAIRE: "Intermédiaire",
              DIFFICILE: "Difficile",
            }[recipe.difficulty] || recipe.difficulty
          }
        </div>
      </div>
    </Link>
  );
}
