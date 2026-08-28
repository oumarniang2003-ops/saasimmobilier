"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Plus, Users, Phone, Building2, X, Pencil, Trash2, Ban, RotateCcw, Search } from "lucide-react";

type Lease = {
  id: string;
  propertyLabel: string;
  monthlyRent: number;
  dueDay: number;
  landlordId?: string | null;
  landlordName?: string | null;
  active: boolean;
};

type Tenant = {
  id: string; name: string; phone: string | null; email: string | null;
  leases: Lease[];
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

type Filter = "ALL" | "PAID" | "UNPAID" | "ENDED";

const emptyForm = {
  name: "", phone: "", email: "", propertyLabel: "", monthlyRent: 0, dueDay: 5, landlordId: "", active: true,
};

export default function TenantsPage() {
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [landlords, setLandlords] = useState<Landlord[]>([]);
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>("ALL");
  const [search, setSearch] = useState("");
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
      active: lease?.active ?? true,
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

  async function toggleLeaseActive(t: Tenant) {
    const lease = t.leases[0];
    if (!lease) return;
    const endingLease = lease.active;
    if (endingLease) {
      const confirmed = window.confirm(
        `Terminer le bail de "${t.name}" ? Il n'apparaîtra plus dans le suivi des loyers, mais son historique est conservé.`
      );
      if (!confirmed) return;
    }
    await fetch(`/api/tenants/${t.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: t.name,
        phone: t.phone,
        email: t.email,
        propertyLabel: lease.propertyLabel,
        monthlyRent: Number(lease.monthlyRent),
        dueDay: lease.dueDay,
        landlordId: lease.landlordId ?? "",
        active: !endingLease,
      }),
    });
    load();
  }

  const filteredTenants = useMemo(() => {
    return tenants
      .filter((t) => {
        const leaseActive = t.leases[0]?.active ?? false;
        if (filter === "ALL") return true;
        if (filter === "PAID") return t.currentMonthStatus === "PAID";
        if (filter === "UNPAID") return t.currentMonthStatus && t.currentMonthStatus !== "PAID";
        if (filter === "ENDED") return t.leases.length > 0 && !leaseActive;
        return true;
      })
      .filter((t) => {
        if (!search.trim()) return true;
        const q = search.trim().toLowerCase();
        return (
          t.name.toLowerCase().includes(q) ||
          t.leases[0]?.propertyLabel.toLowerCase().includes(q) ||
          (t.phone ?? "").includes(q)
        );
      });
  }, [tenants, filter, search]);

  const paidCount = tenants.filter((t) => t.currentMonthStatus === "PAID").length;
  const unpaidCount = tenants.filter((t) => t.currentMonthStatus && t.currentMonthStatus !== "PAID").length;
  const endedCount = tenants.filter((t) => t.leases.length > 0 && !t.leases[0].active).length;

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
            className="rounded-lg border border-neutral-300 px-3 py-2.5 text-sm cursor-pointer focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand"
            value={form.landlordId}
            onChange={(e) => setForm({ ...form, landlordId: e.target.value })}
          >
            <option value="">Aucun bailleur associé (optionnel)</option>
            {landlords.map((l) => (
              <option key={l.id} value={l.id}>{l.name}</option>
            ))}
          </select>
          {editingId && (
            <label className="flex items-center gap-2 text-sm text-neutral-600 px-1">
              <input
                type="checkbox"
                checked={form.active}
                onChange={(e) => setForm({ ...form, active: e.target.checked })}
                className="size-4 rounded border-neutral-300 text-brand focus:ring-brand/30"
              />
              Bail actif
            </label>
          )}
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

      <div className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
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
          <button
            onClick={() => setFilter("ENDED")}
            className={`text-xs rounded-full px-3.5 py-1.5 font-semibold transition-colors ${filter === "ENDED" ? "bg-neutral-700 text-white" : "bg-white border border-neutral-300 text-neutral-600 hover:bg-neutral-50"}`}
          >
            Baux terminés ({endedCount})
          </button>
        </div>

        <div className="relative sm:w-64">
          <Search className="size-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            placeholder="Rechercher..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-neutral-300 bg-white pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand"
          />
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-neutral-200 divide-y divide-neutral-100 overflow-hidden shadow-sm">
        {filteredTenants.map((t) => {
          const lease = t.leases[0];
          const leaseEnded = lease && !lease.active;
          return (
            <div key={t.id} className={`px-4 sm:px-5 py-3.5 flex justify-between items-center gap-3 flex-wrap ${leaseEnded ? "opacity-60" : ""}`}>
              <Link href={`/dashboard/tenants/${t.id}`} className="min-w-0 hover:text-brand transition-colors">
                <p className="font-semibold text-ink truncate">{t.name}</p>
                <p className="text-xs text-neutral-500 truncate flex items-center gap-1 mt-0.5">
                  <Building2 className="size-3 shrink-0" />
                  {lease?.propertyLabel}
                  {t.phone && (
                    <span className="flex items-center gap-1 ml-2">
                      <Phone className="size-3 shrink-0" /> {t.phone}
                    </span>
                  )}
                </p>
                {lease?.landlordName && (
                  <p className="text-xs text-neutral-400 mt-0.5">Bailleur : {lease.landlordName}</p>
                )}
              </Link>
              <div className="flex items-center gap-3">
                <span className="font-semibold text-ink whitespace-nowrap">
                  {lease ? Number(lease.monthlyRent).toLocaleString("fr-FR") + " F/mois" : "—"}
                </span>
                {leaseEnded ? (
                  <span className="text-xs font-bold px-2.5 py-1 rounded-full border bg-neutral-100 text-neutral-500 border-neutral-200">
                    Bail terminé
                  </span>
                ) : (
                  t.currentMonthStatus && (
                    <span className={`text-xs font-bold px-2.5 py-1 rounded-full border ${statusStyle[t.currentMonthStatus]}`}>
                      {statusLabel[t.currentMonthStatus]}
                    </span>
                  )
                )}
                <div className="flex items-center gap-1 shrink-0 border-l border-neutral-100 pl-3">
                  {lease && (
                    <button
                      onClick={() => toggleLeaseActive(t)}
                      aria-label={leaseEnded ? "Réactiver le bail" : "Terminer le bail"}
                      title={leaseEnded ? "Réactiver le bail" : "Terminer le bail"}
                      className="p-1.5 rounded-lg text-neutral-400 hover:text-amber-600 hover:bg-amber-50 transition-colors"
                    >
                      {leaseEnded ? <RotateCcw className="size-4" /> : <Ban className="size-4" />}
                    </button>
                  )}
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
          );
        })}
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
