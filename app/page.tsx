import Link from "next/link";
import {
  Home,
  MessageCircle,
  CreditCard,
  FileSpreadsheet,
  UserPlus,
  Wallet,
  Send,
} from "lucide-react";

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

const steps = [
  {
    icon: UserPlus,
    title: "Ajoutez vos locataires",
    description: "Un par un, ou importez tout votre portefeuille depuis Excel en une fois.",
  },
  {
    icon: Wallet,
    title: "Suivez chaque mois",
    description: "Un tableau clair de qui a payé, qui est en retard, et combien vous avez encaissé.",
  },
  {
    icon: Send,
    title: "Relancez en un clic",
    description: "Envoyez le lien de paiement sur WhatsApp, ou marquez un paiement reçu en espèces.",
  },
];

export default function HomePage() {
  return (
    <main className="min-h-screen bg-paper relative overflow-hidden">
      <div className="pointer-events-none absolute -top-32 -left-32 w-96 h-96 bg-brand/15 rounded-full blur-3xl" />
      <div className="pointer-events-none absolute top-96 right-0 w-72 h-72 bg-accent/10 rounded-full blur-3xl" />

      {/* Top nav */}
      <header className="relative z-10 border-b border-neutral-200/60">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="size-9 rounded-full bg-gradient-to-tr from-brand to-orange-400 flex items-center justify-center shadow-md shadow-brand/20">
              <Home className="size-4.5 text-white" />
            </div>
            <span className="font-display font-extrabold text-ink">LoyerFacile</span>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/login" className="text-sm font-semibold text-ink hover:text-brand transition-colors">
              Se connecter
            </Link>
            <Link
              href="/signup"
              className="rounded-full bg-gradient-to-r from-brand to-orange-500 text-white text-sm font-semibold px-4 py-2 shadow-md shadow-brand/20 hover:opacity-95 transition-all"
            >
              Créer mon agence
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative z-10 px-4 py-16 sm:py-20 text-center">
        <p className="text-accent font-semibold text-sm uppercase tracking-wide mb-3">Pour les agences immobilières</p>
        <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-ink max-w-2xl mx-auto leading-tight">
          Sachez qui a payé son loyer, sans passer par Excel.
        </h1>
        <p className="text-neutral-600 mt-4 max-w-lg mx-auto">
          Suivez chaque mois, relancez vos locataires en retard, et laissez-les
          payer en ligne directement — sans changer vos habitudes.
        </p>
        <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            href="/signup"
            className="rounded-xl bg-gradient-to-r from-brand to-orange-500 text-white font-semibold px-6 py-3 shadow-md shadow-brand/20 hover:opacity-95 transition-all"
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
      </section>

      {/* How it works */}
      <section className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 py-14">
        <h2 className="font-display text-2xl font-bold text-ink text-center mb-10">Comment ça marche</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
          {steps.map((s, i) => (
            <div key={s.title} className="text-center flex flex-col items-center">
              <div className="relative mb-4">
                <div className="size-12 rounded-full bg-brand/10 flex items-center justify-center">
                  <s.icon className="size-6 text-brand" />
                </div>
                <span className="absolute -top-1 -right-1 size-5 rounded-full bg-ink text-white text-[10px] font-bold flex items-center justify-center">
                  {i + 1}
                </span>
              </div>
              <p className="font-display font-bold text-ink">{s.title}</p>
              <p className="text-sm text-neutral-500 mt-1.5 max-w-xs">{s.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 py-14">
        <h2 className="font-display text-2xl font-bold text-ink text-center mb-10">Tout ce qu'il vous faut</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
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
      </section>

      {/* CTA band */}
      <section className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 pb-16">
        <div className="bg-gradient-to-r from-brand to-orange-500 rounded-3xl px-8 py-10 text-center shadow-lg shadow-brand/20">
          <h2 className="font-display text-2xl font-bold text-white">Prêt à arrêter les fichiers Excel ?</h2>
          <p className="text-white/80 mt-2 max-w-md mx-auto">Créez votre agence en moins de deux minutes, gratuitement.</p>
          <Link
            href="/signup"
            className="inline-block mt-6 rounded-xl bg-white text-brand font-semibold px-6 py-3 hover:bg-neutral-50 transition-colors"
          >
            Créer mon agence
          </Link>
        </div>
      </section>

      <footer className="relative z-10 border-t border-neutral-200/60 py-6 text-center text-xs text-neutral-400">
        © {new Date().getFullYear()} LoyerFacile — Gestion des loyers pour agences immobilières.
      </footer>
    </main>
  );
}
