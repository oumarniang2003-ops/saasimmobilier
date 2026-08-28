"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Home, LogIn } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const res = await signIn("credentials", { email, password, redirect: false });
    setLoading(false);

    if (res?.error) {
      setError("Email ou mot de passe incorrect.");
      return;
    }
    router.push("/dashboard/rent");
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
            <h1 className="font-display text-xl font-bold text-ink">Connexion</h1>
            <p className="text-xs text-neutral-500 mt-1.5">Connectez-vous pour accéder à votre espace agence.</p>
          </div>
          <div className="px-7 pb-7">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-neutral-400 uppercase tracking-wider">Adresse email</label>
                <input
                  required
                  type="email"
                  placeholder="nom@exemple.com"
                  className="h-10 rounded-full border border-neutral-200 bg-white px-4 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-neutral-400 uppercase tracking-wider">Mot de passe</label>
                <input
                  required
                  type="password"
                  placeholder="••••••••"
                  className="h-10 rounded-full border border-neutral-200 bg-white px-4 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>

              {error && <p className="text-xs text-red-600 font-semibold">{error}</p>}

              <button
                type="submit"
                disabled={loading}
                className="w-full h-11 rounded-full font-semibold shadow-md shadow-brand/20 hover:opacity-95 transition-all bg-gradient-to-r from-brand to-orange-500 text-white flex items-center justify-center gap-2 disabled:opacity-60"
              >
                <LogIn className="size-4" />
                {loading ? "Connexion en cours..." : "Se connecter"}
              </button>
            </form>

            <div className="text-center pt-4 mt-4 border-t border-neutral-100">
              <p className="text-xs text-neutral-500">
                Pas encore de compte ?{" "}
                <Link href="/signup" className="text-brand hover:underline font-bold">
                  Créer une agence
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
