"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import MemoryCard from "./MemoryCard";
import RiddleModal from "./RiddleModal";
import Mascot from "./Mascot";
import Stars from "./Stars";
import { ACHIEVEMENTS, MASCOT_PHRASES, randomPhrase } from "@/lib/data";
import { say, sfx, speak } from "@/lib/audio";
import { bigCelebration, smallBurst } from "@/lib/confetti";
import { enviarPartida } from "@/lib/api";
import { getActiveProfile, useCardBack, useSessionLimitReached, useStore } from "@/lib/store";
import type { Category, Mission, ModeConfig, Riddle } from "@/lib/types";

interface DeckCard {
  key: number;
  cardId: string;
  face: string;
  label: string;
  en: string;
  isAudio: boolean; // modo sonido: esta carta suena en vez de mostrarse
}

interface Props {
  category: Category;
  mode: ModeConfig;
  players: 1 | 2;
  soundMode: boolean;
}

const PREVIEW_SECONDS = 5;
type PlayerId = 1 | 2;

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export default function GameBoard({ category, mode, players, soundMode }: Props) {
  const recordGame = useStore((s) => s.recordGame);
  const spendCoins = useStore((s) => s.spendCoins);
  const english = useStore((s) => s.settings.english);
  const cardBack = useCardBack();
  const limitReached = useSessionLimitReached();
  const isTextCategory = category.id === "letras" || category.id === "numeros";
  const twoPlayers = players === 2;
  const timedGame = !twoPlayers && mode.time !== null;

  const [deck, setDeck] = useState<DeckCard[] | null>(null);
  const [phase, setPhase] = useState<"preview" | "playing" | "won" | "lost">("preview");
  const [previewLeft, setPreviewLeft] = useState(PREVIEW_SECONDS);
  const [flipped, setFlipped] = useState<number[]>([]);
  const [matched, setMatched] = useState<Set<string>>(new Set());
  const [goldenId, setGoldenId] = useState<string>("");
  const [errors, setErrors] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [timeLeft, setTimeLeft] = useState<number | null>(mode.time);
  const [elapsed, setElapsed] = useState(0);
  const [riddle, setRiddle] = useState<Riddle | null>(null);
  const [riddleStats, setRiddleStats] = useState({ ok: 0, total: 0 });
  // Valor fijo al inicio; `setupGame` lo aleatoriza ya en el cliente
  const [mascotMsg, setMascotMsg] = useState(MASCOT_PHRASES.welcome[0]);
  const [finalStars, setFinalStars] = useState(0);
  const [finalScore, setFinalScore] = useState(0);
  const [newAchievements, setNewAchievements] = useState<string[]>([]);
  const [doneMissions, setDoneMissions] = useState<Mission[]>([]);
  const [revealAll, setRevealAll] = useState(false);
  const [hintUsed, setHintUsed] = useState(false);
  const [freezeUsed, setFreezeUsed] = useState(false);
  // Modo 2 jugadores
  const [currentPlayer, setCurrentPlayer] = useState<PlayerId>(1);
  const [pPairs, setPPairs] = useState<Record<PlayerId, number>>({ 1: 0, 2: 0 });
  const [pPoints, setPPoints] = useState<Record<PlayerId, number>>({ 1: 0, 2: 0 });

  const riddleQueue = useRef<Riddle[]>([]);
  const checking = useRef(false);
  const recorded = useRef(false);

  /** Baraja el mazo en el cliente (evita desajustes de hidratación). */
  const setupGame = useCallback(() => {
    const chosen = shuffle(category.cards).slice(0, mode.pairs);
    const cards = shuffle(
      chosen.flatMap((cd) => [
        { key: 0, cardId: cd.id, face: cd.face, label: cd.label, en: cd.en, isAudio: false },
        { key: 0, cardId: cd.id, face: cd.face, label: cd.label, en: cd.en, isAudio: soundMode },
      ])
    ).map((cd, idx) => ({ ...cd, key: idx }));
    riddleQueue.current = shuffle(category.riddles);
    setDeck(cards);
    setGoldenId(chosen[Math.floor(Math.random() * chosen.length)].id);
    // El modo sonido no tiene vista previa: se descubre escuchando
    setPhase(soundMode ? "playing" : "preview");
    setPreviewLeft(PREVIEW_SECONDS);
    setFlipped([]);
    setMatched(new Set());
    setErrors(0);
    setAttempts(0);
    setScore(0);
    setStreak(0);
    setTimeLeft(twoPlayers ? null : mode.time);
    setElapsed(0);
    setRiddle(null);
    setRiddleStats({ ok: 0, total: 0 });
    setMascotMsg(
      soundMode
        ? "🔊 ¡Escucha las cartas y encuentra su dibujo!"
        : randomPhrase(MASCOT_PHRASES.welcome)
    );
    setNewAchievements([]);
    setDoneMissions([]);
    setRevealAll(false);
    setHintUsed(false);
    setFreezeUsed(false);
    setCurrentPlayer(1);
    setPPairs({ 1: 0, 2: 0 });
    setPPoints({ 1: 0, 2: 0 });
    recorded.current = false;
    checking.current = false;
  }, [category, mode, soundMode, twoPlayers]);

  useEffect(() => setupGame(), [setupGame]);

  // Cuenta regresiva de la vista previa (5 segundos con cartas visibles)
  useEffect(() => {
    if (phase !== "preview" || !deck) return;
    if (previewLeft <= 0) {
      setPhase("playing");
      setMascotMsg(twoPlayers ? "¡Turno del Jugador 1! 🔴" : "¡A encontrar las parejas! 🔍");
      return;
    }
    const t = setTimeout(() => setPreviewLeft((p) => p - 1), 1000);
    return () => clearTimeout(t);
  }, [phase, previewLeft, deck, twoPlayers]);

  // Cronómetro (pausado mientras hay una adivinanza abierta)
  useEffect(() => {
    if (phase !== "playing" || riddle) return;
    const t = setInterval(() => {
      setElapsed((e) => e + 1);
      if (timedGame) {
        setTimeLeft((tl) => (tl !== null ? tl - 1 : tl));
      }
    }, 1000);
    return () => clearInterval(t);
  }, [phase, riddle, timedGame]);

  const finishGame = useCallback(
    (won: boolean, opts: { score: number; errors: number; attempts: number; riddlesOk: number; riddlesTotal: number }) => {
      if (recorded.current) return;
      recorded.current = true;

      // El modo 2 jugadores es "modo fiesta": no altera las estadísticas
      if (twoPlayers) {
        setPhase("won");
        sfx.win();
        bigCelebration();
        setMascotMsg(randomPhrase(MASCOT_PHRASES.win));
        return;
      }

      const perfect = opts.errors === 0;
      const tLeft = timeLeft ?? 0;
      const timeBonus = won && timedGame ? tLeft * 5 : 0;
      const perfectBonus = won && perfect ? 200 : 0;
      const total = won ? opts.score + timeBonus + perfectBonus : opts.score;
      const accuracy = opts.attempts > 0 ? mode.pairs / opts.attempts : 0;

      let stars = 0;
      if (won) {
        stars = accuracy >= 0.6 ? 3 : accuracy >= 0.4 ? 2 : 1;
        if (timedGame && tLeft <= 5 && stars > 1) stars -= 1;
      }
      const fastWin = won && timedGame && tLeft >= (mode.time ?? 0) * 0.4;

      const resultado = {
        categoryId: category.id,
        mode: mode.id,
        won,
        score: total,
        stars,
        pairs: won ? mode.pairs : matched.size,
        errors: opts.errors,
        attempts: opts.attempts,
        riddlesOk: opts.riddlesOk,
        riddlesTotal: opts.riddlesTotal,
        timeUsed: elapsed,
        fastWin,
        perfect: won && perfect,
      };

      const outcome = recordGame(resultado);

      // Sincronización con el servidor: solo si el jugador está registrado.
      // Si falla, la partida queda en cola y se reintenta después (nunca bloquea).
      const token = getActiveProfile(useStore.getState()).token;
      if (token) void enviarPartida(token, resultado);

      setFinalScore(total);
      setFinalStars(stars);
      setNewAchievements(outcome.newAchievements);
      setDoneMissions(outcome.completedMissions);
      setPhase(won ? "won" : "lost");

      if (won) {
        sfx.win();
        bigCelebration();
        setMascotMsg(randomPhrase(MASCOT_PHRASES.win));
        speak(`¡Ganaste! Conseguiste ${total} puntos y ${stars} estrellas.`);
      } else {
        sfx.lose();
        setMascotMsg(randomPhrase(MASCOT_PHRASES.lose));
        speak("Se acabó el tiempo. ¡Inténtalo de nuevo, tú puedes!");
      }
    },
    [category.id, elapsed, matched.size, mode, recordGame, timeLeft, timedGame, twoPlayers]
  );

  // Derrota por tiempo agotado
  useEffect(() => {
    if (phase === "playing" && timedGame && timeLeft !== null && timeLeft <= 0 && !riddle) {
      finishGame(false, { score, errors, attempts, riddlesOk: riddleStats.ok, riddlesTotal: riddleStats.total });
    }
  }, [timeLeft, phase, riddle, finishGame, score, errors, attempts, riddleStats, timedGame]);

  const handleFlip = (index: number) => {
    if (!deck || phase !== "playing" || checking.current || riddle || revealAll) return;
    if (flipped.includes(index) || matched.has(deck[index].cardId)) return;

    sfx.flip();
    if (deck[index].isAudio) say(deck[index].label); // modo sonido: la carta "habla"
    const next = [...flipped, index];
    setFlipped(next);

    if (next.length === 2) {
      checking.current = true;
      setAttempts((a) => a + 1);
      const [a, b] = next;
      const isMatch = deck[a].cardId === deck[b].cardId;

      if (isMatch) {
        const isGolden = deck[a].cardId === goldenId;
        setTimeout(() => {
          const newMatched = new Set(matched).add(deck[a].cardId);
          setMatched(newMatched);
          setFlipped([]);
          checking.current = false;
          sfx.match();
          smallBurst();
          if (isGolden) smallBurst();

          const gained = (isGolden ? 100 : 50) + streak * 10;
          setScore((s) => s + gained);
          setStreak((st) => st + 1);
          if (twoPlayers) {
            setPPairs((pp) => ({ ...pp, [currentPlayer]: pp[currentPlayer] + 1 }));
            setPPoints((pp) => ({ ...pp, [currentPlayer]: pp[currentPlayer] + gained }));
          }

          if (isGolden) {
            setMascotMsg(randomPhrase(MASCOT_PHRASES.golden));
          } else if (english) {
            setMascotMsg(`¡${deck[a].label}! 🇬🇧 ${deck[a].en}`);
          } else {
            setMascotMsg(randomPhrase(MASCOT_PHRASES.match));
          }
          if (english) {
            say(deck[a].label, "es-ES");
            setTimeout(() => say(deck[a].en, "en-US"), 900);
          } else {
            speak(`¡Pareja de ${deck[a].label}!`);
          }

          // Mostrar adivinanza tras cada pareja encontrada
          setTimeout(() => {
            const q = riddleQueue.current.shift();
            if (q) {
              riddleQueue.current.push(q); // reciclar para partidas largas
              setRiddle(q);
            } else if (newMatched.size === mode.pairs) {
              finishGame(true, {
                score: score + gained,
                errors,
                attempts: attempts + 1,
                riddlesOk: riddleStats.ok,
                riddlesTotal: riddleStats.total,
              });
            }
          }, 650);
        }, 350);
      } else {
        setErrors((e) => e + 1);
        setStreak(0);
        setTimeout(() => {
          sfx.wrong();
          if (twoPlayers) {
            const nextPlayer: PlayerId = currentPlayer === 1 ? 2 : 1;
            setCurrentPlayer(nextPlayer);
            setMascotMsg(`¡Turno del Jugador ${nextPlayer}! ${nextPlayer === 1 ? "🔴" : "🔵"}`);
          } else {
            setMascotMsg(randomPhrase(MASCOT_PHRASES.miss));
          }
        }, 300);
        setTimeout(() => {
          setFlipped([]);
          checking.current = false;
        }, 1000);
      }
    }
  };

  const handleRiddleClose = (correct: boolean) => {
    const newStats = { ok: riddleStats.ok + (correct ? 1 : 0), total: riddleStats.total + 1 };
    setRiddleStats(newStats);
    const newScore = score + (correct ? 100 : 0);
    setScore(newScore);
    if (twoPlayers && correct) {
      setPPoints((pp) => ({ ...pp, [currentPlayer]: pp[currentPlayer] + 100 }));
    }
    setRiddle(null);
    setMascotMsg(randomPhrase(correct ? MASCOT_PHRASES.riddleOk : MASCOT_PHRASES.riddleBad));

    if (matched.size === mode.pairs) {
      finishGame(true, {
        score: newScore,
        errors,
        attempts,
        riddlesOk: newStats.ok,
        riddlesTotal: newStats.total,
      });
    }
  };

  // Power-ups (solo 1 jugador)
  const useHint = () => {
    if (hintUsed || phase !== "playing" || riddle) return;
    if (!spendCoins(15)) {
      setMascotMsg("Te faltan monedas 🪙 ¡Sigue jugando!");
      return;
    }
    sfx.riddleOk();
    setHintUsed(true);
    setRevealAll(true);
    setMascotMsg("👁 ¡Memoriza rápido!");
    setTimeout(() => setRevealAll(false), 1500);
  };

  const useFreeze = () => {
    if (freezeUsed || !timedGame || phase !== "playing" || riddle) return;
    if (!spendCoins(20)) {
      setMascotMsg("Te faltan monedas 🪙 ¡Sigue jugando!");
      return;
    }
    sfx.riddleOk();
    setFreezeUsed(true);
    setTimeLeft((tl) => (tl !== null ? tl + 15 : tl));
    setMascotMsg("❄️ ¡15 segundos extra!");
  };

  // Zona de padres: límite de tiempo diario alcanzado
  if (limitReached && phase === "preview") {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-4 px-6 text-center">
        <div className="text-8xl animate-float" aria-hidden>🌙</div>
        <h2 className="text-3xl font-black text-white drop-shadow-md">¡Hora de descansar!</h2>
        <p className="max-w-sm text-lg font-bold text-white/90">
          Ya jugaste mucho por hoy. Tus ojos y tu cerebro necesitan una pausa. ¡Mañana seguimos!
        </p>
        <Link href="/" className="btn-3d bg-gradient-to-r from-violet-500 to-fuchsia-500 px-8 py-4 text-xl">
          🏠 Volver al inicio
        </Link>
      </div>
    );
  }

  if (!deck) {
    return (
      <div className="flex min-h-dvh items-center justify-center">
        <div className="text-6xl animate-wiggle">🃏</div>
      </div>
    );
  }

  const showAll = phase === "preview" || revealAll;
  const gridCols = mode.pairs <= 8 ? "grid-cols-4" : "grid-cols-4 sm:grid-cols-6";
  const maxW = mode.pairs <= 4 ? "max-w-md" : mode.pairs <= 8 ? "max-w-lg" : "max-w-3xl";
  const winner: 0 | PlayerId = pPairs[1] === pPairs[2] ? 0 : pPairs[1] > pPairs[2] ? 1 : 2;

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-4xl flex-col px-3 py-4 md:px-6">
      {/* Barra superior: salir, categoría, marcadores */}
      <div className="mb-3 flex items-center justify-between gap-2">
        <Link
          href="/play"
          className="btn-3d bg-gradient-to-r from-slate-400 to-slate-500 px-4 py-2 text-lg"
          aria-label="Volver a elegir categoría"
          onClick={() => sfx.click()}
        >
          ⬅
        </Link>
        <div className="kids-panel flex items-center gap-2 px-4 py-2 text-lg font-black text-slate-700">
          <span aria-hidden>{category.emoji}</span>
          <span className="hidden sm:inline">{category.name}</span>
          <span className="text-violet-500">· {twoPlayers ? "2 Jugadores" : mode.name}</span>
          {soundMode && <span aria-label="modo sonido">🔊</span>}
        </div>
        <div className="flex items-center gap-2">
          {!twoPlayers && (
            <div className="kids-panel px-3 py-2 text-lg font-black text-amber-500" aria-label={`${score} puntos`}>
              🏆 {score}
            </div>
          )}
          {timedGame && (
            <div
              className={`kids-panel px-3 py-2 text-lg font-black ${
                (timeLeft ?? 0) <= 15 ? "text-red-500 animate-wiggle" : "text-sky-600"
              }`}
              aria-label={`${timeLeft} segundos restantes`}
            >
              ⏰ {Math.max(timeLeft ?? 0, 0)}s
            </div>
          )}
        </div>
      </div>

      {/* Marcador de 2 jugadores */}
      {twoPlayers && (
        <div className="mx-auto mb-3 flex gap-3">
          {([1, 2] as const).map((p) => (
            <div
              key={p}
              className={`rounded-2xl px-5 py-2 text-lg font-black shadow-lg transition-all ${
                p === 1 ? "bg-rose-400 text-white" : "bg-sky-400 text-white"
              } ${currentPlayer === p && phase === "playing" ? "scale-110 ring-4 ring-yellow-300" : "opacity-70"}`}
              aria-label={`Jugador ${p}: ${pPairs[p]} parejas, ${pPoints[p]} puntos`}
            >
              {p === 1 ? "🔴" : "🔵"} J{p}: {pPairs[p]} 🃏 · {pPoints[p]} pts
            </div>
          ))}
        </div>
      )}

      {/* Aviso de vista previa */}
      {phase === "preview" && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="mx-auto mb-3 rounded-full bg-yellow-300 px-6 py-2 text-xl font-black text-yellow-900 shadow-lg"
          aria-live="assertive"
        >
          👀 ¡Memoriza las cartas! {previewLeft}
        </motion.div>
      )}

      {/* Racha */}
      {streak >= 2 && phase === "playing" && !twoPlayers && (
        <motion.div
          key={streak}
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="mx-auto mb-2 rounded-full bg-orange-400 px-4 py-1 text-base font-black text-white shadow"
        >
          🔥 ¡Racha x{streak}!
        </motion.div>
      )}

      {/* Tablero */}
      <div className={`mx-auto grid w-full ${maxW} ${gridCols} gap-2 md:gap-3`}>
        {deck.map((cardItem, i) => (
          <MemoryCard
            key={cardItem.key}
            face={cardItem.face}
            label={cardItem.label}
            isText={isTextCategory}
            back={cardBack}
            golden={cardItem.cardId === goldenId}
            isAudio={cardItem.isAudio}
            flipped={(showAll && !cardItem.isAudio) || flipped.includes(i) || matched.has(cardItem.cardId)}
            matched={matched.has(cardItem.cardId)}
            disabled={phase !== "playing" || checking.current}
            onFlip={() => handleFlip(i)}
          />
        ))}
      </div>

      {/* Power-ups (1 jugador) */}
      {!twoPlayers && phase === "playing" && (
        <div className="mx-auto mt-3 flex gap-3">
          <button
            type="button"
            onClick={useHint}
            disabled={hintUsed}
            className={`btn-3d bg-gradient-to-r from-cyan-400 to-sky-500 px-4 py-2 text-base ${hintUsed ? "opacity-40" : ""}`}
            aria-label="Pista: ver todas las cartas un momento. Cuesta 15 monedas"
          >
            👁 Pista · 15 🪙
          </button>
          {timedGame && (
            <button
              type="button"
              onClick={useFreeze}
              disabled={freezeUsed}
              className={`btn-3d bg-gradient-to-r from-indigo-400 to-blue-500 px-4 py-2 text-base ${freezeUsed ? "opacity-40" : ""}`}
              aria-label="Congelar: 15 segundos extra. Cuesta 20 monedas"
            >
              ❄️ +15s · 20 🪙
            </button>
          )}
        </div>
      )}

      {/* Mascota */}
      <div className="mt-4 flex justify-center md:justify-start">
        <Mascot message={mascotMsg} size="sm" />
      </div>

      {/* Adivinanza */}
      {riddle && <RiddleModal riddle={riddle} onClose={handleRiddleClose} />}

      {/* Pantalla de resultado */}
      {(phase === "won" || phase === "lost") && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <motion.div
            initial={{ scale: 0.5, y: 80 }}
            animate={{ scale: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 220, damping: 18 }}
            className="kids-panel max-h-[90dvh] w-full max-w-md overflow-y-auto p-8 text-center"
            role="dialog"
            aria-modal="true"
          >
            <div className="text-7xl animate-float" aria-hidden>
              {phase === "won" ? (twoPlayers ? "👑" : "🎉") : "⏰"}
            </div>
            <h2 className="mt-2 text-3xl font-black text-violet-600 dark:text-violet-300">
              {phase === "lost"
                ? "¡Se acabó el tiempo!"
                : twoPlayers
                  ? winner === 0
                    ? "¡EMPATE!"
                    : `¡GANA EL JUGADOR ${winner}!`
                  : "¡GANASTE!"}
            </h2>

            {twoPlayers ? (
              <div className="mt-4 grid grid-cols-2 gap-3">
                {([1, 2] as const).map((p) => (
                  <div
                    key={p}
                    className={`rounded-2xl p-4 ${
                      p === 1 ? "bg-rose-100 dark:bg-rose-900/40" : "bg-sky-100 dark:bg-sky-900/40"
                    } ${winner === p ? "ring-4 ring-yellow-300" : ""}`}
                  >
                    <p className="text-3xl" aria-hidden>{p === 1 ? "🔴" : "🔵"}</p>
                    <p className="font-black text-slate-700 dark:text-white">Jugador {p}</p>
                    <p className="text-xl font-black text-slate-600 dark:text-slate-200">{pPairs[p]} 🃏</p>
                    <p className="text-sm font-bold text-slate-500 dark:text-slate-300">{pPoints[p]} puntos</p>
                  </div>
                ))}
              </div>
            ) : (
              <>
                {phase === "won" && <Stars count={finalStars} />}

                <div className="mt-4 grid grid-cols-2 gap-3 text-left">
                  <div className="rounded-2xl bg-amber-100 p-3 dark:bg-amber-900/40">
                    <p className="text-sm font-bold text-amber-700 dark:text-amber-200">Puntos</p>
                    <p className="text-2xl font-black text-amber-600 dark:text-amber-300">🏆 {finalScore}</p>
                  </div>
                  <div className="rounded-2xl bg-sky-100 p-3 dark:bg-sky-900/40">
                    <p className="text-sm font-bold text-sky-700 dark:text-sky-200">Adivinanzas</p>
                    <p className="text-2xl font-black text-sky-600 dark:text-sky-300">
                      🧠 {riddleStats.ok}/{riddleStats.total}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-rose-100 p-3 dark:bg-rose-900/40">
                    <p className="text-sm font-bold text-rose-700 dark:text-rose-200">Errores</p>
                    <p className="text-2xl font-black text-rose-600 dark:text-rose-300">❌ {errors}</p>
                  </div>
                  <div className="rounded-2xl bg-emerald-100 p-3 dark:bg-emerald-900/40">
                    <p className="text-sm font-bold text-emerald-700 dark:text-emerald-200">Tiempo</p>
                    <p className="text-2xl font-black text-emerald-600 dark:text-emerald-300">⏱ {elapsed}s</p>
                  </div>
                </div>

                {doneMissions.length > 0 && (
                  <div className="mt-4 rounded-2xl bg-gradient-to-r from-green-100 to-emerald-100 p-3 dark:from-green-900/40 dark:to-emerald-900/40">
                    <p className="font-black text-emerald-700 dark:text-emerald-200">🎯 ¡Misión completada!</p>
                    {doneMissions.map((m) => (
                      <p key={m.id} className="font-bold text-emerald-600 dark:text-emerald-300 animate-pop">
                        {m.emoji} {m.description} · +{m.reward} 🪙
                      </p>
                    ))}
                  </div>
                )}

                {newAchievements.length > 0 && (
                  <div className="mt-4 rounded-2xl bg-gradient-to-r from-yellow-100 to-amber-100 p-3 dark:from-yellow-900/40 dark:to-amber-900/40">
                    <p className="font-black text-amber-700 dark:text-amber-200">🏅 ¡Nuevo logro!</p>
                    {newAchievements.map((id) => {
                      const a = ACHIEVEMENTS.find((x) => x.id === id);
                      return (
                        <p key={id} className="font-bold text-amber-600 dark:text-amber-300 animate-pop">
                          {a?.emoji} {a?.name}
                        </p>
                      );
                    })}
                  </div>
                )}
              </>
            )}

            <div className="mt-6 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  sfx.click();
                  setupGame();
                }}
                className="btn-3d bg-gradient-to-r from-green-400 to-emerald-500 px-4 py-3 text-xl"
              >
                🔄 Otra vez
              </button>
              <Link
                href="/"
                onClick={() => sfx.click()}
                className="btn-3d flex items-center justify-center bg-gradient-to-r from-violet-500 to-fuchsia-500 px-4 py-3 text-xl"
              >
                🏠 Inicio
              </Link>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
