import { useState, useEffect, useRef, useCallback } from "react";

// ─── Question Bank ─────────────────────────────────────────────────────────
// Each question: short label (1-3 words), visual comparison options, difficulty tier
interface Question {
  q: string;       // 1–3 word prompt
  options: string[];
  answer: string;
  tier: 1 | 2 | 3 | 4; // 1=easiest, 4=hardest
}

const QUESTIONS: Question[] = [
  // ── TIER 1: Dead simple, instant recognition ──────────────────────────────
  { q: "2 + 2", options: ["3", "4", "5", "6"], answer: "4", tier: 1 },
  { q: "🔥 or 💧?", options: ["🔥 Hot", "💧 Cold", "💨 Wind", "❄️ Ice"], answer: "🔥 Hot", tier: 1 },
  { q: "Bigger?", options: ["🐘", "🐭", "🐔", "🐇"], answer: "🐘", tier: 1 },
  { q: "5 + 3", options: ["7", "8", "9", "10"], answer: "8", tier: 1 },
  { q: "Faster?", options: ["🚗", "🚲", "🐢", "🛴"], answer: "🚗", tier: 1 },
  { q: "10 − 4", options: ["5", "6", "7", "8"], answer: "6", tier: 1 },
  { q: "More legs?", options: ["🐙", "🐕", "🐦", "🐟"], answer: "🐙", tier: 1 },
  { q: "3 × 3", options: ["6", "7", "9", "12"], answer: "9", tier: 1 },
  { q: "Heaviest?", options: ["🪨", "🍃", "🪶", "🧁"], answer: "🪨", tier: 1 },
  { q: "20 ÷ 4", options: ["4", "5", "6", "7"], answer: "5", tier: 1 },

  // ── TIER 2: Easy but requires a split second of thought ───────────────────
  { q: "Larger?", options: ["🌍", "🌕", "☀️", "⭐"], answer: "☀️", tier: 2 },
  { q: "7 × 8", options: ["54", "56", "58", "64"], answer: "56", tier: 2 },
  { q: "Coldest?", options: ["🏔️ Peak", "🏖️ Beach", "🌋 Volcano", "🏜️ Desert"], answer: "🏔️ Peak", tier: 2 },
  { q: "15 + 17", options: ["30", "31", "32", "33"], answer: "32", tier: 2 },
  { q: "Longest?", options: ["🦒 Neck", "🐍 Body", "🦅 Wing", "🦷 Tooth"], answer: "🐍 Body", tier: 2 },
  { q: "48 ÷ 6", options: ["6", "7", "8", "9"], answer: "8", tier: 2 },
  { q: "Further?", options: ["🌙 Moon", "☀️ Sun", "✈️ Plane", "🛸 UFO"], answer: "☀️ Sun", tier: 2 },
  { q: "9 × 9", options: ["72", "81", "90", "99"], answer: "81", tier: 2 },
  { q: "More?", options: ["100²", "1000", "99×9", "500×2"], answer: "100²", tier: 2 },
  { q: "Heavier?", options: ["🐋 Whale", "🦣 Mammoth", "🦏 Rhino", "🐊 Croc"], answer: "🐋 Whale", tier: 2 },

  // ── TIER 3: Tricky, requires recall ───────────────────────────────────────
  { q: "√144", options: ["10", "11", "12", "13"], answer: "12", tier: 3 },
  { q: "Oldest?", options: ["🐢 Tortoise", "🐘 Elephant", "🦜 Parrot", "🐋 Whale"], answer: "🐢 Tortoise", tier: 3 },
  { q: "17 × 6", options: ["92", "100", "102", "108"], answer: "102", tier: 3 },
  { q: "Deeper?", options: ["🌊 Ocean", "🏔️ Mountain", "🕳️ Cave", "🌋 Crater"], answer: "🌊 Ocean", tier: 3 },
  { q: "2¹⁰", options: ["512", "1024", "2048", "256"], answer: "1024", tier: 3 },
  { q: "Faster light?", options: ["Sound", "Light", "Radio", "Same"], answer: "Light", tier: 3 },
  { q: "23 × 4", options: ["88", "90", "92", "96"], answer: "92", tier: 3 },
  { q: "More bones?", options: ["🦈 Shark", "👶 Baby", "🐍 Snake", "👴 Adult"], answer: "👶 Baby", tier: 3 },
  { q: "√625", options: ["20", "25", "30", "35"], answer: "25", tier: 3 },
  { q: "Closer Sun?", options: ["Venus", "Mars", "Mercury", "Earth"], answer: "Mercury", tier: 3 },

  // ── TIER 4: Hard, counter-intuitive ───────────────────────────────────────
  { q: "13 × 13", options: ["156", "163", "169", "172"], answer: "169", tier: 4 },
  { q: "Denser?", options: ["🪵 Wood", "💎 Diamond", "🔩 Steel", "🪨 Granite"], answer: "💎 Diamond", tier: 4 },
  { q: "2⁸", options: ["128", "256", "512", "64"], answer: "256", tier: 4 },
  { q: "Hotter core?", options: ["☀️ Sun", "🌍 Earth", "Same", "⭐ Star"], answer: "🌍 Earth", tier: 4 },
  { q: "111 × 9", options: ["989", "999", "1001", "1011"], answer: "999", tier: 4 },
  { q: "Faster fall?", options: ["🪶 Feather", "🔨 Hammer", "Same*", "Depends"], answer: "Same*", tier: 4 },
  { q: "37 × 3", options: ["108", "110", "111", "114"], answer: "111", tier: 4 },
  { q: "Largest organ?", options: ["🫀 Heart", "🧠 Brain", "🫁 Lung", "🫧 Skin"], answer: "🫧 Skin", tier: 4 },
  { q: "√2025", options: ["40", "42", "45", "48"], answer: "45", tier: 4 },
  { q: "Most water?", options: ["🌊 Oceans", "🧊 Ice", "☁️ Clouds", "🪨 Ground"], answer: "🌊 Oceans", tier: 4 },
];

