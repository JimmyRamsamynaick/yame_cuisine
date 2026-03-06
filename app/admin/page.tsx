import { prisma } from "@/lib/prisma";
import type { Recipe, Category, RecipeTag, Tag } from "@prisma/client";
import Link from "next/link";
import AdminDeleteButton from "@/components/AdminDeleteButton";

export default async function Admin() {
  type RecipeWith = Recipe & {
    category: Category;
    tags: (RecipeTag & { tag: Tag })[];
  };
  const recipes: RecipeWith[] = await prisma.recipe.findMany({
    include: { category: true, tags: { include: { tag: true } } },
    orderBy: { updatedAt: "desc" },
  });
  return (
    <div className="py-10">
      <div className="flex items-center justify-between">
        <h1 className="font-serif text-3xl">Admin</h1>
        <Link
          href="/admin/new"
          className="rounded-full bg-black text-white px-5 py-2"
        >
          Ajouter une recette
        </Link>
      </div>
      <div className="mt-6 grid gap-6">
        <div className="bg-white rounded-2xl p-4">
          <div className="text-zinc-600 mb-2">
            {recipes.length} recettes
          </div>
          <div className="overflow-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr>
                  <th className="text-left p-2">Titre</th>
                  <th className="text-left p-2">Catégorie</th>
                  <th className="text-left p-2">Actions</th>
                </tr>
              </thead>
              <tbody>
                {recipes.map((r: RecipeWith) => (
                  <tr key={r.id} className="border-t">
                    <td className="p-2">{r.name}</td>
                    <td className="p-2">{r.category.name}</td>
                    <td className="p-2">
                      <div className="flex gap-2">
                        <Link
                          href={`/admin/edit/${r.id}`}
                          className="px-3 py-1 rounded-lg bg-zinc-900 text-white"
                        >
                          Modifier
                        </Link>
                        <AdminDeleteButton id={r.id} />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <div className="bg-white rounded-2xl p-4">
          <div className="font-medium mb-2">Gestion</div>
          <div className="flex gap-3">
            <Link href="/admin/categories" className="px-3 py-2 rounded-lg bg-zinc-100">
              Catégories
            </Link>
            <Link href="/admin/tags" className="px-3 py-2 rounded-lg bg-zinc-100">
              Tags
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
