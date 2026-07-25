"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { levelForXp } from "@/lib/data";
import { sfx } from "@/lib/audio";
import { useT } from "@/lib/i18n";
import { useStore } from "@/lib/store";
import { reiniciarSincronizacion } from "@/lib/sync";
import { cerrarSesion, guardarSesion, leerSesion, type SesionGuardada } from "@/lib/cuenta";
import {
  ApiError,
  crearPerfilFamiliar,
  eliminarPerfilFamiliar,
  iniciarSesionCuenta,
  registrarCuenta,
  resumenCuenta,
  sesionDePerfil,
  type PerfilFamiliar,
} from "@/lib/api";

const AVATARES = ["🐻", "🦊", "🐼", "🐨", "🦁", "🐯", "🐸", "🦄", "🐙", "🦋", "🐢", "🐬"];

/**
 * Cuenta de familia: el adulto entra con correo y contraseña, y desde aquí
 * gestiona los perfiles de sus hijos, que viven en la base de datos.
 */
export default function CuentaPage() {
  const router = useRouter();
  const { t } = useT();
  const addProfile = useStore((s) => s.addProfile);
  const profiles = useStore((s) => s.profiles);
  const switchProfile = useStore((s) => s.switchProfile);
  const linkProfile = useStore((s) => s.linkProfile);

  const [sesion, setSesion] = useState<SesionGuardada | null>(null);
  const [perfiles, setPerfiles] = useState<PerfilFamiliar[]>([]);
  const [modo, setModo] = useState<"entrar" | "registro">("entrar");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [nombre, setNombre] = useState("");
  const [nuevoNombre, setNuevoNombre] = useState("");
  const [nuevoAvatar, setNuevoAvatar] = useState(AVATARES[1]);
  const [creando, setCreando] = useState(false);
  const [aviso, setAviso] = useState("");
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);
  const [confirmar, setConfirmar] = useState<string | null>(null);
  const [montado, setMontado] = useState(false);

  const cargarPerfiles = useCallback(async (token: string) => {
    try {
      const datos = await resumenCuenta(token);
      setPerfiles(datos.perfiles);
    } catch (e) {
      // Token caducado o inválido: se cierra la sesión para no dejarla colgada
      if (e instanceof ApiError && (e.status === 401 || e.status === 403)) {
        cerrarSesion();
        setSesion(null);
      }
    }
  }, []);

  useEffect(() => {
    setMontado(true);
    const guardada = leerSesion();
    if (guardada) {
      setSesion(guardada);
      void cargarPerfiles(guardada.token);
    }
  }, [cargarPerfiles]);

  if (!montado) return <div className="min-h-dvh" />;

  const autenticar = async (e: React.FormEvent) => {
    e.preventDefault();
    setCargando(true);
    setError("");
    try {
      const res =
        modo === "entrar"
          ? await iniciarSesionCuenta(email.trim(), password)
          : await registrarCuenta(email.trim(), password, nombre.trim() || "Familia");
      const nueva: SesionGuardada = {
        token: res.token,
        nombre: res.usuario.nombre,
        email: res.usuario.email,
      };
      guardarSesion(nueva);
      setSesion(nueva);
      setPassword("");
      sfx.win();
      void cargarPerfiles(res.token);
    } catch (err) {
      sfx.wrong();
      setError(err instanceof ApiError ? err.message : t.profiles.noConnection);
    } finally {
      setCargando(false);
    }
  };

  const crear = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sesion) return;
    setCargando(true);
    setError("");
    try {
      const perfil = await crearPerfilFamiliar(sesion.token, nuevoNombre.trim(), nuevoAvatar);
      setPerfiles((lista) => [...lista, perfil]);
      setAviso(t.account.createdOk(perfil.nombre));
      setNuevoNombre("");
      setCreando(false);
      sfx.win();
    } catch (err) {
      sfx.wrong();
      setError(err instanceof ApiError ? err.message : t.profiles.noConnection);
    } finally {
      setCargando(false);
    }
  };

  /** Trae el token del hijo y lo deja listo para jugar en este dispositivo. */
  const jugarComo = async (perfil: PerfilFamiliar) => {
    if (!sesion) return;
    setCargando(true);
    setError("");
    try {
      const s = await sesionDePerfil(sesion.token, perfil.id);
      const local = profiles.find((p) => p.apiId === perfil.id);
      if (local) {
        linkProfile(local.id, { id: perfil.id, token: s.token });
        switchProfile(local.id);
      } else {
        addProfile(perfil.nombre, perfil.avatar, { id: perfil.id, token: s.token });
      }
      reiniciarSincronizacion();
      sfx.click();
      router.push("/");
    } catch (err) {
      sfx.wrong();
      setError(err instanceof ApiError ? err.message : t.profiles.noConnection);
    } finally {
      setCargando(false);
    }
  };

  const eliminar = async (perfil: PerfilFamiliar) => {
    if (!sesion) return;
    try {
      await eliminarPerfilFamiliar(sesion.token, perfil.id);
      setPerfiles((lista) => lista.filter((p) => p.id !== perfil.id));
      setConfirmar(null);
      sfx.wrong();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : t.profiles.noConnection);
    }
  };

  const inputCls =
    "mt-1 w-full rounded-2xl border-4 border-violet-200 bg-white px-4 py-3 text-lg font-bold text-slate-700 outline-none focus:border-violet-400 dark:bg-slate-800 dark:text-white";

  return (
    <main className="mx-auto min-h-dvh w-full max-w-xl px-4 py-6 md:px-6">
      <div className="mb-5 flex items-center gap-3">
        <Link
          href="/profiles"
          className="btn-3d bg-gradient-to-r from-slate-400 to-slate-500 px-4 py-2 text-lg"
          aria-label={t.common.back}
          onClick={() => sfx.click()}
        >
          ⬅
        </Link>
        <h1 className="text-3xl font-black text-white drop-shadow-md md:text-4xl">{t.account.title}</h1>
      </div>

      {error && (
        <p className="mb-4 rounded-2xl bg-rose-100 px-4 py-2 font-bold text-rose-700" role="alert">
          {error}
        </p>
      )}
      {aviso && (
        <motion.p
          key={aviso}
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="mb-4 rounded-2xl bg-green-100 px-4 py-2 font-bold text-green-700"
          aria-live="polite"
        >
          {aviso}
        </motion.p>
      )}

      {!sesion ? (
        <div className="kids-panel p-6">
          <p className="mb-4 text-sm font-bold text-slate-500 dark:text-slate-300">{t.account.intro}</p>

          <div className="mb-4 grid grid-cols-2 gap-2">
            {(["entrar", "registro"] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => {
                  sfx.click();
                  setModo(m);
                  setError("");
                }}
                aria-pressed={modo === m}
                className={`rounded-2xl px-4 py-2 font-black shadow transition ${
                  modo === m
                    ? "bg-violet-500 text-white"
                    : "bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-200"
                }`}
              >
                {m === "entrar" ? t.account.tabLogin : t.account.tabRegister}
              </button>
            ))}
          </div>

          <form onSubmit={autenticar}>
            {modo === "registro" && (
              <>
                <label className="block text-sm font-bold text-slate-500 dark:text-slate-300" htmlFor="cuenta-nombre">
                  {t.account.yourName}
                </label>
                <input
                  id="cuenta-nombre"
                  className={inputCls}
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  maxLength={30}
                  required
                />
              </>
            )}
            <label className="mt-3 block text-sm font-bold text-slate-500 dark:text-slate-300" htmlFor="cuenta-email">
              {t.account.email}
            </label>
            <input
              id="cuenta-email"
              type="email"
              autoComplete="email"
              className={inputCls}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <label className="mt-3 block text-sm font-bold text-slate-500 dark:text-slate-300" htmlFor="cuenta-pass">
              {t.account.password}
            </label>
            <input
              id="cuenta-pass"
              type="password"
              autoComplete={modo === "entrar" ? "current-password" : "new-password"}
              minLength={modo === "registro" ? 10 : undefined}
              className={inputCls}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            {modo === "registro" && (
              <p className="mt-1 text-xs font-bold text-slate-400">{t.account.passwordHint}</p>
            )}
            <p className="mt-3 rounded-2xl bg-amber-100 p-3 text-xs font-bold text-amber-800 dark:bg-amber-900/40 dark:text-amber-100">
              {t.account.parentsOnlyNote}
            </p>
            <button
              type="submit"
              disabled={cargando}
              className="btn-3d mt-4 w-full bg-gradient-to-r from-violet-500 to-fuchsia-500 px-6 py-3 text-xl disabled:opacity-50"
            >
              {cargando ? t.account.working : modo === "entrar" ? t.account.login : t.account.register}
            </button>
          </form>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          <div className="kids-panel flex items-center justify-between p-4">
            <span className="font-black text-slate-700 dark:text-white">{t.account.loggedAs(sesion.nombre)}</span>
            <button
              type="button"
              onClick={() => {
                sfx.click();
                cerrarSesion();
                setSesion(null);
                setPerfiles([]);
              }}
              className="rounded-full bg-slate-200 px-4 py-2 text-sm font-bold text-slate-600 dark:bg-slate-700 dark:text-slate-200"
            >
              {t.account.logout}
            </button>
          </div>

          <div className="kids-panel p-5">
            <h2 className="mb-3 text-xl font-black text-slate-700 dark:text-white">{t.account.profiles}</h2>

            {perfiles.length === 0 && (
              <p className="text-sm font-bold text-slate-500 dark:text-slate-300">{t.account.noProfiles}</p>
            )}

            <div className="flex flex-col gap-3">
              {perfiles.map((p) => (
                <div key={p.id} className="flex items-center gap-3 rounded-2xl bg-slate-50 p-3 dark:bg-slate-800">
                  <span className="text-4xl" aria-hidden>
                    {p.avatar}
                  </span>
                  <span className="flex-1">
                    <span className="block font-black text-slate-700 dark:text-white">{p.nombre}</span>
                    <span className="block text-sm font-bold text-slate-500 dark:text-slate-300">
                      {t.account.profileStats(levelForXp(p.estadistica?.xp ?? 0), p.estadistica?.partidas ?? 0)}
                    </span>
                  </span>
                  {confirmar === p.id ? (
                    <span className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => eliminar(p)}
                        className="rounded-full bg-red-500 px-3 py-2 text-sm font-black text-white"
                      >
                        {t.profiles.yesDelete}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmar(null)}
                        className="rounded-full bg-slate-300 px-3 py-2 text-sm font-black text-slate-600"
                      >
                        {t.profiles.no}
                      </button>
                    </span>
                  ) : (
                    <span className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => jugarComo(p)}
                        disabled={cargando}
                        className="btn-3d bg-gradient-to-r from-green-400 to-emerald-500 px-4 py-2 text-base disabled:opacity-50"
                      >
                        {t.account.play}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmar(p.id)}
                        className="rounded-full bg-slate-200 px-3 py-2 text-lg dark:bg-slate-700"
                        aria-label={`${t.account.remove} ${p.nombre}`}
                      >
                        🗑
                      </button>
                    </span>
                  )}
                </div>
              ))}
            </div>

            {confirmar && (
              <p className="mt-2 text-sm font-bold text-rose-600">{t.account.confirmRemove}</p>
            )}

            {!creando ? (
              <button
                type="button"
                onClick={() => {
                  sfx.click();
                  setCreando(true);
                }}
                className="btn-3d mt-4 w-full bg-gradient-to-r from-sky-400 to-blue-500 px-6 py-3 text-lg"
              >
                {t.account.newProfile}
              </button>
            ) : (
              <form onSubmit={crear} className="mt-4 rounded-2xl bg-slate-50 p-4 dark:bg-slate-800">
                <label className="block text-sm font-bold text-slate-500 dark:text-slate-300" htmlFor="perfil-nombre">
                  {t.account.profileName}
                </label>
                <input
                  id="perfil-nombre"
                  className={inputCls}
                  value={nuevoNombre}
                  onChange={(e) => setNuevoNombre(e.target.value)}
                  maxLength={20}
                  minLength={2}
                  required
                />
                <div className="mt-3 flex flex-wrap gap-2">
                  {AVATARES.map((a) => (
                    <button
                      key={a}
                      type="button"
                      onClick={() => setNuevoAvatar(a)}
                      aria-pressed={nuevoAvatar === a}
                      aria-label={t.profiles.avatarAria(a)}
                      className={`rounded-2xl p-2 text-2xl transition ${
                        nuevoAvatar === a ? "bg-yellow-300 scale-110" : "bg-slate-100 dark:bg-slate-700"
                      }`}
                    >
                      {a}
                    </button>
                  ))}
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <button
                    type="submit"
                    disabled={cargando}
                    className="btn-3d bg-gradient-to-r from-green-400 to-emerald-500 px-4 py-2 text-base disabled:opacity-50"
                  >
                    {t.profiles.create}
                  </button>
                  <button
                    type="button"
                    onClick={() => setCreando(false)}
                    className="btn-3d bg-gradient-to-r from-slate-400 to-slate-500 px-4 py-2 text-base"
                  >
                    {t.common.cancel}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