// Sorted by tier so the game always starts easy and gets hard
const SORTED_QUESTIONS = [...QUESTIONS].sort((a, b) => a.tier - b.tier);

function shuffle<T>(arr: T[]): T[] {
  return [...arr].sort(() => Math.random() - 0.5);
}

// Shuffle within each tier to keep ordering but add variety
function buildQueue(): Question[] {
  const t1 = shuffle(QUESTIONS.filter((q) => q.tier === 1));
  const t2 = shuffle(QUESTIONS.filter((q) => q.tier === 2));
  const t3 = shuffle(QUESTIONS.filter((q) => q.tier === 3));
  const t4 = shuffle(QUESTIONS.filter((q) => q.tier === 4));
  // After going through all tiers once, loop the hardest ones
  return [...t1, ...t2, ...t3, ...t4, ...shuffle([...t3, ...t4])];
}

// ─── Constants ───────────────────────────────────────────────────────────────
type Screen = "home" | "game" | "result";
const PREVIEW_MS = 500;
const TIMER_EASY_MS = 1500;   // tier 1 questions
const TIMER_NORMAL_MS = 1000; // tier 2+
const EASY_QUESTIONS = 3;     // first N questions get easy timer
const STRESS_THRESHOLD = 300; // last 300ms → red stress

// ─── Coin system ─────────────────────────────────────────────────────────────
function coinsForScore(score: number): number {
  if (score === 0) return 0;
  // Base: 5 coins per correct answer, bonus for streaks
  let coins = score * 5;
  if (score >= 5)  coins += 10;   // +10 bonus at 5
  if (score >= 10) coins += 25;   // +25 bonus at 10
  if (score >= 15) coins += 50;   // +50 bonus at 15
  if (score >= 20) coins += 100;  // +100 bonus at 20
  return coins;
}

function getTotalCoins(): number {
  return parseInt(localStorage.getItem("iq_coins") ?? "0", 10);
}

