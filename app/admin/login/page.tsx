"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminLogin() {
  const [email, setEmail] = useState("admin@atelier.local");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const router = useRouter();
  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    if (res.ok) router.push("/admin");
    else setError("Identifiants invalides");
  };
  return (
    <div className="py-10">
      <h1 className="font-serif text-3xl mb-6">Connexion admin</h1>
      <form onSubmit={onSubmit} className="max-w-sm bg-white rounded-2xl p-6 space-y-4">
        <div className="space-y-2">
          <label>Email</label>
          <input
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-xl border px-3 py-2"
          />
        </div>
        <div className="space-y-2">
          <label>Mot de passe</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-xl border px-3 py-2"
          />
        </div>
        {error && <div className="text-red-600 text-sm">{error}</div>}
        <button className="rounded-full bg-black text-white px-5 py-2">Se connecter</button>
      </form>
    </div>
  );
}
