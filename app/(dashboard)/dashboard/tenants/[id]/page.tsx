"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Phone, Building2, Loader2, FileText, History } from "lucide-react";

type Payment = {
  id: string;
  month: string;
  status: "PENDING" | "PAID" | "PARTIAL" | "OVERDUE";
  amountDue: number;
  amountPaid: number;
  paymentMethod: string | null;
  paidAt: string | null;
};

type TenantDetail = {
  id: string;
  name: string;
  phone: string | null;
  email: string | null;
  lease: {
    id: string;
    propertyLabel: string;
    monthlyRent: number;
    dueDay: number;
    active: boolean;
    landlordName: string | null;
  } | null;
  payments: Payment[];
};

const statusStyle: Record<string, string> = {
  PENDING: "bg-neutral-100 text-neutral-600 border-neutral-200",
  PAID: "bg-emerald-100 text-emerald-700 border-emerald-200",
  PARTIAL: "bg-amber-100 text-amber-700 border-amber-200",
  OVERDUE: "bg-red-100 text-red-700 border-red-200",
};
const statusLabel: Record<string, string> = {
  PENDING: "En attente",
  PAID: "Payé",
  PARTIAL: "Partiel",
  OVERDUE: "En retard",
};

function monthLabel(monthKey: string) {
  const [y, m] = monthKey.split("-").map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString("fr-FR", { month: "long", year: "numeric" });
}

export default function TenantDetailPage() {
  const params = useParams();
  const [data, setData] = useState<TenantDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/tenants/${params.id}`)
      .then((r) => r.json())
      .then((d) => {
        setData(d);
        setLoading(false);
      });
  }, [params.id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16 text-neutral-400">
        <Loader2 className="size-5 animate-spin mr-2" />
        <span className="text-sm">Chargement...</span>
      </div>
    );
  }
  if (!data) return <p className="text-neutral-500 text-sm">Locataire introuvable.</p>;

  return (
    <div className="space-y-6">
      <Link href="/dashboard/tenants" className="inline-flex items-center gap-1.5 text-sm text-neutral-500 hover:text-brand transition-colors">
        <ArrowLeft className="size-4" /> Locataires
      </Link>

      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-ink">{data.name}</h1>
          <p className="text-sm text-neutral-500 flex items-center gap-1.5 mt-1 flex-wrap">
            {data.phone && (
              <span className="flex items-center gap-1">
                <Phone className="size-3.5" /> {data.phone}
              </span>
            )}
            {data.email && <span>· {data.email}</span>}
          </p>
        </div>
        {data.lease && !data.lease.active && (
          <span className="text-xs font-bold px-2.5 py-1 rounded-full border bg-neutral-100 text-neutral-500 border-neutral-200">
            Bail terminé
          </span>
        )}
      </div>

      {data.lease && (
        <div className="bg-white rounded-2xl border border-neutral-200 p-5 shadow-sm flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-2 text-sm text-neutral-600">
            <Building2 className="size-4 text-neutral-400" />
            <span className="font-semibold text-ink">{data.lease.propertyLabel}</span>
            {data.lease.landlordName && <span>· Bailleur : {data.lease.landlordName}</span>}
          </div>
          <span className="font-semibold text-ink">{Number(data.lease.monthlyRent).toLocaleString("fr-FR")} F/mois</span>
        </div>
      )}

      <h2 className="font-display text-lg font-bold text-ink flex items-center gap-2">
        <History className="size-4.5 text-neutral-400" />
        Historique des loyers
      </h2>

      <div className="bg-white rounded-2xl border border-neutral-200 divide-y divide-neutral-100 overflow-hidden shadow-sm">
        {data.payments.map((p) => (
          <div key={p.id} className="px-4 sm:px-5 py-3.5 flex items-center justify-between flex-wrap gap-3">
            <p className="font-semibold text-ink capitalize">{monthLabel(p.month)}</p>
            <div className="flex items-center gap-3">
              <span className="text-sm text-neutral-500">
                {Number(p.amountPaid).toLocaleString("fr-FR")} / {Number(p.amountDue).toLocaleString("fr-FR")} F
              </span>
              <span className={`text-xs font-bold px-2.5 py-1 rounded-full border ${statusStyle[p.status]}`}>
                {statusLabel[p.status]}
              </span>
              {(p.status === "PAID" || p.status === "PARTIAL") && (
                <Link
                  href={`/receipts/${p.id}`}
                  target="_blank"
                  className="flex items-center gap-1.5 text-xs rounded-lg border border-neutral-300 text-neutral-600 hover:bg-neutral-50 px-3 py-2 font-semibold transition-colors"
                >
                  <FileText className="size-3.5" />
                  Quittance
                </Link>
              )}
            </div>
          </div>
        ))}
        {data.payments.length === 0 && (
          <p className="px-4 py-12 text-center text-sm text-neutral-500">Aucun historique de loyer pour le moment.</p>
        )}
      </div>
    </div>
  );
}
