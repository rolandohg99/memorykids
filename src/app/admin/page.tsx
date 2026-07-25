"use client";

/**
 * Panel administrativo de Memoria Kids.
 * Consume la API NestJS (backend/): contenido, métricas, ranking y usuarios.
 * Acceso solo para cuentas con rol ADMIN (JWT).
 */
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";

const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api";
const TOKEN_KEY = "mk-admin-token";

/* eslint-disable @typescript-eslint/no-explicit-any */
type Json = any;

async function api(path: string, options: RequestInit = {}, token?: string | null): Promise<Json> {
  const res = await fetch(`${API}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body?.message ?? `Error ${res.status}`);
  return body;
}

const inputCls =
  "w-full rounded-xl border-2 border-slate-200 bg-white px-3 py-2 text-slate-800 outline-none focus:border-violet-400 dark:border-slate-600 dark:bg-slate-800 dark:text-white";
const btnCls = "rounded-xl px-4 py-2 font-bold text-white shadow transition hover:opacity-90 disabled:opacity-40";

type Tab = "resumen" | "contenido" | "ranking" | "usuarios" | "cuenta";

export default function AdminPage() {
  const [token, setToken] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [tab, setTab] = useState<Tab>("resumen");
  const [error, setError] = useState("");

  useEffect(() => {
    setToken(localStorage.getItem(TOKEN_KEY));
    setReady(true);
  }, []);

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY);
    setToken(null);
  };

  if (!ready) return <div className="min-h-dvh" />;

  return (
    <main className="mx-auto min-h-dvh w-full max-w-4xl px-4 py-6">
      <div className="mb-5 flex items-center justify-between">
        <h1 className="text-2xl font-black text-white drop-shadow md:text-3xl">🛠️ Panel administrativo</h1>
        <div className="flex gap-2">
          {token && (
            <button type="button" onClick={logout} className={`${btnCls} bg-slate-500`}>
              Salir
            </button>
          )}
          <Link href="/" className={`${btnCls} bg-violet-500`}>
            🏠 Juego
          </Link>
        </div>
      </div>

      {error && (
        <p className="mb-4 rounded-xl bg-red-100 px-4 py-2 font-bold text-red-700" role="alert">
          {error}
          <button type="button" className="ml-3 underline" onClick={() => setError("")}>
            cerrar
          </button>
        </p>
      )}

      {!token ? (
        <LoginForm
          onLogin={(t) => {
            localStorage.setItem(TOKEN_KEY, t);
            setToken(t);
            setError("");
          }}
          onError={setError}
        />
      ) : (
        <>
          <div className="mb-4 flex flex-wrap gap-2">
            {(
              [
                ["resumen", "📊 Resumen"],
                ["contenido", "📚 Contenido"],
                ["ranking", "🏆 Ranking"],
                ["usuarios", "👥 Usuarios"],
                ["cuenta", "🔐 Cuenta"],
              ] as [Tab, string][]
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={`rounded-xl px-4 py-2 font-bold shadow ${
                  tab === id ? "bg-violet-600 text-white" : "bg-white/80 text-slate-600 dark:bg-slate-800 dark:text-slate-200"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          {tab === "resumen" && <Resumen token={token} onError={setError} />}
          {tab === "contenido" && <Contenido token={token} onError={setError} />}
          {tab === "ranking" && <Ranking onError={setError} />}
          {tab === "usuarios" && <Usuarios token={token} onError={setError} />}
          {tab === "cuenta" && <Cuenta token={token} onError={setError} onLogout={logout} />}
        </>
      )}
    </main>
  );
}

function LoginForm({ onLogin, onError }: { onLogin: (t: string) => void; onError: (e: string) => void }) {
  // Sin correo precargado: no hay que sugerir qué cuenta atacar
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) });
      if (res.usuario?.rol !== "ADMIN") throw new Error("Esa cuenta no es de administrador");
      onLogin(res.token);
    } catch (err) {
      onError(err instanceof Error ? err.message : "Error al iniciar sesión");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submit} className="kids-panel mx-auto max-w-sm p-6">
      <h2 className="mb-4 text-xl font-black text-slate-700 dark:text-white">Iniciar sesión</h2>
      <label className="mb-1 block text-sm font-bold text-slate-500 dark:text-slate-300" htmlFor="adm-email">
        Correo
      </label>
      <input id="adm-email" type="email" className={inputCls} value={email} onChange={(e) => setEmail(e.target.value)} required />
      <label className="mb-1 mt-3 block text-sm font-bold text-slate-500 dark:text-slate-300" htmlFor="adm-pass">
        Contraseña
      </label>
      <input id="adm-pass" type="password" className={inputCls} value={password} onChange={(e) => setPassword(e.target.value)} required />
      <button type="submit" disabled={loading} className={`${btnCls} mt-4 w-full bg-violet-600`}>
        {loading ? "Entrando..." : "Entrar"}
      </button>
    </form>
  );
}

