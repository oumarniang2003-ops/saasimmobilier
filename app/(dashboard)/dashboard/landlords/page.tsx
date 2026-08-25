"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, Building2, Phone, ChevronRight, X } from "lucide-react";

type Landlord = {
  id: string; name: string; phone: string | null; email: string | null;
  leases: { id: string; propertyLabel: string }[];
};

export default function LandlordsPage() {
  const [landlords, setLandlords] = useState<Landlord[]>([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", phone: "", email: "" });

  function load() {
    fetch("/api/landlords").then((r) => r.json()).then(setLandlords);
  }
  useEffect(load, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    await fetch("/api/landlords", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setForm({ name: "", phone: "", email: "" });
    setOpen(false);
    load();
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="font-display text-2xl font-bold text-ink">Bailleurs</h1>
          <p className="text-sm text-neutral-500 mt-1">Les propriétaires dont vous gérez les biens.</p>
        </div>
        <button
          onClick={() => setOpen(!open)}
          className="flex items-center gap-1.5 rounded-xl bg-brand hover:bg-brand-dark text-white text-sm font-semibold px-4 py-2.5 shadow-md shadow-brand/20 transition-colors"
        >
          {open ? <X className="size-4" /> : <Plus className="size-4" />}
          <span>{open ? "Annuler" : "Nouveau bailleur"}</span>
        </button>
      </div>

      {open && (
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-neutral-200 p-5 grid grid-cols-1 sm:grid-cols-2 gap-3 shadow-sm">
          <input required placeholder="Nom du bailleur" className="sm:col-span-2 rounded-lg border border-neutral-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand"
            value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <input placeholder="Téléphone" className="rounded-lg border border-neutral-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand"
            value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          <input placeholder="Email (optionnel)" className="rounded-lg border border-neutral-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand"
            value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <button type="submit" className="sm:col-span-2 rounded-lg bg-brand hover:bg-brand-dark text-white text-sm font-semibold py-2.5 transition-colors">
            Enregistrer
          </button>
        </form>
      )}

      <div className="bg-white rounded-2xl border border-neutral-200 divide-y divide-neutral-100 overflow-hidden shadow-sm">
        {landlords.map((l) => (
          <Link
            key={l.id}
            href={`/dashboard/landlords/${l.id}`}
            className="px-4 sm:px-5 py-3.5 flex justify-between items-center gap-3 hover:bg-neutral-50 transition-colors"
          >
            <div className="min-w-0">
              <p className="font-semibold text-ink truncate">{l.name}</p>
              {l.phone && (
                <p className="text-xs text-neutral-500 flex items-center gap-1 mt-0.5">
                  <Phone className="size-3" /> {l.phone}
                </p>
              )}
            </div>
            <span className="text-xs text-brand font-semibold flex items-center gap-1 shrink-0">
              <Building2 className="size-3.5" />
              {l.leases.length} bien{l.leases.length > 1 ? "s" : ""} géré{l.leases.length > 1 ? "s" : ""}
              <ChevronRight className="size-3.5" />
            </span>
          </Link>
        ))}
        {landlords.length === 0 && (
          <div className="px-4 py-12 text-center flex flex-col items-center">
            <Building2 className="size-9 text-neutral-300 mb-3" />
            <p className="text-sm text-neutral-500">Aucun bailleur pour le moment.</p>
          </div>
        )}
      </div>
    </div>
  );
}
