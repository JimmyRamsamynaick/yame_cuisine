import Link from "next/link";
import { adminCookieName } from "@/lib/auth";
import { cookies } from "next/headers";

export default async function Navbar() {
  const c = await cookies();
  const isAdmin = !!c.get(adminCookieName());
  return (
    <header className="sticky top-0 z-40 w-full backdrop-blur bg-[rgba(255,255,255,0.8)]">
      <div className="mx-auto max-w-6xl px-4 py-4 flex items-center justify-between">
        <Link href="/" className="font-serif text-2xl">
          Atelier Recettes
        </Link>
        <nav className="flex items-center gap-6">
          <Link href="/" className="hover:underline">
            Accueil
          </Link>
          <Link href="/catalogue" className="hover:underline">
            Catalogue
          </Link>
          {isAdmin && (
            <Link href="/admin" className="hover:underline">
              Admin
            </Link>
          )}
          {isAdmin && (
            <form action="/api/auth/logout" method="post">
              <button className="rounded-full bg-black text-white px-4 py-2">
                Se deconnecter
              </button>
            </form>
          )}
        </nav>
      </div>
    </header>
  );
}