function Resumen({ token, onError }: { token: string; onError: (e: string) => void }) {
  const [data, setData] = useState<Json>(null);

  useEffect(() => {
    api("/admin/resumen", {}, token)
      .then(setData)
      .catch((e) => onError(e.message));
  }, [token, onError]);

  if (!data) return <p className="font-bold text-white">Cargando…</p>;

  // "Partidas" aquí = filas del histórico (juego de memoria, con categoría).
  // Los minijuegos no entran: cuentan en el total de cada jugador (pestaña Usuarios).
  const tiles = [
    ["👥", "Jugadores", data.usuarios],
    ["🎮", "Partidas de memoria", data.partidas],
    ["🗓", "Memoria (7 días)", data.partidasUltimaSemana],
    ["📚", "Categorías", data.categorias],
    ["🧠", "Adivinanzas", data.adivinanzas],
  ];

  return (
    <div className="grid gap-4">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
        {tiles.map(([emoji, label, value]) => (
          <div key={label as string} className="kids-panel p-4 text-center">
            <p className="text-2xl">{emoji}</p>
            <p className="text-2xl font-black text-slate-700 dark:text-white">{value}</p>
            <p className="text-xs font-bold text-slate-500 dark:text-slate-300">{label}</p>
          </div>
        ))}
      </div>
      <div className="kids-panel p-5">
        <h3 className="mb-2 font-black text-slate-700 dark:text-white">Partidas por categoría</h3>
        {data.partidasPorCategoria.length === 0 && (
          <p className="text-sm font-bold text-slate-500 dark:text-slate-300">Aún no hay partidas registradas.</p>
        )}
        {data.partidasPorCategoria.map((c: Json) => (
          <p key={c.categoria} className="py-1 font-bold text-slate-600 dark:text-slate-200">
            {c.emoji} {c.categoria}: {c.partidas}
          </p>
        ))}
      </div>
    </div>
  );
}

