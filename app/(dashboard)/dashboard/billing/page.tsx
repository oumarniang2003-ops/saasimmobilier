"use client";

import { useState } from "react";
import { CheckCircle2, Zap, CreditCard } from "lucide-react";

const plans = [
  { id: "STARTER", name: "Starter", price: "9€/mois", features: ["Jusqu'à 10 locataires suivis", "Relances WhatsApp"] },
  { id: "PRO", name: "Pro", price: "19€/mois", features: ["Jusqu'à 50 locataires", "Paiement en ligne"], popular: true },
  { id: "AGENCY", name: "Agency", price: "39€/mois", features: ["Locataires illimités", "Plusieurs agents"] },
];

export default function BillingPage() {
  const [loadingPlan, setLoadingPlan] = useState<string | null>(null);

  async function subscribe(plan: string) {
    setLoadingPlan(plan);
    const res = await fetch("/api/subscribe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ plan }),
    });
    const data = await res.json();
    setLoadingPlan(null);
    if (data.url) window.location.href = data.url;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-ink flex items-center gap-3">
          <div className="size-10 rounded-full bg-brand/10 flex items-center justify-center shrink-0">
            <CreditCard className="size-5 text-brand" />
          </div>
          <span>Mon abonnement</span>
        </h1>
        <p className="text-neutral-600 mt-1.5 ml-[52px]">Choisissez le plan adapté à la taille de votre portefeuille locatif.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {plans.map((p) => (
          <div
            key={p.id}
            className={`bg-white rounded-2xl border p-6 flex flex-col justify-between relative shadow-sm ${
              p.popular ? "border-brand ring-2 ring-brand/20 shadow-[0_8px_30px_rgb(37,99,235,0.1)]" : "border-neutral-200"
            }`}
          >
            {p.popular && (
              <span className="absolute top-4 right-4 bg-gradient-to-r from-brand to-orange-500 text-white font-bold text-[10px] uppercase tracking-wider py-1 px-3 rounded-full">
                Populaire
              </span>
            )}
            <div>
              <h2 className="font-display text-xl font-bold text-ink flex items-center gap-1.5">
                {p.popular && <Zap className="size-4 text-brand fill-brand" />}
                {p.name}
              </h2>
              <p className="text-2xl font-display font-extrabold text-brand mt-2">{p.price}</p>
              <ul className="mt-4 space-y-2 text-sm text-neutral-600">
                {p.features.map((f) => (
                  <li key={f} className="flex items-start gap-2">
                    <CheckCircle2 className="size-4 text-emerald-500 shrink-0 mt-0.5" />
                    {f}
                  </li>
                ))}
              </ul>
            </div>
            <button
              onClick={() => subscribe(p.id)}
              disabled={loadingPlan === p.id}
              className={`mt-6 w-full rounded-xl text-sm font-semibold py-2.5 transition-colors disabled:opacity-60 ${
                p.popular
                  ? "bg-gradient-to-r from-brand to-orange-500 text-white shadow-md shadow-brand/20 hover:opacity-95"
                  : "bg-ink hover:bg-black text-white"
              }`}
            >
              {loadingPlan === p.id ? "Redirection..." : "Choisir ce plan"}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
