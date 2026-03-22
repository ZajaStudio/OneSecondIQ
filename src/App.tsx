import { useState, useEffect, useRef, useCallback } from "react";

// ─── Question Bank ───────────────────────────────────────────────────────────
interface Question {
  q: string;
  options: string[];
  answer: string;
}

const QUESTIONS: Question[] = [
  { q: "How many sides does a triangle have?", options: ["2", "3", "4", "5"], answer: "3" },
  { q: "What color is the sky?", options: ["Green", "Red", "Blue", "Yellow"], answer: "Blue" },
  { q: "What is 2 + 2?", options: ["3", "4", "5", "6"], answer: "4" },
  { q: "Which animal says 'meow'?", options: ["Dog", "Cat", "Cow", "Duck"], answer: "Cat" },
  { q: "How many days in a week?", options: ["5", "6", "7", "8"], answer: "7" },
  { q: "What is the opposite of hot?", options: ["Warm", "Cold", "Soft", "Dark"], answer: "Cold" },
  { q: "How many legs does a spider have?", options: ["6", "8", "10", "4"], answer: "8" },
  { q: "What is 10 ÷ 2?", options: ["3", "4", "5", "6"], answer: "5" },
  { q: "Which planet is closest to the Sun?", options: ["Earth", "Mars", "Mercury", "Venus"], answer: "Mercury" },
  { q: "What color is a banana?", options: ["Red", "Green", "Yellow", "Blue"], answer: "Yellow" },
  { q: "How many months in a year?", options: ["10", "11", "12", "13"], answer: "12" },
  { q: "What is 5 × 3?", options: ["12", "15", "18", "20"], answer: "15" },
  { q: "Which ocean is the largest?", options: ["Atlantic", "Indian", "Arctic", "Pacific"], answer: "Pacific" },
  { q: "How many hours in a day?", options: ["20", "22", "24", "26"], answer: "24" },
  { q: "What shape is a wheel?", options: ["Square", "Triangle", "Circle", "Rectangle"], answer: "Circle" },
  { q: "Which fruit is red and round?", options: ["Banana", "Apple", "Grape", "Lemon"], answer: "Apple" },
  { q: "How many zeros in one thousand?", options: ["2", "3", "4", "5"], answer: "3" },
  { q: "What is the boiling point of water (°C)?", options: ["90", "100", "110", "120"], answer: "100" },
  { q: "Which is faster, a cheetah or a horse?", options: ["Horse", "Cheetah", "Same", "Neither"], answer: "Cheetah" },
  { q: "How many letters in the English alphabet?", options: ["24", "25", "26", "27"], answer: "26" },
  { q: "What is 7 × 7?", options: ["42", "47", "49", "56"], answer: "49" },
  { q: "Which gas do plants absorb?", options: ["Oxygen", "Nitrogen", "CO2", "Helium"], answer: "CO2" },
  { q: "How many continents on Earth?", options: ["5", "6", "7", "8"], answer: "7" },
  { q: "What color is grass?", options: ["Blue", "Green", "Brown", "Yellow"], answer: "Green" },
  { q: "Which direction does the sun rise?", options: ["West", "North", "South", "East"], answer: "East" },
  { q: "How many minutes in an hour?", options: ["30", "45", "60", "90"], answer: "60" },
  { q: "What is the largest continent?", options: ["Africa", "Asia", "Europe", "America"], answer: "Asia" },
  { q: "How many teeth does an adult human have?", options: ["28", "30", "32", "34"], answer: "32" },
  { q: "What is 100 − 37?", options: ["53", "63", "73", "83"], answer: "63" },
  { q: "Which bird can't fly?", options: ["Eagle", "Parrot", "Penguin", "Sparrow"], answer: "Penguin" },
  { q: "What is 3 × 3?", options: ["6", "7", "9", "12"], answer: "9" },
  { q: "How many wheels does a bicycle have?", options: ["1", "2", "3", "4"], answer: "2" },
  { q: "What is the fastest land animal?", options: ["Lion", "Horse", "Cheetah", "Leopard"], answer: "Cheetah" },
  { q: "Which season comes after summer?", options: ["Spring", "Winter", "Autumn", "None"], answer: "Autumn" },
  { q: "How many seconds in a minute?", options: ["30", "60", "90", "100"], answer: "60" },
  { q: "What is 8 + 7?", options: ["13", "14", "15", "16"], answer: "15" },
  { q: "What is the capital of France?", options: ["Rome", "Berlin", "Paris", "Madrid"], answer: "Paris" },
  { q: "How many colors in a rainbow?", options: ["5", "6", "7", "8"], answer: "7" },
  { q: "What is 9 × 9?", options: ["72", "81", "90", "99"], answer: "81" },
  { q: "Which planet is known as the Red Planet?", options: ["Venus", "Jupiter", "Mars", "Saturn"], answer: "Mars" },
];

