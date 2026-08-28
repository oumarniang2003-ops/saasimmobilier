"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Home, UserPlus } from "lucide-react";

export default function SignupPage() {
  const router = useRouter();
  const [form, setForm] = useState({ agencyName: "", ownerName: "", email: "", password: "" });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      setLoading(false);

      let data;
      try {
        data = await res.json();
      } catch (err) {
        // Le serveur a renvoyé une réponse qui n'est pas du JSON (ex: erreur 500 HTML)
      }

      if (!res.ok) {
        setError(data?.error?.formErrors?.[0] ?? data?.error ?? "Une erreur serveur est survenue (problème de base de données).");
        return;
      }

      router.push("/login?signup=success");
    } catch (err) {
      setLoading(false);
      setError("Impossible de contacter le serveur. Veuillez vérifier votre connexion.");
    }
  }

  return (
    <main className="min-h-screen bg-paper flex flex-col items-center justify-center px-4 relative overflow-hidden">
      <div className="pointer-events-none absolute -top-32 -left-32 w-96 h-96 bg-brand/15 rounded-full blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 right-0 w-72 h-72 bg-accent/10 rounded-full blur-3xl" />

      <div className="w-full max-w-md space-y-6 relative z-10">
        <div className="flex flex-col items-center text-center gap-3">
          <div className="size-14 rounded-2xl bg-gradient-to-tr from-brand to-orange-400 text-white flex items-center justify-center shadow-md shadow-brand/20">
            <Home className="size-7" />
          </div>
          <span className="font-display text-2xl font-extrabold text-ink">LoyerFacile</span>
        </div>

        <div className="bg-white/90 backdrop-blur-md border border-neutral-200/60 shadow-[0_8px_30px_rgb(37,99,235,0.08)] rounded-3xl overflow-hidden">
          <div className="pt-7 px-7 pb-4 text-center">
            <h1 className="font-display text-xl font-bold text-ink">Créez votre agence</h1>
            <p className="text-xs text-neutral-500 mt-1.5">Suivez vos loyers dès aujourd'hui.</p>
          </div>
          <div className="px-7 pb-7">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-neutral-400 uppercase tracking-wider">Nom de l'agence</label>
                <input
                  required
                  className="h-10 rounded-full border border-neutral-200 bg-white px-4 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand"
                  value={form.agencyName}
                  onChange={(e) => setForm({ ...form, agencyName: e.target.value })}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-neutral-400 uppercase tracking-wider">Votre nom</label>
                <input
                  required
                  className="h-10 rounded-full border border-neutral-200 bg-white px-4 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand"
                  value={form.ownerName}
                  onChange={(e) => setForm({ ...form, ownerName: e.target.value })}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-neutral-400 uppercase tracking-wider">Email</label>
                <input
                  required
                  type="email"
                  className="h-10 rounded-full border border-neutral-200 bg-white px-4 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-neutral-400 uppercase tracking-wider">Mot de passe</label>
                <input
                  required
                  type="password"
                  minLength={8}
                  className="h-10 rounded-full border border-neutral-200 bg-white px-4 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                />
              </div>

              {error && <p className="text-xs text-red-600 font-semibold">{error}</p>}

              <button
                type="submit"
                disabled={loading}
                className="w-full h-11 rounded-full font-semibold shadow-md shadow-brand/20 hover:opacity-95 transition-all bg-gradient-to-r from-brand to-orange-500 text-white flex items-center justify-center gap-2 disabled:opacity-60"
              >
                <UserPlus className="size-4" />
                {loading ? "Création..." : "Créer mon compte"}
              </button>
            </form>

            <div className="text-center pt-4 mt-4 border-t border-neutral-100">
              <p className="text-xs text-neutral-500">
                Déjà un compte ?{" "}
                <Link href="/login" className="text-brand hover:underline font-bold">
                  Se connecter
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
