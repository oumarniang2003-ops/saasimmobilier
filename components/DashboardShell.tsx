"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  Wallet,
  Users,
  Building2,
  Upload,
  CreditCard,
  LogOut,
  Menu,
  X,
  Home,
} from "lucide-react";

type LinkItem = {
  href: string;
  label: string;
};

type DashboardShellProps = {
  agencyName: string;
  links: LinkItem[];
  children: React.ReactNode;
};

function getLinkIcon(href: string) {
  switch (href) {
    case "/dashboard/rent":
      return <Wallet className="size-4.5" />;
    case "/dashboard/tenants":
      return <Users className="size-4.5" />;
    case "/dashboard/landlords":
      return <Building2 className="size-4.5" />;
    case "/dashboard/import":
      return <Upload className="size-4.5" />;
    case "/dashboard/billing":
      return <CreditCard className="size-4.5" />;
    default:
      return <Home className="size-4.5" />;
  }
}

export function DashboardShell({ agencyName, links, children }: DashboardShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-paper">
      {/* Mobile top bar */}
      <div className="md:hidden flex items-center justify-between bg-ink text-white px-5 py-4 sticky top-0 z-40 border-b border-white/5 shadow-sm">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="size-9 rounded-full bg-gradient-to-tr from-brand to-blue-400 flex items-center justify-center shrink-0">
            <Home className="size-4.5 text-white" />
          </div>
          <p className="font-display font-bold truncate">{agencyName}</p>
        </div>
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-2 text-neutral-300 hover:text-white transition-colors"
          aria-label="Ouvrir le menu"
        >
          {mobileMenuOpen ? <X className="size-6" /> : <Menu className="size-6" />}
        </button>
      </div>

      {/* Mobile overlay */}
      {mobileMenuOpen && (
        <div
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 bg-black/60 z-40 md:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-ink text-white flex flex-col transform transition-transform duration-300 ease-in-out md:translate-x-0 md:sticky md:top-0 md:h-screen md:z-auto shrink-0 ${
          mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="px-6 py-6 border-b border-white/10 hidden md:flex items-center gap-3">
          <div className="size-10 rounded-full bg-gradient-to-tr from-brand to-blue-400 flex items-center justify-center shrink-0 shadow-md shadow-brand/20">
            <Home className="size-5 text-white" />
          </div>
          <div className="overflow-hidden">
            <p className="font-display font-bold text-base truncate">{agencyName}</p>
            <p className="text-[11px] text-white/50 uppercase tracking-wider font-semibold">Espace agence</p>
          </div>
        </div>

        <div className="px-6 py-5 border-b border-white/10 flex items-center justify-between md:hidden">
          <p className="font-display font-bold">{agencyName}</p>
          <button onClick={() => setMobileMenuOpen(false)} className="text-white/60 hover:text-white">
            <X className="size-6" />
          </button>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {links.map((l) => {
            const isActive = pathname === l.href || pathname.startsWith(l.href + "/");
            return (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all ${
                  isActive
                    ? "bg-brand text-white shadow-md shadow-brand/20"
                    : "text-white/70 hover:bg-white/10 hover:text-white"
                }`}
              >
                {getLinkIcon(l.href)}
                <span>{l.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10">
          <button
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="w-full flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-red-300 hover:bg-red-500/10 hover:text-red-200 transition-colors"
          >
            <LogOut className="size-4.5" />
            <span>Déconnexion</span>
          </button>
        </div>
      </aside>

      <main className="flex-1 p-4 sm:p-6 lg:p-8 min-w-0">
        <div className="max-w-6xl mx-auto">{children}</div>
      </main>
    </div>
  );
}
