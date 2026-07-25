"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import GameBoard from "@/components/GameBoard";
import { getMode } from "@/lib/data";
import { useT } from "@/lib/i18n";
import { findCategory, useCategories } from "@/lib/useCategories";
import Link from "next/link";

function GameLoader() {
  const params = useSearchParams();
  const { categories } = useCategories();
  const { t } = useT();
  const category = findCategory(categories, params.get("cat") ?? "animales");
  const mode = getMode(params.get("mode") ?? "easy");
  const players = params.get("players") === "2" ? 2 : 1;
  const soundMode = params.get("sound") === "1";

  if (!category || !mode) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-4">
        <p className="text-2xl font-black text-white">{t.game.categoryNotFound}</p>
        <Link href="/play" className="btn-3d bg-gradient-to-r from-violet-500 to-fuchsia-500 px-6 py-3 text-xl">
          {t.game.chooseAnother}
        </Link>
      </div>
    );
  }
  return (
    <GameBoard
      key={`${category.id}-${mode.id}-${players}-${soundMode}`}
      category={category}
      mode={mode}
      players={players}
      soundMode={soundMode}
    />
  );
}

export default function GamePage() {
  return (
    <Suspense fallback={<div className="flex min-h-dvh items-center justify-center text-6xl animate-wiggle">🃏</div>}>
      <GameLoader />
    </Suspense>
  );
}
