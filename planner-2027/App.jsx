import { useEffect, useId, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import {
  AlertTriangle,
  Check,
  Download,
  Dumbbell,
  Flame,
  Moon,
  Target,
  Wallet,
} from "lucide-react";

/* -------------------------------------------------------------------------- */
/* Constantes e dados de exemplo                                              */
/* -------------------------------------------------------------------------- */

const STORAGE_KEY = "planner-2027";
const SLEEP_GOAL_HOURS = 8;
const TOTAL_DAYS = 28;

const INITIAL_STATE = {
  sleep: [
    { day: "Seg", bed: "23:00", wake: "07:00" },
    { day: "Ter", bed: "23:30", wake: "06:30" },
    { day: "Qua", bed: "22:45", wake: "07:00" },
    { day: "Qui", bed: "00:15", wake: "06:30" },
    { day: "Sex", bed: "23:00", wake: "07:15" },
    { day: "Sáb", bed: "00:30", wake: "09:30" },
    { day: "Dom", bed: "22:30", wake: "06:45" },
  ],
  workout: [
    { id: "seg", day: "Seg", label: "Peito e tríceps", done: true },
    { id: "ter", day: "Ter", label: "Corrida leve, 5 km", done: true },
    { id: "qua", day: "Qua", label: "Costas e bíceps", done: true },
    { id: "qui", day: "Qui", label: "Mobilidade e core", done: false },
    { id: "sex", day: "Sex", label: "Pernas e ombros", done: false },
  ],
  finance: { goal: 3000, spent: 1850 },
  // Dias concluídos: 1 a 5 e 8 a 14
  consistency: Array.from(
    { length: TOTAL_DAYS },
    (_, i) => i < 5 || (i >= 7 && i < 14)
  ),
  goals: [
    "Guardar R$ 12.000 na reserva de emergência",
    "Correr uma meia maratona até outubro",
    "Ler 12 livros, um por mês",
  ],
};

/* -------------------------------------------------------------------------- */
/* Hook e funções auxiliares                                                  */
/* -------------------------------------------------------------------------- */

function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const stored = JSON.parse(window.localStorage.getItem(key));
      return stored ? { ...initialValue, ...stored } : initialValue;
    } catch {
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Armazenamento cheio ou bloqueado: o planner segue funcionando em memória.
    }
  }, [key, value]);

  return [value, setValue];
}

const toMinutes = (time) => {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
};

/** Horas dormidas, considerando a virada da meia-noite (23:00 → 07:00 = 8h). */
const getSleepHours = ({ bed, wake }) => {
  if (!bed || !wake) return 0;
  return ((toMinutes(wake) - toMinutes(bed) + 1440) % 1440) / 60;
};

const formatHours = (hours) => {
  const total = Math.round(hours * 60);
  const minutes = total % 60;
  return `${Math.floor(total / 60)}h${minutes ? String(minutes).padStart(2, "0") : ""}`;
};

const formatCurrency = (value) =>
  value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

/** Dias seguidos até o último dia marcado. */
const getStreak = (days) => {
  const last = days.lastIndexOf(true);
  let streak = 0;
  while (last - streak >= 0 && days[last - streak]) streak += 1;
  return streak;
};

const downloadJson = (data, filename) => {
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};

/* -------------------------------------------------------------------------- */
/* Componentes base                                                           */
/* -------------------------------------------------------------------------- */

const gridVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08 } },
};

const cardVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.45, ease: "easeOut" } },
};

const focusRing =
  "outline-none focus-visible:ring-2 focus-visible:ring-[#a855f7]";

const inputClass = `w-full min-w-0 rounded-xl border border-white/10 bg-[#0a0a0a] px-4 py-3 text-base text-zinc-100 tabular-nums transition-colors [color-scheme:dark] placeholder:text-zinc-500 hover:border-white/20 ${focusRing}`;

