import Link from "next/link";
import { ShieldAlert } from "lucide-react";

export default function AccountSuspendedPage({
  searchParams,
}: {
  searchParams: { debug?: string };
}) {
  const contact = process.env.NEXT_PUBLIC_SUPPORT_CONTACT;
  const debug = searchParams.debug ? decodeURIComponent(searchParams.debug) : null;

  return (
    <div className="min-h-screen bg-paper flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl border border-neutral-200 shadow-sm p-8 max-w-md w-full text-center space-y-4">
        <div className="size-12 rounded-full bg-red-100 flex items-center justify-center mx-auto">
          <ShieldAlert className="size-6 text-red-600" />
        </div>
        <h1 className="font-display text-xl font-bold text-ink">Accès suspendu</h1>
        <p className="text-sm text-neutral-600">
          L'accès de votre agence à LoyerFacile est actuellement suspendu (abonnement expiré ou impayé).
          {contact ? (
            <>
              {" "}
              Contactez-nous pour régulariser votre abonnement : <strong>{contact}</strong>.
            </>
          ) : (
            " Contactez votre fournisseur LoyerFacile pour régulariser votre abonnement."
          )}
        </p>
        <Link
          href="/login"
          className="inline-block mt-2 rounded-lg bg-ink hover:bg-black text-white text-sm font-semibold px-4 py-2.5 transition-colors"
        >
          Retour à la connexion
        </Link>

        {debug && (
          <p className="text-[11px] text-neutral-400 break-all pt-2 border-t border-neutral-100">
            Diagnostic (temporaire) : {debug}
          </p>
        )}
      </div>
    </div>
  );
}
