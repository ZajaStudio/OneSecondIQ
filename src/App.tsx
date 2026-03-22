import { useState, useEffect, useRef, useCallback } from "react";

// ─── Types ────────────────────────────────────────────────────────────────────
interface Question {
  q: string;
  options: string[];
  answer: string;
  tier: 1 | 2 | 3 | 4;
}

// ─── Theme system ─────────────────────────────────────────────────────────────
interface Theme {
  id: string;
  name: string;
  cost: number;
  bg: string;          // Tailwind bg class
  accent: string;      // hex for inline styles
  accentClass: string; // Tailwind text class
  timerGood: string;
  timerMid: string;
  timerBad: string;
  buttonBg: string;
  buttonText: string;
}

const THEMES: Theme[] = [
  {
    id: "classic",
    name: "Classic",
    cost: 0,
    bg: "bg-black",
    accent: "#facc15",
    accentClass: "text-yellow-400",
    timerGood: "#4ade80",
    timerMid: "#facc15",
    timerBad: "#ef4444",
    buttonBg: "bg-yellow-400 hover:bg-yellow-300",
    buttonText: "text-black",
  },
  {
    id: "midnight",
    name: "Midnight",
    cost: 15,
    bg: "bg-indigo-950",
    accent: "#818cf8",
    accentClass: "text-indigo-400",
    timerGood: "#818cf8",
    timerMid: "#a78bfa",
    timerBad: "#f472b6",
    buttonBg: "bg-indigo-500 hover:bg-indigo-400",
    buttonText: "text-white",
  },
  {
    id: "forest",
    name: "Forest",
    cost: 15,
    bg: "bg-green-950",
    accent: "#4ade80",
    accentClass: "text-green-400",
    timerGood: "#4ade80",
    timerMid: "#a3e635",
    timerBad: "#f97316",
    buttonBg: "bg-green-500 hover:bg-green-400",
    buttonText: "text-black",
  },
  {
    id: "fire",
    name: "Fire",
    cost: 25,
    bg: "bg-red-950",
    accent: "#fb923c",
    accentClass: "text-orange-400",
    timerGood: "#fb923c",
    timerMid: "#f59e0b",
    timerBad: "#ef4444",
    buttonBg: "bg-orange-500 hover:bg-orange-400",
    buttonText: "text-black",
  },
  {
    id: "ice",
    name: "Ice",
    cost: 25,
    bg: "bg-sky-950",
    accent: "#38bdf8",
    accentClass: "text-sky-400",
    timerGood: "#38bdf8",
    timerMid: "#818cf8",
    timerBad: "#f472b6",
    buttonBg: "bg-sky-400 hover:bg-sky-300",
    buttonText: "text-black",
  },
  {
    id: "neon",
    name: "Neon",
    cost: 40,
    bg: "bg-black",
    accent: "#f0abfc",
    accentClass: "text-fuchsia-300",
    timerGood: "#34d399",
    timerMid: "#f0abfc",
    timerBad: "#f43f5e",
    buttonBg: "bg-fuchsia-500 hover:bg-fuchsia-400",
    buttonText: "text-black",
  },
];

function getActiveThemeId(): string {
  return localStorage.getItem("iq_theme") ?? "classic";
}
function setActiveThemeId(id: string) {
  localStorage.setItem("iq_theme", id);
}
function getOwnedThemes(): string[] {
  try {
    return JSON.parse(localStorage.getItem("iq_owned_themes") ?? '["classic"]');
  } catch {
    return ["classic"];
  }
}
function saveOwnedThemes(ids: string[]) {
  localStorage.setItem("iq_owned_themes", JSON.stringify(ids));
}
function getTheme(id: string): Theme {
  return THEMES.find((t) => t.id === id) ?? THEMES[0];
}

