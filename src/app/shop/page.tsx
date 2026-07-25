"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { SHOP_AVATARS, SHOP_BACKGROUNDS, SHOP_CARDBACKS } from "@/lib/data";
import { sfx } from "@/lib/audio";
import { smallBurst } from "@/lib/confetti";
import { useT } from "@/lib/i18n";
import { useActiveProfile, useStore } from "@/lib/store";
import type { ShopKind } from "@/lib/types";

interface ItemCardProps {
  emoji: string;
  name: string;
  cost: number;
  owned: boolean;
  equipped: boolean;
  canAfford: boolean;
  onAction: () => void;
  labelUse: string;
  labelInUse: string;
  preview?: React.ReactNode;
}

function ItemCard({
  emoji,
  name,
  cost,
  owned,
  equipped,
  canAfford,
  onAction,
  labelUse,
  labelInUse,
  preview,
}: ItemCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.85 }}
      animate={{ opacity: 1, scale: 1 }}
      className={`kids-panel flex flex-col items-center gap-1 p-4 text-center ${equipped ? "ring-4 ring-green-400" : ""}`}
    >
      {preview ?? (
        <span className="text-5xl drop-shadow" aria-hidden>
          {emoji}
        </span>
      )}
      <p className="text-base font-black text-slate-700 dark:text-white">{name}</p>
      {equipped ? (
        <span className="rounded-full bg-green-100 px-3 py-1 text-sm font-black text-green-600 dark:bg-green-900/50 dark:text-green-300">
          {labelInUse}
        </span>
      ) : (
        <button
          type="button"
          onClick={onAction}
          disabled={!owned && !canAfford}
          className={`btn-3d px-4 py-2 text-base ${
            owned
              ? "bg-gradient-to-r from-sky-400 to-blue-500"
              : canAfford
                ? "bg-gradient-to-r from-amber-400 to-orange-500"
                : "bg-slate-400 opacity-50"
          }`}
        >
          {owned ? labelUse : `${cost} 🪙`}
        </button>
      )}
    </motion.div>
  );
}

/** Tienda: gasta monedas en mascotas, fondos y reversos de cartas. */
export default function ShopPage() {
  const profile = useActiveProfile();
  const buyItem = useStore((s) => s.buyItem);
  const equipItem = useStore((s) => s.equipItem);
  const { t, tl } = useT();
  const [mounted, setMounted] = useState(false);
  const [msg, setMsg] = useState("");
  useEffect(() => setMounted(true), []);

  if (!mounted) return <div className="min-h-dvh" />;

  const { shop, stats } = profile;

  const act = (kind: ShopKind, id: string, cost: number, owned: boolean, name: string) => {
    if (owned) {
      sfx.click();
      equipItem(kind, id);
      setMsg(t.shop.equipped(name));
      return;
    }
    if (buyItem(kind, id, cost)) {
      sfx.win();
      smallBurst();
      setMsg(t.shop.bought(name));
    } else {
      sfx.wrong();
      setMsg(t.shop.notEnough);
    }
  };

  return (
    <main className="mx-auto min-h-dvh w-full max-w-3xl px-4 py-6 md:px-6">
      <div className="mb-5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="btn-3d bg-gradient-to-r from-slate-400 to-slate-500 px-4 py-2 text-lg"
            aria-label={t.common.backHome}
            onClick={() => sfx.click()}
          >
            ⬅
          </Link>
          <h1 className="text-3xl font-black text-white drop-shadow-md md:text-4xl">{t.shop.title}</h1>
        </div>
        <div className="kids-panel px-4 py-2 text-xl font-black text-amber-500" aria-label={t.shop.coinsAria(stats.coins)}>
          🪙 {stats.coins}
        </div>
      </div>

      {msg && (
        <motion.p
          key={msg}
          initial={{ scale: 0.7, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="mb-4 rounded-full bg-yellow-300 px-5 py-2 text-center text-lg font-black text-yellow-900 shadow-lg"
          aria-live="polite"
        >
          {msg}
        </motion.p>
      )}

      <h2 className="mb-2 text-2xl font-black text-white drop-shadow">{t.shop.pets}</h2>
      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {SHOP_AVATARS.map((a) => (
          <ItemCard
            key={a.id}
            emoji={a.emoji}
            name={tl(a.name)}
            cost={a.cost}
            owned={shop.ownedAvatars.includes(a.id)}
            equipped={shop.avatar === a.id}
            canAfford={stats.coins >= a.cost}
            labelUse={t.common.use}
            labelInUse={t.common.inUse}
            onAction={() => act("avatar", a.id, a.cost, shop.ownedAvatars.includes(a.id), tl(a.name))}
          />
        ))}
      </div>

      <h2 className="mb-2 text-2xl font-black text-white drop-shadow">{t.shop.backgrounds}</h2>
      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {SHOP_BACKGROUNDS.map((b) => (
          <ItemCard
            key={b.id}
            emoji={b.emoji}
            name={tl(b.name)}
            cost={b.cost}
            owned={shop.ownedBackgrounds.includes(b.id)}
            equipped={shop.background === b.id}
            canAfford={stats.coins >= b.cost}
            labelUse={t.common.use}
            labelInUse={t.common.inUse}
            onAction={() => act("background", b.id, b.cost, shop.ownedBackgrounds.includes(b.id), tl(b.name))}
            preview={
              <div
                className="flex h-14 w-full items-center justify-center rounded-2xl text-3xl shadow-inner"
                style={{ background: `linear-gradient(135deg, ${b.colors[0]}, ${b.colors[1]}, ${b.colors[2]})` }}
                aria-hidden
              >
                {b.emoji}
              </div>
            }
          />
        ))}
      </div>

      <h2 className="mb-2 text-2xl font-black text-white drop-shadow">{t.shop.cardBacks}</h2>
      <div className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {SHOP_CARDBACKS.map((cb) => (
          <ItemCard
            key={cb.id}
            emoji={cb.emoji}
            name={tl(cb.name)}
            cost={cb.cost}
            owned={shop.ownedCardBacks.includes(cb.id)}
            equipped={shop.cardBack === cb.id}
            canAfford={stats.coins >= cb.cost}
            labelUse={t.common.use}
            labelInUse={t.common.inUse}
            onAction={() => act("cardback", cb.id, cb.cost, shop.ownedCardBacks.includes(cb.id), tl(cb.name))}
            preview={
              <div
                className={`flex h-14 w-11 items-center justify-center rounded-xl border-2 border-white/60 bg-gradient-to-br text-2xl shadow ${cb.gradient}`}
                aria-hidden
              >
                {cb.emoji}
              </div>
            }
          />
        ))}
      </div>
    </main>
  );
}
