"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { levelForXp } from "@/lib/data";
import { sfx } from "@/lib/audio";
import { useStore } from "@/lib/store";
import { ApiError, apiViva, comprobarNombre, entrarJugador, registrarJugador } from "@/lib/api";
import { reiniciarSincronizacion, sincronizarPerfil } from "@/lib/sync";

const PROFILE_EMOJIS = ["🐻", "🦊", "🐼", "🐨", "🦁", "🐯", "🐸", "🦄", "🐙", "🦋", "🐢", "🐬"];

type Estado = "idle" | "checking" | "libre" | "ocupado" | "corto";

/** Selección, registro y creación de participantes. */
export default function ProfilesPage() {
  const router = useRouter();
  const profiles = useStore((s) => s.profiles);
  const activeId = useStore((s) => s.activeId);
  const addProfile = useStore((s) => s.addProfile);
  const switchProfile = useStore((s) => s.switchProfile);
  const deleteProfile = useStore((s) => s.deleteProfile);

  const [modo, setModo] = useState<"lista" | "crear" | "entrar">("lista");
  const [name, setName] = useState("");
  const [emoji, setEmoji] = useState(PROFILE_EMOJIS[1]);
  const [estado, setEstado] = useState<Estado>("idle");
  const [motivo, setMotivo] = useState("");
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [online, setOnline] = useState<boolean | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);
  const debounce = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setMounted(true);
    apiViva().then(setOnline);
  }, []);

  /** Comprueba contra el servidor que el nombre no esté repetido (con rebote). */
  const revisarNombre = useCallback((valor: string) => {
    if (debounce.current) clearTimeout(debounce.current);
    const limpio = valor.trim();
    if (limpio.length < 2) {
      setEstado(limpio.length === 0 ? "idle" : "corto");
      return;
    }
    setEstado("checking");
    debounce.current = setTimeout(async () => {
      try {
        const res = await comprobarNombre(limpio);
        setEstado(res.disponible ? "libre" : "ocupado");
        setMotivo(res.motivo ?? "");
      } catch {
        setEstado("idle"); // sin servidor: se permite crear solo en este dispositivo
      }
    }, 400);
  }, []);

  if (!mounted) return <div className="min-h-dvh" />;

  const activeProfileId = activeId || profiles[0]?.id;

  const limpiarFormulario = () => {
    setName("");
    setEstado("idle");
    setError("");
    setMotivo("");
  };

  const crear = async () => {
    const limpio = name.trim();
    if (limpio.length < 2) {
      setEstado("corto");
      return;
    }
    setEnviando(true);
    setError("");
    try {
      const sesion = await registrarJugador(limpio, emoji);
      sfx.win();
      addProfile(sesion.jugador.nombre, emoji, { id: sesion.jugador.id, token: sesion.token });
      reiniciarSincronizacion();
      router.push("/");
    } catch (e) {
      if (e instanceof ApiError) {
        // El servidor respondió: el nombre está repetido o no es válido
        sfx.wrong();
        setEstado(e.status === 409 ? "ocupado" : "idle");
        setError(e.message);
      } else {
        // Sin servidor: se crea solo en este dispositivo
        sfx.click();
        addProfile(limpio, emoji);
        router.push("/");
      }
    } finally {
      setEnviando(false);
    }
  };

  const entrar = async () => {
    const limpio = name.trim();
    if (limpio.length < 2) {
      setEstado("corto");
      return;
    }
    setEnviando(true);
    setError("");
    try {
      const sesion = await entrarJugador(limpio);
      sfx.win();
      addProfile(sesion.jugador.nombre, sesion.jugador.avatar || emoji, {
        id: sesion.jugador.id,
        token: sesion.token,
      });
      // Recupera su progreso antes de entrar, para que lo vea ya en el inicio
      await sincronizarPerfil();
      router.push("/");
    } catch (e) {
      sfx.wrong();
      setError(
        e instanceof ApiError
          ? "No encontramos a ese jugador. ¿Quieres registrarte?"
          : "No hay conexión con el servidor ahora mismo."
      );
    } finally {
      setEnviando(false);
    }
  };

  const pista = () => {
    if (error) return { texto: error, clase: "text-rose-600 dark:text-rose-400" };
    if (estado === "checking") return { texto: "Comprobando…", clase: "text-slate-400" };
    if (estado === "corto") return { texto: "Escribe al menos 2 letras", clase: "text-amber-600" };
    if (estado === "libre") return { texto: "✅ ¡Ese nombre está libre!", clase: "text-green-600 dark:text-green-400" };
    if (estado === "ocupado")
      return { texto: `❌ ${motivo || "Ese nombre ya está en uso"}`, clase: "text-rose-600 dark:text-rose-400" };
    if (online === false)
      return { texto: "📴 Sin servidor: se guardará solo en este dispositivo", clase: "text-slate-400" };
    return null;
  };

  const info = pista();

  return (
    <main className="mx-auto min-h-dvh w-full max-w-xl px-4 py-6 md:px-6">
      <div className="mb-5 flex items-center gap-3">
        <Link
          href="/"
          className="btn-3d bg-gradient-to-r from-slate-400 to-slate-500 px-4 py-2 text-lg"
          aria-label="Volver al inicio"
          onClick={() => sfx.click()}
        >
          ⬅
        </Link>
        <h1 className="text-3xl font-black text-white drop-shadow-md md:text-4xl">👦👧 ¿Quién juega?</h1>
      </div>

      <div className="flex flex-col gap-3">
        {profiles.map((p, i) => (
          <motion.div
            key={p.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.07 }}
            className={`kids-panel flex items-center gap-4 p-4 ${p.id === activeProfileId ? "ring-4 ring-green-400" : ""}`}
          >
            <button
              type="button"
              className="flex flex-1 items-center gap-4 text-left"
              onClick={() => {
                sfx.click();
                switchProfile(p.id);
                reiniciarSincronizacion();
                router.push("/");
              }}
              aria-label={`Jugar como ${p.name}`}
            >
              <span className="text-5xl" aria-hidden>{p.emoji}</span>
              <span>
                <span className="block text-xl font-black text-slate-700 dark:text-white">
                  {p.name}{" "}
                  <span
                    className="text-sm"
                    title={p.token ? "Registrado en el servidor" : "Solo en este dispositivo"}
                    aria-label={p.token ? "Registrado en el servidor" : "Solo en este dispositivo"}
                  >
                    {p.token ? "☁️" : "📴"}
                  </span>
                </span>
                <span className="block text-sm font-bold text-slate-500 dark:text-slate-300">
                  Nivel {levelForXp(p.stats.xp)} · 🪙 {p.stats.coins} · 🏆 {p.stats.wins} victorias
                </span>
              </span>
              {p.id === activeProfileId && (
                <span className="ml-auto rounded-full bg-green-100 px-3 py-1 text-sm font-black text-green-600 dark:bg-green-900/50 dark:text-green-300">
                  ✓ Jugando
                </span>
              )}
            </button>
            {profiles.length > 1 &&
              (confirmDelete === p.id ? (
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      sfx.wrong();
                      deleteProfile(p.id);
                      setConfirmDelete(null);
                    }}
                    className="rounded-full bg-red-500 px-3 py-2 text-sm font-black text-white"
                  >
                    Sí, borrar
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      sfx.click();
                      setConfirmDelete(null);
                    }}
                    className="rounded-full bg-slate-300 px-3 py-2 text-sm font-black text-slate-600"
                  >
                    No
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    sfx.click();
                    setConfirmDelete(p.id);
                  }}
                  className="rounded-full bg-slate-200 px-3 py-2 text-lg dark:bg-slate-700"
                  aria-label={`Quitar el perfil de ${p.name} de este dispositivo`}
                >
                  🗑
                </button>
              ))}
          </motion.div>
        ))}

        {modo === "lista" ? (
          <div className="grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => {
                sfx.click();
                limpiarFormulario();
                setModo("crear");
              }}
              className="btn-3d bg-gradient-to-r from-sky-400 to-blue-500 px-6 py-4 text-xl"
            >
              ➕ Nuevo jugador
            </button>
            <button
              type="button"
              onClick={() => {
                sfx.click();
                limpiarFormulario();
                setModo("entrar");
              }}
              className="btn-3d bg-gradient-to-r from-violet-500 to-fuchsia-500 px-6 py-4 text-xl"
            >
              🔑 Ya me registré
            </button>
          </div>
        ) : (
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="kids-panel p-5">
            <h2 className="text-xl font-black text-slate-700 dark:text-white">
              {modo === "crear" ? "➕ Nuevo jugador" : "🔑 Entrar con mi nombre"}
            </h2>
            <p className="mb-3 text-sm font-bold text-slate-500 dark:text-slate-300">
              {modo === "crear"
                ? "Elige un nombre que nadie más esté usando. ¡Será tuyo!"
                : "Escribe el nombre con el que te registraste para recuperar tu progreso."}
            </p>

            <label className="block text-lg font-black text-slate-700 dark:text-white" htmlFor="profile-name">
              {modo === "crear" ? "¿Cómo te llamas?" : "Tu nombre de jugador"}
            </label>
            <input
              id="profile-name"
              type="text"
              value={name}
              maxLength={20}
              autoComplete="off"
              onChange={(e) => {
                setName(e.target.value);
                setError("");
                if (modo === "crear") revisarNombre(e.target.value);
              }}
              placeholder="Tu nombre"
              className={`mt-2 w-full rounded-2xl border-4 bg-white px-4 py-3 text-xl font-bold text-slate-700 outline-none dark:bg-slate-800 dark:text-white ${
                estado === "ocupado" || error
                  ? "border-rose-300 focus:border-rose-500"
                  : estado === "libre"
                    ? "border-green-300 focus:border-green-500"
                    : "border-violet-200 focus:border-violet-400"
              }`}
              aria-describedby="pista-nombre"
            />
            <p id="pista-nombre" className={`mt-1 min-h-[1.5rem] text-sm font-bold ${info?.clase ?? ""}`} aria-live="polite">
              {info?.texto ?? ""}
            </p>

            {modo === "crear" && (
              <>
                <p className="mt-2 text-lg font-black text-slate-700 dark:text-white">Elige tu animalito:</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {PROFILE_EMOJIS.map((e) => (
                    <button
                      key={e}
                      type="button"
                      onClick={() => {
                        sfx.click();
                        setEmoji(e);
                      }}
                      className={`rounded-2xl p-2 text-3xl transition ${
                        emoji === e ? "bg-yellow-300 scale-110 shadow-lg" : "bg-slate-100 dark:bg-slate-700"
                      }`}
                      aria-label={`Avatar ${e}`}
                      aria-pressed={emoji === e}
                    >
                      {e}
                    </button>
                  ))}
                </div>
              </>
            )}

            <div className="mt-4 grid grid-cols-2 gap-3">
              <button
                type="button"
                disabled={enviando || estado === "ocupado" || name.trim().length < 2}
                onClick={modo === "crear" ? crear : entrar}
                className="btn-3d bg-gradient-to-r from-green-400 to-emerald-500 px-4 py-3 text-lg disabled:opacity-40"
              >
                {enviando ? "…" : modo === "crear" ? "✓ ¡Crear!" : "🔑 Entrar"}
              </button>
              <button
                type="button"
                onClick={() => {
                  sfx.click();
                  limpiarFormulario();
                  setModo("lista");
                }}
                className="btn-3d bg-gradient-to-r from-slate-400 to-slate-500 px-4 py-3 text-lg"
              >
                Cancelar
              </button>
            </div>
          </motion.div>
        )}
      </div>

      <p className="mt-5 text-center text-sm font-bold text-white/80">
        ☁️ = tu progreso cuenta para el ranking · 📴 = solo en este dispositivo
      </p>
    </main>
  );
}
