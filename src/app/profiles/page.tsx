"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { levelForXp } from "@/lib/data";
import { sfx } from "@/lib/audio";
import { useT } from "@/lib/i18n";
import { useStore } from "@/lib/store";
import { ApiError, apiViva, comprobarNombre, entrarJugador, registrarJugador } from "@/lib/api";
import { reiniciarSincronizacion, sincronizarPerfil } from "@/lib/sync";

const PROFILE_EMOJIS = ["🐻", "🦊", "🐼", "🐨", "🦁", "🐯", "🐸", "🦄", "🐙", "🦋", "🐢", "🐬"];

type Estado = "idle" | "checking" | "libre" | "ocupado" | "corto";

/** Selección, registro y creación de participantes (identidad por apodo). */
export default function ProfilesPage() {
  const router = useRouter();
  const profiles = useStore((s) => s.profiles);
  const activeId = useStore((s) => s.activeId);
  const addProfile = useStore((s) => s.addProfile);
  const switchProfile = useStore((s) => s.switchProfile);
  const deleteProfile = useStore((s) => s.deleteProfile);
  const { t } = useT();

  const [modo, setModo] = useState<"lista" | "crear" | "entrar">("lista");
  const [name, setName] = useState("");
  const [codigo, setCodigo] = useState("");
  /** Código recién generado: se enseña una vez para que el adulto lo apunte. */
  const [codigoNuevo, setCodigoNuevo] = useState<string | null>(null);
  const [codigoVisible, setCodigoVisible] = useState<string | null>(null);
  const [emoji, setEmoji] = useState(PROFILE_EMOJIS[1]);
  const [estado, setEstado] = useState<Estado>("idle");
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

  /** Comprueba contra el servidor que el apodo no esté repetido (con rebote). */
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
      } catch {
        setEstado("idle"); // sin servidor: se permite crear solo en este dispositivo
      }
    }, 400);
  }, []);

  if (!mounted) return <div className="min-h-dvh" />;

  const activeProfileId = activeId || profiles[0]?.id;

  const limpiarFormulario = () => {
    setName("");
    setCodigo("");
    setEstado("idle");
    setError("");
  };

  /** Formatea el código en dos bloques de 4 para leerlo y dictarlo mejor. */
  const formatearCodigo = (c: string) => `${c.slice(0, 4)}-${c.slice(4)}`;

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
      addProfile(sesion.jugador.nombre, emoji, {
        id: sesion.jugador.id,
        token: sesion.token,
        codigo: sesion.codigo,
      });
      reiniciarSincronizacion();
      // Antes de entrar al juego, el adulto tiene que apuntar el código
      if (sesion.codigo) {
        setCodigoNuevo(sesion.codigo);
        setModo("lista");
        limpiarFormulario();
      } else {
        router.push("/");
      }
    } catch (e) {
      if (e instanceof ApiError) {
        // El servidor respondió: el apodo está repetido o no es válido
        sfx.wrong();
        setEstado(e.status === 409 ? "ocupado" : "idle");
        if (e.status !== 409) setError(e.message);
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
    const codigoLimpio = codigo.trim().toUpperCase().replace(/[\s-]/g, "");
    if (limpio.length < 2) {
      setEstado("corto");
      return;
    }
    if (codigoLimpio.length < 8) {
      setError(t.profiles.codeMissing);
      return;
    }
    setEnviando(true);
    setError("");
    try {
      const sesion = await entrarJugador(limpio, codigoLimpio);
      sfx.win();
      addProfile(sesion.jugador.nombre, sesion.jugador.avatar || emoji, {
        id: sesion.jugador.id,
        token: sesion.token,
        codigo: codigoLimpio,
      });
      // Recupera su progreso antes de entrar, para que lo vea ya en el inicio
      await sincronizarPerfil();
      router.push("/");
    } catch (e) {
      sfx.wrong();
      setError(e instanceof ApiError ? t.profiles.notFound : t.profiles.noConnection);
    } finally {
      setEnviando(false);
    }
  };

  const pista = () => {
    if (error) return { texto: error, clase: "text-rose-600 dark:text-rose-400" };
    if (estado === "checking") return { texto: t.profiles.checking, clase: "text-slate-400" };
    if (estado === "corto") return { texto: t.profiles.tooShort, clase: "text-amber-600" };
    if (estado === "libre") return { texto: t.profiles.free, clase: "text-green-600 dark:text-green-400" };
    if (estado === "ocupado") return { texto: t.profiles.taken, clase: "text-rose-600 dark:text-rose-400" };
    if (online === false) return { texto: t.profiles.offlineNote, clase: "text-slate-400" };
    return null;
  };

  const info = pista();

  return (
    <main className="mx-auto min-h-dvh w-full max-w-xl px-4 py-6 md:px-6">
      <div className="mb-5 flex items-center gap-3">
        <Link
          href="/"
          className="btn-3d bg-gradient-to-r from-slate-400 to-slate-500 px-4 py-2 text-lg"
          aria-label={t.common.backHome}
          onClick={() => sfx.click()}
        >
          ⬅
        </Link>
        <h1 className="text-3xl font-black text-white drop-shadow-md md:text-4xl">{t.profiles.title}</h1>
      </div>

      {/* Código recién generado: se muestra una única vez */}
      {codigoNuevo && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="kids-panel mb-4 border-4 border-amber-300 p-5 text-center"
          role="alertdialog"
          aria-label={t.profiles.codeSavedTitle}
        >
          <p className="text-xl font-black text-slate-700 dark:text-white">{t.profiles.codeSavedTitle}</p>
          <p className="my-3 select-all rounded-2xl bg-slate-100 py-3 text-3xl font-black tracking-widest text-violet-600 dark:bg-slate-800 dark:text-violet-300">
            {formatearCodigo(codigoNuevo)}
          </p>
          <p className="text-sm font-bold text-slate-500 dark:text-slate-300">{t.profiles.codeSavedNote}</p>
          <button
            type="button"
            onClick={() => {
              sfx.click();
              setCodigoNuevo(null);
              router.push("/");
            }}
            className="btn-3d mt-4 w-full bg-gradient-to-r from-green-400 to-emerald-500 px-6 py-3 text-lg"
          >
            {t.profiles.codeUnderstood}
          </button>
        </motion.div>
      )}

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
              aria-label={t.profiles.playAs(p.name)}
            >
              <span className="text-5xl" aria-hidden>
                {p.emoji}
              </span>
              <span>
                <span className="block text-xl font-black text-slate-700 dark:text-white">
                  {p.name}{" "}
                  <span
                    className="text-sm"
                    title={p.token ? t.profiles.syncedTitle : t.profiles.localTitle}
                    aria-label={p.token ? t.profiles.syncedTitle : t.profiles.localTitle}
                  >
                    {p.token ? "☁️" : "📴"}
                  </span>
                </span>
                <span className="block text-sm font-bold text-slate-500 dark:text-slate-300">
                  {t.profiles.stats(levelForXp(p.stats.xp), p.stats.coins, p.stats.wins)}
                </span>
                {p.codigo && (
                  <span
                    role="button"
                    tabIndex={0}
                    onClick={(e) => {
                      e.stopPropagation();
                      sfx.click();
                      setCodigoVisible(codigoVisible === p.id ? null : p.id);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        e.stopPropagation();
                        setCodigoVisible(codigoVisible === p.id ? null : p.id);
                      }
                    }}
                    className="mt-1 inline-block cursor-pointer rounded-full bg-slate-100 px-3 py-0.5 text-xs font-bold text-slate-500 hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-300"
                    aria-label={t.profiles.codeOfProfile(p.name)}
                  >
                    {codigoVisible === p.id
                      ? `🔑 ${formatearCodigo(p.codigo)} · ${t.profiles.hideCode}`
                      : `🔑 ${t.profiles.showCode}`}
                  </span>
                )}
              </span>
              {p.id === activeProfileId && (
                <span className="ml-auto rounded-full bg-green-100 px-3 py-1 text-sm font-black text-green-600 dark:bg-green-900/50 dark:text-green-300">
                  {t.profiles.playing}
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
                    {t.profiles.yesDelete}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      sfx.click();
                      setConfirmDelete(null);
                    }}
                    className="rounded-full bg-slate-300 px-3 py-2 text-sm font-black text-slate-600"
                  >
                    {t.profiles.no}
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
                  aria-label={t.profiles.removeAria(p.name)}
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
              {t.profiles.newPlayer}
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
              {t.profiles.alreadyRegistered}
            </button>
          </div>
        ) : (
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="kids-panel p-5">
            <h2 className="text-xl font-black text-slate-700 dark:text-white">
              {modo === "crear" ? t.profiles.newPlayer : t.profiles.enterTitle}
            </h2>
            <p className="mb-3 text-sm font-bold text-slate-500 dark:text-slate-300">
              {modo === "crear" ? t.profiles.createNote : t.profiles.codeEnterNote}
            </p>

            {modo === "crear" && (
              <div className="mb-3 rounded-2xl bg-amber-100 p-3 text-sm font-bold text-amber-800 dark:bg-amber-900/40 dark:text-amber-100">
                👨‍👩‍👧 <strong>{t.profiles.parentsNoteTitle}</strong> {t.profiles.parentsNote}
              </div>
            )}

            <label className="block text-lg font-black text-slate-700 dark:text-white" htmlFor="profile-name">
              {modo === "crear" ? t.profiles.yourNickname : t.profiles.yourNicknameEnter}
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
              placeholder={t.profiles.placeholder}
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

            {modo === "entrar" && (
              <>
                <label className="mt-2 block text-lg font-black text-slate-700 dark:text-white" htmlFor="profile-code">
                  {t.profiles.codeLabel}
                </label>
                <input
                  id="profile-code"
                  type="text"
                  value={codigo}
                  maxLength={12}
                  autoComplete="off"
                  autoCapitalize="characters"
                  spellCheck={false}
                  onChange={(e) => {
                    setCodigo(e.target.value.toUpperCase());
                    setError("");
                  }}
                  placeholder={t.profiles.codePlaceholder}
                  className="mt-2 w-full rounded-2xl border-4 border-violet-200 bg-white px-4 py-3 text-center text-2xl font-black tracking-widest text-slate-700 outline-none focus:border-violet-400 dark:bg-slate-800 dark:text-white"
                />
              </>
            )}

            {modo === "crear" && (
              <>
                <p className="mt-2 text-lg font-black text-slate-700 dark:text-white">{t.profiles.chooseAnimal}</p>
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
                      aria-label={t.profiles.avatarAria(e)}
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
                {enviando ? "…" : modo === "crear" ? t.profiles.create : t.profiles.enter}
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
                {t.common.cancel}
              </button>
            </div>
          </motion.div>
        )}
      </div>

      <Link
        href="/cuenta"
        onClick={() => sfx.click()}
        className="btn-3d mt-4 flex items-center justify-center bg-gradient-to-r from-teal-400 to-cyan-600 px-6 py-3 text-lg"
      >
        {t.account.linkFromProfiles}
      </Link>

      <p className="mt-5 text-center text-sm font-bold text-white/80">{t.profiles.legend}</p>
    </main>
  );
}
