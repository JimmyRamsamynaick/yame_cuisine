"use client";
import { useEffect, useState } from "react";

export default function AdminCategories() {
  const [items, setItems] = useState<{ id: number; name: string; slug: string }[]>([]);
  const [name, setName] = useState("");
  const load = () =>
    fetch("/api/categories")
      .then((r) => r.json())
      .then(setItems);
  useEffect(() => {
    load();
  }, []);
  const add = async () => {
    await fetch("/api/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name }),
    });
    setName("");
    load();
  };
  const remove = async (id: number) => {
    await fetch(`/api/categories/${id}`, { method: "DELETE" });
    load();
  };
  return (
    <div className="py-10">
      <h1 className="font-serif text-3xl mb-6">Catégories</h1>
      <div className="flex gap-2">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="rounded-xl border px-3 py-2 bg-white"
          placeholder="Nouvelle catégorie"
        />
        <button onClick={add} className="rounded-lg bg-black text-white px-4 py-2">
          Ajouter
        </button>
      </div>
      <ul className="mt-6 space-y-2">
        {items.map((it) => (
          <li key={it.id} className="flex items-center justify-between bg-white rounded-xl p-3">
            <span>{it.name}</span>
            <button
              onClick={() => remove(it.id)}
              className="rounded-lg bg-red-600 text-white px-3 py-1"
            >
              Supprimer
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
