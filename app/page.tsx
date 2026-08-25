import Link from "next/link";
import { Home, MessageCircle, CreditCard, FileSpreadsheet } from "lucide-react";

const features = [
  {
    icon: MessageCircle,
    title: "Relances WhatsApp",
    description: "Envoyez le lien de paiement en un clic, directement sur WhatsApp.",
  },
  {
    icon: CreditCard,
    title: "Paiement en ligne",
    description: "Vos locataires payent par carte, Wave ou Orange Money.",
  },
  {
    icon: FileSpreadsheet,
    title: "Import Excel",
    description: "Récupérez votre portefeuille locatif existant en quelques secondes.",
  },
];

export default function HomePage() {
  return (
    <main className="min-h-screen bg-paper relative overflow-hidden">
      <div className="pointer-events-none absolute -top-32 -left-32 w-96 h-96 bg-brand/15 rounded-full blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 right-0 w-72 h-72 bg-amber/10 rounded-full blur-3xl" />

      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen px-4 text-center py-16">
        <div className="size-14 rounded-2xl bg-gradient-to-tr from-brand to-blue-400 text-white flex items-center justify-center shadow-md shadow-brand/20 mb-6">
          <Home className="size-7" />
        </div>

        <p className="text-amber font-semibold text-sm uppercase tracking-wide mb-3">Pour les agences immobilières</p>
        <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-ink max-w-2xl leading-tight">
          Sachez qui a payé son loyer, sans passer par Excel.
        </h1>
        <p className="text-neutral-600 mt-4 max-w-lg">
          Suivez chaque mois, relancez vos locataires en retard, et laissez-les
          payer en ligne directement — sans changer vos habitudes.
        </p>
        <div className="mt-8 flex flex-col sm:flex-row gap-3">
          <Link
            href="/signup"
            className="rounded-xl bg-gradient-to-r from-brand to-blue-500 text-white font-semibold px-6 py-3 shadow-md shadow-brand/20 hover:opacity-95 transition-all"
          >
            Créer mon agence
          </Link>
          <Link
            href="/login"
            className="rounded-xl border border-neutral-300 bg-white text-ink font-semibold px-6 py-3 hover:bg-neutral-50 transition-colors"
          >
            Se connecter
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-16 max-w-3xl w-full">
          {features.map((f) => (
            <div key={f.title} className="bg-white rounded-2xl border border-neutral-200/80 p-5 text-left shadow-sm">
              <div className="size-10 rounded-full bg-brand/10 flex items-center justify-center mb-3">
                <f.icon className="size-5 text-brand" />
              </div>
              <p className="font-display font-bold text-ink">{f.title}</p>
              <p className="text-sm text-neutral-500 mt-1">{f.description}</p>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
