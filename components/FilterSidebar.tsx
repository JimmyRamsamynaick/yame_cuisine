"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo } from "react";

export default function FilterSidebar({
  categories,
  tags,
}: {
  categories: { slug: string; name: string }[];
  tags: { slug: string; name: string }[];
}) {
  const router = useRouter();
  const params = useSearchParams();
  const q = params.get("q") || "";

  const update = (k: string, v: string | null) => {
    const sp = new URLSearchParams(params.toString());
    if (v) sp.set(k, v);
    else sp.delete(k);
    router.push(`/catalogue?${sp.toString()}`);
  };

  const selected = useMemo(
    () => ({
      category: params.get("category") || "",
      tag: params.get("tag") || "",
      maxTime: params.get("maxTime") || "nolimit",
    }),
    [params]
  );

  return (
    <aside className="w-full sm:w-64 sm:sticky sm:top-20 sm:self-start rounded-2xl bg-[#f8f4ee] p-4 text-sm">
      <div className="space-y-4">
        <div>
          <input
            defaultValue={q}
            onKeyDown={(e) => {
              if (e.key === "Enter") update("q", (e.target as HTMLInputElement).value);
            }}
            placeholder="tacos, curry, brunch..."
            className="w-full rounded-xl border px-3 py-2 bg-white"
          />
        </div>
        <div>
          <div className="font-medium mb-2">Catégories</div>
          <div className="space-y-2">
            <label className="flex items-center gap-2">
              <input
                type="radio"
                checked={!selected.category}
                onChange={() => update("category", null)}
              />
              Toutes les catégories
            </label>
            {categories.map((c) => (
              <label key={c.slug} className="flex items-center gap-2">
                <input
                  type="radio"
                  checked={selected.category === c.slug}
                  onChange={() => update("category", c.slug)}
                />
                {c.name}
              </label>
            ))}
          </div>
        </div>
        <div>
          <div className="font-medium mb-2">Styles</div>
          <div className="space-y-2">
            {tags.map((t) => (
              <label key={t.slug} className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={selected.tag === t.slug}
                  onChange={() =>
                    update("tag", selected.tag === t.slug ? null : t.slug)
                  }
                />
                {t.name}
              </label>
            ))}
          </div>
        </div>
        <div>
          <div className="font-medium mb-2">Temps max</div>
          <div className="space-y-2">
            {[
              { val: "nolimit", label: "Sans limite" },
              { val: "15", label: "15 min" },
              { val: "30", label: "30 min" },
              { val: "60", label: "1h" },
            ].map((opt) => (
              <label key={opt.val} className="flex items-center gap-2">
                <input
                  type="radio"
                  checked={selected.maxTime === opt.val}
                  onChange={() => update("maxTime", opt.val)}
                />
                {opt.label}
              </label>
            ))}
          </div>
        </div>
      </div>
    </aside>
  );
}
