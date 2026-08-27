import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { DashboardShell } from "@/components/DashboardShell";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login");

  const agencyId = (session as any).agencyId;
  const agencyName = (session as any).agencyName;

  // Le paiement en ligne n'étant pas intégré, l'accès est activé/coupé
  // manuellement depuis /admin en fonction du paiement reçu directement.
  const subscription = await prisma.subscription.findUnique({ where: { agencyId } });
  const expired = !!subscription?.currentPeriodEnd && subscription.currentPeriodEnd < new Date();
  const blocked = subscription?.status === "CANCELED" || subscription?.status === "PAST_DUE" || expired;
  if (blocked) {
    // Diagnostic temporaire : montre sur /compte-suspendu les valeurs exactes
    // lues en base pour cette agence, afin d'identifier une éventuelle
    // désynchronisation avec ce qu'affiche /admin.
    const debug = encodeURIComponent(
      JSON.stringify({
        agencyId,
        status: subscription?.status ?? null,
        currentPeriodEnd: subscription?.currentPeriodEnd ?? null,
        now: new Date().toISOString(),
      })
    );
    redirect(`/compte-suspendu?debug=${debug}`);
  }

  const links = [
    { href: "/dashboard/rent", label: "Loyers du mois" },
    { href: "/dashboard/tenants", label: "Locataires" },
    { href: "/dashboard/landlords", label: "Bailleurs" },
    { href: "/dashboard/import", label: "Importer" },
    { href: "/dashboard/billing", label: "Mon abonnement" },
  ];

  return (
    <DashboardShell agencyName={agencyName} links={links}>
      {children}
    </DashboardShell>
  );
}
