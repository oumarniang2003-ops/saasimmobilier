"use client";

import { useEffect, useState } from "react";
import { UserPlus, Mail, X, Trash2, Users } from "lucide-react";

type Member = { id: string; name: string; email: string; createdAt: string };

const emptyForm = { name: "", email: "", password: "" };

export default function TeamPage() {
  const [members, setMembers] = useState<Member[]>([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  function load() {
    fetch("/api/users").then((r) => r.json()).then(setMembers);
  }
  useEffect(load, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    const res = await fetch("/api/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setSaving(false);
    if (!res.ok) {
      const data = await res.json().catch(() => null);
      setError(data?.error ?? "Une erreur est survenue.");
      return;
    }
    setForm(emptyForm);
    setOpen(false);
    load();
  }

  async function handleDelete(m: Member) {
    const confirmed = window.confirm(`Retirer "${m.name}" de l'agence ? Cette personne ne pourra plus se connecter.`);
    if (!confirmed) return;
    const res = await fetch(`/api/users/${m.id}`, { method: "DELETE" });
    if (!res.ok) {
      const data = await res.json().catch(() => null);
      alert(data?.error ?? "Une erreur est survenue.");
      return;
    }
    load();
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="font-display text-2xl font-bold text-ink">Mon équipe</h1>
          <p className="text-sm text-neutral-500 mt-1">Les agents qui ont accès à cette agence.</p>
        </div>
        <button
          onClick={() => {
            setError(null);
            setOpen(!open);
          }}
          className="flex items-center gap-1.5 rounded-xl bg-brand hover:bg-brand-dark text-white text-sm font-semibold px-4 py-2.5 shadow-md shadow-brand/20 transition-colors"
        >
          {open ? <X className="size-4" /> : <UserPlus className="size-4" />}
          <span>{open ? "Annuler" : "Ajouter un agent"}</span>
        </button>
      </div>

      {open && (
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-neutral-200 p-5 grid grid-cols-1 sm:grid-cols-2 gap-3 shadow-sm">
          <input required placeholder="Nom de l'agent" className="sm:col-span-2 rounded-lg border border-neutral-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand"
            value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <input required type="email" placeholder="Email (pour se connecter)" className="rounded-lg border border-neutral-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand"
            value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <input required type="password" minLength={8} placeholder="Mot de passe (8 caractères min.)" className="rounded-lg border border-neutral-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand"
            value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          <p className="sm:col-span-2 text-xs text-neutral-400">
            Communiquez ensuite ces identifiants vous-même à votre collègue (WhatsApp, SMS...).
          </p>
          {error && <p className="sm:col-span-2 text-sm text-red-600">{error}</p>}
          <button type="submit" disabled={saving} className="sm:col-span-2 rounded-lg bg-brand hover:bg-brand-dark text-white text-sm font-semibold py-2.5 transition-colors disabled:opacity-60">
            {saving ? "Ajout..." : "Ajouter"}
          </button>
        </form>
      )}

      <div className="bg-white rounded-2xl border border-neutral-200 divide-y divide-neutral-100 overflow-hidden shadow-sm">
        {members.map((m) => (
          <div key={m.id} className="px-4 sm:px-5 py-3.5 flex justify-between items-center gap-3">
            <div className="min-w-0">
              <p className="font-semibold text-ink truncate">{m.name}</p>
              <p className="text-xs text-neutral-500 flex items-center gap-1 mt-0.5">
                <Mail className="size-3" /> {m.email}
              </p>
            </div>
            {members.length > 1 && (
              <button
                onClick={() => handleDelete(m)}
                aria-label="Retirer"
                className="p-1.5 rounded-lg text-neutral-400 hover:text-red-600 hover:bg-red-50 transition-colors shrink-0"
              >
                <Trash2 className="size-4" />
              </button>
            )}
          </div>
        ))}
        {members.length === 0 && (
          <div className="px-4 py-12 text-center flex flex-col items-center">
            <Users className="size-9 text-neutral-300 mb-3" />
            <p className="text-sm text-neutral-500">Aucun agent pour le moment.</p>
          </div>
        )}
      </div>
    </div>
  );
}
