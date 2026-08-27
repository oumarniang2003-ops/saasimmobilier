"use client";

import { useEffect, useState } from "react";
import { Building2, Users, Phone, Mail, Save } from "lucide-react";

type Agency = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  createdAt: string;
  subscription: {
    plan: "STARTER" | "PRO" | "AGENCY";
    status: "TRIALING" | "ACTIVE" | "PAST_DUE" | "CANCELED";
    currentPeriodEnd: string | null;
  } | null;
  users: { name: string; email: string }[];
  _count: { tenants: number };
};

const STATUS_LABELS: Record<string, string> = {
  TRIALING: "Essai",
  ACTIVE: "Actif",
  PAST_DUE: "Impayé",
  CANCELED: "Suspendu",
};

function toDateInputValue(iso: string | null) {
  if (!iso) return "";
  return iso.slice(0, 10);
}

function hasAccess(sub: Agency["subscription"]) {
  if (!sub) return false;
  if (sub.status === "CANCELED" || sub.status === "PAST_DUE") return false;
  if (sub.currentPeriodEnd && new Date(sub.currentPeriodEnd) < new Date()) return false;
  return true;
}

function AgencyRow({ agency, onSaved }: { agency: Agency; onSaved: (a: Agency) => void }) {
  const [plan, setPlan] = useState(agency.subscription?.plan ?? "STARTER");
  const [status, setStatus] = useState(agency.subscription?.status ?? "TRIALING");
  const [periodEnd, setPeriodEnd] = useState(toDateInputValue(agency.subscription?.currentPeriodEnd ?? null));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const owner = agency.users[0];
  const access = hasAccess({
    plan,
    status,
    currentPeriodEnd: periodEnd ? new Date(periodEnd).toISOString() : null,
  });

  async function save() {
    setSaving(true);
    setError(null);
    setSaved(false);
    try {
      const res = await fetch(`/api/admin/agencies/${agency.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan, status, currentPeriodEnd: periodEnd || null }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => null);
        setError(body?.error ?? `Échec de l'enregistrement (${res.status}).`);
        return;
      }
      const subscription = await res.json();
      onSaved({ ...agency, subscription });
      setSaved(true);
    } catch {
      setError("Impossible de contacter le serveur.");
    } finally {
      setSaving(false);
    }
  }

  function extend(days: number) {
    const base = periodEnd && new Date(periodEnd) > new Date() ? new Date(periodEnd) : new Date();
    base.setDate(base.getDate() + days);
    setPeriodEnd(base.toISOString().slice(0, 10));
    setStatus("ACTIVE");
  }

  return (
    <div className="bg-white rounded-2xl border border-neutral-200 p-4 sm:p-5 shadow-sm space-y-4">
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <p className="font-display font-bold text-ink truncate">{agency.name}</p>
            <span
              className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                access ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700"
              }`}
            >
              {access ? "Accès actif" : "Accès bloqué"}
            </span>
          </div>
          {owner && (
            <p className="text-sm text-neutral-500 mt-0.5">{owner.name}</p>
          )}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1.5 text-xs text-neutral-500">
            <span className="flex items-center gap-1">
              <Mail className="size-3.5" /> {owner?.email ?? agency.email}
            </span>
            {agency.phone && (
              <span className="flex items-center gap-1">
                <Phone className="size-3.5" /> {agency.phone}
              </span>
            )}
            <span className="flex items-center gap-1">
              <Users className="size-3.5" /> {agency._count.tenants} locataire{agency._count.tenants > 1 ? "s" : ""}
            </span>
            <span className="flex items-center gap-1">
              <Building2 className="size-3.5" /> inscrit le {new Date(agency.createdAt).toLocaleDateString("fr-FR")}
            </span>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-end gap-3 pt-3 border-t border-neutral-100">
        <label className="flex flex-col gap-1 text-xs font-semibold text-neutral-500">
          Plan
          <select
            value={plan}
            onChange={(e) => setPlan(e.target.value as "STARTER" | "PRO" | "AGENCY")}
            className="rounded-lg border border-neutral-300 px-2.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand"
          >
            <option value="STARTER">Starter</option>
            <option value="PRO">Pro</option>
            <option value="AGENCY">Agency</option>
          </select>
        </label>

        <label className="flex flex-col gap-1 text-xs font-semibold text-neutral-500">
          Statut
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as "TRIALING" | "ACTIVE" | "PAST_DUE" | "CANCELED")}
            className="rounded-lg border border-neutral-300 px-2.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand"
          >
            {Object.entries(STATUS_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1 text-xs font-semibold text-neutral-500">
          Payé jusqu'au
          <input
            type="date"
            value={periodEnd}
            onChange={(e) => setPeriodEnd(e.target.value)}
            className="rounded-lg border border-neutral-300 px-2.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand"
          />
        </label>

        <button
          type="button"
          onClick={() => extend(30)}
          className="rounded-lg border border-neutral-300 text-neutral-700 text-sm font-semibold px-3 py-2 hover:bg-neutral-50 transition-colors"
        >
          +30 jours
        </button>

        <button
          type="button"
          onClick={save}
          disabled={saving}
          className="flex items-center gap-1.5 rounded-lg bg-brand hover:bg-brand-dark text-white text-sm font-semibold px-4 py-2 shadow-md shadow-brand/20 transition-colors disabled:opacity-60 ml-auto"
        >
          <Save className="size-4" />
          {saving ? "Enregistrement..." : "Enregistrer"}
        </button>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}
      {saved && !error && <p className="text-sm text-emerald-600">Enregistré.</p>}
    </div>
  );
}

export default function AdminAgenciesPage() {
  const [agencies, setAgencies] = useState<Agency[] | null>(null);

  useEffect(() => {
    fetch("/api/admin/agencies")
      .then((r) => r.json())
      .then(setAgencies);
  }, []);

  function handleSaved(updated: Agency) {
    setAgencies((prev) => prev?.map((a) => (a.id === updated.id ? updated : a)) ?? null);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-ink">Agences</h1>
        <p className="text-sm text-neutral-500 mt-1">
          Le paiement en ligne n'étant pas encore intégré, activez ou suspendez ici l'accès de chaque agence en
          fonction du paiement reçu directement.
        </p>
      </div>

      {agencies === null && <p className="text-sm text-neutral-500">Chargement...</p>}

      {agencies?.length === 0 && (
        <div className="bg-white rounded-2xl border border-neutral-200 p-10 text-center">
          <Building2 className="size-9 text-neutral-300 mx-auto mb-3" />
          <p className="text-sm text-neutral-500">Aucune agence inscrite pour le moment.</p>
        </div>
      )}

      <div className="space-y-4">
        {agencies?.map((a) => (
          <AgencyRow key={a.id} agency={a} onSaved={handleSaved} />
        ))}
      </div>
    </div>
  );
}
