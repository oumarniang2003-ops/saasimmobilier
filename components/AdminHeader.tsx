"use client";

import { signOut } from "next-auth/react";
import { LogOut, ShieldAlert } from "lucide-react";

export function AdminHeader() {
  return (
    <header className="sticky top-0 z-40 bg-ink text-white border-b border-white/5 shadow-sm">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <div className="size-9 rounded-full bg-white/10 flex items-center justify-center shrink-0">
            <ShieldAlert className="size-4.5 text-white" />
          </div>
          <div>
            <p className="font-display font-bold text-sm leading-tight">Console admin</p>
            <p className="text-[10px] text-white/50 uppercase tracking-wider font-semibold leading-tight">
              Gestion des agences
            </p>
          </div>
        </div>

        <button
          onClick={() => signOut({ callbackUrl: "/admin/login" })}
          className="flex items-center gap-2 rounded-full px-3.5 py-2 text-sm font-semibold text-red-300 hover:bg-red-500/10 hover:text-red-200 transition-colors"
        >
          <LogOut className="size-4" />
          <span>Déconnexion</span>
        </button>
      </div>
    </header>
  );
}