// ─── Question Bank ─────────────────────────────────────────────────────────────
const QUESTIONS: Question[] = [
  // TIER 1 — instant, zero thinking required
  { q: "2 + 2", options: ["3", "4", "5", "6"], answer: "4", tier: 1 },
  { q: "5 + 3", options: ["6", "7", "8", "9"], answer: "8", tier: 1 },
  { q: "10 − 4", options: ["5", "6", "7", "8"], answer: "6", tier: 1 },
  { q: "3 × 3", options: ["6", "7", "8", "9"], answer: "9", tier: 1 },
  { q: "Bigger?", options: ["🐘", "🐭", "🐔", "🐇"], answer: "🐘", tier: 1 },
  { q: "Faster?", options: ["🚗", "🚲", "🐢", "🛴"], answer: "🚗", tier: 1 },
  { q: "More legs?", options: ["🐙 8", "🐕 4", "🐦 2", "🐟 0"], answer: "🐙 8", tier: 1 },
  { q: "Hotter?", options: ["🔥 Fire", "❄️ Ice", "💧 Water", "🌬️ Wind"], answer: "🔥 Fire", tier: 1 },
  { q: "Sky color?", options: ["Green", "Red", "Blue", "Yellow"], answer: "Blue", tier: 1 },
  { q: "6 + 6", options: ["10", "11", "12", "13"], answer: "12", tier: 1 },
  { q: "4 × 2", options: ["6", "7", "8", "9"], answer: "8", tier: 1 },
  { q: "Banana color?", options: ["Red", "Blue", "Green", "Yellow"], answer: "Yellow", tier: 1 },

  // TIER 2 — easy but needs one moment of recall
  { q: "7 × 8", options: ["54", "56", "58", "64"], answer: "56", tier: 2 },
  { q: "9 × 9", options: ["72", "81", "90", "99"], answer: "81", tier: 2 },
  { q: "48 ÷ 6", options: ["6", "7", "8", "9"], answer: "8", tier: 2 },
  { q: "15 + 17", options: ["30", "31", "32", "33"], answer: "32", tier: 2 },
  { q: "Days in week?", options: ["5", "6", "7", "8"], answer: "7", tier: 2 },
  { q: "Months/year?", options: ["10", "11", "12", "13"], answer: "12", tier: 2 },
  { q: "Hours in day?", options: ["20", "22", "24", "26"], answer: "24", tier: 2 },
  { q: "Legs? 🕷️", options: ["4", "6", "8", "10"], answer: "8", tier: 2 },
  { q: "Bigger?", options: ["🌍 Earth", "🌕 Moon", "☀️ Sun", "⭐ Star"], answer: "☀️ Sun", tier: 2 },
  { q: "Coldest?", options: ["🏖️ Beach", "🏔️ Peak", "🌋 Volcano", "🏜️ Desert"], answer: "🏔️ Peak", tier: 2 },
  { q: "6 × 7", options: ["40", "42", "44", "48"], answer: "42", tier: 2 },
  { q: "100 − 37", options: ["53", "63", "73", "83"], answer: "63", tier: 2 },

  // TIER 3 — hard, fast recall needed
  { q: "√144", options: ["10", "11", "12", "13"], answer: "12", tier: 3 },
  { q: "17 × 6", options: ["92", "100", "102", "108"], answer: "102", tier: 3 },
  { q: "√625", options: ["20", "25", "30", "35"], answer: "25", tier: 3 },
  { q: "23 × 4", options: ["88", "90", "92", "96"], answer: "92", tier: 3 },
  { q: "Closest Sun?", options: ["Venus", "Mars", "Mercury", "Earth"], answer: "Mercury", tier: 3 },
  { q: "Longest?", options: ["🦒 Neck", "🐍 Body", "🦅 Wing", "🦏 Horn"], answer: "🐍 Body", tier: 3 },
  { q: "Further?", options: ["🌙 Moon", "☀️ Sun", "🛰️ ISS", "✈️ Plane"], answer: "☀️ Sun", tier: 3 },
  { q: "13 × 7", options: ["81", "88", "91", "97"], answer: "91", tier: 3 },
  { q: "Deeper?", options: ["🌊 Ocean", "🏔️ Mt", "🕳️ Cave", "🌋 Crater"], answer: "🌊 Ocean", tier: 3 },
  { q: "19 × 5", options: ["85", "90", "95", "100"], answer: "95", tier: 3 },

  // TIER 4 — tricky, fast math or known facts
  { q: "13 × 13", options: ["156", "163", "169", "172"], answer: "169", tier: 4 },
  { q: "37 × 3", options: ["108", "110", "111", "114"], answer: "111", tier: 4 },
  { q: "2⁸", options: ["128", "256", "512", "64"], answer: "256", tier: 4 },
  { q: "√2025", options: ["40", "42", "45", "48"], answer: "45", tier: 4 },
  { q: "111 × 9", options: ["989", "999", "1001", "1011"], answer: "999", tier: 4 },
  { q: "Largest organ?", options: ["🫀 Heart", "🧠 Brain", "🫁 Lung", "🫧 Skin"], answer: "🫧 Skin", tier: 4 },
  { q: "Most bones?", options: ["🦈 Shark", "👶 Baby", "🐍 Snake", "👴 Adult"], answer: "👶 Baby", tier: 4 },
  { q: "47 × 2", options: ["88", "92", "94", "96"], answer: "94", tier: 4 },
  { q: "Denser?", options: ["🪵 Wood", "💎 Diamond", "🔩 Steel", "🪨 Rock"], answer: "💎 Diamond", tier: 4 },
  { q: "12 × 12", options: ["132", "140", "144", "148"], answer: "144", tier: 4 },
];

