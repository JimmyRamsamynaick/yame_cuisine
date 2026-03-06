"use client";
export default function AdminDeleteButton({ id, onDone }: { id: number; onDone?: () => void }) {
  const remove = async () => {
    await fetch(`/api/recipes/${id}`, { method: "DELETE" });
    onDone?.();
  };
  return (
    <button onClick={remove} className="px-3 py-1 rounded-lg bg-red-600 text-white">
      Supprimer
    </button>
  );
}
