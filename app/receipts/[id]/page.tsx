import { getServerSession } from "next-auth";
import { notFound, redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PrintButton } from "@/components/PrintButton";
import { Home } from "lucide-react";

const PAYMENT_METHOD_LABELS: Record<string, string> = {
  CASH: "Espèces",
  TRANSFER: "Virement",
  WAVE: "Wave",
  ORANGE_MONEY: "Orange Money",
  CARD: "Carte bancaire",
};

function monthLabel(monthKey: string) {
  const [y, m] = monthKey.split("-").map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString("fr-FR", { month: "long", year: "numeric" });
}

export default async function ReceiptPage({ params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login");

  const agencyId = (session as any).agencyId;

  const payment = await prisma.rentPayment.findUnique({
    where: { id: params.id },
    include: {
      lease: {
        include: { tenant: true, landlord: true, agency: true },
      },
    },
  });

  if (!payment || payment.lease.agencyId !== agencyId) notFound();
  if (payment.status !== "PAID" && payment.status !== "PARTIAL") {
    return (
      <div className="min-h-screen bg-paper flex items-center justify-center p-4">
        <p className="text-sm text-neutral-500">Ce loyer n'a pas encore été payé, aucune quittance à générer.</p>
      </div>
    );
  }

  const { lease } = payment;

  return (
    <div className="min-h-screen bg-paper p-4 sm:p-8 print:bg-white print:p-0">
      <div className="max-w-xl mx-auto space-y-4">
        <div className="flex justify-end print:hidden">
          <PrintButton />
        </div>

        <div className="bg-white rounded-2xl border border-neutral-200 shadow-sm p-8 print:border-0 print:shadow-none print:rounded-none">
          <div className="flex items-center gap-2.5 mb-8">
            <div className="size-9 rounded-full bg-gradient-to-tr from-brand to-orange-400 flex items-center justify-center shrink-0">
              <Home className="size-4.5 text-white" />
            </div>
            <div>
              <p className="font-display font-bold text-ink leading-tight">{lease.agency.name}</p>
              {lease.agency.phone && <p className="text-xs text-neutral-500 leading-tight">{lease.agency.phone}</p>}
            </div>
          </div>

          <h1 className="font-display text-xl font-bold text-ink text-center mb-1">Quittance de loyer</h1>
          <p className="text-sm text-neutral-500 text-center mb-8 capitalize">{monthLabel(payment.month)}</p>

          <dl className="grid grid-cols-2 gap-y-3 text-sm">
            <dt className="text-neutral-500">Locataire</dt>
            <dd className="text-right font-semibold text-ink">{lease.tenant.name}</dd>

            <dt className="text-neutral-500">Bien loué</dt>
            <dd className="text-right font-semibold text-ink">{lease.propertyLabel}</dd>

            {lease.landlord && (
              <>
                <dt className="text-neutral-500">Bailleur</dt>
                <dd className="text-right font-semibold text-ink">{lease.landlord.name}</dd>
              </>
            )}

            <dt className="text-neutral-500">Montant dû</dt>
            <dd className="text-right font-semibold text-ink">{Number(payment.amountDue).toLocaleString("fr-FR")} F</dd>

            <dt className="text-neutral-500">Montant payé</dt>
            <dd className="text-right font-semibold text-emerald-600">
              {Number(payment.amountPaid).toLocaleString("fr-FR")} F
            </dd>

            {payment.paymentMethod && (
              <>
                <dt className="text-neutral-500">Mode de paiement</dt>
                <dd className="text-right font-semibold text-ink">
                  {PAYMENT_METHOD_LABELS[payment.paymentMethod] ?? payment.paymentMethod}
                </dd>
              </>
            )}

            <dt className="text-neutral-500">Date de paiement</dt>
            <dd className="text-right font-semibold text-ink">
              {payment.paidAt ? new Date(payment.paidAt).toLocaleDateString("fr-FR") : "—"}
            </dd>
          </dl>

          {payment.status === "PARTIAL" && (
            <p className="text-xs text-amber-600 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 mt-6">
              Paiement partiel — un solde reste dû pour ce mois.
            </p>
          )}

          <p className="text-xs text-neutral-400 text-center mt-8">
            Quittance générée le {new Date().toLocaleDateString("fr-FR")} par {lease.agency.name}.
          </p>
        </div>
      </div>
    </div>
  );
}