function shuffle<T>(arr: T[]): T[] {
  return [...arr].sort(() => Math.random() - 0.5);
}

function buildQueue(): Question[] {
  const t1 = shuffle(QUESTIONS.filter((q) => q.tier === 1));
  const t2 = shuffle(QUESTIONS.filter((q) => q.tier === 2));
  const t3 = shuffle(QUESTIONS.filter((q) => q.tier === 3));
  const t4 = shuffle(QUESTIONS.filter((q) => q.tier === 4));
  return [...t1, ...t2, ...t3, ...t4, ...shuffle([...t3, ...t4])];
}

// ─── Constants ────────────────────────────────────────────────────────────────
type Screen = "home" | "game" | "result" | "shop";
const PREVIEW_MS = 500;
const TIMER_EASY_MS = 1500;
const TIMER_NORMAL_MS = 1000;
const EASY_QUESTIONS = 3;
const STRESS_THRESHOLD = 300;

// ─── Coin system ──────────────────────────────────────────────────────────────
// 1 coin per correct answer + milestone bonuses
function coinsForScore(score: number): number {
  if (score === 0) return 0;
  let coins = score * 1; // 1 coin per correct answer
  if (score >= 5)  coins += 5;   // +5 at 5-streak
  if (score >= 10) coins += 10;  // +10 at 10-streak
  if (score >= 15) coins += 20;  // +20 at 15-streak
  if (score >= 20) coins += 30;  // +30 at 20-streak
  if (score >= 30) coins += 50;  // +50 at 30-streak
  return coins;
}

function getTotalCoins(): number {
  return parseInt(localStorage.getItem("iq_coins") ?? "0", 10);
}
function addCoins(amount: number) {
  localStorage.setItem("iq_coins", String(getTotalCoins() + amount));
}
function spendCoins(amount: number): boolean {
  const current = getTotalCoins();
  if (current < amount) return false;
  localStorage.setItem("iq_coins", String(current - amount));
  return true;
}

// ─── Best score ───────────────────────────────────────────────────────────────
function getBestScore(): number {
  return parseInt(localStorage.getItem("iq_best") ?? "0", 10);
}
function saveBestScore(score: number) {
  if (score > getBestScore()) localStorage.setItem("iq_best", String(score));
}

// ─── Emotional messages ───────────────────────────────────────────────────────
function getMessage(score: number): { emoji: string; text: string } {
  if (score === 0) return { emoji: "💀", text: "Zero. Ouch." };
  if (score === 1) return { emoji: "😬", text: "Barely alive." };
  if (score <= 3)  return { emoji: "😅", text: "Try harder!" };
  if (score <= 6)  return { emoji: "🔥", text: "Getting warm!" };
  if (score <= 10) return { emoji: "⚡", text: "Lightning fast!" };
  if (score <= 15) return { emoji: "🧠", text: "Massive brain!" };
  if (score <= 20) return { emoji: "👑", text: "Genius mode!" };
  return { emoji: "🌌", text: "INHUMAN." };
}

// ─── Milestone toast helper ───────────────────────────────────────────────────
function milestoneBonus(score: number): number | null {
  if (score === 5)  return 5;
  if (score === 10) return 10;
  if (score === 15) return 20;
  if (score === 20) return 30;
  if (score === 30) return 50;
  return null;
}