function shuffle<T>(arr: T[]): T[] {
  return [...arr].sort(() => Math.random() - 0.5);
}

// ─── Constants ───────────────────────────────────────────────────────────────
type Screen = "home" | "game" | "result";
const PREVIEW_MS = 500;       // buttons disabled for 0.5s after question appears
const TIMER_EASY_MS = 1500;   // first 3 questions: 1.5s
const TIMER_NORMAL_MS = 1000; // after Q3: 1s
const EASY_QUESTIONS = 3;     // number of "easy" (longer timer) questions
const STRESS_THRESHOLD = 300; // last 300ms = red + stress

// ─── Local best score ─────────────────────────────────────────────────────────
function getBestScore(): number {
  return parseInt(localStorage.getItem("iq_best") ?? "0", 10);
}
function saveBestScore(score: number) {
  const current = getBestScore();
  if (score > current) localStorage.setItem("iq_best", String(score));
}

// ─── Emotional messages ───────────────────────────────────────────────────────
function getMessage(score: number): { emoji: string; text: string } {
  if (score === 0) return { emoji: "💀", text: "Didn't even start..." };
  if (score === 1) return { emoji: "😬", text: "Rough start." };
  if (score <= 3) return { emoji: "😅", text: "You can do better!" };
  if (score <= 6) return { emoji: "🔥", text: "Getting warm!" };
  if (score <= 10) return { emoji: "⚡", text: "Lightning fast!" };
  if (score <= 15) return { emoji: "🧠", text: "Massive brain!" };
  return { emoji: "👑", text: "ABSOLUTE GENIUS!" };
}

// ─── Home Screen ─────────────────────────────────────────────────────────────
function HomeScreen({ onStart, bestScore }: { onStart: () => void; bestScore: number }) {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-black text-white px-6 gap-10">
      <div className="text-center">
        <div className="text-6xl font-black tracking-tighter leading-none text-white">
          1<span className="text-yellow-400">SEC</span>
        </div>
        <div className="text-2xl font-bold tracking-widest text-gray-400 mt-1">IQ</div>
      </div>

      <p className="text-center text-gray-400 text-sm max-w-xs leading-relaxed">
        Answer fast. Think faster. You have{" "}
        <span className="text-yellow-400 font-bold">1 second</span> per question.
        <br />
        <span className="text-gray-600">One mistake and it's over.</span>
      </p>

      {bestScore > 0 && (
        <div className="text-center">
          <div className="text-xs text-gray-600 mb-1 tracking-widest uppercase">Best Score</div>
          <div className="text-3xl font-black text-yellow-400">{bestScore}</div>
        </div>
      )}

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
  // Which timer duration applies to this question
  const timerMs = questionIndex < EASY_QUESTIONS ? TIMER_EASY_MS : TIMER_NORMAL_MS;

  // phase: "preview" → buttons locked for 0.5s, "active" → timer running
  const [phase, setPhase] = useState<"preview" | "active">("preview");
  const [elapsed, setElapsed] = useState(0);
  const [answered, setAnswered] = useState<string | null>(null);
  const rafRef = useRef<number>(0);
  const startRef = useRef<number>(0);
  const doneRef = useRef(false);

  useEffect(() => {
    // Reset on every new question
    setPhase("preview");
    setElapsed(0);
    setAnswered(null);
    doneRef.current = false;

    // Preview phase: 0.5s lock, then switch to active and start the real timer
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

  return (
    <div
      className={`flex flex-col min-h-screen bg-black text-white px-5 py-8 gap-6 transition-colors duration-100 ${
        isStress ? "bg-red-950/30" : ""
      }`}
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="text-xs text-gray-500 font-mono">Q{questionIndex + 1}</div>
          {isEasy && (
            <div className="text-xs text-blue-400 font-bold tracking-wider">EASY</div>
          )}
        </div>
        <div className="flex items-center gap-1 text-yellow-400 font-bold text-sm">
          <span>⚡</span>
          <span>{score}</span>
        </div>
      </div>

      {/* Timer bar */}
      <div className="relative h-2 rounded-full bg-gray-800 overflow-hidden">
        {isPreviewing ? (
          // Solid full bar during preview — shrinks to nothing then restarts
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

      {/* Question */}
      <div className="flex-1 flex items-center justify-center">
        <h2 className="text-center text-xl font-bold leading-tight px-2">{question.q}</h2>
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
              className={`rounded-xl border-2 py-5 px-3 text-center font-bold text-base
                          transition-all duration-75 ${bg} ${
                            !isPreviewing && !answered ? "active:scale-95" : ""
                          }`}
            >
              {opt}
            </button>
          );
        })}
      </div>

      {/* Preview hint */}
      {isPreviewing && (
        <p className="text-center text-xs text-blue-400 animate-pulse -mt-2 pb-2">
          Read the question…
        </p>
      )}
    </div>
  );
}

