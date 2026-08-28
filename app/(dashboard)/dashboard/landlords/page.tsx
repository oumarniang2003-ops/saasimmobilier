"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Plus, Building2, Phone, ChevronRight, X, Pencil, Trash2, Search } from "lucide-react";

type Landlord = {
  id: string; name: string; phone: string | null; email: string | null;
  leases: { id: string; propertyLabel: string }[];
};

const emptyForm = { name: "", phone: "", email: "" };

export default function LandlordsPage() {
  const [landlords, setLandlords] = useState<Landlord[]>([]);
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [search, setSearch] = useState("");

  function load() {
    fetch("/api/landlords").then((r) => r.json()).then(setLandlords);
  }
  useEffect(load, []);

  function startCreate() {
    setEditingId(null);
    setForm(emptyForm);
    setOpen(true);
  }

  function startEdit(l: Landlord) {
    setEditingId(l.id);
    setForm({ name: l.name, phone: l.phone ?? "", email: l.email ?? "" });
    setOpen(true);
  }

  function cancel() {
    setOpen(false);
    setEditingId(null);
    setForm(emptyForm);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    await fetch(editingId ? `/api/landlords/${editingId}` : "/api/landlords", {
      method: editingId ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    cancel();
    load();
  }

  async function handleDelete(l: Landlord) {
    const confirmed = window.confirm(
      `Supprimer le bailleur "${l.name}" ? Les biens qui lui sont associés resteront, mais ne seront plus rattachés à un bailleur.`
    );
    if (!confirmed) return;
    await fetch(`/api/landlords/${l.id}`, { method: "DELETE" });
    load();
  }

  const filteredLandlords = useMemo(() => {
    if (!search.trim()) return landlords;
    const q = search.trim().toLowerCase();
    return landlords.filter((l) => l.name.toLowerCase().includes(q) || (l.phone ?? "").includes(q));
  }, [landlords, search]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="font-display text-2xl font-bold text-ink">Bailleurs</h1>
          <p className="text-sm text-neutral-500 mt-1">Les propriétaires dont vous gérez les biens.</p>
        </div>
        <button
          onClick={() => (open ? cancel() : startCreate())}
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
            {editingId ? "Enregistrer les modifications" : "Enregistrer"}
          </button>
        </form>
      )}

      <div className="relative sm:w-64">
        <Search className="size-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          placeholder="Rechercher..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full rounded-xl border border-neutral-300 bg-white pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand"
        />
      </div>

      <div className="bg-white rounded-2xl border border-neutral-200 divide-y divide-neutral-100 overflow-hidden shadow-sm">
        {filteredLandlords.map((l) => (
          <div key={l.id} className="px-4 sm:px-5 py-3.5 flex justify-between items-center gap-3 hover:bg-neutral-50 transition-colors">
            <Link href={`/dashboard/landlords/${l.id}`} className="min-w-0 flex-1">
              <p className="font-semibold text-ink truncate">{l.name}</p>
              {l.phone && (
                <p className="text-xs text-neutral-500 flex items-center gap-1 mt-0.5">
                  <Phone className="size-3" /> {l.phone}
                </p>
              )}
            </Link>
            <Link href={`/dashboard/landlords/${l.id}`} className="text-xs text-brand font-semibold flex items-center gap-1 shrink-0">
              <Building2 className="size-3.5" />
              {l.leases.length} bien{l.leases.length > 1 ? "s" : ""} géré{l.leases.length > 1 ? "s" : ""}
              <ChevronRight className="size-3.5" />
            </Link>
            <div className="flex items-center gap-1 shrink-0 border-l border-neutral-100 pl-3 ml-1">
              <button
                onClick={() => startEdit(l)}
                aria-label="Modifier"
                className="p-1.5 rounded-lg text-neutral-400 hover:text-brand hover:bg-brand/10 transition-colors"
              >
                <Pencil className="size-4" />
              </button>
              <button
                onClick={() => handleDelete(l)}
                aria-label="Supprimer"
                className="p-1.5 rounded-lg text-neutral-400 hover:text-red-600 hover:bg-red-50 transition-colors"
              >
                <Trash2 className="size-4" />
              </button>
            </div>
          </div>
        ))}
        {filteredLandlords.length === 0 && (
          <div className="px-4 py-12 text-center flex flex-col items-center">
            <Building2 className="size-9 text-neutral-300 mb-3" />
            <p className="text-sm text-neutral-500">
              {landlords.length === 0 ? "Aucun bailleur pour le moment." : "Aucun bailleur ne correspond à la recherche."}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
