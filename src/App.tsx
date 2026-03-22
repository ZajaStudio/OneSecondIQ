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
];

function shuffle<T>(arr: T[]): T[] {
  return [...arr].sort(() => Math.random() - 0.5);
}

// ─── Types ───────────────────────────────────────────────────────────────────
type Screen = "home" | "game" | "result";

const TIMER_MS = 1000;

// ─── Home Screen ─────────────────────────────────────────────────────────────
function HomeScreen({ onStart }: { onStart: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-black text-white px-6 gap-10">
      {/* Logo */}
      <div className="text-center">
        <div className="text-6xl font-black tracking-tighter leading-none text-white">
          1<span className="text-yellow-400">SEC</span>
        </div>
        <div className="text-2xl font-bold tracking-widest text-gray-400 mt-1">
          IQ
        </div>
      </div>

      {/* Tagline */}
      <p className="text-center text-gray-400 text-sm max-w-xs leading-relaxed">
        Answer fast. Think faster. You have{" "}
        <span className="text-yellow-400 font-bold">1 second</span> per
        question.
      </p>

      {/* Start Button */}
      <button
        onClick={onStart}
        className="w-48 h-16 bg-yellow-400 text-black font-black text-xl tracking-wider rounded-2xl
                   active:scale-95 transition-transform duration-75 shadow-lg shadow-yellow-400/30
                   hover:bg-yellow-300"
      >
        START
      </button>

      <p className="text-xs text-gray-600">tap · think · win</p>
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
  const [elapsed, setElapsed] = useState(0);
  const [answered, setAnswered] = useState<string | null>(null);
  const startRef = useRef<number>(Date.now());
  const rafRef = useRef<number>(0);
  const doneRef = useRef(false);

  // Reset when question changes
  useEffect(() => {
    setElapsed(0);
    setAnswered(null);
    doneRef.current = false;
    startRef.current = Date.now();

    const tick = () => {
      if (doneRef.current) return;
      const now = Date.now();
      const delta = now - startRef.current;
      setElapsed(delta);

      if (delta >= TIMER_MS) {
        doneRef.current = true;
        onAnswer("__timeout__");
        return;
      }
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafRef.current);
    };
  }, [questionIndex]); // eslint-disable-line

  const handleAnswer = useCallback(
    (opt: string) => {
      if (doneRef.current) return;
      doneRef.current = true;
      cancelAnimationFrame(rafRef.current);
      setAnswered(opt);
      // brief flash then move on
      setTimeout(() => onAnswer(opt), 200);
    },
    [onAnswer]
  );

  const progress = Math.min(elapsed / TIMER_MS, 1);
  const remaining = Math.max(0, TIMER_MS - elapsed);
  const timerColor =
    remaining > 600
      ? "bg-green-400"
      : remaining > 300
        ? "bg-yellow-400"
        : "bg-red-500";

  return (
    <div className="flex flex-col min-h-screen bg-black text-white px-5 py-8 gap-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="text-xs text-gray-500 font-mono">
          Q{questionIndex + 1}
        </div>
        <div className="flex items-center gap-1 text-yellow-400 font-bold text-sm">
          <span>⚡</span>
          <span>{score}</span>
        </div>
      </div>

      {/* Timer bar */}
      <div className="relative h-2 rounded-full bg-gray-800 overflow-hidden">
        <div
          className={`absolute left-0 top-0 h-full rounded-full transition-none ${timerColor}`}
          style={{ width: `${(1 - progress) * 100}%` }}
        />
      </div>

      {/* Timer number */}
      <div
        className="text-center font-mono font-black text-5xl tabular-nums"
        style={{
          color: remaining > 600 ? "#4ade80" : remaining > 300 ? "#facc15" : "#ef4444",
        }}
      >
        {(remaining / 1000).toFixed(2)}
      </div>

      {/* Question */}
      <div className="flex-1 flex items-center justify-center">
        <h2 className="text-center text-xl font-bold leading-tight px-2">
          {question.q}
        </h2>
      </div>

      {/* Options */}
      <div className="grid grid-cols-2 gap-3 pb-4">
        {question.options.map((opt) => {
          let bg = "bg-gray-900 border-gray-700 text-white";
          if (answered) {
            if (opt === question.answer) bg = "bg-green-500 border-green-400 text-black";
            else if (opt === answered) bg = "bg-red-500 border-red-400 text-white";
            else bg = "bg-gray-900 border-gray-800 text-gray-600";
          }

          return (
            <button
              key={opt}
              onClick={() => handleAnswer(opt)}
              className={`rounded-xl border-2 py-5 px-3 text-center font-bold text-base
                          active:scale-95 transition-all duration-75 ${bg}`}
            >
              {opt}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ─── Result Screen ────────────────────────────────────────────────────────────
function ResultScreen({
  score,
  total,
  onRetry,
}: {
  score: number;
  total: number;
  onRetry: () => void;
}) {
  const pct = Math.round((score / total) * 100);

  let emoji = "💀";
  let label = "Ouch!";
  let color = "text-red-400";

  if (pct >= 80) { emoji = "🧠"; label = "Galaxy Brain!"; color = "text-yellow-400"; }
  else if (pct >= 60) { emoji = "🔥"; label = "On Fire!"; color = "text-orange-400"; }
  else if (pct >= 40) { emoji = "😅"; label = "Not Bad!"; color = "text-blue-400"; }
  else if (pct >= 20) { emoji = "😬"; label = "Rough..."; color = "text-purple-400"; }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-black text-white px-6 gap-8">
      {/* Emoji */}
      <div className="text-7xl">{emoji}</div>

      {/* Label */}
      <div className={`text-2xl font-black tracking-wider ${color}`}>{label}</div>

      {/* Score */}
      <div className="text-center">
        <div className="text-7xl font-black tabular-nums text-white">
          {score}
        </div>
        <div className="text-gray-500 text-sm mt-1">
          correct out of {total}
        </div>
      </div>

      {/* Score bar */}
      <div className="w-full max-w-xs h-3 bg-gray-800 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-700 ${
            pct >= 60 ? "bg-yellow-400" : "bg-gray-500"
          }`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <div className="text-gray-500 text-xs -mt-4">{pct}% accuracy</div>

      {/* Retry */}
      <button
        onClick={onRetry}
        className="w-48 h-14 bg-yellow-400 text-black font-black text-lg tracking-wider
                   rounded-2xl active:scale-95 transition-transform duration-75
                   shadow-lg shadow-yellow-400/30 hover:bg-yellow-300"
      >
        TRY AGAIN
      </button>

      <p className="text-xs text-gray-700">1 SECOND IQ</p>
    </div>
  );
}

// ─── App ─────────────────────────────────────────────────────────────────────
function App() {
  const [screen, setScreen] = useState<Screen>("home");
  const [questions, setQuestions] = useState<Question[]>([]);
  const [qIndex, setQIndex] = useState(0);
  const [score, setScore] = useState(0);

  const startGame = () => {
    const shuffled = shuffle(QUESTIONS).slice(0, 10);
    setQuestions(shuffled);
    setQIndex(0);
    setScore(0);
    setScreen("game");
  };

  const handleAnswer = (selected: string) => {
    const current = questions[qIndex];
    const isCorrect = selected === current?.answer;

    if (!isCorrect) {
      // Wrong or timeout → game over
      setScreen("result");
      return;
    }

    const nextScore = score + 1;
    setScore(nextScore);

    if (qIndex + 1 >= questions.length) {
      // All questions answered!
      setScreen("result");
    } else {
      setQIndex((i) => i + 1);
    }
  };

  if (screen === "home") return <HomeScreen onStart={startGame} />;

  if (screen === "game" && questions[qIndex]) {
    return (
      <GameScreen
        key={qIndex}
        question={questions[qIndex]}
        questionIndex={qIndex}
        score={score}
        onAnswer={handleAnswer}
      />
    );
  }

  if (screen === "result") {
    return (
      <ResultScreen
        score={score}
        total={Math.min(qIndex + 1, questions.length)}
        onRetry={startGame}
      />
    );
  }

  return null;
}

export default App;