function Card({ icon: Icon, title, aside, className = "", children }) {
  return (
    <motion.section
      variants={cardVariants}
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
      className={`flex min-w-0 flex-col gap-6 rounded-2xl border border-white/5 bg-[#1a1a1a] p-6 transition-colors hover:border-[#a855f7]/40 sm:p-8 ${className}`}
    >
      <header className="flex items-center justify-between gap-4">
        <h2 className="flex items-center gap-3 text-lg font-semibold text-zinc-50">
          <Icon className="h-5 w-5 shrink-0 text-[#a855f7]" aria-hidden="true" />
          {title}
        </h2>
        {aside && (
          <div className="text-right text-sm text-zinc-400 tabular-nums">{aside}</div>
        )}
      </header>
      {children}
    </motion.section>
  );
}

function Field({ label, children }) {
  return (
    <label className="flex min-w-0 flex-col gap-2 text-sm text-zinc-400">
      {label}
      {children}
    </label>
  );
}

function ProgressBar({ percent, label, danger = false }) {
  const width = Math.min(100, Math.max(0, percent));
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(width)}
      className="h-3 overflow-hidden rounded-full bg-white/10"
    >
      <motion.div
        className="h-full rounded-full"
        initial={{ width: 0, backgroundColor: danger ? "#ef4444" : "#22c55e" }}
        animate={{
          width: `${width}%`,
          backgroundColor: danger ? "#ef4444" : "#22c55e",
        }}
        transition={{ duration: 0.6, ease: "easeOut" }}
      />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Cards                                                                      */
/* -------------------------------------------------------------------------- */

function SleepCard({ value, onChange }) {
  const [selected, setSelected] = useState(0);
  const hours = value.map(getSleepHours);
  const average = hours.reduce((sum, h) => sum + h, 0) / hours.length;
  const scale = Math.max(10, ...hours);
  const current = value[selected];

  const updateTime = (field) => (event) => {
    const time = event.target.value;
    onChange((days) =>
      days.map((day, i) => (i === selected ? { ...day, [field]: time } : day))
    );
  };

  return (
    <Card icon={Moon} title="Sono" aside={`Média ${formatHours(average)}`}>
      <div className="grid grid-cols-1 min-[420px]:grid-cols-2 gap-4">
        <Field label={`Dormir (${current.day})`}>
          <input
            type="time"
            value={current.bed}
            onChange={updateTime("bed")}
            className={inputClass}
          />
        </Field>
        <Field label={`Acordar (${current.day})`}>
          <input
            type="time"
            value={current.wake}
            onChange={updateTime("wake")}
            className={inputClass}
          />
        </Field>
      </div>

      <div className="mt-auto">
        <div className="relative">
          <div className="grid h-36 grid-cols-7 gap-2 sm:gap-3">
            {value.map((day, i) => (
              <button
                key={day.day}
                type="button"
                onClick={() => setSelected(i)}
                aria-pressed={i === selected}
                aria-label={`${day.day}: ${formatHours(hours[i])}. Editar horários`}
                title={`${day.day}: ${formatHours(hours[i])}`}
                className={`flex h-full cursor-pointer items-end rounded-lg transition-colors hover:bg-white/5 ${
                  i === selected ? "bg-white/5" : ""
                } ${focusRing}`}
              >
                <motion.span
                  className={`block w-full rounded-lg transition-colors ${
                    hours[i] >= SLEEP_GOAL_HOURS ? "bg-[#22c55e]" : "bg-[#22c55e]/35"
                  }`}
                  initial={{ height: 0 }}
                  animate={{ height: `${(hours[i] / scale) * 100}%` }}
                  transition={{ duration: 0.5, ease: "easeOut" }}
                />
              </button>
            ))}
          </div>
          <div
            className="pointer-events-none absolute inset-x-0 border-t-2 border-dashed border-[#a855f7]"
            style={{ bottom: `${(SLEEP_GOAL_HOURS / scale) * 100}%` }}
          />
        </div>

        <div className="mt-3 grid grid-cols-7 gap-2 text-center text-xs sm:gap-3">
          {value.map((day, i) => (
            <div key={day.day} aria-hidden="true">
              <div
                className={
                  i === selected ? "font-semibold text-[#c084fc]" : "text-zinc-400"
                }
              >
                {day.day}
              </div>
              <div className="mt-1 text-zinc-400 tabular-nums">
                {formatHours(hours[i])}
              </div>
            </div>
          ))}
        </div>
        <p className="mt-4 text-sm text-zinc-400">
          Linha roxa: meta de {SLEEP_GOAL_HOURS}h. Toque em um dia para editar.
        </p>
      </div>
    </Card>
  );
}