// ─── Home Screen ──────────────────────────────────────────────────────────────
function HomeScreen({
  onStart,
  onShop,
  bestScore,
  totalCoins,
  theme,
}: {
  onStart: () => void;
  onShop: () => void;
  bestScore: number;
  totalCoins: number;
  theme: Theme;
}) {
  return (
    <div className={`flex flex-col items-center justify-center min-h-screen ${theme.bg} text-white px-6 gap-8`}>
      <div className="text-center">
        <div className="text-6xl font-black tracking-tighter leading-none text-white">
          1<span style={{ color: theme.accent }}>SEC</span>
        </div>
        <div className="text-2xl font-bold tracking-widest text-gray-400 mt-1">IQ</div>
      </div>

      <p className="text-center text-gray-400 text-sm max-w-xs leading-relaxed">
        Answer fast. Think faster.{" "}
        <span style={{ color: theme.accent }} className="font-bold">1 second</span> per question.
        <br />
        <span className="text-gray-600">One mistake and it's over.</span>
      </p>

      {/* Stats row */}
      <div className="flex gap-8 items-center">
        {bestScore > 0 && (
          <div className="text-center">
            <div className="text-xs text-gray-600 mb-1 tracking-widest uppercase">Best</div>
            <div className="text-3xl font-black" style={{ color: theme.accent }}>{bestScore}</div>
          </div>
        )}
        <div className="text-center">
          <div className="text-xs text-gray-600 mb-1 tracking-widest uppercase">Coins</div>
          <div className="text-3xl font-black text-amber-400">🪙 {totalCoins}</div>
        </div>
      </div>

      <button
        onClick={onStart}
        className={`w-48 h-16 ${theme.buttonBg} ${theme.buttonText} font-black text-xl tracking-wider rounded-2xl
                   active:scale-95 transition-transform duration-75 shadow-lg`}
      >
        START
      </button>

      {/* Shop button */}
      <button
        onClick={onShop}
        className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-300 transition-colors"
      >
        🛍️ Theme Shop
      </button>

      <p className="text-xs text-gray-700">tap · think · survive</p>
    </div>
  );
}