function Contenido({ token, onError }: { token: string; onError: (e: string) => void }) {
  const [cats, setCats] = useState<Json[]>([]);
  const [selected, setSelected] = useState<string>("");
  const [carta, setCarta] = useState({ etiqueta: "", cara: "" });
  const [adiv, setAdiv] = useState({
    pregunta: "",
    explicacion: "",
    respuestas: [
      { texto: "", emoji: "", esCorrecta: true },
      { texto: "", emoji: "", esCorrecta: false },
      { texto: "", emoji: "", esCorrecta: false },
    ],
  });

  const load = useCallback(() => {
    api("/categorias")
      .then((data) => {
        setCats(data);
        setSelected((prev) => prev || data[0]?.id || "");
      })
      .catch((e) => onError(e.message));
  }, [onError]);

  useEffect(() => load(), [load]);

  const cat = cats.find((c) => c.id === selected);

  const addCarta = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api(`/categorias/${selected}/cartas`, { method: "POST", body: JSON.stringify(carta) }, token);
      setCarta({ etiqueta: "", cara: "" });
      load();
    } catch (err) {
      onError(err instanceof Error ? err.message : "Error");
    }
  };

  const addAdivinanza = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api(`/categorias/${selected}/adivinanzas`, { method: "POST", body: JSON.stringify(adiv) }, token);
      setAdiv({
        pregunta: "",
        explicacion: "",
        respuestas: [
          { texto: "", emoji: "", esCorrecta: true },
          { texto: "", emoji: "", esCorrecta: false },
          { texto: "", emoji: "", esCorrecta: false },
        ],
      });
      load();
    } catch (err) {
      onError(err instanceof Error ? err.message : "Error");
    }
  };

  const del = async (path: string) => {
    try {
      await api(path, { method: "DELETE" }, token);
      load();
    } catch (err) {
      onError(err instanceof Error ? err.message : "Error");
    }
  };

  return (
    <div className="grid gap-4">
      <div className="kids-panel p-4">
        <label className="mr-2 font-black text-slate-700 dark:text-white" htmlFor="adm-cat">
          Categoría:
        </label>
        <select id="adm-cat" className={`${inputCls} mt-2`} value={selected} onChange={(e) => setSelected(e.target.value)}>
          {cats.map((c) => (
            <option key={c.id} value={c.id}>
              {c.emoji} {c.nombre} ({c.cartas.length} cartas, {c.adivinanzas.length} adivinanzas)
            </option>
          ))}
        </select>
      </div>

      {cat && (
        <>
          <div className="kids-panel p-5">
            <h3 className="mb-2 font-black text-slate-700 dark:text-white">🃏 Cartas de {cat.nombre}</h3>
            <div className="mb-3 flex flex-wrap gap-2">
              {cat.cartas.map((cd: Json) => (
                <span key={cd.id} className="flex items-center gap-1 rounded-xl bg-slate-100 px-3 py-1 font-bold text-slate-700 dark:bg-slate-700 dark:text-white">
                  {cd.cara} {cd.etiqueta}
                  <button type="button" className="ml-1 text-red-500" onClick={() => del(`/cartas/${cd.id}`)} aria-label={`Eliminar ${cd.etiqueta}`}>
                    ✕
                  </button>
                </span>
              ))}
            </div>
            <form onSubmit={addCarta} className="flex flex-wrap items-end gap-2">
              <div>
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-300">Nombre</label>
                <input className={inputCls} value={carta.etiqueta} onChange={(e) => setCarta({ ...carta, etiqueta: e.target.value })} required />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-300">Emoji</label>
                <input className={`${inputCls} w-20`} value={carta.cara} onChange={(e) => setCarta({ ...carta, cara: e.target.value })} required />
              </div>
              <button type="submit" className={`${btnCls} bg-emerald-500`}>
                + Agregar carta
              </button>
            </form>
          </div>

          <div className="kids-panel p-5">
            <h3 className="mb-2 font-black text-slate-700 dark:text-white">🧠 Adivinanzas de {cat.nombre}</h3>
            <ul className="mb-4 grid gap-2">
              {cat.adivinanzas.map((a: Json) => (
                <li key={a.id} className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-bold text-slate-700 dark:text-white">{a.pregunta}</p>
                    <button type="button" className="text-red-500 font-black" onClick={() => del(`/adivinanzas/${a.id}`)} aria-label="Eliminar adivinanza">
                      ✕
                    </button>
                  </div>
                  <p className="text-sm text-slate-500 dark:text-slate-300">
                    {a.respuestas.map((r: Json) => `${r.esCorrecta ? "✅" : "▫️"} ${r.emoji} ${r.texto}`).join("  ")}
                  </p>
                </li>
              ))}
            </ul>

            <form onSubmit={addAdivinanza} className="grid gap-2">
              <p className="font-black text-slate-600 dark:text-slate-200">Nueva adivinanza</p>
              <input className={inputCls} placeholder="Pregunta / adivinanza" value={adiv.pregunta} onChange={(e) => setAdiv({ ...adiv, pregunta: e.target.value })} required />
              <input className={inputCls} placeholder="Explicación educativa" value={adiv.explicacion} onChange={(e) => setAdiv({ ...adiv, explicacion: e.target.value })} required />
              {adiv.respuestas.map((r, i) => (
                <div key={i} className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="correcta"
                    checked={r.esCorrecta}
                    onChange={() =>
                      setAdiv({ ...adiv, respuestas: adiv.respuestas.map((x, j) => ({ ...x, esCorrecta: i === j })) })
                    }
                    aria-label={`Respuesta ${i + 1} es la correcta`}
                  />
                  <input
                    className={`${inputCls} w-20`}
                    placeholder="Emoji"
                    value={r.emoji}
                    onChange={(e) => setAdiv({ ...adiv, respuestas: adiv.respuestas.map((x, j) => (i === j ? { ...x, emoji: e.target.value } : x)) })}
                    required
                  />
                  <input
                    className={inputCls}
                    placeholder={`Respuesta ${i + 1}`}
                    value={r.texto}
                    onChange={(e) => setAdiv({ ...adiv, respuestas: adiv.respuestas.map((x, j) => (i === j ? { ...x, texto: e.target.value } : x)) })}
                    required
                  />
                </div>
              ))}
              <button type="submit" className={`${btnCls} bg-emerald-500 justify-self-start`}>
                + Agregar adivinanza
              </button>
            </form>
          </div>
        </>
      )}
    </div>
  );
}

