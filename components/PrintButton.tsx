"use client";

import { Printer } from "lucide-react";

export function PrintButton() {
  return (
    <button
      onClick={() => window.print()}
      className="flex items-center gap-2 rounded-xl bg-brand hover:bg-brand-dark text-white text-sm font-semibold px-4 py-2.5 shadow-md shadow-brand/20 transition-colors"
    >
      <Printer className="size-4" />
      Imprimer / Enregistrer en PDF
    </button>
  );
}
