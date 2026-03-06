"use client";
import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import Image from "next/image";

type Option = { id: number; name: string; slug?: string };

const NUTRITION_LABELS = {
  calories: "Calories (kcal)",
  proteins: "Protéines (g)",
  carbs: "Glucides (g)",
  fats: "Lipides (g)",
  fibers: "Fibres (g)",
};

export default function EditRecipe() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  const [categories, setCategories] = useState<Option[]>([]);
  const [tags, setTags] = useState<Option[]>([]);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [shortDesc, setShortDesc] = useState("");
  const [longDesc, setLongDesc] = useState("");
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [categoryId, setCategoryId] = useState<number | undefined>();
  const [tagIds, setTagIds] = useState<number[]>([]);
  const [prepTimeMin, setPrepTimeMin] = useState(15);
  const [cookTimeMin, setCookTimeMin] = useState(15);
  const [portions, setPortions] = useState(2);
  const [difficulty, setDifficulty] = useState("FACILE");
  const [ingredients, setIngredients] = useState<string[]>([]);
  const [steps, setSteps] = useState<string[]>([]);
  const [nutrition, setNutrition] = useState({
    calories: 0,
    proteins: 0,
    carbs: 0,
    fats: 0,
    fibers: 0,
  });
  const [uploading, setUploading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    fetch("/api/meta")
      .then((r) => r.json())
      .then((m) => {
        setCategories(m.categories);
        setTags(m.tags);
      });
    fetch(`/api/admin/recipe/${id}`)
      .then((r) => r.json())
      .then((rec) => {
        setName(rec.name);
        setSlug(rec.slug);
        setShortDesc(rec.shortDesc);
        setLongDesc(rec.longDesc);
        setImageUrl(rec.imageUrl);
        setCategoryId(rec.categoryId);
        setTagIds(rec.tags.map((t: { tagId: number }) => t.tagId));
        setPrepTimeMin(rec.prepTimeMin);
        setCookTimeMin(rec.cookTimeMin);
        setPortions(rec.portions);
        setDifficulty(rec.difficulty);
        setIngredients(rec.ingredients.map((i: { text: string }) => i.text));
        setSteps(rec.steps.map((s: { text: string }) => s.text));
        if (rec.nutrition) setNutrition(rec.nutrition);
      });
  }, [id]);

  const uploadImage = async (file: File) => {
    setUploading(true);
    const form = new FormData();
    form.append("file", file);
    try {
      const res = await fetch("/api/upload", { method: "POST", body: form });
      const json = await res.json();
      if (json.url) setImageUrl(json.url);
    } finally {
      setUploading(false);
    }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      name,
      slug,
      shortDesc,
      longDesc,
      imageUrl,
      categoryId,
      tagIds,
      prepTimeMin,
      cookTimeMin,
      portions,
      difficulty,
      ingredients: ingredients.filter(Boolean),
      steps: steps.filter(Boolean),
      nutrition,
    };
    const res = await fetch(`/api/recipes/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) router.push("/admin");
  };

  return (
    <div className="py-10">
      <h1 className="font-serif text-3xl mb-6">Modifier la recette</h1>
      <form onSubmit={submit} className="space-y-6">
        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl p-6 space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Nom de la recette</label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Identifiant URL (Slug)</label>
              <input
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                className="w-full rounded-xl border px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Description courte</label>
              <input
                value={shortDesc}
                onChange={(e) => setShortDesc(e.target.value)}
                className="w-full rounded-xl border px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Description longue</label>
              <textarea
                value={longDesc}
                onChange={(e) => setLongDesc(e.target.value)}
                className="w-full rounded-xl border px-3 py-2 h-32"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Photo de la recette</label>
              <div className="border-2 border-dashed border-gray-300 rounded-xl p-4 text-center hover:bg-gray-50 transition-colors relative">
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) uploadImage(f);
                  }}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
                {uploading ? (
                  <div className="text-sm text-gray-500">Téléchargement en cours...</div>
                ) : imageUrl ? (
                  <div className="relative h-48 w-full">
                    <Image
                      src={imageUrl}
                      alt="Aperçu"
                      fill
                      className="object-contain rounded-lg"
                    />
                    <div className="absolute bottom-2 right-2 bg-white/80 px-2 py-1 rounded text-xs">
                      Changer l'image
                    </div>
                  </div>
                ) : (
                  <div className="py-8 text-gray-500">
                    <span className="block text-2xl mb-2">📷</span>
                    Cliquez ou glissez une image ici
                  </div>
                )}
              </div>
            </div>
          </div>
          <div className="bg-white rounded-2xl p-6 space-y-4">
            <div className="grid grid-cols-1 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Catégorie</label>
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(Number(e.target.value))}
                  className="w-full rounded-xl border px-3 py-2 bg-white"
                >
                  <option value={""}>Choisir une catégorie...</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Tags & Styles</label>
              <div className="flex flex-wrap gap-2">
                {tags.map((t) => {
                  const checked = tagIds.includes(t.id);
                  return (
                    <label
                      key={t.id}
                      className={`cursor-pointer px-3 py-1 rounded-full text-sm border transition-colors ${
                        checked
                          ? "bg-black text-white border-black"
                          : "bg-white text-gray-700 border-gray-200 hover:border-gray-400"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => {
                          setTagIds((prev) =>
                            checked ? prev.filter((i) => i !== t.id) : [...prev, t.id]
                          );
                        }}
                        className="hidden"
                      />
                      {t.name}
                    </label>
                  );
                })}
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Préparation (min)</label>
                <input
                  type="number"
                  value={prepTimeMin}
                  onChange={(e) => setPrepTimeMin(Number(e.target.value))}
                  className="w-full rounded-xl border px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Cuisson (min)</label>
                <input
                  type="number"
                  value={cookTimeMin}
                  onChange={(e) => setCookTimeMin(Number(e.target.value))}
                  className="w-full rounded-xl border px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Portions</label>
                <input
                  type="number"
                  value={portions}
                  onChange={(e) => setPortions(Number(e.target.value))}
                  className="w-full rounded-xl border px-3 py-2"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Difficulté</label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
                className="w-full rounded-xl border px-3 py-2 bg-white"
              >
                <option value="FACILE">Facile</option>
                <option value="INTERMEDIAIRE">Intermédiaire</option>
                <option value="DIFFICILE">Difficile</option>
              </select>
            </div>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl p-6">
            <div className="font-medium mb-4 text-lg">Ingrédients</div>
            <div className="space-y-3">
              {ingredients.map((ing, i) => (
                <div key={i} className="flex gap-2">
                  <input
                    value={ing}
                    onChange={(e) => {
                      const arr = [...ingredients];
                      arr[i] = e.target.value;
                      setIngredients(arr);
                    }}
                    className="flex-1 rounded-xl border px-3 py-2"
                    placeholder={`Ingrédient ${i + 1}`}
                  />
                  {ingredients.length > 1 && (
                    <button
                      type="button"
                      onClick={() => {
                        const arr = [...ingredients];
                        arr.splice(i, 1);
                        setIngredients(arr);
                      }}
                      className="px-3 text-red-500 hover:bg-red-50 rounded-lg"
                    >
                      ✕
                    </button>
                  )}
                </div>
              ))}
              <button
                type="button"
                className="w-full rounded-xl border-2 border-dashed border-gray-200 py-2 text-sm text-gray-500 hover:border-gray-400 hover:text-gray-700 transition-colors"
                onClick={() => setIngredients((prev) => [...prev, ""])}
              >
                + Ajouter un ingrédient
              </button>
            </div>
          </div>
          <div className="bg-white rounded-2xl p-6">
            <div className="font-medium mb-4 text-lg">Instructions</div>
            <div className="space-y-3">
              {steps.map((st, i) => (
                <div key={i} className="flex gap-2">
                  <span className="py-2 text-gray-400 font-mono w-6 text-right">{i + 1}.</span>
                  <textarea
                    value={st}
                    onChange={(e) => {
                      const arr = [...steps];
                      arr[i] = e.target.value;
                      setSteps(arr);
                    }}
                    className="flex-1 rounded-xl border px-3 py-2 min-h-[60px]"
                    placeholder={`Étape ${i + 1}`}
                  />
                  {steps.length > 1 && (
                    <button
                      type="button"
                      onClick={() => {
                        const arr = [...steps];
                        arr.splice(i, 1);
                        setSteps(arr);
                      }}
                      className="px-3 text-red-500 hover:bg-red-50 rounded-lg h-10"
                    >
                      ✕
                    </button>
                  )}
                </div>
              ))}
              <button
                type="button"
                className="w-full rounded-xl border-2 border-dashed border-gray-200 py-2 text-sm text-gray-500 hover:border-gray-400 hover:text-gray-700 transition-colors"
                onClick={() => setSteps((prev) => [...prev, ""])}
              >
                + Ajouter une étape
              </button>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6">
          <div className="font-medium mb-4 text-lg">Valeurs nutritionnelles (pour 100g ou par portion)</div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
            {(Object.keys(NUTRITION_LABELS) as Array<keyof typeof NUTRITION_LABELS>).map((k) => (
              <div key={k}>
                <label className="block text-sm font-medium mb-1 text-gray-600">{NUTRITION_LABELS[k]}</label>
                <input
                  type="number"
                  value={nutrition[k]}
                  onChange={(e) =>
                    setNutrition((prev) => ({ ...prev, [k]: Number(e.target.value) }))
                  }
                  className="w-full rounded-xl border px-3 py-2"
                />
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-end gap-4">
          <button
            type="button"
            onClick={() => router.back()}
            className="rounded-full px-6 py-3 hover:bg-gray-100"
          >
            Annuler
          </button>
          <button className="rounded-full bg-black text-white px-8 py-3 font-medium hover:bg-gray-800 transition-colors">
            Mettre à jour
          </button>
        </div>
      </form>
    </div>
  );
}