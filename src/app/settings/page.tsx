"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { sfx, stopMusic, startMusic } from "@/lib/audio";
import { useT } from "@/lib/i18n";
import { useStore, type Settings } from "@/lib/store";
import type { Locale } from "@/lib/types";

interface ToggleProps {
  emoji: string;
  label: string;
  description: string;
  value: boolean;
  onChange: (v: boolean) => void;
}

function Toggle({ emoji, label, description, value, onChange }: ToggleProps) {
  return (
    <div className="flex items-center justify-between gap-3 py-3">
      <div className="flex items-center gap-3">
        <span className="text-3xl" aria-hidden>
          {emoji}
        </span>
        <div>
          <p className="text-lg font-black text-slate-700 dark:text-white">{label}</p>
          <p className="text-sm font-semibold text-slate-500 dark:text-slate-300">{description}</p>
        </div>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={value}
        aria-label={label}
        onClick={() => {
          sfx.click();
          onChange(!value);
        }}
        className={`relative h-9 w-16 shrink-0 rounded-full transition-colors ${
          value ? "bg-green-400" : "bg-slate-300 dark:bg-slate-600"
        }`}
      >
        <motion.span
          className="absolute top-1 h-7 w-7 rounded-full bg-white shadow-md"
          animate={{ left: value ? 34 : 4 }}
          transition={{ type: "spring", stiffness: 500, damping: 30 }}
        />
      </button>
    </div>
  );
}

const IDIOMAS: { id: Locale; bandera: string; nombre: string }[] = [
  { id: "es", bandera: "🇪🇸", nombre: "Español" },
  { id: "en", bandera: "🇬🇧", nombre: "English" },
];

/** Configuración: idioma, sonido, música, tema, accesibilidad y reinicio. */
export default function SettingsPage() {
  const settings = useStore((s) => s.settings);
  const setSetting = useStore((s) => s.setSetting);
  const resetProgress = useStore((s) => s.resetProgress);
  const { t, locale } = useT();
  const [confirmReset, setConfirmReset] = useState(false);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  if (!mounted) return <div className="min-h-dvh" />;

  const set =
    <K extends keyof Settings>(key: K) =>
    (v: Settings[K]) => {
      setSetting(key, v);
      if (key === "music") {
        if (v) startMusic();
        else stopMusic();
      }
    };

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
        <h1 className="text-3xl font-black text-white drop-shadow-md md:text-4xl">{t.settings.title}</h1>
      </div>

      {/* Idioma */}
      <div className="kids-panel mb-4 p-5">
        <div className="flex items-center gap-3">
          <span className="text-3xl" aria-hidden>
            🌐
          </span>
          <div>
            <p className="text-lg font-black text-slate-700 dark:text-white">{t.settings.language}</p>
            <p className="text-sm font-semibold text-slate-500 dark:text-slate-300">{t.settings.languageDesc}</p>
          </div>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-3">
          {IDIOMAS.map((idioma) => (
            <button
              key={idioma.id}
              type="button"
              onClick={() => {
                sfx.click();
                setSetting("locale", idioma.id);
              }}
              aria-pressed={locale === idioma.id}
              className={`btn-3d px-4 py-3 text-lg ${
                locale === idioma.id
                  ? "bg-gradient-to-r from-violet-500 to-fuchsia-500"
                  : "bg-gradient-to-r from-slate-400 to-slate-500 opacity-70"
              }`}
            >
              {idioma.bandera} {idioma.nombre}
            </button>
          ))}
        </div>
      </div>

      <div className="kids-panel divide-y divide-slate-100 p-5 dark:divide-slate-700">
        <Toggle emoji="🔊" label={t.settings.sounds} description={t.settings.soundsDesc} value={settings.sound} onChange={set("sound")} />
        <Toggle emoji="🎵" label={t.settings.music} description={t.settings.musicDesc} value={settings.music} onChange={set("music")} />
        <Toggle emoji="🌙" label={t.settings.dark} description={t.settings.darkDesc} value={settings.dark} onChange={set("dark")} />
        <Toggle
          emoji="🗣"
          label={t.settings.narration}
          description={t.settings.narrationDesc}
          value={settings.narration}
          onChange={set("narration")}
        />
        <Toggle
          emoji="🔆"
          label={t.settings.contrast}
          description={t.settings.contrastDesc}
          value={settings.highContrast}
          onChange={set("highContrast")}
        />
        <Toggle
          emoji="🌍"
          label={t.settings.bilingual}
          description={t.settings.bilingualDesc}
          value={settings.bilingual}
          onChange={set("bilingual")}
        />
      </div>

      <div className="kids-panel mt-4 p-5">
        <h2 className="text-xl font-black text-slate-700 dark:text-white">{t.settings.resetTitle}</h2>
        <p className="mt-1 text-sm font-semibold text-slate-500 dark:text-slate-300">{t.settings.resetDesc}</p>
        {!confirmReset ? (
          <button
            type="button"
            onClick={() => {
              sfx.click();
              setConfirmReset(true);
            }}
            className="btn-3d mt-3 bg-gradient-to-r from-rose-400 to-red-500 px-5 py-3 text-lg"
          >
            {t.settings.resetAll}
          </button>
        ) : (
          <div className="mt-3 flex gap-3">
            <button
              type="button"
              onClick={() => {
                sfx.wrong();
                resetProgress();
                setConfirmReset(false);
              }}
              className="btn-3d bg-gradient-to-r from-red-500 to-red-700 px-5 py-3 text-lg"
            >
              {t.settings.yesDeleteAll}
            </button>
            <button
              type="button"
              onClick={() => {
                sfx.click();
                setConfirmReset(false);
              }}
              className="btn-3d bg-gradient-to-r from-slate-400 to-slate-500 px-5 py-3 text-lg"
            >
              {t.common.cancel}
            </button>
          </div>
        )}
      </div>

      <p className="mt-6 text-center text-sm font-bold text-white/80">{t.settings.footer}</p>
    </main>
  );
}