function Ranking({ onError }: { onError: (e: string) => void }) {
  const [rows, setRows] = useState<Json[]>([]);

  useEffect(() => {
    api("/ranking")
      .then(setRows)
      .catch((e) => onError(e.message));
  }, [onError]);

  return (
    <div className="kids-panel p-5">
      <h3 className="mb-3 font-black text-slate-700 dark:text-white">🏆 Top jugadores (por XP)</h3>
      {rows.length === 0 && <p className="text-sm font-bold text-slate-500 dark:text-slate-300">Sin jugadores todavía.</p>}
      <ol className="grid gap-2">
        {rows.map((r, i) => (
          <li key={i} className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-2 dark:bg-slate-800">
            <span className="font-black text-slate-700 dark:text-white">
              {i + 1}. {r.usuario.avatar} {r.usuario.nombre}
            </span>
            <span className="text-sm font-bold text-slate-500 dark:text-slate-300">
              ⭐ {r.xp} XP · 👑 {r.mejorPuntaje} · 🏆 {r.victorias}/{r.partidas}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}

/** Cambio de contraseña del administrador: permite rotar la credencial inicial. */
function Cuenta({
  token,
  onError,
  onLogout,
}: {
  token: string;
  onError: (e: string) => void;
  onLogout: () => void;
}) {
  const [actual, setActual] = useState("");
  const [nueva, setNueva] = useState("");
  const [repetir, setRepetir] = useState("");
  const [ok, setOk] = useState(false);
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (nueva !== repetir) return onError("La nueva contraseña y su repetición no coinciden");
    setLoading(true);
    try {
      await api(
        "/auth/cambiar-password",
        { method: "POST", body: JSON.stringify({ passwordActual: actual, passwordNueva: nueva }) },
        token
      );
      setOk(true);
      setActual("");
      setNueva("");
      setRepetir("");
      // El token sigue siendo válido, pero cerrar sesión evita dejarla abierta
      setTimeout(onLogout, 2500);
    } catch (err) {
      onError(err instanceof Error ? err.message : "Error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submit} className="kids-panel max-w-md p-5">
      <h3 className="font-black text-slate-700 dark:text-white">🔐 Cambiar contraseña</h3>
      <p className="mt-1 text-sm font-bold text-slate-500 dark:text-slate-300">
        Si la instalación se sembró con una contraseña generada, cámbiala aquí. Mínimo 10 caracteres.
      </p>
      {ok && (
        <p className="mt-3 rounded-xl bg-green-100 px-4 py-2 font-bold text-green-700">
          ✓ Contraseña cambiada. Vuelve a iniciar sesión.
        </p>
      )}
      <label className="mt-3 block text-sm font-bold text-slate-500 dark:text-slate-300" htmlFor="pass-actual">
        Contraseña actual
      </label>
      <input
        id="pass-actual"
        type="password"
        className={inputCls}
        value={actual}
        onChange={(e) => setActual(e.target.value)}
        required
        autoComplete="current-password"
      />
      <label className="mt-3 block text-sm font-bold text-slate-500 dark:text-slate-300" htmlFor="pass-nueva">
        Nueva contraseña
      </label>
      <input
        id="pass-nueva"
        type="password"
        className={inputCls}
        value={nueva}
        minLength={10}
        onChange={(e) => setNueva(e.target.value)}
        required
        autoComplete="new-password"
      />
      <label className="mt-3 block text-sm font-bold text-slate-500 dark:text-slate-300" htmlFor="pass-repetir">
        Repite la nueva contraseña
      </label>
      <input
        id="pass-repetir"
        type="password"
        className={inputCls}
        value={repetir}
        minLength={10}
        onChange={(e) => setRepetir(e.target.value)}
        required
        autoComplete="new-password"
      />
      <button type="submit" disabled={loading} className={`${btnCls} mt-4 bg-violet-600`}>
        {loading ? "Cambiando..." : "Cambiar contraseña"}
      </button>
    </form>
  );
}

function Usuarios({ token, onError }: { token: string; onError: (e: string) => void }) {
  const [rows, setRows] = useState<Json[]>([]);

  const load = useCallback(() => {
    api("/admin/usuarios", {}, token)
      .then(setRows)
      .catch((e) => onError(e.message));
  }, [token, onError]);

  useEffect(() => load(), [load]);

  const del = async (id: string) => {
    try {
      await api(`/admin/usuarios/${id}`, { method: "DELETE" }, token);
      load();
    } catch (err) {
      onError(err instanceof Error ? err.message : "Error");
    }
  };

  return (
    <div className="kids-panel p-5">
      <h3 className="mb-3 font-black text-slate-700 dark:text-white">👥 Usuarios registrados</h3>
      {rows.length === 0 && <p className="text-sm font-bold text-slate-500 dark:text-slate-300">Sin usuarios todavía.</p>}
      <ul className="grid gap-2">
        {rows.map((u) => (
          <li key={u.id} className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-2 dark:bg-slate-800">
            <span className="font-bold text-slate-700 dark:text-white">
              {u.avatar} {u.nombre}{" "}
              <span className="text-xs font-bold text-slate-400">
                {u.esInvitado ? "(sin correo)" : u.email} · {u.estadistica?.partidas ?? 0} partidas (todos los juegos) ·{" "}
                {u.estadistica?.xp ?? 0} XP
              </span>
            </span>
            <button type="button" className={`${btnCls} bg-red-500 px-3 py-1 text-sm`} onClick={() => del(u.id)}>
              Eliminar
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
