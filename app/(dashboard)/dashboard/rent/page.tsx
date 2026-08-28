"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  Wallet,
  TrendingUp,
  AlertTriangle,
  Send,
  Loader2,
  Home,
  FileText,
} from "lucide-react";

type Row = {
  leaseId: string;
  tenantName: string;
  tenantPhone: string | null;
  propertyLabel: string;
  monthlyRent: number;
  rentPayment: {
    id: string;
    status: "PENDING" | "PAID" | "PARTIAL" | "OVERDUE";
    amountDue: number;
    amountPaid: number;
    dueDate: string;
    paymentMethod: string | null;
  } | null;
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
function currentMonthKey() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}
function shiftMonth(monthKey: string, delta: number) {
  const [y, m] = monthKey.split("-").map(Number);
  const d = new Date(y, m - 1 + delta, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

export default function RentDashboardPage() {
  const [month, setMonth] = useState(currentMonthKey());
  const [data, setData] = useState<{ rows: Row[]; totalDue: number; totalCollected: number; overdueCount: number } | null>(null);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  function load(m: string) {
    setLoading(true);
    fetch(`/api/rent?month=${m}`)
      .then((r) => r.json())
      .then((d) => {
        setData(d);
        setLoading(false);
      });
  }

  useEffect(() => load(month), [month]);

  async function markPaid(rentPaymentId: string, method: string) {
    setBusyId(rentPaymentId);
    await fetch(`/api/rent/${rentPaymentId}/mark-paid`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ paymentMethod: method }),
    });
    setBusyId(null);
    load(month);
  }

  async function sendPaymentLink(rentPaymentId: string, tenantPhone: string | null) {
    setBusyId(rentPaymentId);
    const res = await fetch(`/api/rent/${rentPaymentId}/pay-link`, { method: "POST" });
    const result = await res.json();
    setBusyId(null);

    if (result.url) {
      if (tenantPhone) {
        const msg = encodeURIComponent(`Bonjour, voici votre lien de paiement du loyer : ${result.url}`);
        window.open(`https://wa.me/${tenantPhone.replace(/\D/g, "")}?text=${msg}`, "_blank");
      } else {
        navigator.clipboard.writeText(result.url);
        alert("Lien de paiement copié dans le presse-papier.");
      }
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-ink capitalize">Loyers — {monthLabel(month)}</h1>
          <p className="text-sm text-neutral-500 mt-1">Suivez les encaissements du mois et relancez en un clic.</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setMonth(shiftMonth(month, -1))}
            className="p-2 rounded-xl border border-neutral-200 bg-white hover:bg-neutral-50 text-neutral-600 transition-colors"
            aria-label="Mois précédent"
          >
            <ChevronLeft className="size-4" />
          </button>
          <button
            onClick={() => setMonth(currentMonthKey())}
            className="rounded-xl border border-neutral-200 bg-white px-3.5 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-50 transition-colors"
          >
            Ce mois-ci
          </button>
          <button
            onClick={() => setMonth(shiftMonth(month, 1))}
            className="p-2 rounded-xl border border-neutral-200 bg-white hover:bg-neutral-50 text-neutral-600 transition-colors"
            aria-label="Mois suivant"
          >
            <ChevronRight className="size-4" />
          </button>
        </div>
      </div>

      {data && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white rounded-2xl border border-neutral-200 p-5 flex items-center gap-4 shadow-sm">
            <div className="size-11 rounded-full bg-brand/10 flex items-center justify-center shrink-0">
              <Wallet className="size-5 text-brand" />
            </div>
            <div>
              <p className="text-xs font-semibold text-neutral-500 uppercase tracking-wide">Total attendu</p>
              <p className="text-xl font-display font-bold text-ink">{data.totalDue.toLocaleString("fr-FR")} F</p>
            </div>
          </div>
          <div className="bg-white rounded-2xl border border-neutral-200 p-5 flex items-center gap-4 shadow-sm">
            <div className="size-11 rounded-full bg-emerald-100 flex items-center justify-center shrink-0">
              <TrendingUp className="size-5 text-emerald-600" />
            </div>
            <div>
              <p className="text-xs font-semibold text-neutral-500 uppercase tracking-wide">Total encaissé</p>
              <p className="text-xl font-display font-bold text-emerald-600">{data.totalCollected.toLocaleString("fr-FR")} F</p>
            </div>
          </div>
          <div className="bg-white rounded-2xl border border-neutral-200 p-5 flex items-center gap-4 shadow-sm">
            <div className="size-11 rounded-full bg-red-100 flex items-center justify-center shrink-0">
              <AlertTriangle className="size-5 text-red-600" />
            </div>
            <div>
              <p className="text-xs font-semibold text-neutral-500 uppercase tracking-wide">Locataires en retard</p>
              <p className="text-xl font-display font-bold text-red-600">{data.overdueCount}</p>
            </div>
          </div>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-16 text-neutral-400">
          <Loader2 className="size-5 animate-spin mr-2" />
          <span className="text-sm">Chargement...</span>
        </div>
      ) : !data || data.rows.length === 0 ? (
        <div className="bg-white rounded-2xl border border-neutral-200 p-12 text-center flex flex-col items-center">
          <Home className="size-10 text-neutral-300 mb-3" />
          <p className="font-semibold text-ink">Aucun locataire actif</p>
          <p className="text-sm text-neutral-500 mt-1">Ajoutez-en un dans "Locataires" pour commencer le suivi.</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-neutral-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-neutral-100 bg-neutral-50/60">
                  <th className="text-left font-semibold text-neutral-500 text-xs uppercase tracking-wide px-4 sm:px-5 py-3">Locataire</th>
                  <th className="text-left font-semibold text-neutral-500 text-xs uppercase tracking-wide px-4 sm:px-5 py-3">Bien</th>
                  <th className="text-right font-semibold text-neutral-500 text-xs uppercase tracking-wide px-4 sm:px-5 py-3">Loyer</th>
                  <th className="text-left font-semibold text-neutral-500 text-xs uppercase tracking-wide px-4 sm:px-5 py-3">Statut</th>
                  <th className="text-left font-semibold text-neutral-500 text-xs uppercase tracking-wide px-4 sm:px-5 py-3">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {data.rows.map((row) => {
                  const rp = row.rentPayment;
                  const isPaid = rp?.status === "PAID";
                  return (
                    <tr key={row.leaseId} className="hover:bg-neutral-50/60 transition-colors">
                      <td className="px-4 sm:px-5 py-3.5 font-semibold text-ink whitespace-nowrap">{row.tenantName}</td>
                      <td className="px-4 sm:px-5 py-3.5 text-neutral-500 whitespace-nowrap">{row.propertyLabel}</td>
                      <td className="px-4 sm:px-5 py-3.5 font-semibold text-ink text-right whitespace-nowrap">
                        {row.monthlyRent.toLocaleString("fr-FR")} F
                      </td>
                      <td className="px-4 sm:px-5 py-3.5 whitespace-nowrap">
                        {rp && (
                          <span className={`text-xs font-bold px-2.5 py-1 rounded-full border ${statusStyle[rp.status]}`}>
                            {statusLabel[rp.status]}
                          </span>
                        )}
                      </td>
                      <td className="px-4 sm:px-5 py-3.5">
                        {rp && (rp.status === "PAID" || rp.status === "PARTIAL") && (
                          <Link
                            href={`/receipts/${rp.id}`}
                            target="_blank"
                            className="flex items-center gap-1.5 text-xs rounded-lg border border-neutral-300 text-neutral-600 hover:bg-neutral-50 px-3 py-2 font-semibold transition-colors w-fit"
                          >
                            <FileText className="size-3.5" />
                            <span>Quittance</span>
                          </Link>
                        )}
                        {!isPaid && rp && (
                          <div className="flex items-center gap-2 whitespace-nowrap">
                            <select
                              disabled={busyId === rp.id}
                              onChange={(e) => e.target.value && markPaid(rp.id, e.target.value)}
                              defaultValue=""
                              className="text-xs rounded-lg border border-neutral-300 px-2.5 py-2 disabled:opacity-50 cursor-pointer"
                            >
                              <option value="" disabled>Marquer payé via...</option>
                              <option value="CASH">Espèces</option>
                              <option value="TRANSFER">Virement</option>
                              <option value="WAVE">Wave</option>
                              <option value="ORANGE_MONEY">Orange Money</option>
                            </select>
                            <button
                              disabled={busyId === rp.id}
                              onClick={() => sendPaymentLink(rp.id, row.tenantPhone)}
                              className="flex items-center gap-1.5 text-xs rounded-lg bg-brand hover:bg-brand-dark text-white px-3 py-2 font-semibold disabled:opacity-60 transition-colors"
                            >
                              {busyId === rp.id ? <Loader2 className="size-3.5 animate-spin" /> : <Send className="size-3.5" />}
                              <span>Envoyer lien</span>
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
