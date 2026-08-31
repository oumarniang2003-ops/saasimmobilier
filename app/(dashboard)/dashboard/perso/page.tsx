"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Sparkles,
  Calendar,
  Mail,
  CheckSquare,
  Plus,
  Trash2,
  Link2,
  Unlink,
  RefreshCw,
  Clock,
} from "lucide-react";

type TodayEvent = { id: string; title: string; start: string; allDay: boolean };
type UnreadEmail = { id: string; from: string; subject: string };
type Task = { id: string; title: string; done: boolean };
type Brief = { content: string; createdAt: string } | null;

type TodayData = {
  connected: boolean;
  googleError: boolean;
  events: TodayEvent[];
  unread: { count: number; samples: UnreadEmail[] };
  tasks: Task[];
};

export default function PersonalDashboardPage() {
  return (
    <Suspense fallback={<p className="text-sm text-neutral-500">Chargement de votre espace…</p>}>
      <PersonalDashboardContent />
    </Suspense>
  );
}

function PersonalDashboardContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [data, setData] = useState<TodayData | null>(null);
  const [brief, setBrief] = useState<Brief>(null);
  const [loading, setLoading] = useState(true);
  const [regenerating, setRegenerating] = useState(false);
  const [newTask, setNewTask] = useState("");
  const [toast, setToast] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    const [todayRes, briefRes] = await Promise.all([
      fetch("/api/personal/today").then((r) => r.json()),
      fetch("/api/personal/brief").then((r) => r.json()),
    ]);
    setData(todayRes);
    setBrief(briefRes);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  useEffect(() => {
    if (searchParams.get("google_connected")) {
      setToast("Google Agenda et Gmail connectés avec succès.");
      router.replace("/dashboard/perso");
    } else if (searchParams.get("google_error")) {
      setToast("La connexion à Google a échoué. Réessayez.");
      router.replace("/dashboard/perso");
    }
  }, [searchParams, router]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 5000);
    return () => clearTimeout(t);
  }, [toast]);

  async function disconnectGoogle() {
    const confirmed = window.confirm("Déconnecter votre compte Google ? Vos événements et emails ne s'afficheront plus.");
    if (!confirmed) return;
    await fetch("/api/personal/google/disconnect", { method: "POST" });
    load();
  }

  async function regenerateBrief() {
    setRegenerating(true);
    const res = await fetch("/api/personal/brief", { method: "POST" }).then((r) => r.json());
    setBrief(res);
    setRegenerating(false);
  }

  async function addTask(e: React.FormEvent) {
    e.preventDefault();
    if (!newTask.trim()) return;
    await fetch("/api/personal/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: newTask.trim() }),
    });
    setNewTask("");
    load();
  }

  async function toggleTask(task: Task) {
    await fetch(`/api/personal/tasks/${task.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ done: !task.done }),
    });
    load();
  }

  async function deleteTask(task: Task) {
    await fetch(`/api/personal/tasks/${task.id}`, { method: "DELETE" });
    load();
  }

  if (loading || !data) {
    return <p className="text-sm text-neutral-500">Chargement de votre espace…</p>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-ink">Mon espace</h1>
        <p className="text-sm text-neutral-500 mt-1">
          Vos événements, vos emails non lus et vos tâches, résumés chaque matin à 8h.
        </p>
      </div>

      {toast && (
        <div className="rounded-xl border border-brand/20 bg-brand/5 text-brand-dark text-sm font-medium px-4 py-2.5">
          {toast}
        </div>
      )}

      {/* Brief matinal */}
      <div className="bg-ink text-white rounded-2xl p-5 sm:p-6 shadow-md">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-2">
            <Sparkles className="size-5 text-brand" />
            <h2 className="font-display font-bold text-lg">Brief du matin</h2>
          </div>
          <button
            onClick={regenerateBrief}
            disabled={regenerating}
            className="flex items-center gap-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white text-xs font-semibold px-3 py-1.5 transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`size-3.5 ${regenerating ? "animate-spin" : ""}`} />
            Régénérer
          </button>
        </div>
        <p className="text-sm text-white/85 leading-relaxed mt-3">{brief?.content}</p>
        <p className="text-[11px] text-white/40 mt-3">
          Généré automatiquement chaque jour à 8h · régénéré à la demande ici.
        </p>
      </div>

      {!data.connected && (
        <div className="bg-white rounded-2xl border border-neutral-200 p-5 flex items-center justify-between gap-4 flex-wrap shadow-sm">
          <div>
            <p className="font-semibold text-ink text-sm">Google Agenda et Gmail ne sont pas connectés</p>
            <p className="text-xs text-neutral-500 mt-0.5">
              Connectez votre compte Google pour voir vos événements et emails non lus ici.
            </p>
          </div>
          <a
            href="/api/personal/google/auth"
            className="flex items-center gap-1.5 rounded-xl bg-brand hover:bg-brand-dark text-white text-sm font-semibold px-4 py-2.5 shadow-md shadow-brand/20 transition-colors shrink-0"
          >
            <Link2 className="size-4" />
            Connecter Google
          </a>
        </div>
      )}

      {data.connected && data.googleError && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl px-4 py-2.5">
          Impossible de récupérer vos données Google pour le moment. Réessayez dans un instant.
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Événements */}
        <div className="bg-white rounded-2xl border border-neutral-200 shadow-sm overflow-hidden flex flex-col">
          <div className="px-4 py-3.5 border-b border-neutral-100 flex items-center gap-2">
            <Calendar className="size-4 text-brand" />
            <h3 className="font-semibold text-ink text-sm">Événements du jour</h3>
            <span className="ml-auto text-xs text-neutral-400 font-semibold">{data.events.length}</span>
          </div>
          <div className="divide-y divide-neutral-100 flex-1">
            {data.events.length === 0 ? (
              <p className="px-4 py-6 text-sm text-neutral-400 text-center">
                {data.connected ? "Aucun événement aujourd'hui." : "Connectez Google Agenda."}
              </p>
            ) : (
              data.events.map((e) => (
                <div key={e.id} className="px-4 py-2.5 flex items-center gap-2.5">
                  <Clock className="size-3.5 text-neutral-300 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-ink truncate">{e.title}</p>
                    <p className="text-xs text-neutral-500">
                      {e.allDay
                        ? "Toute la journée"
                        : new Date(e.start).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Emails non lus */}
        <div className="bg-white rounded-2xl border border-neutral-200 shadow-sm overflow-hidden flex flex-col">
          <div className="px-4 py-3.5 border-b border-neutral-100 flex items-center gap-2">
            <Mail className="size-4 text-brand" />
            <h3 className="font-semibold text-ink text-sm">Emails non lus</h3>
            <span className="ml-auto text-xs text-neutral-400 font-semibold">{data.unread.count}</span>
          </div>
          <div className="divide-y divide-neutral-100 flex-1">
            {data.unread.samples.length === 0 ? (
              <p className="px-4 py-6 text-sm text-neutral-400 text-center">
                {data.connected ? "Boîte mail à jour." : "Connectez Gmail."}
              </p>
            ) : (
              data.unread.samples.map((m) => (
                <div key={m.id} className="px-4 py-2.5">
                  <p className="text-sm font-medium text-ink truncate">{m.subject}</p>
                  <p className="text-xs text-neutral-500 truncate">{m.from}</p>
                </div>
              ))
            )}
            {data.unread.count > data.unread.samples.length && (
              <p className="px-4 py-2 text-xs text-neutral-400">
                + {data.unread.count - data.unread.samples.length} autre(s) non lu(s)
              </p>
            )}
          </div>
          {data.connected && (
            <button
              onClick={disconnectGoogle}
              className="flex items-center justify-center gap-1.5 text-xs text-neutral-400 hover:text-red-600 border-t border-neutral-100 py-2 transition-colors"
            >
              <Unlink className="size-3.5" />
              Déconnecter Google
            </button>
          )}
        </div>

        {/* Tâches */}
        <div className="bg-white rounded-2xl border border-neutral-200 shadow-sm overflow-hidden flex flex-col">
          <div className="px-4 py-3.5 border-b border-neutral-100 flex items-center gap-2">
            <CheckSquare className="size-4 text-brand" />
            <h3 className="font-semibold text-ink text-sm">Mes tâches</h3>
            <span className="ml-auto text-xs text-neutral-400 font-semibold">
              {data.tasks.filter((t) => !t.done).length}
            </span>
          </div>
          <form onSubmit={addTask} className="flex items-center gap-2 px-4 py-2.5 border-b border-neutral-100">
            <input
              value={newTask}
              onChange={(e) => setNewTask(e.target.value)}
              placeholder="Ajouter une tâche…"
              className="flex-1 min-w-0 text-sm rounded-lg border border-neutral-300 px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand"
            />
            <button
              type="submit"
              className="shrink-0 rounded-lg bg-brand hover:bg-brand-dark text-white p-1.5 transition-colors"
              aria-label="Ajouter"
            >
              <Plus className="size-4" />
            </button>
          </form>
          <div className="divide-y divide-neutral-100 flex-1">
            {data.tasks.length === 0 ? (
              <p className="px-4 py-6 text-sm text-neutral-400 text-center">Aucune tâche pour l'instant.</p>
            ) : (
              data.tasks.map((t) => (
                <div key={t.id} className="px-4 py-2.5 flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={t.done}
                    onChange={() => toggleTask(t)}
                    className="size-4 rounded border-neutral-300 text-brand focus:ring-brand/30 shrink-0"
                  />
                  <p className={`text-sm flex-1 min-w-0 truncate ${t.done ? "line-through text-neutral-400" : "text-ink"}`}>
                    {t.title}
                  </p>
                  <button
                    onClick={() => deleteTask(t)}
                    aria-label="Supprimer"
                    className="p-1 rounded-lg text-neutral-300 hover:text-red-600 hover:bg-red-50 transition-colors shrink-0"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