// ─── Shop Screen ──────────────────────────────────────────────────────────────
function ShopScreen({
  onBack,
  onThemeChange,
  theme,
}: {
  onBack: () => void;
  onThemeChange: (id: string) => void;
  theme: Theme;
}) {
  const [coins, setCoins] = useState(getTotalCoins());
  const [owned, setOwned] = useState<string[]>(getOwnedThemes());
  const [activeId, setActiveId] = useState(getActiveThemeId());
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 1800);
  };

  const handleBuy = (t: Theme) => {
    if (owned.includes(t.id)) {
      // Already owned → just equip
      setActiveId(t.id);
      setActiveThemeId(t.id);
      onThemeChange(t.id);
      return;
    }
    if (coins < t.cost) {
      showToast("Not enough coins!");
      return;
    }
    const ok = spendCoins(t.cost);
    if (!ok) { showToast("Not enough coins!"); return; }
    const newOwned = [...owned, t.id];
    saveOwnedThemes(newOwned);
    setOwned(newOwned);
    setCoins(getTotalCoins());
    setActiveId(t.id);
    setActiveThemeId(t.id);
    onThemeChange(t.id);
    showToast(`${t.name} unlocked! 🎉`);
  };

  return (
    <div className={`flex flex-col min-h-screen ${theme.bg} text-white px-5 py-8 gap-6`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <button onClick={onBack} className="text-gray-400 text-sm hover:text-white transition-colors">
          ← Back
        </button>
        <div className="text-amber-400 font-bold text-sm">🪙 {coins}</div>
      </div>

      <div className="text-center">
        <div className="text-xl font-black tracking-wider">🛍️ THEME SHOP</div>
        <div className="text-gray-500 text-xs mt-1">Spend coins to unlock themes</div>
      </div>

      {/* Theme grid */}
      <div className="flex flex-col gap-3 flex-1">
        {THEMES.map((t) => {
          const isOwned = owned.includes(t.id);
          const isActive = activeId === t.id;
          const canAfford = coins >= t.cost;

          return (
            <button
              key={t.id}
              onClick={() => handleBuy(t)}
              className={`flex items-center justify-between rounded-2xl px-4 py-4 border-2 transition-all duration-75 active:scale-98
                ${isActive
                  ? "border-white/40 bg-white/10"
                  : "border-white/10 bg-white/5 hover:bg-white/10"
                }`}
            >
              <div className="flex items-center gap-3">
                {/* Color preview */}
                <div className={`w-8 h-8 rounded-full ${t.bg} border-2 border-white/20 flex items-center justify-center`}>
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: t.accent }} />
                </div>
                <div className="text-left">
                  <div className="font-bold text-sm">{t.name}</div>
                  {isActive && <div className="text-xs text-green-400">Active</div>}
                  {isOwned && !isActive && <div className="text-xs text-gray-400">Owned</div>}
                </div>
              </div>

              <div className="text-right">
                {t.cost === 0 ? (
                  <div className="text-xs text-gray-500">Free</div>
                ) : isOwned ? (
                  <div className="text-xs text-green-400">✓</div>
                ) : (
                  <div className={`text-sm font-bold ${canAfford ? "text-amber-400" : "text-gray-600"}`}>
                    🪙 {t.cost}
                  </div>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 bg-white text-black text-sm font-bold px-5 py-3 rounded-full shadow-xl">
          {toast}
        </div>
      )}
    </div>
  );
}

// ─── Game Screen ──────────────────────────────────────────────────────────────
function GameScreen({
  question,
  questionIndex,
  score,
  onAnswer,
  theme,
  bonusToast,
}: {
  question: Question;
  questionIndex: number;
  score: number;
  onAnswer: (selected: string) => void;
  theme: Theme;
  bonusToast: number | null;
}) {
  const timerMs = questionIndex < EASY_QUESTIONS ? TIMER_EASY_MS : TIMER_NORMAL_MS;

  const [phase, setPhase] = useState<"preview" | "active">("preview");
  const [elapsed, setElapsed] = useState(0);
  const [answered, setAnswered] = useState<string | null>(null);
  const rafRef = useRef<number>(0);
  const startRef = useRef<number>(0);
  const doneRef = useRef(false);

  useEffect(() => {
    setPhase("preview");
    setElapsed(0);
    setAnswered(null);
    doneRef.current = false;

    const previewTimeout = setTimeout(() => {
      setPhase("active");
      startRef.current = Date.now();
      const tick = () => {
        if (doneRef.current) return;
        const delta = Date.now() - startRef.current;
        setElapsed(delta);
        if (delta >= timerMs) {
          doneRef.current = true;
          onAnswer("__timeout__");
          return;
        }
        rafRef.current = requestAnimationFrame(tick);
      };
      rafRef.current = requestAnimationFrame(tick);
    }, PREVIEW_MS);

    return () => {
      clearTimeout(previewTimeout);
      cancelAnimationFrame(rafRef.current);
    };
  }, [questionIndex]); // eslint-disable-line

  const handleAnswer = useCallback(
    (opt: string) => {
      if (doneRef.current || phase === "preview") return;
      doneRef.current = true;
      cancelAnimationFrame(rafRef.current);
      setAnswered(opt);
      setTimeout(() => onAnswer(opt), 180);
    },
    [onAnswer, phase]
  );

  const isPreviewing = phase === "preview";
  const remaining = isPreviewing ? timerMs : Math.max(0, timerMs - elapsed);
  const progress = isPreviewing ? 0 : Math.min(elapsed / timerMs, 1);
  const isStress = !isPreviewing && remaining <= STRESS_THRESHOLD;
  const isEasy = questionIndex < EASY_QUESTIONS;

  const tierLabel =
    question.tier === 1 ? { text: "EASY",   color: "text-blue-400" }
    : question.tier === 2 ? { text: "MEDIUM", color: "text-yellow-400" }
    : question.tier === 3 ? { text: "HARD",   color: "text-orange-400" }
    : { text: "TRICKY",  color: "text-red-400" };

  const timerColor = isPreviewing
    ? "#60a5fa"
    : isStress
      ? theme.timerBad
      : remaining > timerMs * 0.6
        ? theme.timerGood
        : theme.timerMid;

  const barColor = isStress
    ? "bg-red-500 animate-pulse"
    : remaining > timerMs * 0.6
      ? "bg-green-400"
      : "bg-yellow-400";

  return (
    <div
      className={`flex flex-col min-h-screen ${theme.bg} ${isStress ? "brightness-110" : ""} text-white px-5 py-8 gap-5 transition-colors duration-100`}
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="text-xs text-gray-500 font-mono">Q{questionIndex + 1}</div>
          <div className={`text-xs font-bold tracking-wider ${isEasy ? "text-blue-400" : tierLabel.color}`}>
            {isEasy ? "EASY" : tierLabel.text}
          </div>
        </div>
        <div className="flex items-center gap-1 font-bold text-sm" style={{ color: theme.accent }}>
          <span>⚡</span>
          <span>{score}</span>
        </div>
      </div>

      {/* Bonus toast */}
      {bonusToast !== null && (
        <div className="text-center text-xs font-bold text-amber-400 animate-pulse">
          🪙 Streak Bonus +{bonusToast}!
        </div>
      )}

      {/* Timer bar */}
      <div className="relative h-2 rounded-full bg-gray-800 overflow-hidden">
        {isPreviewing ? (
          <div className="absolute left-0 top-0 h-full w-full rounded-full bg-blue-400 opacity-30" />
        ) : (
          <div
            className={`absolute left-0 top-0 h-full rounded-full transition-none ${barColor}`}
            style={{ width: `${(1 - progress) * 100}%` }}
          />
        )}
      </div>

      {/* Timer number */}
      <div
        className={`text-center font-mono font-black text-5xl tabular-nums ${
          isStress ? "animate-[shake_0.1s_ease-in-out_infinite]" : ""
        }`}
        style={{ color: timerColor }}
      >
        {(remaining / 1000).toFixed(2)}
      </div>

      {/* Question */}
      <div className="flex-1 flex items-center justify-center">
        <h2 className="text-center text-4xl font-black leading-tight px-2 tracking-tight">
          {question.q}
        </h2>
      </div>

      {/* Options */}
      <div className="grid grid-cols-2 gap-3 pb-4">
        {question.options.map((opt) => {
          let cls = "bg-gray-900 border-gray-700 text-white";
          if (isPreviewing) {
            cls = "bg-gray-900 border-gray-800 text-gray-500 opacity-50";
          } else if (answered) {
            if (opt === question.answer) cls = "bg-green-500 border-green-400 text-black";
            else if (opt === answered)   cls = "bg-red-500 border-red-400 text-white";
            else                         cls = "bg-gray-900 border-gray-800 text-gray-600";
          }

          return (
            <button
              key={opt}
              onClick={() => handleAnswer(opt)}
              disabled={isPreviewing}
              className={`rounded-xl border-2 py-5 px-2 text-center font-bold text-base
                          transition-all duration-75 leading-tight ${cls} ${
                !isPreviewing && !answered ? "active:scale-95" : ""
              }`}
            >
              {opt}
            </button>
          );
        })}
      </div>

      {isPreviewing && (
        <p className="text-center text-xs text-blue-400 animate-pulse -mt-2 pb-2">
          Look carefully…
        </p>
      )}
    </div>
  );
}

// ─── Result Screen ─────────────────────────────────────────────────────────────
function ResultScreen({
  score,
  coinsEarned,
  onRetry,
  onShop,
  theme,
}: {
  score: number;
  coinsEarned: number;
  onRetry: () => void;
  onShop: () => void;
  theme: Theme;
}) {
  const bestScore = getBestScore();
  const totalCoins = getTotalCoins();
  const isNewBest = score > 0 && score >= bestScore;
  const { emoji, text } = getMessage(score);

  const handleShare = () => {
    const shareText = `I scored ${score} in 1 SECOND IQ 🧠⚡ Can you beat me?`;
    if (navigator.share) {
      navigator.share({ text: shareText }).catch(() => {/* dismissed */});
    } else {
      navigator.clipboard
        .writeText(shareText)
        .then(() => alert("Copied to clipboard!"))
        .catch(() => {/* ignore */});
    }
  };

  return (
    <div className={`flex flex-col items-center justify-center min-h-screen ${theme.bg} text-white px-6 gap-5`}>
      <div className="text-7xl">{emoji}</div>
      <div className="text-xl font-black tracking-wider text-center text-gray-200">{text}</div>

      {/* Score */}
      <div className="text-center">
        <div className="text-8xl font-black tabular-nums" style={{ color: theme.accent }}>{score}</div>
        <div className="text-gray-500 text-sm mt-1">correct answers</div>
      </div>

      {/* Best */}
      {isNewBest && score > 0 ? (
        <div className="text-green-400 font-bold text-sm tracking-wider">🏆 NEW BEST!</div>
      ) : (
        <div className="text-gray-600 text-sm">
          Best: <span className="text-gray-400 font-bold">{bestScore}</span>
        </div>
      )}

      {/* Coins earned */}
      {coinsEarned > 0 && (
        <div className="bg-amber-900/40 border border-amber-700/50 rounded-2xl px-6 py-4 text-center w-full max-w-xs">
          <div className="text-amber-400 text-xs tracking-widest uppercase mb-1">Coins Earned</div>
          <div className="text-amber-300 text-3xl font-black">🪙 +{coinsEarned}</div>
          <div className="text-amber-600 text-xs mt-1">Total: {totalCoins}</div>
        </div>
      )}

      {/* Buttons */}
      <div className="flex flex-col gap-3 w-full max-w-xs">
        <button
          onClick={onRetry}
          className={`w-full h-14 ${theme.buttonBg} ${theme.buttonText} font-black text-lg tracking-wider
                     rounded-2xl active:scale-95 transition-transform duration-75 shadow-lg`}
        >
          TRY AGAIN
        </button>
        <button
          onClick={handleShare}
          className="w-full h-12 bg-gray-900 border border-gray-700 text-white font-bold text-sm
                     tracking-wider rounded-2xl active:scale-95 transition-transform duration-75
                     hover:bg-gray-800 flex items-center justify-center gap-2"
        >
          <span>↗</span> Share Result
        </button>
        <button
          onClick={onShop}
          className="text-gray-500 text-xs hover:text-gray-300 transition-colors py-1"
        >
          🛍️ Theme Shop
        </button>
      </div>

      <p className="text-xs text-gray-700">1 SECOND IQ</p>
    </div>
  );
}

// ─── App ─────────────────────────────────────────────────────────────────────
function App() {
  const [screen, setScreen] = useState<Screen>("home");
  const [themeId, setThemeId] = useState(getActiveThemeId());
  const theme = getTheme(themeId);

  const queueRef = useRef<Question[]>([]);
  const [currentQ, setCurrentQ] = useState<Question | null>(null);
  const [qIndex, setQIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [coinsEarned, setCoinsEarned] = useState(0);
  const [bestScore, setBestScore] = useState(getBestScore());
  const [totalCoins, setTotalCoins] = useState(getTotalCoins());
  const [bonusToast, setBonusToast] = useState<number | null>(null);

  const nextQuestion = useCallback(() => {
    if (queueRef.current.length === 0) {
      queueRef.current = shuffle(QUESTIONS.filter((q) => q.tier >= 3));
    }
    setCurrentQ(queueRef.current.shift()!);
    setQIndex((i) => i + 1);
  }, []);

  const startGame = useCallback(() => {
    queueRef.current = buildQueue();
    setScore(0);
    setCoinsEarned(0);
    setBonusToast(null);
    setQIndex(0);
    setCurrentQ(queueRef.current.shift()!);
    setScreen("game");
  }, []);

  const handleAnswer = useCallback(
    (selected: string) => {
      if (!currentQ) return;
      const isCorrect = selected === currentQ.answer;

      if (!isCorrect) {
        const earned = coinsForScore(score);
        saveBestScore(score);
        addCoins(earned);
        setBestScore(getBestScore());
        setCoinsEarned(earned);
        setTotalCoins(getTotalCoins());
        setScreen("result");
        return;
      }

      const newScore = score + 1;
      setScore(newScore);

      // Show milestone toast
      const bonus = milestoneBonus(newScore);
      if (bonus !== null) {
        setBonusToast(bonus);
        setTimeout(() => setBonusToast(null), 1500);
      }

      nextQuestion();
    },
    [currentQ, score, nextQuestion]
  );

  const handleThemeChange = (id: string) => {
    setThemeId(id);
    setTotalCoins(getTotalCoins());
  };

  if (screen === "home")
    return (
      <HomeScreen
        onStart={startGame}
        onShop={() => setScreen("shop")}
        bestScore={bestScore}
        totalCoins={totalCoins}
        theme={theme}
      />
    );

  if (screen === "shop")
    return (
      <ShopScreen
        onBack={() => setScreen("home")}
        onThemeChange={handleThemeChange}
        theme={theme}
      />
    );

  if (screen === "game" && currentQ)
    return (
      <GameScreen
        key={qIndex}
        question={currentQ}
        questionIndex={qIndex - 1}
        score={score}
        onAnswer={handleAnswer}
        theme={theme}
        bonusToast={bonusToast}
      />
    );

  if (screen === "result")
    return (
      <ResultScreen
        score={score}
        coinsEarned={coinsEarned}
        onRetry={startGame}
        onShop={() => setScreen("shop")}
        theme={theme}
      />
    );

  return null;
}

export default App;
