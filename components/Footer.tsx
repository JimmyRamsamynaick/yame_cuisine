export default function Footer() {
  return (
    <footer className="mt-16 border-t">
      <div className="mx-auto max-w-6xl px-4 py-8 text-sm text-zinc-600">
        © {new Date().getFullYear()} Atelier Recettes
      </div>
    </footer>
  );
}
