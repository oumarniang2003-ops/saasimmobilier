"use client";

import { useEffect, useState } from "react";
import { Plus, Users, Phone, Building2, X, Pencil, Trash2 } from "lucide-react";

type Tenant = {
  id: string; name: string; phone: string | null; email: string | null;
  leases: { id: string; propertyLabel: string; monthlyRent: number; dueDay: number; landlordId?: string | null; landlordName?: string | null }[];
  currentMonthStatus: "PENDING" | "PAID" | "PARTIAL" | "OVERDUE" | null;
};

type Landlord = { id: string; name: string };

const statusStyle: Record<string, string> = {
  PENDING: "bg-neutral-100 text-neutral-600 border-neutral-200",
  PAID: "bg-emerald-100 text-emerald-700 border-emerald-200",
  PARTIAL: "bg-amber-100 text-amber-700 border-amber-200",
  OVERDUE: "bg-red-100 text-red-700 border-red-200",
};
const statusLabel: Record<string, string> = {
  PENDING: "En attente",
  PAID: "Payé ce mois",
  PARTIAL: "Payé en partie",
  OVERDUE: "En retard",
};

type Filter = "ALL" | "PAID" | "UNPAID";

const emptyForm = {
  name: "", phone: "", email: "", propertyLabel: "", monthlyRent: 0, dueDay: 5, landlordId: "",
};

