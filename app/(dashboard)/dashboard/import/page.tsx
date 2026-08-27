"use client";

import { useState } from "react";
import Link from "next/link";
import { Download, Upload, FileText, CheckCircle2, AlertTriangle, ArrowRight } from "lucide-react";

type ImportResult = { created: number; total: number; errors: string[] } | null;

function UploadCard({
  step,
  title,
  description,
  endpoint,
  templateType,
}: {
  step: number;
  title: string;
  description: string;
  endpoint: string;
  templateType: string;
}) {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ImportResult>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleImport() {
    if (!file) return;
    setLoading(true);
    setError(null);
    setResult(null);

    const formData = new FormData();
    formData.append("file", file);

    const res = await fetch(endpoint, { method: "POST", body: formData });
    const data = await res.json();
    setLoading(false);

    if (!res.ok) {
      setError(data.error ?? "Une erreur est survenue.");
      return;
    }
    setResult(data);
    setFile(null);
  }

  return (
    <div className="bg-white rounded-2xl border border-neutral-200 p-5 shadow-sm">
      <div className="flex items-center gap-2.5 mb-1">
        <span className="size-6 rounded-full bg-brand text-white text-xs font-bold flex items-center justify-center shrink-0">
          {step}
        </span>
        <h2 className="font-display text-lg font-bold text-ink">{title}</h2>
      </div>
      <p className="text-sm text-neutral-500 mb-4 ml-8">{description}</p>

      <a
        href={`/api/import/template?type=${templateType}`}
        className="text-xs text-brand hover:underline font-semibold inline-flex items-center gap-1.5 mb-4"
      >
        <Download className="size-3.5" /> Télécharger le modèle (.csv)
      </a>

      <label className="flex flex-col items-center justify-center gap-2 border-2 border-dashed border-neutral-300 rounded-xl p-6 text-center cursor-pointer hover:border-brand hover:bg-brand/5 transition-colors">
        <input
          type="file"
          accept=".csv,.xlsx,.xls,.pdf"
          className="hidden"
          onChange={(e) => setFile(e.target.files?.[0] ?? null)}
        />
        {file ? <FileText className="size-6 text-brand" /> : <Upload className="size-6 text-neutral-400" />}
        <p className="text-sm text-neutral-600 font-medium">
          {file ? file.name : "Cliquez pour choisir un fichier .xlsx, .csv ou .pdf"}
        </p>
      </label>

      <button
        onClick={handleImport}
        disabled={!file || loading}
        className="w-full mt-4 rounded-xl bg-brand hover:bg-brand-dark text-white text-sm font-semibold py-2.5 transition-colors disabled:opacity-50 shadow-md shadow-brand/20"
      >
        {loading ? "Import en cours..." : "Importer ce fichier"}
      </button>

      {error && (
        <div className="mt-4 flex items-start gap-2 bg-red-50 border border-red-200 rounded-lg p-3">
          <AlertTriangle className="size-4 text-red-500 shrink-0 mt-0.5" />
          <p className="text-sm text-red-700">{error}</p>
        </div>
      )}

      {result && (
        <div className="mt-4 bg-emerald-50 border border-emerald-200 rounded-lg p-3">
          <p className="text-sm text-emerald-700 font-semibold flex items-center gap-1.5">
            <CheckCircle2 className="size-4" />
            {result.created} sur {result.total} ligne(s) importée(s) avec succès.
          </p>
          {result.errors.length > 0 && (
            <ul className="mt-2 text-xs text-amber-700 space-y-1">
              {result.errors.map((e, i) => (
                <li key={i} className="flex items-start gap-1.5">
                  <AlertTriangle className="size-3.5 shrink-0 mt-0.5" /> {e}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

export default function ImportPage() {
  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-ink">Importer vos données</h1>
        <p className="text-neutral-600 mt-1.5">
          Plutôt que de tout saisir un par un, déposez vos fichiers Excel,
          CSV ou PDF. Importez d'abord vos <strong>bailleurs</strong>, puis vos{" "}
          <strong>locataires</strong> — comme ça, si votre fichier locataires
          précise le nom du bailleur, l'association se fait automatiquement.
        </p>
        <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 mt-3">
          Le PDF fonctionne uniquement pour un tableau "texte" simple (par
          exemple un export Excel/Word en PDF) avec des colonnes bien
          espacées — pas pour un document scanné ou une mise en page
          complexe. En cas de doute, préférez le .xlsx ou le .csv, bien plus
          fiables.
        </p>
      </div>

      <div className="space-y-5">
        <UploadCard
          step={1}
          title="Bailleurs (propriétaires)"
          description="Colonnes attendues : Nom, Téléphone, Email"
          endpoint="/api/import/landlords"
          templateType="landlords"
        />
        <UploadCard
          step={2}
          title="Locataires (avec leur bail)"
          description="Colonnes attendues : Nom, Téléphone, Email, Bien, Loyer, Jour échéance, Bailleur (optionnel)"
          endpoint="/api/import/tenants"
          templateType="tenants"
        />
      </div>

      <div className="flex gap-5 text-sm pt-2">
        <Link href="/dashboard/tenants" className="text-brand hover:underline font-semibold flex items-center gap-1">
          Voir les locataires <ArrowRight className="size-3.5" />
        </Link>
        <Link href="/dashboard/landlords" className="text-brand hover:underline font-semibold flex items-center gap-1">
          Voir les bailleurs <ArrowRight className="size-3.5" />
        </Link>
      </div>
    </div>
  );
}
