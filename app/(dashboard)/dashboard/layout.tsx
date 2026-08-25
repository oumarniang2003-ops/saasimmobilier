import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { DashboardShell } from "@/components/DashboardShell";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login");

  const agencyName = (session as any).agencyName;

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