function addCoins(amount: number) {
  const current = getTotalCoins();
  localStorage.setItem("iq_coins", String(current + amount));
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

// ─── Home Screen ─────────────────────────────────────────────────────────────
function HomeScreen({
  onStart,
  bestScore,
  totalCoins,
}: {
  onStart: () => void;
  bestScore: number;
  totalCoins: number;
}) {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-black text-white px-6 gap-8">
      <div className="text-center">
        <div className="text-6xl font-black tracking-tighter leading-none text-white">
          1<span className="text-yellow-400">SEC</span>
        </div>
        <div className="text-2xl font-bold tracking-widest text-gray-400 mt-1">IQ</div>
      </div>

      <p className="text-center text-gray-400 text-sm max-w-xs leading-relaxed">
        Answer fast. Think faster.{" "}
        <span className="text-yellow-400 font-bold">1 second</span> per question.
        <br />
        <span className="text-gray-600">One mistake and it's over.</span>
      </p>

      {/* Stats row */}
      <div className="flex gap-8">
        {bestScore > 0 && (
          <div className="text-center">
            <div className="text-xs text-gray-600 mb-1 tracking-widest uppercase">Best</div>
            <div className="text-3xl font-black text-yellow-400">{bestScore}</div>
          </div>
        )}
        {totalCoins > 0 && (
          <div className="text-center">
            <div className="text-xs text-gray-600 mb-1 tracking-widest uppercase">Coins</div>
            <div className="text-3xl font-black text-amber-400">🪙 {totalCoins}</div>
          </div>
        )}
      </div>

      <button
        onClick={onStart}
        className="w-48 h-16 bg-yellow-400 text-black font-black text-xl tracking-wider rounded-2xl
                   active:scale-95 transition-transform duration-75 shadow-lg shadow-yellow-400/30
                   hover:bg-yellow-300"
      >
        START
      </button>

      <p className="text-xs text-gray-600">tap · think · survive</p>
    </div>
  );
}