// ─── Result Screen ────────────────────────────────────────────────────────────
function ResultScreen({
  score,
  onRetry,
}: {
  score: number;
  onRetry: () => void;
}) {
  const bestScore = getBestScore();
  const isNewBest = score >= bestScore && score > 0;
  const { emoji, text } = getMessage(score);

  const handleShare = () => {
    const shareText = `I scored ${score} in 1 SECOND IQ. Can you beat me? 🧠⚡`;
    if (navigator.share) {
      navigator
        .share({ text: shareText })
        .catch(() => {/* user dismissed */});
    } else {
      navigator.clipboard
        .writeText(shareText)
        .then(() => alert("Copied to clipboard!"))
        .catch(() => {/* ignore */});
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-black text-white px-6 gap-7">
      {/* Emoji */}
      <div className="text-7xl">{emoji}</div>

      {/* Emotional message */}
      <div className="text-xl font-black tracking-wider text-center text-gray-200">{text}</div>

      {/* Score */}
      <div className="text-center">
        <div className="text-8xl font-black tabular-nums text-yellow-400">{score}</div>
        <div className="text-gray-500 text-sm mt-1">correct answers</div>
      </div>

      {/* Best score */}
      <div className="text-center">
        {isNewBest && score > 0 ? (
          <div className="text-green-400 font-bold text-sm tracking-wider">🏆 NEW BEST!</div>
        ) : (
          <div className="text-gray-600 text-sm">
            Best: <span className="text-gray-400 font-bold">{bestScore}</span>
          </div>
        )}
      </div>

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
  // Infinite shuffled queue — refilled when exhausted
  const queueRef = useRef<Question[]>([]);
  const [currentQ, setCurrentQ] = useState<Question | null>(null);
  const [qIndex, setQIndex] = useState(0); // used as key to reset GameScreen
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState(getBestScore());

  const nextQuestion = useCallback(() => {
    if (queueRef.current.length === 0) {
      queueRef.current = shuffle(QUESTIONS);
    }
    setCurrentQ(queueRef.current.shift()!);
    setQIndex((i) => i + 1);
  }, []);

  const startGame = useCallback(() => {
    queueRef.current = shuffle(QUESTIONS);
    setScore(0);
    setQIndex(0);
    setCurrentQ(queueRef.current.shift()!);
    setScreen("game");
  }, []);

  const handleAnswer = useCallback(
    (selected: string) => {
      if (!currentQ) return;
      const isCorrect = selected === currentQ.answer;

      if (!isCorrect) {
        // Save best score before showing result
        saveBestScore(score);
        setBestScore(getBestScore());
        setScreen("result");
        return;
      }

      setScore((s) => s + 1);
      nextQuestion();
    },
    [currentQ, score, nextQuestion]
  );

  if (screen === "home") return <HomeScreen onStart={startGame} bestScore={bestScore} />;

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
    return <ResultScreen score={score} onRetry={startGame} />;
  }

  return null;
}

export default App;
