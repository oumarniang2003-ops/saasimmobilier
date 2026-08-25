"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Wallet, TrendingUp, Landmark, Phone, Loader2 } from "lucide-react";

type Property = {
  leaseId: string;
  propertyLabel: string;
  tenantName: string;
  tenantPhone: string | null;
  monthlyRent: number;
  active: boolean;
  currentMonthStatus: "PENDING" | "PAID" | "PARTIAL" | "OVERDUE" | null;
};

type LandlordDetail = {
  id: string;
  name: string;
  phone: string | null;
  email: string | null;
  properties: Property[];
  expectedMonthlyTotal: number;
  collectedThisMonth: number;
  totalRevenueAllTime: number;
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

export default function LandlordDetailPage() {
  const params = useParams();
  const [data, setData] = useState<LandlordDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/landlords/${params.id}`)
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
  if (!data) return <p className="text-neutral-500 text-sm">Bailleur introuvable.</p>;

  const collectionRate =
    data.expectedMonthlyTotal > 0
      ? Math.round((data.collectedThisMonth / data.expectedMonthlyTotal) * 100)
      : 0;

  return (
    <div className="space-y-6">
      <Link href="/dashboard/landlords" className="inline-flex items-center gap-1.5 text-sm text-neutral-500 hover:text-brand transition-colors">
        <ArrowLeft className="size-4" /> Bailleurs
      </Link>

      <div>
        <h1 className="font-display text-2xl font-bold text-ink">{data.name}</h1>
        <p className="text-sm text-neutral-500 flex items-center gap-1.5 mt-1">
          {data.phone && (
            <span className="flex items-center gap-1">
              <Phone className="size-3.5" /> {data.phone}
            </span>
          )}
          {data.email && <span>· {data.email}</span>}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-neutral-200 p-5 flex items-center gap-4 shadow-sm">
          <div className="size-11 rounded-full bg-brand/10 flex items-center justify-center shrink-0">
            <Wallet className="size-5 text-brand" />
          </div>
          <div>
            <p className="text-xs font-semibold text-neutral-500 uppercase tracking-wide">Attendu ce mois-ci</p>
            <p className="text-xl font-display font-bold text-ink">{data.expectedMonthlyTotal.toLocaleString("fr-FR")} F</p>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-neutral-200 p-5 flex items-center gap-4 shadow-sm">
          <div className="size-11 rounded-full bg-emerald-100 flex items-center justify-center shrink-0">
            <TrendingUp className="size-5 text-emerald-600" />
          </div>
          <div>
            <p className="text-xs font-semibold text-neutral-500 uppercase tracking-wide">Encaissé ce mois-ci</p>
            <p className="text-xl font-display font-bold text-emerald-600">
              {data.collectedThisMonth.toLocaleString("fr-FR")} F
              <span className="text-xs text-neutral-400 font-normal ml-1">({collectionRate}%)</span>
            </p>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-neutral-200 p-5 flex items-center gap-4 shadow-sm">
          <div className="size-11 rounded-full bg-neutral-100 flex items-center justify-center shrink-0">
            <Landmark className="size-5 text-neutral-600" />
          </div>
          <div>
            <p className="text-xs font-semibold text-neutral-500 uppercase tracking-wide">Total encaissé (tous mois)</p>
            <p className="text-xl font-display font-bold text-ink">{data.totalRevenueAllTime.toLocaleString("fr-FR")} F</p>
          </div>
        </div>
      </div>

      <h2 className="font-display text-lg font-bold text-ink">
        Biens gérés ({data.properties.filter((p) => p.active).length})
      </h2>

      <div className="bg-white rounded-2xl border border-neutral-200 divide-y divide-neutral-100 overflow-hidden shadow-sm">
        {data.properties.map((p) => (
          <div key={p.leaseId} className="p-4 sm:p-5 flex items-center justify-between flex-wrap gap-3">
            <div className="min-w-0">
              <p className="font-semibold text-ink truncate">{p.propertyLabel}</p>
              <p className="text-xs text-neutral-500 truncate">
                Locataire : {p.tenantName} {p.tenantPhone && `· ${p.tenantPhone}`}
                {!p.active && <span className="text-red-500 ml-2 font-medium">(bail inactif)</span>}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span className="font-semibold text-ink whitespace-nowrap">{p.monthlyRent.toLocaleString("fr-FR")} F/mois</span>
              {p.currentMonthStatus && (
                <span className={`text-xs font-bold px-2.5 py-1 rounded-full border ${statusStyle[p.currentMonthStatus]}`}>
                  {statusLabel[p.currentMonthStatus]}
                </span>
              )}
            </div>
          </div>
        ))}
        {data.properties.length === 0 && (
          <p className="px-4 py-12 text-center text-sm text-neutral-500">
            Aucun bien associé à ce bailleur pour le moment.
          </p>
        )}
      </div>
    </div>
  );
}