export default function TenantsPage() {
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [landlords, setLandlords] = useState<Landlord[]>([]);
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>("ALL");
  const [form, setForm] = useState(emptyForm);

  function load() {
    fetch("/api/tenants").then((r) => r.json()).then(setTenants);
    fetch("/api/landlords").then((r) => r.json()).then(setLandlords);
  }
  useEffect(load, []);

  function startCreate() {
    setEditingId(null);
    setForm(emptyForm);
    setOpen(true);
  }

  function startEdit(t: Tenant) {
    const lease = t.leases[0];
    setEditingId(t.id);
    setForm({
      name: t.name,
      phone: t.phone ?? "",
      email: t.email ?? "",
      propertyLabel: lease?.propertyLabel ?? "",
      monthlyRent: lease ? Number(lease.monthlyRent) : 0,
      dueDay: lease?.dueDay ?? 5,
      landlordId: lease?.landlordId ?? "",
    });
    setOpen(true);
  }

  function cancel() {
    setOpen(false);
    setEditingId(null);
    setForm(emptyForm);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    await fetch(editingId ? `/api/tenants/${editingId}` : "/api/tenants", {
      method: editingId ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    cancel();
    load();
  }

  async function handleDelete(t: Tenant) {
    const confirmed = window.confirm(
      `Supprimer le locataire "${t.name}" ? Son bail et tout son historique de loyers seront définitivement supprimés.`
    );
    if (!confirmed) return;
    await fetch(`/api/tenants/${t.id}`, { method: "DELETE" });
    load();
  }

  const filteredTenants = tenants.filter((t) => {
    if (filter === "ALL") return true;
    if (filter === "PAID") return t.currentMonthStatus === "PAID";
    if (filter === "UNPAID") return t.currentMonthStatus && t.currentMonthStatus !== "PAID";
    return true;
  });

  const paidCount = tenants.filter((t) => t.currentMonthStatus === "PAID").length;
  const unpaidCount = tenants.filter((t) => t.currentMonthStatus && t.currentMonthStatus !== "PAID").length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="font-display text-2xl font-bold text-ink">Locataires</h1>
          <p className="text-sm text-neutral-500 mt-1">Gérez vos locataires et leurs baux.</p>
        </div>
        <button
          onClick={() => (open ? cancel() : startCreate())}
          className="flex items-center gap-1.5 rounded-xl bg-brand hover:bg-brand-dark text-white text-sm font-semibold px-4 py-2.5 shadow-md shadow-brand/20 transition-colors"
        >
          {open ? <X className="size-4" /> : <Plus className="size-4" />}
          <span>{open ? "Annuler" : "Nouveau locataire"}</span>
        </button>
      </div>

      {open && (
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-neutral-200 p-5 grid grid-cols-1 sm:grid-cols-2 gap-3 shadow-sm">
          <input required placeholder="Nom du locataire" className="sm:col-span-2 rounded-lg border border-neutral-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand"
            value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <input placeholder="Téléphone (pour WhatsApp)" className="rounded-lg border border-neutral-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand"
            value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          <input placeholder="Email (optionnel)" className="rounded-lg border border-neutral-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand"
            value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <input required placeholder="Bien loué (ex: Appart 3B, Almadies)" className="sm:col-span-2 rounded-lg border border-neutral-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand"
            value={form.propertyLabel} onChange={(e) => setForm({ ...form, propertyLabel: e.target.value })} />
          <input required type="number" min={0} placeholder="Loyer mensuel (F)" className="rounded-lg border border-neutral-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand"
            value={form.monthlyRent || ""} onChange={(e) => setForm({ ...form, monthlyRent: parseFloat(e.target.value) || 0 })} />
          <input type="number" min={1} max={28} placeholder="Jour d'échéance (ex: 5)" className="rounded-lg border border-neutral-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand"
            value={form.dueDay} onChange={(e) => setForm({ ...form, dueDay: parseInt(e.target.value) || 5 })} />
          <select
            className="sm:col-span-2 rounded-lg border border-neutral-300 px-3 py-2.5 text-sm cursor-pointer focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand"
            value={form.landlordId}
            onChange={(e) => setForm({ ...form, landlordId: e.target.value })}
          >
            <option value="">Aucun bailleur associé (optionnel)</option>
            {landlords.map((l) => (
              <option key={l.id} value={l.id}>{l.name}</option>
            ))}
          </select>
          {landlords.length === 0 && (
            <p className="sm:col-span-2 text-xs text-neutral-400 -mt-2">
              Aucun bailleur enregistré pour l'instant — ajoutez-en un dans "Bailleurs" pour pouvoir l'associer ici.
            </p>
          )}
          <button type="submit" className="sm:col-span-2 rounded-lg bg-brand hover:bg-brand-dark text-white text-sm font-semibold py-2.5 transition-colors">
            {editingId ? "Enregistrer les modifications" : "Enregistrer"}
          </button>
        </form>
      )}

      <div className="flex gap-2 flex-wrap">
        <button
          onClick={() => setFilter("ALL")}
          className={`text-xs rounded-full px-3.5 py-1.5 font-semibold transition-colors ${filter === "ALL" ? "bg-ink text-white" : "bg-white border border-neutral-300 text-neutral-600 hover:bg-neutral-50"}`}
        >
          Tous ({tenants.length})
        </button>
        <button
          onClick={() => setFilter("PAID")}
          className={`text-xs rounded-full px-3.5 py-1.5 font-semibold transition-colors ${filter === "PAID" ? "bg-emerald-600 text-white" : "bg-white border border-neutral-300 text-neutral-600 hover:bg-neutral-50"}`}
        >
          ✓ Ont payé ({paidCount})
        </button>
        <button
          onClick={() => setFilter("UNPAID")}
          className={`text-xs rounded-full px-3.5 py-1.5 font-semibold transition-colors ${filter === "UNPAID" ? "bg-red-600 text-white" : "bg-white border border-neutral-300 text-neutral-600 hover:bg-neutral-50"}`}
        >
          ✕ N'ont pas payé ({unpaidCount})
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-neutral-200 divide-y divide-neutral-100 overflow-hidden shadow-sm">
        {filteredTenants.map((t) => (
          <div key={t.id} className="px-4 sm:px-5 py-3.5 flex justify-between items-center gap-3 flex-wrap">
            <div className="min-w-0">
              <p className="font-semibold text-ink truncate">{t.name}</p>
              <p className="text-xs text-neutral-500 truncate flex items-center gap-1 mt-0.5">
                <Building2 className="size-3 shrink-0" />
                {t.leases[0]?.propertyLabel}
                {t.phone && (
                  <span className="flex items-center gap-1 ml-2">
                    <Phone className="size-3 shrink-0" /> {t.phone}
                  </span>
                )}
              </p>
              {t.leases[0]?.landlordName && (
                <p className="text-xs text-neutral-400 mt-0.5">Bailleur : {t.leases[0].landlordName}</p>
              )}
            </div>
            <div className="flex items-center gap-3">
              <span className="font-semibold text-ink whitespace-nowrap">
                {t.leases[0] ? Number(t.leases[0].monthlyRent).toLocaleString("fr-FR") + " F/mois" : "—"}
              </span>
              {t.currentMonthStatus && (
                <span className={`text-xs font-bold px-2.5 py-1 rounded-full border ${statusStyle[t.currentMonthStatus]}`}>
                  {statusLabel[t.currentMonthStatus]}
                </span>
              )}
              <div className="flex items-center gap-1 shrink-0 border-l border-neutral-100 pl-3">
                <button
                  onClick={() => startEdit(t)}
                  aria-label="Modifier"
                  className="p-1.5 rounded-lg text-neutral-400 hover:text-brand hover:bg-brand/10 transition-colors"
                >
                  <Pencil className="size-4" />
                </button>
                <button
                  onClick={() => handleDelete(t)}
                  aria-label="Supprimer"
                  className="p-1.5 rounded-lg text-neutral-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                >
                  <Trash2 className="size-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
        {filteredTenants.length === 0 && (
          <div className="px-4 py-12 text-center flex flex-col items-center">
            <Users className="size-9 text-neutral-300 mb-3" />
            <p className="text-sm text-neutral-500">
              {tenants.length === 0 ? "Aucun locataire pour le moment." : "Aucun locataire dans ce filtre."}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
