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
  UserPlus,
  Sparkles,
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
    case "/dashboard/perso":
      return <Sparkles className="size-4" />;
    case "/dashboard/rent":
      return <Wallet className="size-4" />;
    case "/dashboard/tenants":
      return <Users className="size-4" />;
    case "/dashboard/landlords":
      return <Building2 className="size-4" />;
    case "/dashboard/import":
      return <Upload className="size-4" />;
    case "/dashboard/team":
      return <UserPlus className="size-4" />;
    case "/dashboard/billing":
      return <CreditCard className="size-4" />;
    default:
      return <Home className="size-4" />;
  }
}

export function DashboardShell({ agencyName, links, children }: DashboardShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();

  return (
    <div className="min-h-screen flex flex-col bg-paper">
      <header className="sticky top-0 z-40 bg-ink text-white border-b border-white/5 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="size-9 rounded-full bg-gradient-to-tr from-brand to-orange-400 flex items-center justify-center shrink-0 shadow-md shadow-brand/20">
              <Home className="size-4.5 text-white" />
            </div>
            <div className="overflow-hidden hidden sm:block">
              <p className="font-display font-bold text-sm truncate leading-tight">{agencyName}</p>
              <p className="text-[10px] text-white/50 uppercase tracking-wider font-semibold leading-tight">Espace agence</p>
            </div>
          </div>

          <nav className="hidden lg:flex items-center gap-1">
            {links.map((l) => {
              const isActive = pathname === l.href || pathname.startsWith(l.href + "/");
              return (
                <Link
                  key={l.href}
                  href={l.href}
                  className={`flex items-center gap-2 rounded-full px-3.5 py-2 text-sm font-medium transition-all ${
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

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => signOut({ callbackUrl: "/login" })}
              className="hidden lg:flex items-center gap-2 rounded-full px-3.5 py-2 text-sm font-semibold text-red-300 hover:bg-red-500/10 hover:text-red-200 transition-colors"
            >
              <LogOut className="size-4" />
              <span>Déconnexion</span>
            </button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 text-neutral-300 hover:text-white transition-colors"
              aria-label="Ouvrir le menu"
            >
              {mobileMenuOpen ? <X className="size-6" /> : <Menu className="size-6" />}
            </button>
          </div>
        </div>

        {/* Mobile / tablet dropdown menu */}
        {mobileMenuOpen && (
          <nav className="lg:hidden border-t border-white/10 px-4 py-3 space-y-1 bg-ink">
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
            <button
              onClick={() => signOut({ callbackUrl: "/login" })}
              className="w-full flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-red-300 hover:bg-red-500/10 hover:text-red-200 transition-colors mt-1"
            >
              <LogOut className="size-4" />
              <span>Déconnexion</span>
            </button>
          </nav>
        )}
      </header>

      <main className="flex-1 p-4 sm:p-6 lg:p-8 min-w-0">
        <div className="max-w-6xl mx-auto">{children}</div>
      </main>
    </div>
  );
}