// ─── Game Screen ─────────────────────────────────────────────────────────────
function GameScreen({
  question,
  questionIndex,
  score,
  onAnswer,
}: {
  question: Question;
  questionIndex: number;
  score: number;
  onAnswer: (selected: string) => void;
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

  // Tier badge
  const tierLabel =
    question.tier === 1 ? { text: "EASY", color: "text-blue-400" }
    : question.tier === 2 ? { text: "MEDIUM", color: "text-yellow-400" }
    : question.tier === 3 ? { text: "HARD", color: "text-orange-400" }
    : { text: "INSANE", color: "text-red-400" };

  return (
    <div
      className={`flex flex-col min-h-screen bg-black text-white px-5 py-8 gap-5 transition-colors duration-100 ${
        isStress ? "bg-red-950/30" : ""
      }`}
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="text-xs text-gray-500 font-mono">Q{questionIndex + 1}</div>
          <div className={`text-xs font-bold tracking-wider ${tierLabel.color}`}>
            {isEasy ? "EASY" : tierLabel.text}
          </div>
        </div>
        <div className="flex items-center gap-1 text-yellow-400 font-bold text-sm">
          <span>⚡</span>
          <span>{score}</span>
        </div>
      </div>

      {/* Timer bar */}
      <div className="relative h-2 rounded-full bg-gray-800 overflow-hidden">
        {isPreviewing ? (
          <div className="absolute left-0 top-0 h-full w-full rounded-full bg-blue-400 opacity-40" />
        ) : (
          <div
            className={`absolute left-0 top-0 h-full rounded-full transition-none ${
              isStress ? "bg-red-500 animate-pulse" : remaining > timerMs * 0.6 ? "bg-green-400" : "bg-yellow-400"
            }`}
            style={{ width: `${(1 - progress) * 100}%` }}
          />
        )}
      </div>

      {/* Timer number */}
      <div
        className={`text-center font-mono font-black text-5xl tabular-nums ${
          isStress ? "animate-[shake_0.1s_ease-in-out_infinite]" : ""
        }`}
        style={{
          color: isPreviewing
            ? "#60a5fa"
            : isStress
              ? "#ef4444"
              : remaining > timerMs * 0.6
                ? "#4ade80"
                : "#facc15",
        }}
      >
        {(remaining / 1000).toFixed(2)}
      </div>

      {/* Question — big and bold, 1-3 words */}
      <div className="flex-1 flex items-center justify-center">
        <h2 className="text-center text-4xl font-black leading-tight px-2 tracking-tight">
          {question.q}
        </h2>
      </div>

      {/* Options */}
      <div className="grid grid-cols-2 gap-3 pb-4">
        {question.options.map((opt) => {
          let bg = "bg-gray-900 border-gray-700 text-white";
          if (isPreviewing) {
            bg = "bg-gray-900 border-gray-800 text-gray-500 opacity-50";
          } else if (answered) {
            if (opt === question.answer) bg = "bg-green-500 border-green-400 text-black";
            else if (opt === answered) bg = "bg-red-500 border-red-400 text-white";
            else bg = "bg-gray-900 border-gray-800 text-gray-600";
          }

          return (
            <button
              key={opt}
              onClick={() => handleAnswer(opt)}
              disabled={isPreviewing}
              className={`rounded-xl border-2 py-5 px-2 text-center font-bold text-base
                          transition-all duration-75 leading-tight ${bg} ${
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

// ─── Result Screen ────────────────────────────────────────────────────────────
function ResultScreen({
  score,
  coinsEarned,
  onRetry,
}: {
  score: number;
  coinsEarned: number;
  onRetry: () => void;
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
    <div className="flex flex-col items-center justify-center min-h-screen bg-black text-white px-6 gap-6">
      {/* Emoji */}
      <div className="text-7xl">{emoji}</div>

      {/* Message */}
      <div className="text-xl font-black tracking-wider text-center text-gray-200">{text}</div>

      {/* Score */}
      <div className="text-center">
        <div className="text-8xl font-black tabular-nums text-yellow-400">{score}</div>
        <div className="text-gray-500 text-sm mt-1">correct answers</div>
      </div>

      {/* Best score badge */}
      <div className="text-center">
        {isNewBest && score > 0 ? (
          <div className="text-green-400 font-bold text-sm tracking-wider">🏆 NEW BEST!</div>
        ) : (
          <div className="text-gray-600 text-sm">
            Best: <span className="text-gray-400 font-bold">{bestScore}</span>
          </div>
        )}
      </div>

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
          className="w-full h-14 bg-yellow-400 text-black font-black text-lg tracking-wider
                     rounded-2xl active:scale-95 transition-transform duration-75
                     shadow-lg shadow-yellow-400/30 hover:bg-yellow-300"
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
      </div>

      <p className="text-xs text-gray-700">1 SECOND IQ</p>
    </div>
  );
}

// ─── App ─────────────────────────────────────────────────────────────────────
function App() {
  const [screen, setScreen] = useState<Screen>("home");
  const queueRef = useRef<Question[]>([]);
  const [currentQ, setCurrentQ] = useState<Question | null>(null);
  const [qIndex, setQIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [coinsEarned, setCoinsEarned] = useState(0);
  const [bestScore, setBestScore] = useState(getBestScore());
  const [totalCoins, setTotalCoins] = useState(getTotalCoins());

  const nextQuestion = useCallback(() => {
    if (queueRef.current.length === 0) {
      // Refill with hard questions only once all done
      queueRef.current = shuffle(QUESTIONS.filter((q) => q.tier >= 3));
    }
    setCurrentQ(queueRef.current.shift()!);
    setQIndex((i) => i + 1);
  }, []);

  const startGame = useCallback(() => {
    queueRef.current = buildQueue();
    setScore(0);
    setCoinsEarned(0);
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

      setScore((s) => s + 1);
      nextQuestion();
    },
    [currentQ, score, nextQuestion]
  );

  if (screen === "home")
    return <HomeScreen onStart={startGame} bestScore={bestScore} totalCoins={totalCoins} />;

  if (screen === "game" && currentQ) {
    return (
      <GameScreen
        key={qIndex}
        question={currentQ}
        questionIndex={qIndex - 1}
        score={score}
        onAnswer={handleAnswer}
      />
    );
  }

  if (screen === "result") {
    return <ResultScreen score={score} coinsEarned={coinsEarned} onRetry={startGame} />;
  }

  return null;
}

export default App;

// Suppress unused import warning for SORTED_QUESTIONS (used for reference)
void SORTED_QUESTIONS;
