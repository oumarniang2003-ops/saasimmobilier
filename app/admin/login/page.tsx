"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { Lock, ShieldAlert } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const res = await signIn("admin", { password, redirect: false });
    setLoading(false);

    if (res?.error) {
      setError("Mot de passe incorrect.");
      return;
    }
    router.push("/admin");
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-ink flex items-center justify-center p-4">
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-sm space-y-5"
      >
        <div className="flex flex-col items-center text-center gap-2">
          <div className="size-11 rounded-full bg-ink/5 flex items-center justify-center">
            <ShieldAlert className="size-5 text-ink" />
          </div>
          <h1 className="font-display text-xl font-bold text-ink">Console admin</h1>
          <p className="text-sm text-neutral-500">Accès réservé à l'exploitant de LoyerFacile.</p>
        </div>

        <div className="relative">
          <Lock className="size-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="password"
            required
            autoFocus
            placeholder="Mot de passe admin"
            className="w-full rounded-lg border border-neutral-300 pl-9 pr-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-ink hover:bg-black text-white text-sm font-semibold py-2.5 transition-colors disabled:opacity-60"
        >
          {loading ? "Connexion..." : "Se connecter"}
        </button>
      </form>
    </div>
  );
}
