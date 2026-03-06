import { prisma } from "@/lib/prisma";
import Image from "next/image";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const recipe = await prisma.recipe.findUnique({ where: { slug } });
  if (!recipe) return {};
  return {
    title: `${recipe.name} | Atelier Recettes`,
    description: recipe.shortDesc,
  };
}

export default async function RecipePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const recipe = await prisma.recipe.findUnique({
    where: { slug },
    include: {
      category: true,
      ingredients: true,
      steps: { orderBy: { order: "asc" } },
      nutrition: true,
      tags: { include: { tag: true } },
    },
  });
  if (!recipe) {
    return <div className="py-10">Recette introuvable</div>;
  }
  return (
    <div className="py-8">
      <div className="relative h-72 w-full rounded-3xl overflow-hidden bg-white">
        <Image
          src={recipe.imageUrl || "/window.svg"}
          alt={recipe.name}
          fill
          className="object-cover"
        />
      </div>
      <h1 className="font-serif text-3xl mt-6">{recipe.name}</h1>
      <p className="text-zinc-600 mt-2">{recipe.longDesc}</p>
      <div className="mt-4 flex gap-4 text-sm">
        <span>{recipe.prepTimeMin} min de préparation</span>
        <span>{recipe.cookTimeMin} min de cuisson</span>
        <span>{recipe.portions} portions</span>
        <span>
          Difficulté :{" "}
          {
            {
              FACILE: "Facile",
              INTERMEDIAIRE: "Intermédiaire",
              DIFFICILE: "Difficile",
            }[recipe.difficulty] || recipe.difficulty
          }
        </span>
      </div>
      <div className="mt-8 grid md:grid-cols-2 gap-8">
        <div>
          <h2 className="font-serif text-2xl mb-3">Ingrédients</h2>
          <ul className="space-y-2 bg-white rounded-2xl p-4">
            {recipe.ingredients.map((ing: { id: number; text: string }) => (
              <li key={ing.id}>{ing.text}</li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="font-serif text-2xl mb-3">Instructions</h2>
          <ol className="space-y-2 bg-white rounded-2xl p-4 list-decimal list-inside">
            {recipe.steps.map((st: { id: number; text: string }) => (
              <li key={st.id}>{st.text}</li>
            ))}
          </ol>
        </div>
      </div>
      {recipe.nutrition && (
        <div className="mt-8">
          <h2 className="font-serif text-2xl mb-3">Valeurs nutritionnelles</h2>
          <div className="overflow-auto rounded-2xl bg-white p-4">
            <table className="min-w-full text-sm">
              <thead>
                <tr>
                  <th className="text-left p-2">Nutriment</th>
                  <th className="text-left p-2">Quantité</th>
                </tr>
              </thead>
              <tbody>
                <tr><td className="p-2">Calories</td><td className="p-2">{recipe.nutrition.calories}</td></tr>
                <tr><td className="p-2">Protéines</td><td className="p-2">{recipe.nutrition.proteins} g</td></tr>
                <tr><td className="p-2">Glucides</td><td className="p-2">{recipe.nutrition.carbs} g</td></tr>
                <tr><td className="p-2">Lipides</td><td className="p-2">{recipe.nutrition.fats} g</td></tr>
                <tr><td className="p-2">Fibres</td><td className="p-2">{recipe.nutrition.fibers} g</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      )}
      <div className="mt-6 flex gap-2">
        {recipe.tags.map((t: { tagId: number; tag: { name: string } }) => (
          <span key={t.tagId} className="rounded-full bg-zinc-100 px-3 py-1 text-sm">
            {t.tag.name}
          </span>
        ))}
      </div>
    </div>
  );
}