function WorkoutCard({ value, onChange }) {
  const done = value.filter((item) => item.done).length;

  const toggle = (id) =>
    onChange((items) =>
      items.map((item) => (item.id === id ? { ...item, done: !item.done } : item))
    );

  return (
    <Card icon={Dumbbell} title="Treino" aside={`${done}/${value.length} na semana`}>
      <ProgressBar
        percent={(done / value.length) * 100}
        label="Progresso semanal de treino"
      />
      <ul className="-mx-3 flex flex-col gap-1">
        {value.map((item) => (
          <li key={item.id}>
            <label className="flex cursor-pointer items-center gap-4 rounded-xl px-3 py-3 transition-colors hover:bg-white/5">
              <input
                type="checkbox"
                checked={item.done}
                onChange={() => toggle(item.id)}
                className="peer sr-only"
              />
              <span
                aria-hidden="true"
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-[#a855f7] ${
                  item.done
                    ? "border-[#22c55e] bg-[#22c55e] text-[#0a0a0a]"
                    : "border-white/25 text-transparent"
                }`}
              >
                <Check className="h-4 w-4" strokeWidth={3} />
              </span>
              <span className="w-8 shrink-0 text-sm text-zinc-400">{item.day}</span>
              <span
                className={`transition-colors ${
                  item.done ? "text-zinc-400 line-through" : "text-zinc-100"
                }`}
              >
                {item.label}
              </span>
            </label>
          </li>
        ))}
      </ul>
    </Card>
  );
}

function FinanceCard({ value, onChange }) {
  // Os campos podem ficar vazios ("") durante a digitação.
  const goal = Number(value.goal);
  const spent = Number(value.spent);
  const remaining = goal - spent;
  const isOver = goal > 0 && spent > goal;
  const percent = goal > 0 ? (spent / goal) * 100 : 0;

  const updateAmount = (field) => (event) => {
    const { value: raw } = event.target;
    const amount = raw === "" ? "" : Math.max(0, Number(raw));
    onChange((finance) => ({ ...finance, [field]: amount }));
  };

  return (
    <Card
      icon={Wallet}
      title="Finanças"
      aside={goal > 0 ? `${Math.round(percent)}% da meta` : "Defina uma meta"}
    >
      <div className="grid grid-cols-2 gap-4">
        <Field label="Meta de gasto (R$)">
          <input
            type="number"
            min="0"
            step="any"
            inputMode="decimal"
            placeholder="0"
            value={value.goal}
            onChange={updateAmount("goal")}
            className={inputClass}
          />
        </Field>
        <Field label="Gasto atual (R$)">
          <input
            type="number"
            min="0"
            step="any"
            inputMode="decimal"
            placeholder="0"
            value={value.spent}
            onChange={updateAmount("spent")}
            className={inputClass}
          />
        </Field>
      </div>

      <ProgressBar percent={percent} label="Gasto em relação à meta" danger={isOver} />

      <div role="status">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={isOver ? "over" : "ok"}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
          >
            {isOver ? (
              <p className="flex items-start gap-3 rounded-xl bg-red-500/10 p-4 text-red-300">
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                <span>Você passou da meta em {formatCurrency(-remaining)}.</span>
              </p>
            ) : (
              <p className="text-zinc-400">
                <span className="block text-3xl font-semibold text-zinc-50 tabular-nums">
                  {formatCurrency(Math.max(0, remaining))}
                </span>
                ainda disponíveis
              </p>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </Card>
  );
}

function ConsistencyCard({ value, onChange }) {
  const streak = getStreak(value);
  const total = value.filter(Boolean).length;

  const toggle = (index) =>
    onChange((days) => days.map((done, i) => (i === index ? !done : done)));

  return (
    <Card
      icon={Flame}
      title="Consistência"
      aside={`${total}/${TOTAL_DAYS} dias concluídos`}
    >
      <p className="flex items-baseline gap-3" aria-live="polite">
        <motion.span
          key={streak}
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-5xl font-semibold text-[#a855f7] tabular-nums"
        >
          {streak}
        </motion.span>
        <span className="text-zinc-400">
          {streak === 1 ? "dia de streak" : "dias de streak"}
        </span>
      </p>

      <div className="grid grid-cols-7 gap-2 sm:gap-3">
        {value.map((done, i) => (
          <motion.button
            key={i}
            type="button"
            onClick={() => toggle(i)}
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.92 }}
            aria-pressed={done}
            aria-label={`Dia ${i + 1}`}
            className={`h-11 cursor-pointer rounded-xl text-sm font-medium tabular-nums transition-colors sm:h-12 ${
              done
                ? "bg-[#22c55e] text-[#0a0a0a]"
                : "bg-white/5 text-zinc-400 hover:bg-white/10"
            } ${focusRing}`}
          >
            {i + 1}
          </motion.button>
        ))}
      </div>
    </Card>
  );
}

function GoalsCard({ value, onChange }) {
  const id = useId();

  const updateGoal = (index) => (event) => {
    const text = event.target.value;
    onChange((goals) => goals.map((goal, i) => (i === index ? text : goal)));
  };

  return (
    <Card icon={Target} title="Metas 2027" className="md:col-span-2">
      <div className="grid gap-4 lg:grid-cols-3">
        {value.map((goal, i) => (
          <div key={i} className="flex flex-col gap-2">
            <label htmlFor={`${id}-${i}`} className="text-sm text-zinc-400">
              Meta {i + 1}
            </label>
            <textarea
              id={`${id}-${i}`}
              rows={3}
              value={goal}
              onChange={updateGoal(i)}
              placeholder="O que você quer alcançar em 2027?"
              className={`${inputClass} resize-none leading-relaxed`}
            />
          </div>
        ))}
      </div>
    </Card>
  );
}

/* -------------------------------------------------------------------------- */
/* App                                                                        */
/* -------------------------------------------------------------------------- */

function Header({ onExport }) {
  return (
    <motion.header
      initial={{ opacity: 0, y: -16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: "easeOut" }}
      className="mb-10 flex flex-col gap-6 sm:mb-14 sm:flex-row sm:items-end sm:justify-between"
    >
      <div>
        <h1 className="text-4xl font-semibold tracking-tight text-zinc-50 sm:text-5xl">
          Planner 2027
        </h1>
        <p className="mt-3 text-lg text-zinc-400">30 min para organizar seu ano</p>
      </div>
      <motion.button
        type="button"
        onClick={onExport}
        whileHover={{ scale: 1.03 }}
        whileTap={{ scale: 0.97 }}
        className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#a855f7] px-5 py-3 font-semibold text-[#0a0a0a] transition-colors hover:bg-[#c084fc] outline-none focus-visible:ring-2 focus-visible:ring-white"
      >
        <Download className="h-5 w-5" aria-hidden="true" />
        Exportar JSON
      </motion.button>
    </motion.header>
  );
}

export default function App() {
  const [planner, setPlanner] = useLocalStorage(STORAGE_KEY, INITIAL_STATE);

  /** Liga um card à sua fatia do estado. */
  const bind = (section) => ({
    value: planner[section],
    onChange: (update) =>
      setPlanner((prev) => ({ ...prev, [section]: update(prev[section]) })),
  });

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#0a0a0a] font-sans text-zinc-100 antialiased">
        <main className="mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-16">
          <Header onExport={() => downloadJson(planner, "planner-2027.json")} />
          <motion.div
            variants={gridVariants}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:gap-8"
          >
            <SleepCard {...bind("sleep")} />
            <WorkoutCard {...bind("workout")} />
            <FinanceCard {...bind("finance")} />
            <ConsistencyCard {...bind("consistency")} />
            <GoalsCard {...bind("goals")} />
          </motion.div>
        </main>
      </div>
    </MotionConfig>
  );
}
