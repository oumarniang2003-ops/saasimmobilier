import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { CheckCircle2, CreditCard, MessageCircle } from "lucide-react";

const PLAN_INFO: Record<string, { name: string; features: string[] }> = {
  STARTER: { name: "Starter", features: ["Jusqu'à 10 locataires suivis", "Relances WhatsApp"] },
  PRO: { name: "Pro", features: ["Jusqu'à 50 locataires", "Paiement en ligne"] },
  AGENCY: { name: "Agency", features: ["Locataires illimités", "Plusieurs agents"] },
};

const STATUS_INFO: Record<string, { label: string; className: string }> = {
  TRIALING: { label: "Période d'essai", className: "bg-blue-100 text-blue-700" },
  ACTIVE: { label: "Actif", className: "bg-emerald-100 text-emerald-700" },
  PAST_DUE: { label: "Impayé", className: "bg-amber-100 text-amber-700" },
  CANCELED: { label: "Suspendu", className: "bg-red-100 text-red-700" },
};

export default async function BillingPage() {
  const session = await getServerSession(authOptions);
  const agencyId = (session as any).agencyId;

  const subscription = await prisma.subscription.findUnique({ where: { agencyId } });
  const plan = PLAN_INFO[subscription?.plan ?? "STARTER"];
  const status = STATUS_INFO[subscription?.status ?? "TRIALING"];
  const contact = process.env.NEXT_PUBLIC_SUPPORT_CONTACT;

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="font-display text-2xl font-bold text-ink flex items-center gap-3">
          <div className="size-10 rounded-full bg-brand/10 flex items-center justify-center shrink-0">
            <CreditCard className="size-5 text-brand" />
          </div>
          <span>Mon abonnement</span>
        </h1>
        <p className="text-neutral-600 mt-1.5 ml-[52px]">
          Le paiement en ligne n'est pas encore disponible : votre abonnement est géré directement avec nous.
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-neutral-200 p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h2 className="font-display text-xl font-bold text-ink">Plan {plan.name}</h2>
          <span className={`text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-full ${status.className}`}>
            {status.label}
          </span>
        </div>

        {subscription?.currentPeriodEnd && (
          <p className="text-sm text-neutral-600">
            Accès payé jusqu'au{" "}
            <strong>{new Date(subscription.currentPeriodEnd).toLocaleDateString("fr-FR")}</strong>.
          </p>
        )}

        <ul className="space-y-2 text-sm text-neutral-600">
          {plan.features.map((f) => (
            <li key={f} className="flex items-start gap-2">
              <CheckCircle2 className="size-4 text-emerald-500 shrink-0 mt-0.5" />
              {f}
            </li>
          ))}
        </ul>
      </div>

      <div className="bg-white rounded-2xl border border-neutral-200 p-6 shadow-sm space-y-2">
        <h3 className="font-display font-bold text-ink flex items-center gap-2">
          <MessageCircle className="size-4.5 text-brand" />
          Renouveler ou changer de plan
        </h3>
        <p className="text-sm text-neutral-600">
          Pour souscrire, renouveler ou changer de plan, contactez-nous directement
          {contact ? (
            <>
              {" "}
              : <strong>{contact}</strong>.
            </>
          ) : (
            "."
          )}{" "}
          Votre accès est activé dès réception du paiement.
        </p>
      </div>
    </div>
  );
}
