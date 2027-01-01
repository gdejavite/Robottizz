import {
  createContext, useCallback, useContext, useEffect, useId, useRef, useState,
} from "react";
import { MotionConfig, motion } from "framer-motion";
import {
  AlertTriangle, Baby, Ban, Banknote, BarChart3, Bike, BookOpen, Bot, Brain, Briefcase, Building2, CalendarDays, Car, Check,
  ChevronDown, ChevronLeft, ChevronRight, Coffee, Coins, CreditCard, Crosshair, Dog, Download, Droplet, Dumbbell, FileText,
  Flame, Fuel, Gamepad2, Gift, GraduationCap, Grid3x3, Hammer, Handshake, HardHat, HeartPulse, House, Landmark, Laptop, Leaf,
  Megaphone, Menu, Minus, Moon, Music, Package, Pencil, PiggyBank, Pill, Plane, Play, Plus, Receipt, ShoppingCart,
  SlidersHorizontal, Smartphone, Smile, Star, Store, Sun, Target, Timer, Trash2, TrendingUp, Undo2, Upload, Users, Utensils,
  Wallet, Wrench, X,
} from "lucide-react";

/* ========================================================================== */
/* 1. Configuração: telas, áreas, hábitos e temas                             */
/* ========================================================================== */

const YEAR = 2027;
const STORAGE_KEY = "planner-2027-v2";
const OLD_STORAGE_KEY = "planner-2027";

const VIEWS = [
  { id: "hoje", label: "Hoje", short: "Hoje", icon: Sun, tab: true },
  { id: "metas", label: "Metas 2027", short: "Metas", icon: Target, tab: true },
  { id: "semana", label: "Semana", short: "Semana", icon: CalendarDays, tab: true },
  { id: "mes", label: "Mês", short: "Mês", icon: Grid3x3 },
  { id: "dinheiro", label: "Dinheiro", short: "Dinheiro", icon: BarChart3, tab: true },
  { id: "revisao", label: "Revisão do mês", short: "Revisão", icon: FileText },
  { id: "ajustes", label: "Ajustes", short: "Ajustes", icon: SlidersHorizontal },
];

/** Abas iniciais de Metas. Depois disso valem as de "state.areas", que a pessoa edita. */
const AREAS = [
  { id: "corpo", name: "Corpo", icon: "HeartPulse", color: "#2f9e6b" },
  { id: "dinheiro", name: "Dinheiro", icon: "Wallet", color: "#b5780a" },
  { id: "robotizz", name: "Robotizz", icon: "Bot", color: "#3a80c1" },
  { id: "dejavite", name: "Dejavite", icon: "HardHat", color: "#d9532c" },
  { id: "disciplina", name: "Disciplina", icon: "Crosshair", color: "#8467b8" },
  { id: "aprender", name: "Aprender", icon: "GraduationCap", color: "#c2557e" },
];
const showArea = (a) => ({ ...a, label: a.name, icon: iconOf(a.icon) });
const areasOf = (state) => state.areas.map(showArea);
const areaOf = (state, id) => showArea([...state.areas, ...AREAS].find((a) => a.id === id) ?? state.areas[0]);
const areaIdOr = (state, id) => (state.areas.some((a) => a.id === id) ? id : state.areas[0].id);

const HABITS = [
  { id: "sleep", label: "Sono", area: "corpo", icon: Moon, color: "#5457c4", done: (d, t) => sleepHours(d) >= t.sleep },
  { id: "water", label: "Água", area: "corpo", icon: Droplet, color: "#0f7cb8", done: (d, t) => sum(d.water) >= t.water },
  { id: "workout", label: "Treino", area: "corpo", icon: Dumbbell, color: "#c9431d", done: (d) => d.workout === true },
  { id: "protein", label: "Proteína", area: "corpo", icon: Utensils, color: "#b3365f", done: (d, t) => sum(d.protein) >= t.protein },
  { id: "sober", label: "Sem álcool", area: "disciplina", icon: Ban, color: "#1f8558", done: (d) => d.sober === true },
  { id: "deep", label: "Foco profundo", area: "disciplina", icon: Timer, color: "#a86400", done: (d, t) => sum(d.deep) >= t.deep },
  { id: "reading", label: "Leitura", area: "aprender", icon: BookOpen, color: "#0d7f83", done: (d, t) => sum(d.reading) >= t.reading },
];

/** Ícones que podem ser escolhidos. A chave é o que fica salvo, então não renomeie. */
const ICONS = {
  Wallet: ["Carteira", Wallet], PiggyBank: ["Cofrinho", PiggyBank], Landmark: ["Banco", Landmark], CreditCard: ["Cartão", CreditCard],
  Banknote: ["Dinheiro", Banknote], Coins: ["Moedas", Coins], TrendingUp: ["Alta", TrendingUp], BarChart3: ["Gráfico", BarChart3],
  Receipt: ["Recibo", Receipt], FileText: ["Documento", FileText], Bot: ["Robô", Bot], HardHat: ["Capacete", HardHat],
  Hammer: ["Martelo", Hammer], Wrench: ["Ferramenta", Wrench], Package: ["Pacote", Package], Building2: ["Prédio", Building2],
  House: ["Casa", House], Store: ["Loja", Store], Briefcase: ["Maleta", Briefcase], Handshake: ["Acordo", Handshake],
  Users: ["Equipe", Users], Megaphone: ["Anúncio", Megaphone], Laptop: ["Computador", Laptop], Smartphone: ["Celular", Smartphone],
  ShoppingCart: ["Mercado", ShoppingCart], Utensils: ["Refeição", Utensils], Coffee: ["Café", Coffee], Car: ["Carro", Car],
  Fuel: ["Combustível", Fuel], Plane: ["Viagem", Plane], HeartPulse: ["Saúde", HeartPulse], Pill: ["Remédio", Pill],
  Dumbbell: ["Treino", Dumbbell], Bike: ["Bicicleta", Bike], Brain: ["Mente", Brain], Smile: ["Humor", Smile],
  GraduationCap: ["Estudo", GraduationCap], BookOpen: ["Livro", BookOpen], Music: ["Música", Music], Gamepad2: ["Jogos", Gamepad2],
  Baby: ["Filhos", Baby], Dog: ["Pet", Dog], Gift: ["Presente", Gift], Leaf: ["Folha", Leaf], Droplet: ["Gota", Droplet],
  Moon: ["Lua", Moon], Sun: ["Sol", Sun], Star: ["Estrela", Star], Crosshair: ["Mira", Crosshair], Flame: ["Fogo", Flame], Target: ["Alvo", Target],
  Timer: ["Cronômetro", Timer], Plus: ["Mais", Plus],
};
const iconOf = (name) => (Object.hasOwn(ICONS, name) ? ICONS[name][1] : Wallet);

const COLORS = {
  "#22c55e": "Verde", "#2dd4bf": "Turquesa", "#38bdf8": "Azul", "#818cf8": "Índigo", "#c084fc": "Roxo",
  "#f472b6": "Rosa", "#fb7185": "Coral", "#ff6a4a": "Laranja", "#fbbf24": "Âmbar", "#d4d4d8": "Cinza",
};

const THEMES = {
  folhinha: { label: "Claro", light: true, bg: "#edf0f5", card: "#ffffff", ok: "#2346b8", hi: "#2346b8" },
  noturna: { label: "Escuro", bg: "#12151c", card: "#1d222c", ok: "#8fb0ff", hi: "#8fb0ff" },
  papel: { label: "Claro verde", light: true, bg: "#edf2ee", card: "#ffffff", ok: "#1c6b4a", hi: "#1c6b4a" },
  verde: { label: "Verde e roxo", bg: "#0a0a0a", card: "#1a1a1a", ok: "#22c55e", hi: "#c084fc" },
  azul: { label: "Azul noturno", bg: "#03060f", card: "#0a1330", ok: "#6aaefc", hi: "#93c5fd" },
  preto: { label: "Preto puro", bg: "#000000", card: "#0f0f10", ok: "#e4e4e7", hi: "#a1a1aa" },
  grafite: { label: "Grafite", bg: "#17181b", card: "#24262b", ok: "#38bdf8", hi: "#fbbf24" },
  floresta: { label: "Verde-escuro", bg: "#04100a", card: "#0b2116", ok: "#4ade80", hi: "#fcd34d" },
  marinho: { label: "Azul-marinho", bg: "#071225", card: "#0f2140", ok: "#2dd4bf", hi: "#7dd3fc" },
  obra: { label: "Obra", bg: "#100c07", card: "#211a11", ok: "#fbbf24", hi: "#fb923c" },
  roxo: { label: "Roxo", bg: "#0b0713", card: "#1b1229", ok: "#c084fc", hi: "#f0abfc" },
  vinho: { label: "Vinho", bg: "#12060b", card: "#240f18", ok: "#fb7185", hi: "#fdba74" },
};

const channels = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const luminance = (rgb) => sum(rgb.map((v, i) => {
  const c = v / 255;
  return (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4) * [0.2126, 0.7152, 0.0722][i];
}));
const contrast = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
/** Clareia (tema escuro) ou escurece (tema claro) uma cor até ficar legível como texto. */
function readable(hex, theme) {
  const ground = luminance(channels(theme.bg));
  let rgb = channels(hex);
  while (contrast(luminance(rgb), ground) < 4.6) rgb = rgb.map((v) => (theme.light ? Math.max(0, v - 6) : Math.min(255, v + 6)));
  return `#${rgb.map((v) => v.toString(16).padStart(2, "0")).join("")}`;
}
/** Cores do tema como variáveis CSS: tinta, texto secundário, linhas e fundos derivam da tinta. */
function paletteOf(state) {
  const theme = THEMES[state.theme];
  const accent = state.accent ?? theme;
  const [ok, hi] = [readable(accent.ok, theme), readable(accent.hi, theme)];
  const ink = theme.light ? "#1b2333" : "#f1f3f7";
  const tint = (n) => `color-mix(in srgb, ${ink} ${n}%, transparent)`;
  return {
    colorScheme: theme.light ? "light" : "dark",
    "--bg": theme.bg, "--card": theme.card, "--ok": ok, "--hi": hi, "--ink": ink,
    "--on": luminance(channels(ok)) > 0.18 ? "#111111" : "#ffffff",
    "--mute": theme.light ? "#586174" : "#a5adbb", "--warn": theme.light ? "#b3201a" : "#fca5a5",
    "--wash": tint(5), "--glyph": theme.light ? "100%" : "60%", "--line": tint(11), "--edge": tint(30),
  };
}

/** Indicadores semanais das empresas. A chave também é o nome do alvo em "targets". */
const COMPANIES = [
  { id: "robotizz", label: "Robotizz", kpis: [["posts", "Peças publicadas"], ["leads", "Leads registrados"]] },
  { id: "dejavite", label: "Dejavite", kpis: [["visits", "Visitas técnicas"], ["quotes", "Orçamentos enviados"]] },
];
const KPI_KEYS = COMPANIES.flatMap((c) => c.kpis.map(([key]) => key));

/** Metas que se atualizam sozinhas com os registros do planner. */
const AUTO_SOURCES = {
  workout: { label: "Treinos marcados", read: (s, ok) => days(s, ok).filter((d) => d.workout).length },
  deep: { label: "Horas de foco", read: (s, ok) => Math.round(sum(days(s, ok).map((d) => sum(d.deep))) / 60) },
  reading: { label: "Páginas lidas", read: (s, ok) => sum(days(s, ok).map((d) => sum(d.reading))) },
  posts: { label: "Peças publicadas (Robotizz)", read: (s, ok) => sum(days(s, ok).map((d) => d.kpis.posts)) },
  leads: { label: "Leads registrados (Robotizz)", read: (s, ok) => sum(days(s, ok).map((d) => d.kpis.leads)) },
  visits: { label: "Visitas técnicas (Dejavite)", read: (s, ok) => sum(days(s, ok).map((d) => d.kpis.visits)) },
  quotes: { label: "Orçamentos enviados (Dejavite)", read: (s, ok) => sum(days(s, ok).map((d) => d.kpis.quotes)) },
  save: { label: "Dinheiro guardado", read: (s, ok) => sum(s.money.filter((m) => m.type === "save" && ok(m.date)).map((m) => m.amount)) },
};
/** As fixas, o faturamento de cada fonte ("income:<id>") e os dias cumpridos de cada hábito ("habit:<id>"). */
const autoSources = (state) => ({
  ...AUTO_SOURCES,
  ...Object.fromEntries(activeHabits(state).filter((h) => h.id !== "workout").map((h) => [`habit:${h.id}`, {
    label: `Dias cumpridos: ${h.label}`,
    read: (s, ok) => days(s, ok).filter((d) => h.done(d, s.targets)).length,
  }])),
  ...Object.fromEntries(state.sources.map((src) => [`income:${src.id}`, {
    label: `Faturamento ${src.name}`,
    read: (s, ok) => sum(s.money.filter((m) => m.type === "in" && m.origin === src.id && ok(m.date)).map((m) => m.amount)),
  }])),
});
const days = (state, ok) => Object.keys(state.days).filter(ok).map((k) => dayOf(state, k));

const ENTRY_TYPES = { out: "Saiu", in: "Entrou", save: "Guardei" };
const named = (list) => list.map(([name, icon]) => ({ name, icon }));
const CATEGORIES = {
  out: named([["Casa", "House"], ["Alimentação", "Utensils"], ["Transporte", "Car"], ["Saúde", "HeartPulse"], ["Lazer", "Gamepad2"], ["Tráfego pago", "Megaphone"], ["Materiais", "Package"], ["Equipe", "Users"], ["Ferramentas", "Wrench"], ["Outros", "Wallet"]]),
  in: named([["Assinaturas", "Bot"], ["Obras", "HardHat"], ["Serviços", "Briefcase"], ["Outros", "Wallet"]]),
  save: named([["Reserva", "PiggyBank"], ["Investimento", "TrendingUp"]]),
};
const SOURCES = [
  { id: "robotizz", name: "Robotizz", icon: "Bot", color: "#38bdf8", target: 3000, archived: false },
  { id: "dejavite", name: "Dejavite", icon: "HardHat", color: "#ff6a4a", target: 40000, archived: false },
];
const MILESTONES = [3, 7, 14, 30, 60, 100, 200, 365];

/* ========================================================================== */
/* 2. Datas, números e textos                                                 */
/* ========================================================================== */

const sum = (list) => (list ?? []).reduce((total, n) => total + n, 0);
const clamp = (n) => Math.min(100, Math.max(0, n));
const percentOf = (value, target) => (target > 0 ? clamp((value / target) * 100) : 0);
const newId = () => Math.random().toString(36).slice(2, 10);
const pad = (n) => String(n).padStart(2, "0");

const toKey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const toDate = (key) => {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d ?? 1, 12);
};
const addDays = (key, n) => {
  const d = toDate(key);
  d.setDate(d.getDate() + n);
  return toKey(d);
};
const addMonths = (month, n) => {
  const d = toDate(`${month}-01`);
  d.setMonth(d.getMonth() + n);
  return toKey(d).slice(0, 7);
};
const diffDays = (a, b) => Math.round((toDate(b) - toDate(a)) / 86400000);
const weekOf = (key) => {
  const monday = addDays(key, -((toDate(key).getDay() + 6) % 7));
  return Array.from({ length: 7 }, (_, i) => addDays(monday, i));
};
const monthDays = (month) => {
  const [y, m] = month.split("-").map(Number);
  return Array.from({ length: new Date(y, m, 0).getDate() }, (_, i) => `${month}-${pad(i + 1)}`);
};
const format = (key, options) => toDate(key).toLocaleDateString("pt-BR", options);
const monthName = (month) => format(`${month}-01`, { month: "long", year: "numeric" });
const weekdayShort = (key) => format(key, { weekday: "short" }).replace(".", "");
const WEEK_LETTERS = ["S", "T", "Q", "Q", "S", "S", "D"];

const number = (n, digits = 0) => n.toLocaleString("pt-BR", { maximumFractionDigits: digits });
const money = (n) => n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const hoursText = (hours) => {
  const total = Math.round(hours * 60);
  return `${Math.floor(total / 60)}h${pad(total % 60)}`;
};
const plural = (n, one, many) => `${number(n)} ${n === 1 ? one : many}`;

/* ========================================================================== */
/* 3. Modelo de dados                                                         */
/* ========================================================================== */

const EMPTY_DAY = { bed: "", wake: "", water: [], protein: [], deep: [], reading: [], workout: false, sober: null, phone: false, focus: "", focusDone: false, extra: {}, kpis: Object.fromEntries(KPI_KEYS.map((k) => [k, 0])) };

const DEFAULTS = {
  sample: false,
  name: "Gabriel",
  theme: "folhinha",
  look: 2,
  cards: Object.fromEntries(HABITS.map((h) => [h.id, true])),
  targets: { sleep: 7.5, water: 3000, workout: 5, protein: 150, deep: 180, reading: 20, posts: 3, leads: 10, visits: 8, quotes: 10, save: 30000, saveStart: 0, spend: 6000 },
  accent: null,
  icons: {},
  habits: [],
  sources: SOURCES,
  categories: CATEGORIES,
  banks: [],
  timer: null,
  days: {},
  tasks: [],
  areas: AREAS,
  goals: [],
  money: [],
  reviews: {},
  tips: {},
};

const dayOf = (state, key) => ({ ...EMPTY_DAY, ...state.days[key] });

const sleepHours = ({ bed, wake }) => {
  if (!bed || !wake) return 0;
  const minutes = (time) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));
  return ((minutes(wake) - minutes(bed) + 1440) % 1440) / 60;
};

const habitColor = (id) => HABITS.find((h) => h.id === id).color;
/** Cards criados pela pessoa viram hábitos iguais aos outros. */
const customHabit = (state) => (h) => ({
  id: h.id, label: h.name, area: h.area, icon: iconOf(h.icon), color: areaOf(state, h.area).color, since: h.since, custom: h,
  done: (d) => sum(d.extra[h.id]) >= h.target,
});
const allHabits = (state) => [...HABITS, ...state.habits.map(customHabit(state))];
const activeHabits = (state) => allHabits(state).filter((h) => state.cards[h.id] !== false);
/** Quanto do dia já foi cumprido e a frase curta de cada hábito. */
const habitStatus = (state, h, key) => {
  const day = dayOf(state, key);
  const t = state.targets;
  if (h.custom) {
    const total = sum(day.extra[h.id]);
    const { kind, target, unit } = h.custom;
    return { percent: percentOf(total, target), text: kind === "check" ? (total ? "Feito" : "Uma vez por dia") : `${number(total, 1)} de ${number(target, 1)} ${unit}`.trim() };
  }
  if (h.id === "sleep") {
    const hours = sleepHours(day);
    return { percent: percentOf(hours, t.sleep), text: hours ? `${hoursText(hours)} de ${hoursText(t.sleep)}` : `Sem registro, meta ${hoursText(t.sleep)}` };
  }
  if (h.id === "workout") return { percent: day.workout ? 100 : 0, text: `${weekOf(key).filter((k) => dayOf(state, k).workout).length} de ${t.workout} na semana` };
  if (h.id === "sober") return { percent: day.sober ? 100 : 0, text: plural(soberStreak(state, key), "dia seguido", "dias seguidos") };
  const total = sum(day[h.id]);
  const text = {
    water: () => `${number(total / 1000, 2)} de ${number(t.water / 1000, 2)} L`,
    protein: () => `${number(total)} de ${number(t.protein)} g`,
    deep: () => `${hoursText(total / 60)} de ${hoursText(t.deep / 60)}`,
    reading: () => `${number(total)} de ${plural(t.reading, "página", "páginas")}`,
  }[h.id]();
  return { percent: percentOf(total, t[h.id]), text };
};
/** Um card novo não derruba a consistência dos dias anteriores à criação dele. */
const habitsOn = (state, key) =>
  activeHabits(state).filter((h) => !h.since || key >= h.since || dayOf(state, key).extra[h.id]?.length > 0);

const dayScore = (state, key) => {
  const habits = habitsOn(state, key);
  const day = dayOf(state, key);
  const done = habits.filter((h) => h.done(day, state.targets)).length;
  return { done, total: habits.length, percent: percentOf(done, habits.length) };
};

const soberStreak = (state, key) => {
  let cursor = dayOf(state, key).sober === null ? addDays(key, -1) : key;
  let streak = 0;
  while (state.days[cursor]?.sober === true) {
    streak += 1;
    cursor = addDays(cursor, -1);
  }
  return streak;
};

/** Antes de 2027 tudo conta, para dar para testar. Depois, só registros do ano. */
const countsForYear = (today) => (key) =>
  Number(today.slice(0, 4)) < YEAR || key.startsWith(String(YEAR));

/** Nas metas automáticas, os registros somam a partir do ponto de partida. */
const goalValue = (state, goal, today) => {
  const source = goal.auto && autoSources(state)[goal.auto];
  return source ? goal.start + source.read(state, countsForYear(today)) : goal.current;
};
/** Quanto do caminho entre a partida e o destino já foi feito. Vale para subir (guardar) e para descer (perder peso). */
const goalPercent = (state, goal, today) => {
  const distance = goal.target - goal.start;
  return distance ? clamp(((goalValue(state, goal, today) - goal.start) / distance) * 100) : 0;
};
/** Arredonda para baixo: 100% só aparece com a meta batida. */
const wholePercent = (n) => Math.floor(n + 1e-6);
const isMoney = (unit) => /^(r\$|reais|real)$/i.test(unit.trim());
/** "Kg" vira "kg", e palavras acompanham o número: 1 obra, 5 obras. */
const unitText = (unit, n) => {
  const clean = unit.trim().replace(/^[A-ZÀ-Ý](?=[a-zà-ÿ])/, (c) => c.toLowerCase());
  if (clean.length < 4 || / (de|da|do|na|no|por) /.test(clean)) return clean;
  if (Math.abs(n) === 1) return clean.split(" ").map((w) => w.replace(/ões$/, "ão").replace(/([rz])es$/, "$1").replace(/([aeo])s$/, "$1")).join(" ");
  return /^\S*[aeo]$/.test(clean) && !/ão$/.test(clean) ? `${clean}s` : clean;
};
/** Obras, peças e cursos só existem inteiros. Peso, distância, tempo, % e dinheiro têm vírgula. */
const isWhole = (unit) => !isMoney(unit) && !/^(kg|km|%|horas?)?$/i.test(unit.trim());
const goalAmount = (goal, n) => {
  if (isMoney(goal.unit)) return money(n);
  return goal.unit.trim() === "%" ? `${number(n, 1)}%` : `${number(n, 1)} ${unitText(goal.unit, n)}`.trim();
};

/** Primeiro palpite de quais hábitos ajudam uma meta. A pessoa troca quando quiser, dentro da meta. */
const HABIT_HINTS = [
  [/\b(pesar|peso|emagrecer|perder)\b/i, ["workout", "protein", "water"]],
  [/\b(comer|alimenta\S*|dieta)\b/i, ["protein", "water"]],
  [/\b(treinar|treinos?|correr|corrida|supino|maratona)\b/i, ["workout"]],
  [/\b(ler|leitura|livros?)\b/i, ["reading"]],
  [/\b(foco|cursos?|estudar)\b/i, ["deep"]],
  [/(álcool|\bbeber\b)/i, ["sober"]],
];
const suggestHabits = (title) => [...new Set(HABIT_HINTS.flatMap(([pattern, ids]) => (pattern.test(title) ? ids : [])))];
const AUTO_HABITS = ["workout", "deep", "reading"];
const goalHabits = (state, goal) => {
  const own = AUTO_HABITS.includes(goal.auto) ? goal.auto : goal.auto.startsWith("habit:") ? goal.auto.slice(6) : "";
  return activeHabits(state).filter((h) => h.id === own || goal.habits.includes(h.id)).sort((a, b) => (b.id === own) - (a.id === own));
};

/** O único número do nome da meta. "value" vem vazio quando a escrita é ambígua, como "5.00". */
const titleNumber = (title, unit) => {
  if (/(por|na|no|ao) (semana|mês|dia)|todo/i.test(title)) return null;
  const found = [...title.matchAll(/(\d[\d.,]*\d|\d)\s*(%|mil\b|[a-zà-ÿ]+)?/gi)].filter(([, n, after]) => n !== String(YEAR) && (after === "%") === (unit.trim() === "%") && after?.toLowerCase() !== "x");
  if (found.length !== 1) return null;
  const [, raw, after] = found[0];
  const value = /^(\d{1,3}(\.\d{3})+|\d+)(,\d+)?$/.test(raw) ? Number(raw.replace(/\./g, "").replace(",", ".")) * (after?.toLowerCase() === "mil" ? 1000 : 1) : null;
  return { raw, value, thousand: after?.toLowerCase() === "mil" };
};

/** Aponta a primeira incoerência de uma meta e como resolver. "patch" muda a meta; "open" só abre para preencher. */
const goalIssue = (goal) => {
  const { title, unit, start, current, target, auto } = goal;
  const named = titleNumber(title, unit);
  const perTime = unit.match(/^(\S+) (?:na|por|da|no|ao) (semana|mês|dia)$/i);
  const all = [
    !auto && start === target && current > target && {
      kind: "start", text: "Para reduzir até o destino, a partida precisa ser o valor do começo.",
      fixes: [{ label: `Partir de ${goalAmount(goal, current)}`, patch: { start: current } }, { label: "Digitar outro valor", open: true }],
    },
    !auto && start === 0 && /^kg$/i.test(unit.trim()) && /\b(pesar|peso|emagrecer)\b/i.test(title) && {
      kind: "weight", text: "A partida está em 0 kg. Preencha o seu peso do começo e o de hoje para o percentual fazer sentido.",
      fixes: [{ label: "Preencher", open: true }],
    },
    perTime && {
      kind: "unit", text: `O destino ${number(target, 1)} é o total do ano, mas a unidade diz “${unit.trim()}”.`,
      fixes: [{ label: `Usar “${unitText(perTime[1], target)}”`, patch: { unit: unitText(perTime[1], target) } }],
    },
    !auto && !named && /^unidades?$/i.test(unit.trim()) && target > 1 && {
      kind: "once", text: `O destino está em ${goalAmount(goal, target)}. Se isso acontece uma vez só, o destino é 1.`,
      fixes: [{ label: "Mudar destino para 1", patch: { target: 1 } }],
    },
    named && named.value !== target && named.value !== start && {
      kind: "name", text: `O nome diz ${named.raw}${named.thousand ? " mil" : ""}, mas o destino é ${goalAmount(goal, target)}.`,
      fixes: [
        ...(named.value ? [{ label: `Mudar destino para ${number(named.value, 2)}`, patch: { target: named.value } }] : []),
        ...(named.thousand ? [] : [{ label: `Mudar nome para ${number(target, 2)}`, patch: { title: title.replace(named.raw, number(target, 2)) } }]),
      ],
    },
  ];
  return all.find((x) => x && !goal.ignored.includes(x.kind)) ?? null;
};

/** A reserva aparece em Dinheiro e na meta ligada a ela. As duas mudam juntas. */
const setSaving = (s, { saveStart = s.targets.saveStart, save = s.targets.save }) => ({
  ...s, targets: { ...s.targets, saveStart, save },
  goals: s.goals.map((g) => (g.auto === "save" ? { ...g, start: saveStart, target: save } : g)),
});
const patchGoal = (id, patch) => (s) => {
  const goals = s.goals.map((g) => (g.id === id ? { ...g, ...patch } : g));
  const goal = goals.find((g) => g.id === id);
  const next = { ...s, goals };
  return goal?.auto === "save" && ("start" in patch || "target" in patch || "auto" in patch) ? setSaving(next, { saveStart: goal.start, save: goal.target }) : next;
};
const currentPatch = (goal, value, date) => ({ current: value, log: [...goal.log.filter((x) => x.date !== date), { date, value }] });
const goalSummary = (state, goal, today) =>
  `partida ${goalAmount(goal, goal.start)}, hoje ${goalAmount(goal, goalValue(state, goal, today))}, destino ${goalAmount(goal, goal.target)}`;
const areaPercent = (state, area, today) => {
  const goals = state.goals.filter((g) => g.area === area);
  return goals.length ? wholePercent(sum(goals.map((g) => goalPercent(state, g, today))) / goals.length) : 0;
};

/** Totais do mês. O limite de gastos vale só para o lado pessoal. */
const moneyOf = (state, month) => {
  const entries = state.money.filter((m) => m.date.startsWith(month));
  const total = (type, origin) => sum(entries.filter((m) => m.type === type && (!origin || m.origin === origin)).map((m) => m.amount));
  return {
    entries, income: total("in"), spent: total("out", "pessoal"), saved: total("save"), earned: total("in") - total("in", "pessoal"),
    source: (id) => ({ income: total("in", id), spent: total("out", id) }),
  };
};

const activeSources = (state) => state.sources.filter((x) => !x.archived);
const originName = (state, id) => (id === "pessoal" ? "Pessoal" : state.sources.find((x) => x.id === id)?.name ?? "Fonte removida");
const bankName = (state, id) => state.banks.find((b) => b.id === id)?.name ?? "";
const sameName = (a, b) => a.trim().toLocaleLowerCase("pt-BR") === b.trim().toLocaleLowerCase("pt-BR");

/** Quem já tem lançamentos é só escondido, para o histórico continuar certo. */
const removeFrom = (key, field, id) => (s) => ({
  ...s,
  [key]: s.money.some((m) => m[field] === id)
    ? s[key].map((x) => (x.id === id ? { ...x, archived: true } : x))
    : s[key].filter((x) => x.id !== id),
});
/** Cria, edita ou exclui uma categoria. Renomear leva junto os lançamentos dela. */
const saveCategory = (type, before, item) => (s) => ({
  ...s,
  categories: { ...s.categories, [type]: before ? s.categories[type].map((c) => (c.name === before ? item : c)) : [...s.categories[type], item] },
  money: before && before !== item.name ? s.money.map((m) => (m.type === type && m.category === before ? { ...m, category: item.name } : m)) : s.money,
});
const removeCategory = (type, name) => (s) => ({ ...s, categories: { ...s.categories, [type]: s.categories[type].filter((c) => c.name !== name) } });

/** O próximo quarto do caminho: metas longas ficam mais fáceis em etapas. */
const nextMilestone = (state, goal, today) => {
  const part = Math.floor(goalPercent(state, goal, today) / 25 + 1e-6) + 1;
  const at = goal.start + ((goal.target - goal.start) * part) / 4;
  if (part > 3 || goal.target === goal.start) return "";
  const step = isWhole(goal.unit) ? (goal.target > goal.start ? Math.ceil(at) : Math.floor(at)) : Math.abs(goal.target - goal.start) >= 100 ? Math.round(at) : at;
  return step === goal.target ? "" : goalAmount(goal, step);
};
/** Quanto falta e o ritmo semanal para fechar a meta até 31 de dezembro. */
const goalPace = (state, goal, today) => {
  if (goal.target === goal.start) return "A partida e o destino estão iguais. Ajuste um dos dois.";
  const direction = Math.sign(goal.target - goal.start);
  const value = goalValue(state, goal, today);
  const left = (goal.target - value) * direction;
  if (left <= 0) return "Meta batida.";
  const back = (goal.start - value) * direction;
  const start = today < `${YEAR}-01-01` ? `${YEAR}-01-01` : today;
  const weeks = Math.max(1, (diffDays(start, `${YEAR}-12-31`) + 1) / 7);
  const pace = left / weeks;
  const rhythm = isMoney(goal.unit) ? money(pace) : number(pace, pace < 1 ? 2 : pace < 10 ? 1 : 0);
  return `${back > 0 ? `${goalAmount(goal, back)} atrás da partida. ` : ""}${left === 1 ? "Falta" : "Faltam"} ${goalAmount(goal, left)}, ${rhythm} por semana.`;
};

/** Valor da meta no fim de um dia. Nas digitadas, vale o último registro até ali. */
const goalValueAt = (state, goal, key, today) => {
  const source = goal.auto && autoSources(state)[goal.auto];
  if (source) return goal.start + source.read(state, (k) => k <= key && countsForYear(today)(k));
  if (!goal.log.length) return goal.current;
  return goal.log.filter((x) => x.date <= key).sort((a, b) => (a.date < b.date ? 1 : -1))[0]?.value ?? goal.start;
};
/** O mês de uma meta anual: quanto andou, quanto o mês pedia e se acompanha o ritmo do ano. */
const goalMonth = (state, goal, month, today) => {
  const source = goal.auto && autoSources(state)[goal.auto];
  const end = monthDays(month).at(-1) < today ? monthDays(month).at(-1) : today;
  // Um valor digitado no dia 1 é a situação de abertura do mês, não avanço dele.
  const from = goalValueAt(state, goal, source ? addDays(`${month}-01`, -1) : `${month}-01`, today);
  const value = goalValueAt(state, goal, end, today);
  const distance = goal.target - goal.start;
  const direction = Math.sign(distance);
  const gain = (value - from) * direction;
  const share = Math.max(0, (goal.target - from) * direction) / (13 - Number(month.slice(5)));
  const passed = (diffDays(`${YEAR}-01-01`, end) + 1) / 365;
  const whole = isWhole(goal.unit);
  const expected = Math.abs(distance) * passed;
  const done = (value - goal.start) * direction;
  const status = !distance ? "invalid" : done >= Math.abs(distance) ? "done"
    : done < (whole ? Math.floor(expected) : expected) - Math.abs(distance) * 0.02 ? "behind" : "ok";
  return {
    from, value, gain, status, change: value - from, share: whole ? Math.ceil(share - 1e-6) : share, big: !whole || share >= 1,
    percent: distance ? wholePercent(clamp((done / Math.abs(distance)) * 100)) : 0,
  };
};
const YEAR_MONTHS = Array.from({ length: 12 }, (_, i) => `${YEAR}-${pad(i + 1)}`);
const monthsUntil = (today) => YEAR_MONTHS.filter((k) => k <= today.slice(0, 7));
const signedAmount = (goal, n) => `${n > 0 ? "+" : "\u2212"}${goalAmount(goal, Math.abs(n))}`;

/** Meta de dinheiro guardado e quanto falta por mês até dezembro. */
const savingPlan = (state, today) => {
  const { save, saveStart } = state.targets;
  const have = saveStart + AUTO_SOURCES.save.read(state, countsForYear(today));
  const left = Math.max(0, save - have);
  const months = today < `${YEAR}-01-01` ? 12 : today > `${YEAR}-12-31` ? 0 : 13 - Number(today.slice(5, 7));
  return { have, left, months, perMonth: months ? left / months : left, percent: wholePercent(percentOf(have - saveStart, save - saveStart)) };
};

const monthStats = (state, month, today) => {
  const elapsed = monthDays(month).filter((k) => k <= today);
  const habits = activeHabits(state).flatMap((h) => {
    const counted = h.since ? elapsed.filter((k) => habitsOn(state, k).some((x) => x.id === h.id)) : elapsed;
    if (h.since && !counted.length) return [];
    const done = counted.filter((k) => h.done(dayOf(state, k), state.targets)).length;
    return [{ ...h, count: done, percent: Math.round(percentOf(done, counted.length)) }];
  });
  const average = habits.length ? Math.round(sum(habits.map((h) => h.percent)) / habits.length) : 0;
  const strong = elapsed.filter((k) => dayScore(state, k).percent >= 80).length;
  return { elapsed, habits, average, strong };
};

/** Últimos meses com algum registro, do mais antigo ao mais recente. */
const monthHistory = (state, month, today) =>
  Array.from({ length: 6 }, (_, i) => addMonths(month, i - 5))
    .filter((m) => Object.keys(state.days).some((k) => k.startsWith(m)))
    .map((m) => ({ month: m, ...monthStats(state, m, today) }));

const isObject = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
const text = (v) => (typeof v === "string" ? v : "");
const amount = (v) => (Number.isFinite(Number(v)) ? Number(v) : 0);
/** Alvo zero deixaria o card sempre cumprido. */
const positive = (v) => (amount(v) > 0 ? amount(v) : 1);
const isHex = (v) => /^#[0-9a-f]{6}$/i.test(v);
const iconName = (v, fallback) => (Object.hasOwn(ICONS, v) ? v : fallback);
const isDateKey = (v) => /^\d{4}-\d{2}-\d{2}$/.test(v);

/** Aceita dados salvos ou importados e devolve sempre um estado válido. */
function normalize(raw) {
  const s = isObject(raw) ? raw : {};
  const list = (v) => (Array.isArray(v) ? v.filter(isObject) : []);
  const numbers = (v) => (Array.isArray(v) ? v.map(amount) : []);
  const savedAreas = list(s.areas).filter((a) => text(a.id) && text(a.name).trim()).map((a) => ({
    id: a.id, name: a.name, icon: iconName(a.icon, "Star"), color: isHex(a.color) ? a.color : "#3a80c1",
  }));
  const areas = savedAreas.length ? savedAreas : AREAS;
  const areaId = (v) => [v, "disciplina", areas[0].id].find((id) => areas.some((a) => a.id === id));
  const targets = { ...DEFAULTS.targets };
  for (const key of Object.keys(targets)) {
    if (isObject(s.targets) && Number(s.targets[key]) >= 0) targets[key] = Number(s.targets[key]);
  }
  const cards = { ...DEFAULTS.cards };
  for (const key of Object.keys(cards)) if (typeof s.cards?.[key] === "boolean") cards[key] = s.cards[key];

  const habits = list(s.habits).filter((h) => text(h.id) && text(h.name).trim()).map((h) => ({
    id: h.id, name: h.name, icon: iconName(h.icon, "Star"), area: areaId(h.area), kind: h.kind === "count" ? "count" : "check",
    unit: text(h.unit), target: h.kind === "count" ? positive(h.target) : 1, step: h.kind === "count" ? positive(h.step) : 1,
    since: isDateKey(h.since) ? h.since : "",
  }));
  for (const h of habits) if (s.cards?.[h.id] === false) cards[h.id] = false;

  // Antes de existirem fontes editáveis, a meta de cada empresa ficava em "targets".
  const oldTarget = { robotizz: s.targets?.incomeRobotizz, dejavite: s.targets?.incomeDejavite };
  const sources = Array.isArray(s.sources)
    ? list(s.sources).filter((x) => text(x.id) && text(x.name).trim()).map((x) => ({
        id: x.id, name: x.name, icon: iconName(x.icon, "Store"), color: isHex(x.color) ? x.color : "#38bdf8",
        target: Math.max(0, amount(x.target)), archived: x.archived === true,
      }))
    : SOURCES.map((x) => ({ ...x, target: oldTarget[x.id] === undefined ? x.target : Math.max(0, amount(oldTarget[x.id])) }));
  const categories = Object.fromEntries(Object.entries(CATEGORIES).map(([type, initial]) => {
    const saved = list(s.categories?.[type]).filter((c) => text(c.name).trim()).map((c) => ({ name: c.name, icon: iconName(c.icon, "Wallet") }));
    return [type, saved.length ? saved : initial];
  }));
  const autoKey = (v) => {
    const key = { incomeRobotizz: "income:robotizz", incomeDejavite: "income:dejavite" }[v] ?? text(v);
    return Object.hasOwn(AUTO_SOURCES, key) || /^(income|habit):./.test(key) ? key : "";
  };

  return {
    sample: s.sample === true,
    accent: isHex(s.accent?.ok) && isHex(s.accent?.hi) ? { ok: s.accent.ok, hi: s.accent.hi } : null,
    icons: Object.fromEntries(Object.entries(isObject(s.icons) ? s.icons : {}).filter(([, v]) => Object.hasOwn(ICONS, v))),
    areas,
    habits,
    sources,
    categories,
    banks: list(s.banks).filter((b) => text(b.id) && text(b.name).trim()).map((b) => ({ id: b.id, name: b.name, icon: iconName(b.icon, "Landmark"), archived: b.archived === true })),
    name: text(s.name),
    // O visual novo substitui uma vez o tema padrão antigo; quem tinha escolhido outro continua com ele.
    theme: Object.hasOwn(THEMES, s.theme) && (s.look === 2 || s.theme !== "verde" || s.accent) ? s.theme : "folhinha",
    look: 2,
    cards,
    targets,
    days: Object.fromEntries(
      Object.entries(isObject(s.days) ? s.days : {})
        .filter(([key, d]) => isDateKey(key) && isObject(d))
        .map(([key, d]) => [key, {
          bed: text(d.bed), wake: text(d.wake),
          water: numbers(d.water), protein: numbers(d.protein), deep: numbers(d.deep), reading: numbers(d.reading),
          workout: d.workout === true, sober: typeof d.sober === "boolean" ? d.sober : null,
          phone: d.phone === true, focus: text(d.focus), focusDone: d.focusDone === true,
          extra: Object.fromEntries(Object.entries(isObject(d.extra) ? d.extra : {}).map(([k, v]) => [k, numbers(v)])),
          kpis: Object.fromEntries(KPI_KEYS.map((k) => [k, Math.max(0, amount(d.kpis?.[k]))])),
        }])
    ),
    tasks: list(s.tasks).filter((t) => isDateKey(t.date)).map((t) => ({
      id: text(t.id) || newId(), date: t.date, time: text(t.time), title: text(t.title), area: areaId(t.area), done: t.done === true, goal: text(t.goal),
    })),
    goals: list(s.goals).map((g) => {
      const [current, target, auto] = [amount(g.current), amount(g.target), autoKey(g.auto)];
      // Metas antigas não tinham partida. Valor atual acima do destino indica meta de reduzir, como peso.
      const start = g.start === undefined ? (!auto && target > 0 && current > target ? current : 0) : amount(g.start);
      return { id: text(g.id) || newId(), area: areaId(g.area), title: text(g.title), unit: text(g.unit), start, current, target, auto,
        habits: Array.isArray(g.habits) ? g.habits.filter(text) : suggestHabits(text(g.title)),
        ignored: Array.isArray(g.ignored) ? g.ignored.filter(text) : [],
        log: list(g.log).filter((x) => x && isDateKey(x.date)).map((x) => ({ date: x.date, value: amount(x.value) })).slice(-180) };
    }),
    money: list(s.money).filter((m) => isDateKey(m.date)).map((m) => ({
      id: text(m.id) || newId(), date: m.date, type: Object.hasOwn(ENTRY_TYPES, m.type) ? m.type : "out",
      origin: text(m.origin) || "pessoal", bank: text(m.bank),
      category: text(m.category) || "Outros", note: text(m.note), amount: amount(m.amount),
    })),
    reviews: Object.fromEntries(
      Object.entries(isObject(s.reviews) ? s.reviews : {}).filter(([, r]) => isObject(r))
        .map(([k, r]) => [k, { good: text(r.good), stuck: text(r.stuck), next: text(r.next), score: amount(r.score) }])
    ),
    timer: isObject(s.timer) && amount(s.timer.start) > 0 && amount(s.timer.minutes) > 0 ? { start: amount(s.timer.start), minutes: amount(s.timer.minutes) } : null,
    tips: Object.fromEntries(Object.entries(isObject(s.tips) ? s.tips : {}).filter(([, v]) => typeof v === "string")),
  };
}

function sampleState() {
  const today = toKey(new Date());
  const month = today.slice(0, 7);
  const previous = addMonths(month, -1);
  const beds = ["23:00", "23:20", "22:45", "00:10", "23:30", "00:20", "22:50"];
  const wakes = ["06:45", "06:30", "06:40", "06:30", "06:40", "08:30", "07:00"];
  const state = { ...DEFAULTS, sample: true, days: {}, reviews: {}, tips: {} };

  // Dois meses, com o anterior mais fraco, para a comparação ter o que mostrar.
  for (let i = 0; addDays(today, -i) >= `${previous}-01`; i += 1) {
    const key = addDays(today, -i);
    const w = (toDate(key).getDay() + 6) % 7;
    const now = i === 0;
    const past = !key.startsWith(month);
    state.days[key] = {
      ...EMPTY_DAY,
      bed: beds[(w + (i % 3)) % 7], wake: wakes[w],
      water: Array(now ? 5 : (past ? 6 : 8) + ((i * 5) % 7)).fill(250),
      protein: now ? [30, 40] : [40, 35, 40, (i * 7) % 5 > 1 ? 40 : 15],
      deep: now ? [50] : w > 4 ? [] : Array(2 + (i % 3)).fill(50),
      reading: now ? [8] : i % 4 === 2 ? [] : [(past ? 6 : 12) + ((i * 3) % 16)],
      workout: !now && w < 6 && i % (past ? 3 : 4) !== 2,
      sober: now ? null : i !== 24,
      phone: i % 3 !== 0,
      focus: now ? "Revisar as propostas abertas da Dejavite" : "",
      kpis: { posts: w === 1 || w === 3 ? 1 : 0, leads: w < 5 ? (i % 3) + 1 : 0, visits: w < 6 ? i % 2 : 0, quotes: w < 5 ? 1 + (i % 2) : 0 },
    };
  }

  const week = weekOf(today);
  const plan = [
    [0, "06:45", "Treino", "corpo"], [0, "09:00", "Revisar o funil da semana", "robotizz"],
    [1, "08:00", "Gravar Reels", "robotizz", "g4"], [1, "14:00", "Montar orçamento de reforma", "dejavite", "g7"],
    [2, "06:45", "Treino", "corpo"], [2, "10:00", "Visita técnica", "dejavite", "g6"],
    [3, "08:00", "Bloco de foco: automações", "robotizz"], [3, "16:00", "Cobrar respostas de propostas", "dejavite", "g7"],
    [4, "06:45", "Treino", "corpo"], [4, "16:00", "Fechar o caixa das duas empresas", "dinheiro"],
    [5, "09:00", "Passar na obra", "dejavite"], [6, "18:00", "Planejar a próxima semana", "disciplina"],
  ];
  state.tasks = plan.map(([d, time, title, area, goal = ""], i) => ({
    id: `t${i}`, date: week[d], time, title, area, goal, done: week[d] < today,
  }));

  state.goals = [
    ["corpo", "Treinar 220 vezes no ano", 220, "treinos", "workout"],
    ["corpo", "Supino com 100 kg", 100, "kg", "", 70, 60],
    ["dinheiro", "Guardar R$ 30.000", 30000, "reais", "save"],
    ["dinheiro", "Quitar o financiamento do carro", 0, "R$", "", 14000, 18000],
    ["robotizz", "Publicar 150 peças", 150, "peças", "posts"],
    ["robotizz", "Registrar 500 leads", 500, "leads", "leads"],
    ["dejavite", "Fazer 400 visitas técnicas", 400, "visitas", "visits"],
    ["dejavite", "Enviar 500 orçamentos", 500, "orçamentos", "quotes"],
    ["disciplina", "300 horas de foco profundo", 300, "horas", "deep"],
    ["disciplina", "Planejar a semana todo domingo", 52, "domingos", "", 9],
    ["aprender", "Ler 5.000 páginas", 5000, "páginas", "reading"],
    ["aprender", "Concluir 4 cursos", 4, "cursos", "", 1],
  ].map(([area, title, target, unit, auto, current = 0, start = 0], i) => ({ id: `g${i}`, area, title, start, current, target, unit, auto,
      // Quatro registros de exemplo nas metas digitadas à mão, para o gráfico aparecer.
      log: !auto && current !== start ? [0, 0.3, 0.55, 1].map((part, n) => ({ date: addDays(today, (n - 3) * 14), value: Math.round(start + (current - start) * part) })) : [] }));

  const entries = [
    [2, "in", "robotizz", "Assinaturas", "Repasse das assinaturas", 1400], [3, "out", "pessoal", "Casa", "Aluguel", 1900],
    [4, "in", "dejavite", "Obras", "Parcela de reforma", 18000], [5, "out", "pessoal", "Alimentação", "Mercado", 620],
    [6, "save", "pessoal", "Reserva", "Guardado", 1500], [9, "out", "robotizz", "Tráfego pago", "Anúncios", 480],
    [11, "out", "dejavite", "Materiais", "Material de obra", 7200], [12, "out", "pessoal", "Transporte", "Combustível", 310],
    [16, "out", "pessoal", "Lazer", "Jantar", 240], [18, "in", "dejavite", "Obras", "Medição da obra", 11500],
    [19, "out", "pessoal", "Saúde", "Academia", 160], [20, "in", "robotizz", "Assinaturas", "Novos assinantes", 650],
    [21, "save", "pessoal", "Investimento", "Guardado", 800],
  ];
  state.money = [previous, month].flatMap((m) =>
    entries.map(([d, type, origin, category, note, value], i) => ({
      id: `${m}-${i}`, date: `${m}-${pad(d)}`, type, origin, category, note,
      amount: m === previous ? Math.round(value * 0.9) : value,
    }))
  ).filter((m) => m.date <= today);

  return normalize(state);
}

/* ========================================================================== */
/* 4. Persistência: useLocalStorage + conta do Claude, quando publicado lá    */
/* ========================================================================== */

/** Aproveita as metas e o limite de gasto digitados na primeira versão. */
function migrateOldPlanner() {
  const old = JSON.parse(window.localStorage.getItem(OLD_STORAGE_KEY));
  if (!isObject(old)) return null;
  const examples = [
    "Guardar R$ 12.000 na reserva de emergência",
    "Correr uma meia maratona até outubro",
    "Ler 12 livros, um por mês",
  ];
  const typed = (Array.isArray(old.goals) ? old.goals : []).filter((g) => text(g).trim() && !examples.includes(g));
  if (!typed.length) return null;
  const base = sampleState();
  const spend = Number(old.finance?.goal);
  return {
    ...base,
    targets: { ...base.targets, ...(spend > 0 ? { spend } : {}) },
    goals: [
      ...typed.map((title) => ({ id: newId(), area: "disciplina", title, start: 0, current: 0, target: 100, log: [], unit: "%", auto: "" })),
      ...base.goals,
    ],
  };
}

function useLocalStorage(key, createInitial) {
  const [value, setValue] = useState(() => {
    try {
      const stored = JSON.parse(window.localStorage.getItem(key));
      return stored ? normalize(stored) : createInitial();
    } catch {
      return sampleState();
    }
  });
  const save = useCallback((next) => {
    try {
      window.localStorage.setItem(key, JSON.stringify(next));
      return true;
    } catch {
      return false;
    }
  }, [key]);
  return [value, setValue, save];
}

/** JSON com chaves ordenadas, para comparar documentos sem depender da ordem. */
const stable = (value) =>
  value === undefined ? undefined
    : JSON.stringify(value, (_, v) =>
        isObject(v) ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => (a < b ? -1 : 1))) : v);

/** Um documento de configurações e um por mês, para celular e computador não se atropelarem. */
function toDocs(state) {
  const { days: allDays, tasks, money: entries, ...meta } = state;
  const docs = { meta };
  const month = (key) => (docs[`m-${key.slice(0, 7)}`] ??= { days: {}, tasks: [], money: [] });
  for (const [key, day] of Object.entries(allDays)) month(key).days[key] = day;
  for (const task of tasks) month(task.date).tasks.push(task);
  for (const entry of entries) month(entry.date).money.push(entry);
  return docs;
}
function fromDocs(docs) {
  const months = Object.keys(docs).filter((id) => id !== "meta").sort().map((id) => docs[id]);
  return normalize({
    ...docs.meta,
    days: Object.assign({}, ...months.map((m) => m.days)),
    tasks: months.flatMap((m) => m.tasks ?? []),
    money: months.flatMap((m) => m.money ?? []),
  });
}

const isHosted = () => typeof window.claude?.use === "function";

/**
 * Fora do Claude: salva no navegador.
 * Publicado no Claude: salva em documentos privados da conta de quem abriu.
 * sync: loading | cloud | saving | error | local | offline
 */
function usePlanner() {
  const [state, setState, saveLocal] = useLocalStorage(STORAGE_KEY, () => migrateOldPlanner() ?? sampleState());
  const [sync, setSync] = useState(() => (isHosted() ? "loading" : "local"));
  const store = useRef(null);
  store.current ??= { state, mode: isHosted() ? "loading" : "local", synced: {}, touched: false, collection: null, writing: false, timer: 0 };

  const flush = useCallback(async () => {
    const s = store.current;
    clearTimeout(s.timer);
    if (s.mode !== "cloud" || !s.touched || s.writing) return;
    s.writing = true;
    const write = async (action) => {
      try {
        await action();
      } catch (error) {
        if (error?.code !== "unavailable") throw error;
        await new Promise((r) => setTimeout(r, 600 + Math.random() * 600));
        await action();
      }
    };
    try {
      for (let pending = true; pending; ) {
        pending = false;
        const docs = toDocs(s.state);
        for (const id of new Set([...Object.keys(docs), ...Object.keys(s.synced)])) {
          const body = stable(docs[id]);
          if (body === s.synced[id]) continue;
          pending = true;
          const ref = s.collection.doc(id);
          await write(() => (body ? ref.set(JSON.parse(body)) : ref.delete()));
          if (body) s.synced[id] = body;
          else delete s.synced[id];
        }
      }
      setSync("cloud");
    } catch {
      setSync("error");
    } finally {
      s.writing = false;
    }
  }, []);

  const update = useCallback((change) => {
    const s = store.current;
    if (s.mode === "loading") return;
    s.state = change(s.state);
    s.touched = true;
    setState(s.state);
    if (s.mode === "cloud") {
      setSync("saving");
      clearTimeout(s.timer);
      s.timer = setTimeout(flush, 800);
    } else if (!saveLocal(s.state)) {
      setSync("error");
    }
  }, [flush, saveLocal, setState]);

  const useOnlyHere = useCallback(() => {
    store.current.mode = "local";
    setSync("offline");
  }, []);

  useEffect(() => {
    if (!isHosted()) return undefined;
    let active = true;
    let unsubscribe = () => {};
    const s = store.current;

    const receive = (snapshot) => {
      if (!active || snapshot.metadata.fromCache || s.mode === "local") return;
      const remote = Object.fromEntries(snapshot.docs.map((d) => [d.id, d.data()]));
      const local = toDocs(s.state);
      const merged = {};
      for (const id of new Set([...Object.keys(remote), ...Object.keys(local), ...Object.keys(s.synced)])) {
        const edited = s.touched && stable(local[id]) !== s.synced[id];
        if (edited) {
          if (local[id]) merged[id] = local[id];
        } else if (remote[id]) {
          merged[id] = remote[id];
          s.synced[id] = stable(remote[id]);
        } else {
          delete s.synced[id];
        }
      }
      if (snapshot.docs.length && stable(merged) !== stable(local)) {
        s.state = fromDocs(merged);
        setState(s.state);
      }
      if (s.mode === "loading") {
        s.mode = "cloud";
        setSync("cloud");
      }
    };

    (async () => {
      try {
        const [db, user] = await Promise.all([window.claude.use("db"), window.claude.use("user")]);
        const id = db && user ? await user.id() : null;
        if (!active || s.mode === "local") return;
        if (!id) {
          s.mode = "local";
          setSync("local");
          return;
        }
        s.collection = db.collection(`data/users/${id}`);
        unsubscribe = s.collection.onSnapshot(receive, () => active && s.mode === "cloud" && setSync("error"));
      } catch {
        // A tela de carregamento oferece seguir só neste aparelho.
      }
    })();

    const onHide = () => document.visibilityState === "hidden" && flush();
    document.addEventListener("visibilitychange", onHide);
    return () => {
      active = false;
      unsubscribe();
      document.removeEventListener("visibilitychange", onHide);
    };
  }, [flush, setState]);

  return { state, update, sync, useOnlyHere, retry: flush };
}

/** A data de hoje, atualizada também quando a página fica aberta até o dia seguinte. */
/** Ícone do app instalado: um dia enchendo. */
function drawAppIcon() {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const c = canvas.getContext("2d");
  c.beginPath();
  c.roundRect(24, 24, 208, 208, 44);
  c.clip();
  c.fillStyle = "#dfe6fa";
  c.fillRect(0, 0, 256, 256);
  c.fillStyle = "#2346b8";
  c.fillRect(0, 84, 256, 172);
  c.fillStyle = "#ffffff";
  c.font = `700 116px ${FONT}`;
  c.textAlign = "center";
  c.fillText("27", 128, 210);
  return canvas.toDataURL("image/png");
}

/** Precisa ser sempre igual: opções diferentes recarregam a janela. */
const WINDOW_OPTIONS = { width: 1320, height: 880, minWidth: 380, minHeight: 600, backgroundColor: "#0a0a0a" };

/**
 * Integração com o app do Claude para computador. Não pede nenhuma permissão.
 * Fora da janela do app só existe "install"; em outros lugares, nada.
 */
function useDesktop(go) {
  const [desktop, setDesktop] = useState(null);
  const [install, setInstall] = useState("unavailable");
  const goRef = useRef(go);
  useEffect(() => { goRef.current = go; });
  useEffect(() => {
    if (!isHosted()) return undefined;
    let active = true;
    (async () => {
      const api = await window.claude.use("desktop");
      if (!active || !api) return;
      setDesktop(api);
      if (api.window) {
        api.app.dock.setIcon(drawAppIcon()).catch(() => {});
        api.Menu.setApplicationMenu([
          { role: "editMenu" },
          { label: "Ir", submenu: VIEWS.map((v, i) => ({ label: v.label, accelerator: `CmdOrCtrl+${i + 1}`, click: () => goRef.current(v.id) })) },
          { role: "windowMenu" },
        ]).catch(() => {});
        api.window.setOptions(WINDOW_OPTIONS).catch(() => {});
      }
      const state = await api.install.state();
      if (active) setInstall(state);
    })().catch(() => {});
    return () => { active = false; };
  }, []);
  const run = async () => {
    try {
      const result = await (install === "installed" ? desktop.install.open() : desktop.install.request());
      if (result === "installed") setInstall("installed");
      return result;
    } catch {
      return "failed";
    }
  };
  const inApp = Boolean(desktop?.window) && install === "installed";
  const canOpen = install === "installed" && !inApp && Boolean(desktop?.install.open);
  return { action: install === "available" ? "install" : canOpen ? "open" : null, inApp, run };
}

function useToday() {
  const [today, setToday] = useState(() => toKey(new Date()));
  useEffect(() => {
    const refresh = () => setToday(toKey(new Date()));
    const timer = setInterval(refresh, 30000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);
  return today;
}

async function saveFile(filename, contents) {
  if (isHosted()) {
    const downloads = await window.claude.use("downloads");
    if (downloads) {
      await downloads.save({ filename, data: contents });
      return;
    }
  }
  const url = URL.createObjectURL(new Blob([contents], { type: "application/json" }));
  const link = Object.assign(document.createElement("a"), { href: url, download: filename });
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/* ========================================================================== */
/* 5. Dicas calculadas e contexto para o Claude                               */
/* ========================================================================== */

function habitTip(state, id, date) {
  const t = state.targets;
  const day = dayOf(state, date);
  const past = Array.from({ length: 14 }, (_, i) => addDays(date, -i - 1)).filter((k) => state.days[k]);
  const average = (read) => {
    const values = past.map((k) => read(dayOf(state, k))).filter((v) => v > 0);
    return values.length ? sum(values) / values.length : 0;
  };
  const week = weekOf(date);

  if (id === "sleep") {
    const mean = average(sleepHours);
    if (!mean) return "Registre algumas noites para ver sua média aqui.";
    const nights = (phone) => past.map((k) => dayOf(state, k)).filter((d) => d.phone === phone && sleepHours(d) > 0).map(sleepHours);
    const [far, near] = [nights(true), nights(false)];
    if (far.length > 2 && near.length > 2) {
      const gain = Math.round((sum(far) / far.length - sum(near) / near.length) * 60);
      if (gain >= 10) return `Nas noites com o celular longe, você dormiu ${gain} min a mais, em média.`;
    }
    const gap = Math.round((t.sleep - mean) * 60);
    return gap > 0
      ? `Sua média recente é ${hoursText(mean)}. Deitar ${gap} min mais cedo leva você à meta.`
      : `Sua média recente é ${hoursText(mean)}, acima da meta. Mantenha o horário de deitar.`;
  }
  if (id === "water") {
    const left = t.water - sum(day.water);
    return left > 0 ? `Faltam ${number(left / 1000, 2)} L, ou ${plural(Math.ceil(left / 250), "copo", "copos")} de 250 ml.` : "Meta de água batida.";
  }
  if (id === "protein") {
    const left = t.protein - sum(day.protein);
    return left > 0 ? `Faltam ${number(left)} g, o equivalente a ${plural(Math.ceil(left / 30), "porção", "porções")} de 30 g.` : "Meta de proteína batida.";
  }
  if (id === "workout") {
    const left = t.workout - week.filter((k) => dayOf(state, k).workout).length;
    if (left <= 0) return "Meta da semana batida. O que vier agora é bônus.";
    const free = week.filter((k) => k >= date && !dayOf(state, k).workout).length;
    return left > free
      ? `Faltam ${left} treinos e restam ${plural(free, "dia", "dias")}. A meta desta semana já não fecha; proteja a próxima.`
      : `${left === 1 ? "Falta 1 treino" : `Faltam ${left} treinos`} e ${free === 1 ? "resta 1 dia" : `restam ${free} dias`} na semana.`;
  }
  if (id === "sober") {
    const streak = soberStreak(state, date);
    const next = MILESTONES.find((m) => m > streak);
    if (!next) return "Um ano inteiro. Todas as marcas foram batidas.";
    const start = day.sober === null ? addDays(date, -1) : date;
    return `Mantendo o ritmo, você chega a ${next} dias em ${format(addDays(start, next - streak), { day: "numeric", month: "long" })}.`;
  }
  if (id === "deep") {
    const best = past.map((k) => [k, sum(dayOf(state, k).deep)]).sort((a, b) => b[1] - a[1])[0];
    return best?.[1]
      ? `Seu melhor dia recente foi ${format(best[0], { weekday: "long" })}, com ${hoursText(best[1] / 60)}. O que ajudou naquele dia?`
      : "Comece com um bloco de 25 min, sem celular por perto.";
  }
  const pages = past.length ? sum(past.map((k) => sum(dayOf(state, k).reading))) / past.length : 0;
  return pages ? `Na média recente de ${number(pages, 1)} páginas por dia, você lê ${number(pages * 365)} em um ano.` : "Comece com 5 páginas antes de dormir.";
}

function buildContext(state, today) {
  const month = today.slice(0, 7);
  const m = moneyOf(state, month);
  const t = state.targets;
  const recent = Array.from({ length: 14 }, (_, i) => addDays(today, i - 13)).filter((k) => state.days[k]).map((k) => {
    const d = dayOf(state, k);
    return `${k} (${weekdayShort(k)}): sono ${hoursText(sleepHours(d))}; água ${sum(d.water)} ml; treino ${d.workout ? "sim" : "não"}; proteína ${sum(d.protein)} g; sem álcool ${d.sober === null ? "sem registro" : d.sober ? "sim" : "não"}; foco ${sum(d.deep)} min; leitura ${sum(d.reading)} pág.; peças ${d.kpis.posts}, leads ${d.kpis.leads}, visitas ${d.kpis.visits}, orçamentos ${d.kpis.quotes}${state.habits.map((h) => `; ${h.name} ${h.kind === "check" ? (sum(d.extra[h.id]) ? "sim" : "não") : `${sum(d.extra[h.id])} ${h.unit}`}`).join("")}.`;
  });
  const goals = state.goals.map((g) => {
    const moves = monthsUntil(today).map((k) => [k, goalMonth(state, g, k, today).change]).filter(([, n]) => n);
    return `${areaOf(state, g.area).label}: ${g.title} (${goalSummary(state, g, today)}${moves.length ? `; mudança por mês: ${moves.map(([k, n]) => `${k} ${signedAmount(g, n)}`).join(", ")}` : ""})`;
  });
  const week = weekOf(today);
  const tasks = state.tasks.filter((x) => x.date >= week[0] && x.date <= addDays(week[6], 7))
    .map((x) => `${x.date} ${x.time || "sem hora"} ${x.title} [${x.area}]${x.done ? " (feito)" : ""}`);
  return [
    `Perfil: ${state.name || "a pessoa"} é sócio da Robotizz (estratégias automatizadas para traders) e da Dejavite Construtora (construção, reforma e marcenaria). Em conteúdo da Robotizz, nunca prometa lucro nem ausência de risco.`,
    `Hoje: ${today}`,
    `Metas diárias: sono ${t.sleep} h, água ${t.water} ml, proteína ${t.protein} g, foco ${t.deep} min, leitura ${t.reading} páginas. Treinos por semana: ${t.workout}.`,
    `Registros recentes (o dia de hoje pode estar incompleto):\n${recent.join("\n") || "nenhum"}`,
    `Metas de ${YEAR}:\n${goals.join("\n") || "nenhuma"}`,
    `Agenda:\n${tasks.join("\n") || "vazia"}`,
    `Alvos semanais das empresas: ${t.posts} peças e ${t.leads} leads na Robotizz; ${t.visits} visitas e ${t.quotes} orçamentos na Dejavite.`,
    `Dinheiro em ${month}: ${activeSources(state).map((x) => `${x.name} faturou ${money(m.source(x.id).income)} (meta ${money(x.target)}) e gastou ${money(m.source(x.id).spent)}`).join("; ") || "nenhuma fonte de faturamento cadastrada"}; gastos pessoais ${money(m.spent)} (limite ${money(t.spend)}); guardado no mês ${money(m.saved)}. Reserva: partida ${money(t.saveStart)}, meta ${money(t.save)}.`,
  ].join("\n\n");
}

/* ========================================================================== */
/* 6. Componentes base                                                        */
/* ========================================================================== */

const Planner = createContext(null);
const usePlannerContext = () => useContext(Planner);

const FONT = '"Onest Variable", Onest, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
const display = "font-bold tracking-tight";
const ring = "outline-none focus-visible:ring-2 focus-visible:ring-[var(--hi)]";
const inputClass = `min-h-12 w-full min-w-0 rounded-xl border border-[var(--edge)] bg-[var(--bg)] px-3 py-2.5 text-base text-[var(--ink)] placeholder:text-[var(--mute)] hover:border-[var(--mute)] ${ring}`;
function Grid({ className = "", children }) {
  return <div className={`grid gap-4 sm:gap-5 ${className}`}>{children}</div>;
}

/** Ícone que enche de baixo para cima conforme o progresso. */
function FillIcon({ icon: Icon, color, percent = 100, className = "h-12 w-12" }) {
  const glyph = <Icon className="absolute inset-0 m-auto h-1/2 w-1/2" strokeWidth={2.25} />;
  return (
    <span aria-hidden="true" className={`relative block shrink-0 overflow-hidden rounded-[30%] ${className}`} style={{ color: `color-mix(in srgb, ${color} var(--glyph), white)`, backgroundColor: `color-mix(in srgb, ${color} 18%, var(--card))` }}>
      {glyph}
      <span className="absolute inset-0 text-white transition-[clip-path] duration-500 ease-out" style={{ backgroundColor: color, clipPath: `inset(${100 - clamp(percent)}% 0 0 0)` }}>{glyph}</span>
    </span>
  );
}

/** Título de seção, com espaço para uma ação à direita. */
function Section({ title, children }) {
  return (
    <div className="mt-10 mb-4 flex flex-wrap items-center justify-between gap-3">
      <h2 className={`text-xl text-[var(--ink)] sm:text-2xl ${display}`}>{title}</h2>
      {children}
    </div>
  );
}

function Card({ icon: Icon, color, onPickIcon, title, subtitle, ask, aside, className = "", children }) {
  const [picking, setPicking] = useState(false);
  return (
    <section className={`flex min-w-0 flex-col gap-5 rounded-3xl bg-[var(--card)] p-5 sm:p-6 ${className}`}>
      {title && (
        <header className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            {Icon && !onPickIcon && <FillIcon icon={Icon} color={color} className="h-11 w-11" />}
            {onPickIcon && (
              <button type="button" aria-label={`Trocar o ícone de ${title}`} title="Trocar o ícone" onClick={() => setPicking(true)}
                className={`shrink-0 cursor-pointer rounded-[30%] transition-opacity hover:opacity-80 ${ring}`}>
                <FillIcon icon={Icon} color={color ?? "var(--mute)"} percent={color ? 100 : 0} className="h-11 w-11" />
              </button>
            )}
            <div className="min-w-0">
              <h3 className="text-lg leading-tight font-bold text-[var(--ink)]">{title}</h3>
              {subtitle && <p className="mt-0.5 text-sm text-[var(--mute)]">{subtitle}</p>}
            </div>
          </div>
          {ask ? <AskButton topic={ask} /> : aside}
        </header>
      )}
      {picking && (
        <Modal title={`Ícone de ${title}`} onClose={() => setPicking(false)}>
          <IconGrid onPick={(name) => { onPickIcon(name); setPicking(false); }} />
        </Modal>
      )}
      {children}
    </section>
  );
}

function Button({ kind = "soft", className = "", children, ...props }) {
  const kinds = {
    main: "bg-[var(--ok)] text-[var(--on)] hover:opacity-85",
    soft: "bg-[var(--line)] text-[var(--ink)] hover:bg-[var(--edge)]",
    ghost: "text-[var(--hi)] hover:bg-[var(--wash)]",
    danger: "bg-red-500/15 text-[var(--warn)] hover:bg-red-500/25",
  };
  return (
    <button
      type="button"
      className={`inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-full px-5 py-2 text-sm font-semibold transition disabled:cursor-default disabled:opacity-40 ${kinds[kind]} ${ring} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

function IconButton({ icon: Icon, label, className = "", ...props }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={`inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-[var(--mute)] transition-colors hover:bg-[var(--line)] hover:text-[var(--ink)] ${ring} ${className}`}
      {...props}
    >
      <Icon className="h-5 w-5" aria-hidden="true" />
    </button>
  );
}

function AskButton({ topic }) {
  const { ask } = usePlannerContext();
  return (
    <button
      type="button"
      onClick={() => ask(topic)}
      aria-label={`Pedir ao Claude: ${topic.title}`}
      title="Perguntar ao Claude"
      className={`-my-2.5 inline-flex min-h-11 shrink-0 cursor-pointer items-center rounded-full text-sm font-medium text-[var(--hi)] underline-offset-4 hover:underline ${ring}`}
    >
      Perguntar
    </button>
  );
}

function Bar({ percent, label, color = "var(--ok)", thin = false }) {
  const width = clamp(percent);
  return (
    <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(width)}
      className={`overflow-hidden rounded-full bg-[var(--line)] ${thin ? "h-1.5" : "h-3"}`}>
      <motion.div className="h-full rounded-full" style={{ backgroundColor: color }}
        initial={{ width: 0 }} animate={{ width: `${width}%` }} transition={{ duration: 0.5, ease: "easeOut" }} />
    </div>
  );
}

function Big({ value, children }) {
  return (
    <p className="flex flex-wrap items-baseline gap-x-2 text-sm text-[var(--mute)]">
      <span className={`text-4xl text-[var(--ink)] ${display}`}>{value}</span>
      {children}
    </p>
  );
}

function Tip({ id, children }) {
  const { state, update } = usePlannerContext();
  const pinned = state.tips[id];
  const unpin = () => update((s) => {
    const { [id]: _, ...tips } = s.tips;
    return { ...s, tips };
  });
  return (
    <div className="mt-auto border-t border-[var(--line)] pt-3 text-sm leading-relaxed text-[var(--ink)]">
      {pinned && (
        <div className="-mt-2 flex items-center justify-between font-semibold text-[var(--ink)]">
          Dica do Claude
          <IconButton icon={X} label="Remover dica" onClick={unpin} />
        </div>
      )}
      <p className="whitespace-pre-line">{pinned ?? children}</p>
    </div>
  );
}

function CheckBox({ checked, onChange, children, className = "" }) {
  return (
    <label className={`flex min-h-11 cursor-pointer items-center gap-3 ${className}`}>
      <input type="checkbox" checked={checked} onChange={onChange} className="peer sr-only" />
      <span aria-hidden="true" className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-xl border transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-[var(--hi)] ${checked ? "border-[var(--ok)] bg-[var(--ok)] text-[var(--on)]" : "border-[var(--edge)] text-transparent"}`}>
        <Check className="h-4 w-4" strokeWidth={3} />
      </span>
      <span className={`min-w-0 break-words ${checked ? "text-[var(--mute)] line-through" : "text-[var(--ink)]"}`}>{children}</span>
    </label>
  );
}

function Field({ label, children }) {
  return <label className="flex min-w-0 flex-col gap-1.5 text-sm text-[var(--mute)]">{label}{children}</label>;
}

/** Campo numérico que pode ficar vazio enquanto a pessoa digita. */
function Modal({ title, subtitle, onClose, children }) {
  const dialog = useRef(null);
  const titleId = useId();
  useEffect(() => { if (!dialog.current.open) dialog.current.showModal(); }, []);
  return (
    <dialog ref={dialog} onClose={onClose} aria-labelledby={titleId} onClick={(e) => e.target === dialog.current && onClose()}
      className="m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-3xl border border-[var(--line)] bg-[var(--card)] p-0 text-[var(--ink)] backdrop:bg-black/70">
      <div className="flex flex-col gap-4 p-5 sm:p-6">
        <header className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 id={titleId} className="text-xl font-semibold break-words text-[var(--ink)]">{title}</h2>
            {subtitle && <p className="mt-1 text-sm text-[var(--mute)]">{subtitle}</p>}
          </div>
          <IconButton icon={X} label="Fechar" onClick={onClose} className="-mt-2 -mr-2" />
        </header>
        {children}
      </div>
    </dialog>
  );
}

function IconGrid({ value, onPick }) {
  return (
    <div role="group" aria-label="Ícone" className="grid grid-cols-6 gap-1.5 sm:grid-cols-8">
      {Object.entries(ICONS).map(([name, [label, Icon]]) => (
        <button key={name} type="button" aria-label={label} title={label} aria-pressed={value === name} onClick={() => onPick(name)}
          className={`flex h-11 cursor-pointer items-center justify-center rounded-xl transition-colors ${value === name ? "bg-[var(--ok)] text-[var(--on)]" : "bg-[var(--wash)] text-[var(--ink)] hover:bg-[var(--line)]"} ${ring}`}>
          <Icon className="h-5 w-5" aria-hidden="true" />
        </button>
      ))}
    </div>
  );
}

function ColorPicker({ value, onPick }) {
  return (
    <div>
      <p className="mb-2 text-sm text-[var(--mute)]">Cor</p>
      <div role="group" aria-label="Cor" className="grid grid-cols-5 gap-2 sm:grid-cols-10">
        {Object.entries(COLORS).map(([color, label]) => (
          <button key={color} type="button" aria-label={label} title={label} aria-pressed={value === color} onClick={() => onPick(color)}
            className={`flex h-11 cursor-pointer items-center justify-center rounded-xl text-[#111] ${ring}`} style={{ backgroundColor: color }}>
            {value === color && <Check className="h-5 w-5" strokeWidth={3} aria-hidden="true" />}
          </button>
        ))}
      </div>
    </div>
  );
}

/** Cria ou edita algo com nome e ícone: fonte, categoria, banco ou card. "fields" recebe (rascunho, mudar). */
function ItemDialog({ title, subtitle, item, taken = [], fields, onSave, onDelete, deleteLabel = "Excluir", onClose }) {
  const [draft, setDraft] = useState(item);
  const change = (patch) => setDraft((d) => ({ ...d, ...patch }));
  const name = draft.name.trim();
  const repeated = taken.some((t) => sameName(t, name) && !sameName(t, item.name));
  const submit = (e) => {
    e.preventDefault();
    if (!name || repeated) return;
    onSave({ ...draft, name });
    onClose();
  };
  return (
    <Modal title={title} subtitle={subtitle} onClose={onClose}>
      <form onSubmit={submit} className="flex flex-col gap-4">
        <Field label="Nome"><input autoFocus required maxLength={40} value={draft.name} onChange={(e) => change({ name: e.target.value })} className={inputClass} /></Field>
        {repeated && <p role="alert" className="text-sm text-[var(--warn)]">Já existe um item com esse nome.</p>}
        {fields?.(draft, change)}
        <div>
          <p className="mb-2 text-sm text-[var(--mute)]">Ícone</p>
          <div className="max-h-56 overflow-y-auto rounded-xl p-1"><IconGrid value={draft.icon} onPick={(icon) => change({ icon })} /></div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button kind="main" type="submit" className="flex-1" disabled={!name || repeated}>Salvar</Button>
          {onDelete && <ConfirmButton confirm="Excluir mesmo?" onConfirm={() => { onDelete(); onClose(); }}><Trash2 className="h-4 w-4" aria-hidden="true" /> {deleteLabel}</ConfirmButton>}
        </div>
      </form>
    </Modal>
  );
}

function NumberInput({ value, onChange, ...props }) {
  const [draft, setDraft] = useState(null);
  return (
    <input type="number" inputMode="decimal" min="0" step="any" className={inputClass}
      value={draft ?? value} onBlur={() => setDraft(null)}
      onChange={(e) => {
        setDraft(e.target.value);
        onChange(Math.max(0, amount(e.target.value)));
      }} {...props} />
  );
}

function AreaSelect(props) {
  return (
    <select className={inputClass} {...props}>
      {areasOf(usePlannerContext().state).map((a) => <option key={a.id} value={a.id}>{a.label}</option>)}
    </select>
  );
}

function ConfirmButton({ children, confirm, onConfirm, ...props }) {
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    if (!armed) return undefined;
    const timer = setTimeout(() => setArmed(false), 5000);
    return () => clearTimeout(timer);
  }, [armed]);
  return (
    <Button {...props} kind={armed ? "danger" : "soft"} onClick={() => {
      if (armed) onConfirm();
      setArmed(!armed);
    }}>
      {armed ? confirm : children}
    </Button>
  );
}

function Stepper({ label, onPrevious, onNext, nextDisabled }) {
  return (
    <div className="flex items-center gap-1">
      <IconButton icon={ChevronLeft} label="Anterior" onClick={onPrevious} />
      <span className="min-w-28 text-center text-sm font-medium text-[var(--ink)] first-letter:uppercase">{label}</span>
      <IconButton icon={ChevronRight} label="Próximo" onClick={onNext} disabled={nextDisabled} />
    </div>
  );
}

function PageTitle({ title, subtitle, children }) {
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-4 sm:mb-8">
      <div>
        <h1 className={`text-2xl leading-tight text-[var(--ink)] sm:text-4xl ${display}`}>{title}</h1>
        {subtitle && <p className="mt-1 text-[var(--mute)]">{subtitle}</p>}
      </div>
      {children}
    </header>
  );
}

function Stat({ value, label }) {
  return (
    <div className="min-w-0">
      <div className={`text-2xl text-[var(--ink)] ${display}`}>{value}</div>
      <div className="mt-0.5 text-sm text-[var(--mute)]">{label}</div>
    </div>
  );
}

function WeekBars({ date, read, target, describe, color = "var(--ok)" }) {
  const { state } = usePlannerContext();
  const week = weekOf(date);
  const values = week.map((k) => read(dayOf(state, k)));
  const scale = Math.max(target, ...values, 1);
  return (
    <div className="grid grid-cols-7 gap-2">
      {week.map((key, i) => (
        <div key={key} className="text-center" title={`${weekdayShort(key)}: ${describe(values[i])}`}>
          <div className="flex h-14 items-end">
            <motion.div className="min-h-0.5 w-full rounded-sm" initial={{ height: 0 }} animate={{ height: `${(values[i] / scale) * 100}%` }}
              style={{ backgroundColor: values[i] >= target ? color : `color-mix(in srgb, ${color} 35%, var(--card))` }} />
          </div>
          <span className={`mt-1.5 block text-xs ${key === date ? "font-semibold text-[var(--hi)]" : "text-[var(--mute)]"}`}>
            {WEEK_LETTERS[i]}<span className="sr-only">: {describe(values[i])}</span>
          </span>
        </div>
      ))}
    </div>
  );
}

/* ========================================================================== */
/* 7. Hoje                                                                    */
/* ========================================================================== */

/** Lê e altera o dia selecionado. */
function useDay() {
  const { state, update, date } = usePlannerContext();
  const change = (patch) => update((s) => ({ ...s, days: { ...s.days, [date]: { ...dayOf(s, date), ...patch } } }));
  const push = (field, value) => update((s) => {
    const day = dayOf(s, date);
    return { ...s, days: { ...s.days, [date]: { ...day, [field]: [...day[field], value] } } };
  });
  const undo = (field) => update((s) => {
    const day = dayOf(s, date);
    return { ...s, days: { ...s.days, [date]: { ...day, [field]: day[field].slice(0, -1) } } };
  });
  return { day: dayOf(state, date), change, push, undo, state, date, targets: state.targets };
}

const habitTopic = (id, title, question) => ({ title, tip: id, question });

function QuickAdd({ field, options, soft }) {
  const { day, push, undo } = useDay();
  return (
    <div className="flex flex-wrap gap-2">
      {options.map(([label, value], i) => (
        <Button key={label} kind={i === 0 && !soft ? "main" : "soft"} onClick={() => push(field, value)}>{label}</Button>
      ))}
      <Button onClick={() => undo(field)} disabled={!day[field].length}>
        <Undo2 className="h-4 w-4" aria-hidden="true" /> Desfazer
      </Button>
    </div>
  );
}

function SleepCard() {
  const { day, change, state, date, targets } = useDay();
  const hours = sleepHours(day);
  // Linha da noite, das 20h ao meio-dia.
  const minutes = (time) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));
  const length = Math.min(100, (hours / 16) * 100);
  const from = hours ? Math.min((((minutes(day.bed) - 1200 + 1440) % 1440) / 960) * 100, 100 - length) : 0;
  const goalAt = Math.min(100, from + (targets.sleep / 16) * 100);
  return (
    <HabitDetail ask={habitTopic("sleep", "Sono", "O que está atrapalhando meu sono e o que devo mudar hoje à noite?")}>
      <div role="img" aria-label={`${hoursText(hours)} dormidas, meta de ${hoursText(targets.sleep)}`}>
        <div className="relative h-8 rounded-xl bg-[var(--line)]">
          <div className="absolute inset-y-0 rounded-xl transition-all duration-300" style={{ left: `${from}%`, width: `${length}%`, backgroundColor: habitColor("sleep") }} />
          {hours > 0 && <div className="absolute -inset-y-1.5 w-0.5 bg-[var(--ink)]" style={{ left: `calc(${goalAt}% - 1px)` }} />}
        </div>
        <div className="mt-2 flex justify-between text-xs text-[var(--mute)]" aria-hidden="true">{["20h", "0h", "4h", "8h", "12h"].map((h) => <span key={h}>{h}</span>)}</div>
      </div>
      <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2">
        <Field label="Deitei"><input type="time" value={day.bed} onChange={(e) => change({ bed: e.target.value })} className={inputClass} /></Field>
        <Field label="Acordei"><input type="time" value={day.wake} onChange={(e) => change({ wake: e.target.value })} className={inputClass} /></Field>
      </div>
      <CheckBox checked={day.phone} onChange={() => change({ phone: !day.phone })}>Celular longe 30 min antes de dormir</CheckBox>
      <Tip id="sleep">{habitTip(state, "sleep", date)}</Tip>
    </HabitDetail>
  );
}

function WaterCard() {
  const { day, state, date, targets } = useDay();
  const total = sum(day.water);
  const cups = Math.max(1, Math.round(targets.water / 250));
  const filled = Math.floor(total / 250);
  return (
    <HabitDetail ask={habitTopic("water", "Água", "Como distribuo minha água ao longo do dia para bater a meta?")}>
      <p className="text-sm text-[var(--mute)]">{filled} de {cups} copos de 250 ml</p>
      <div className="flex gap-1" aria-hidden="true">
        {Array.from({ length: Math.min(cups, 24) }, (_, i) => (
          <span key={i} className="h-10 flex-1 rounded-sm transition-colors duration-300"
            style={{ backgroundColor: i < filled ? habitColor("water") : "var(--line)" }} />
        ))}
      </div>
      <QuickAdd field="water" options={[["+ copo", 250], ["+ garrafa", 500]]} />
      <WeekBars date={date} read={(d) => sum(d.water)} target={targets.water} describe={(n) => `${number(n / 1000, 2)} L`} color={habitColor("water")} />
      <Tip id="water">{habitTip(state, "water", date)}</Tip>
    </HabitDetail>
  );
}

function WorkoutCard() {
  const { state, date } = useDay();
  const { update, today } = usePlannerContext();
  const week = weekOf(date);
  const toggle = (key) => update((s) => ({ ...s, days: { ...s.days, [key]: { ...dayOf(s, key), workout: !dayOf(s, key).workout } } }));
  return (
    <HabitDetail ask={habitTopic("workout", "Treino", "Como encaixo os treinos que faltam nesta semana?")}>
      <div className="grid grid-cols-7 gap-1.5">
        {week.map((key, i) => {
          const checked = dayOf(state, key).workout;
          return (
            <button key={key} type="button" disabled={key > today} onClick={() => toggle(key)} aria-pressed={checked}
              aria-label={`Treino de ${format(key, { weekday: "long", day: "numeric" })}`}
              className={`flex h-14 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-xl text-xs transition-colors disabled:cursor-default disabled:opacity-40 ${checked ? "font-semibold text-white" : "bg-[var(--wash)] text-[var(--mute)] hover:bg-[var(--line)]"} ${key === date ? "ring-2 ring-[var(--ink)]" : ""} ${ring}`} style={checked ? { backgroundColor: habitColor("workout") } : undefined}>
              {WEEK_LETTERS[i]}
              <Check className={`h-4 w-4 ${checked ? "" : "opacity-0"}`} strokeWidth={3} aria-hidden="true" />
            </button>
          );
        })}
      </div>
      <Tip id="workout">{habitTip(state, "workout", date)}</Tip>
    </HabitDetail>
  );
}

/** Cronômetro de foco. Fica salvo no planner, então sobrevive a recarregar a página. */
/** Segundos que faltam no bloco em andamento, atualizados a cada segundo. */
function useTimeLeft(timer) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!timer) return undefined;
    setNow(Date.now());
    const tick = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(tick);
  }, [timer]);
  const elapsed = timer ? Math.max(0, (now - timer.start) / 1000) : 0;
  return { elapsed, left: timer ? Math.max(0, Math.ceil(timer.minutes * 60 - elapsed)) : 0 };
}
const clock = (seconds) => `${pad(Math.floor(seconds / 60))}:${pad(seconds % 60)}`;

function FocusTimer() {
  const { state, update, today } = usePlannerContext();
  const { timer } = state;
  const [other, setOther] = useState("");
  const { elapsed, left } = useTimeLeft(timer);
  if (!timer) {
    const start = (minutes) => update((s) => ({ ...s, timer: { start: Date.now(), minutes } }));
    const submit = (e) => {
      e.preventDefault();
      if (Number(other) >= 1) start(Math.min(600, Math.round(Number(other))));
    };
    return (
      <div>
        <h4 className="mb-2 text-sm text-[var(--mute)]">Começar agora, com cronômetro</h4>
        <div className="flex flex-wrap gap-2">
          {[15, 25, 50, 90].map((m) => <Button key={m} kind="main" aria-label={`Iniciar bloco de ${m} min`} onClick={() => start(m)}><Play className="h-4 w-4" aria-hidden="true" /> {m} min</Button>)}
        </div>
        <form onSubmit={submit} className="mt-2 flex gap-2">
          <input type="number" inputMode="numeric" min="1" max="600" step="1" aria-label="Outro tempo, em minutos" placeholder="Outro tempo, em minutos" value={other} onChange={(e) => setOther(e.target.value)} className={inputClass} />
          <Button type="submit" disabled={!(Number(other) >= 1)}>Iniciar</Button>
        </form>
      </div>
    );
  }
  const done = Math.min(timer.minutes, Math.floor(elapsed / 60));
  const finish = (minutes) => update((s) => {
    const day = dayOf(s, today);
    return { ...s, timer: null, days: minutes ? { ...s.days, [today]: { ...day, deep: [...day.deep, minutes] } } : s.days };
  });
  return (
    <div className="flex flex-col gap-3">
      <div className={`text-5xl text-[var(--ink)] tabular-nums ${display}`}>{clock(left)}</div>
      <Bar percent={percentOf(elapsed, timer.minutes * 60)} label="Bloco de foco" color="var(--hi)" thin />
      <p className="text-sm text-[var(--ink)]">{left ? `Bloco de ${timer.minutes} min em andamento` : "Bloco concluído"}</p>
      <div className="flex flex-wrap gap-2">
        {done > 0 && <Button kind={left ? "soft" : "main"} onClick={() => finish(done)}>{left ? "Parar e registrar" : "Registrar"} {done} min</Button>}
        {left > 0 && <Button kind="ghost" onClick={() => finish(0)}>Cancelar bloco</Button>}
      </div>
    </div>
  );
}

/** Na linha do hábito: inicia um bloco ou mostra quanto falta. */
function FocusButton({ color, onOpen }) {
  const { timer } = usePlannerContext().state;
  const { left } = useTimeLeft(timer);
  return (
    <Button className="relative z-10 shrink-0 tabular-nums hover:brightness-95" style={{ backgroundColor: `color-mix(in srgb, ${color} 16%, var(--card))` }} onClick={onOpen}>
      {timer ? (left ? clock(left) : "Registrar") : <><Play className="h-4 w-4" aria-hidden="true" /> Iniciar</>}
    </Button>
  );
}

/** Indicadores da semana de uma empresa, lançados no dia selecionado. */
function CompanyCard({ company }) {
  const { day, change, state, date, targets } = useDay();
  const { today } = usePlannerContext();
  const area = areaOf(state, company.id);
  const week = weekOf(date);
  const add = (key, n) => change({ kpis: { ...day.kpis, [key]: Math.max(0, day.kpis[key] + n) } });
  return (
    <Card icon={area.icon} color={area.color} title={area.label} subtitle="Indicadores da semana" ask={areaTopic(area)}>
      {company.kpis.map(([key, label]) => {
        const total = sum(week.map((k) => dayOf(state, k).kpis[key]));
        return (
          <div key={key}>
            <div className="mb-2 flex items-center justify-between gap-3">
              <div>
                <p className="text-[var(--ink)]">{label}</p>
                <p className="text-sm text-[var(--mute)]"><span className="text-xl font-semibold text-[var(--ink)]">{total}</span> de {targets[key]}, {day.kpis[key]} {date === today ? "hoje" : "neste dia"}</p>
              </div>
              <div className="flex gap-1">
                <IconButton icon={Minus} label={`Tirar 1 de ${label}`} disabled={!day.kpis[key]} onClick={() => add(key, -1)} className="disabled:opacity-30" />
                <IconButton icon={Plus} label={`Somar 1 em ${label}`} onClick={() => add(key, 1)} className="bg-[var(--line)] text-[var(--ink)]" />
              </div>
            </div>
            <Bar percent={percentOf(total, targets[key])} label={`${label} na semana`} color={area.color} />
          </div>
        );
      })}
    </Card>
  );
}

function CounterCard({ habit, options, read, target, describe, question }) {
  const { state, date } = useDay();
  return (
    <HabitDetail ask={habitTopic(habit.id, habit.label, question)}>
      {habit.id === "deep" && <FocusTimer />}
      <div>
        {habit.id === "deep" && <h4 className="mb-2 text-sm text-[var(--mute)]">Já fiz, só anotar</h4>}
        <QuickAdd field={habit.id} options={options} soft={habit.id === "deep"} />
      </div>
      <WeekBars date={date} read={read} target={target} describe={describe} color={habit.color} />
      <Tip id={habit.id}>{habitTip(state, habit.id, date)}</Tip>
    </HabitDetail>
  );
}

function SoberCard() {
  const { day, change, state, date } = useDay();
  const streak = soberStreak(state, date);
  const next = MILESTONES.find((m) => m > streak) ?? streak;
  return (
    <HabitDetail ask={habitTopic("sober", "Sem álcool", "Como mantenho a sequência em eventos sociais?")}>
      <p className="text-sm text-[var(--mute)]">Próxima marca: {next} dias</p>
      <Bar percent={percentOf(streak, next)} label={`Caminho até ${next} dias`} color={habitColor("sober")} />
      <div className="flex flex-wrap gap-2">
        {MILESTONES.slice(0, 6).map((m) => (
          <span key={m} className={`rounded-xl px-2.5 py-1 text-sm ${streak >= m ? "font-semibold text-white" : "bg-[var(--wash)] text-[var(--mute)]"}`} style={streak >= m ? { backgroundColor: habitColor("sober") } : undefined}>{m} dias</span>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        <Button kind={day.sober === true ? "main" : "soft"} aria-pressed={day.sober === true} onClick={() => change({ sober: day.sober === true ? null : true })}>
          {day.sober === true && <Check className="h-4 w-4" aria-hidden="true" />} Dia sem álcool
        </Button>
        <Button aria-pressed={day.sober === false} className={day.sober === false ? "ring-2 ring-[var(--hi)]" : ""} onClick={() => change({ sober: day.sober === false ? null : false })}>Bebi neste dia</Button>
      </div>
      <Tip id="sober">{habitTip(state, "sober", date)}</Tip>
    </HabitDetail>
  );
}

/** Card criado pela pessoa: de marcar (sim ou não) ou de somar até um alvo. */
function CustomCard({ habit }) {
  const { day, change, state, date, targets } = useDay();
  const { id, kind, unit, target, step } = habit.custom;
  const values = day.extra[id] ?? [];
  const total = sum(values);
  const set = (next) => change({ extra: { ...day.extra, [id]: next } });
  const describe = (n) => `${number(n, 1)} ${unit}`.trim();
  const week = weekOf(date).filter((k) => habit.done(dayOf(state, k), targets)).length;
  return (
    <HabitDetail ask={habitTopic(id, habit.label, `Como mantenho constância em "${habit.label}"?`)}>
      {kind === "count" && (
        <div className="flex flex-wrap gap-2">
          <Button kind="main" onClick={() => set([...values, step])}>+{describe(step)}</Button>
          <Button onClick={() => set([...values, step * 2])}>+{number(step * 2, 1)}</Button>
          <Button onClick={() => set(values.slice(0, -1))} disabled={!values.length}><Undo2 className="h-4 w-4" aria-hidden="true" /> Desfazer</Button>
        </div>
      )}
      <WeekBars date={date} read={(d) => sum(d.extra[id])} target={target} describe={kind === "check" ? (n) => (n ? "feito" : "não feito") : describe} color={habit.color} />
      <Tip id={id}>{week === 7 ? "Semana completa." : `Cumprido em ${plural(week, "dia", "dias")} desta semana.`}</Tip>
    </HabitDetail>
  );
}

function HabitCard({ habit }) {
  const { targets } = useDay();
  if (habit.custom) return <CustomCard habit={habit} />;
  if (habit.id === "sleep") return <SleepCard />;
  if (habit.id === "water") return <WaterCard />;
  if (habit.id === "workout") return <WorkoutCard />;
  if (habit.id === "sober") return <SoberCard />;
  const props = {
    protein: { options: [["+20 g", 20], ["+30 g", 30], ["+40 g", 40]], describe: (n) => `${number(n)} g`, question: "Que refeições me ajudam a bater a proteína hoje?" },
    deep: { options: [["+15 min", 15], ["+25 min", 25], ["+50 min", 50], ["+90 min", 90]], describe: (n) => hoursText(n / 60), question: "Quando devo encaixar meus blocos de foco e em quê?" },
    reading: { options: [["+10 pág.", 10], ["+5", 5], ["+20", 20]], describe: (n) => `${number(n)} pág.`, question: "Como crio constância na leitura?" },
  }[habit.id];
  return <CounterCard habit={habit} target={targets[habit.id]} read={(d) => sum(d[habit.id])} {...props} />;
}

function HabitDetail({ ask, children }) {
  return <div className="flex flex-col gap-5 pt-2 pb-6 sm:pl-16">{children}<div><AskButton topic={ask} /></div></div>;
}

/** O gesto mais comum de cada hábito, sem abrir nada: um toque soma ou marca. */
function HabitAction({ habit, open, onOpen }) {
  const { day, change, push } = useDay();
  const { id, label, color, custom } = habit;
  const extra = day.extra[id] ?? [];
  const setExtra = (next) => change({ extra: { ...day.extra, [id]: next } });
  const check = {
    workout: [day.workout, () => change({ workout: !day.workout })],
    sober: [day.sober === true, () => change({ sober: day.sober ? null : true })],
  }[id] ?? (custom?.kind === "check" ? [extra.length > 0, () => setExtra(extra.length ? [] : [1])] : null);
  if (check) {
    const [done, toggle] = check;
    return (
      <button type="button" aria-pressed={done} aria-label={`${label}: marcar como feito`} onClick={toggle}
        className={`relative z-10 flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border-2 transition-colors ${done ? "text-white" : "text-transparent"} ${ring}`}
        style={{ borderColor: done ? color : `color-mix(in srgb, ${color} 45%, var(--card))`, backgroundColor: done ? color : "transparent" }}>
        <Check className="h-5 w-5" strokeWidth={3} aria-hidden="true" />
      </button>
    );
  }
  if (open) return null;
  if (id === "sleep") return sleepHours(day) ? null : <Button className="relative z-10" onClick={onOpen}>Registrar</Button>;
  if (id === "deep") return <FocusButton color={color} onOpen={onOpen} />;
  const [text, add] = custom
    ? [`+${`${number(custom.step, 1)} ${custom.unit}`.trim()}`, () => setExtra([...extra, custom.step])]
    : { water: ["+ copo", () => push(id, 250)], protein: ["+20 g", () => push(id, 20)], reading: ["+10 pág.", () => push(id, 10)] }[id];
  return <Button className="relative z-10 shrink-0 hover:brightness-95" style={{ backgroundColor: `color-mix(in srgb, ${color} 16%, var(--card))` }} onClick={add}>{text}</Button>;
}

function HabitRow({ habit }) {
  const { state, date } = useDay();
  // go("hoje", "deep") abre Hoje com o hábito já expandido.
  const { area } = usePlannerContext();
  const [open, setOpen] = useState(area === habit.id || (habit.id === "deep" && Boolean(state.timer)));
  const { percent, text } = habitStatus(state, habit, date);
  return (
    <li className="border-t border-[var(--line)] first:border-t-0">
      <div className="relative flex min-h-[72px] items-center gap-4 py-3">
        <FillIcon icon={habit.icon} color={habit.color} percent={percent} />
        <div className="min-w-0 flex-1">
          <h3 className="font-semibold break-words text-[var(--ink)]">
            <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className={`cursor-pointer text-left after:absolute after:inset-0 after:rounded-2xl focus-visible:after:ring-2 focus-visible:after:ring-[var(--hi)] outline-none`}>{habit.label}</button>
          </h3>
          <p className="text-sm text-[var(--mute)]">{text}</p>
        </div>
        <span className="hidden gap-1 sm:flex" aria-hidden="true">
          {weekOf(date).map((k) => <span key={k} className="h-5 w-2 rounded-full" style={{ backgroundColor: habit.done(dayOf(state, k), state.targets) ? habit.color : "var(--line)" }} />)}
        </span>
        <span className="flex shrink-0 justify-end sm:w-28"><HabitAction habit={habit} open={open} onOpen={() => setOpen(true)} /></span>
        <ChevronDown className={`h-4 w-4 shrink-0 text-[var(--mute)] transition-transform ${open ? "rotate-180" : ""}`} aria-hidden="true" />
      </div>
      {open && <HabitCard habit={habit} />}
    </li>
  );
}

function TaskForm({ date, goal, onClose }) {
  const { state, update } = usePlannerContext();
  const [draft, setDraft] = useState({ title: "", time: "", area: goal?.area ?? areaIdOr(state, "robotizz"), date });
  const set = (field) => (e) => setDraft({ ...draft, [field]: e.target.value });
  const submit = (e) => {
    e.preventDefault();
    if (!draft.title.trim() || !isDateKey(draft.date)) return;
    update((s) => ({ ...s, tasks: [...s.tasks, { ...draft, title: draft.title.trim(), id: newId(), goal: goal?.id ?? "", done: false }] }));
    onClose();
  };
  return (
    <form onSubmit={submit} className="flex flex-col gap-2 rounded-xl bg-[var(--wash)] p-3">
      <input autoFocus aria-label="Tarefa" placeholder="O que precisa ser feito?" value={draft.title} onChange={set("title")} className={inputClass} />
      <input type="time" aria-label="Horário (opcional)" value={draft.time} onChange={set("time")} className={inputClass} />
      {goal
        ? <input required type="date" aria-label="Data do passo" value={draft.date} onChange={set("date")} className={inputClass} />
        : <AreaSelect aria-label="Área" value={draft.area} onChange={set("area")} />}
      <div className="flex gap-2">
        <Button kind="main" type="submit" className="flex-1">Salvar</Button>
        <IconButton icon={X} label="Cancelar" onClick={onClose} />
      </div>
    </form>
  );
}

function TaskList({ date, compact = false }) {
  const { state, update } = usePlannerContext();
  const [adding, setAdding] = useState(false);
  const tasks = state.tasks.filter((t) => t.date === date).sort((a, b) => (a.time || "99") < (b.time || "99") ? -1 : 1);
  const toggle = (id) => update((s) => ({ ...s, tasks: s.tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t)) }));
  const remove = (id) => update((s) => ({ ...s, tasks: s.tasks.filter((t) => t.id !== id) }));
  return (
    <div className="flex flex-col gap-1">
      {tasks.map((task) => {
        const area = areaOf(state, task.area);
        const box = <input type="checkbox" checked={task.done} onChange={() => toggle(task.id)} className="peer sr-only" />;
        const title = <span className={`block break-words ${task.done ? "text-[var(--mute)] line-through" : "font-medium text-[var(--ink)]"}`}>{task.title}</span>;
        const trash = <IconButton icon={Trash2} label={`Excluir ${task.title}`} onClick={() => remove(task.id)} />;
        const focus = "rounded-2xl has-focus-visible:ring-2 has-focus-visible:ring-[var(--hi)]";
        return compact ? (
          <div key={task.id} className="mb-1 flex items-center rounded-2xl" style={{ backgroundColor: `color-mix(in srgb, ${area.color} ${task.done ? 6 : 14}%, var(--card))` }}>
            <label className={`min-h-11 min-w-0 flex-1 cursor-pointer py-2 pl-3 text-sm ${focus}`}>
              {box}{title}
              <span className="text-xs text-[var(--mute)]">{task.done ? "feita" : `${task.time} ${area.label}`}</span>
            </label>
            {trash}
          </div>
        ) : (
          <div key={task.id} className="group relative flex items-center gap-1">
            <label className={`flex min-w-0 flex-1 cursor-pointer items-center gap-3 py-1.5 ${focus}`}>
              {box}
              <span className="w-11 shrink-0 text-sm text-[var(--mute)]">{task.time}</span>
              <span className="relative">
                <span aria-hidden="true" className="absolute top-full left-1/2 h-3 w-0.5 -translate-x-1/2 bg-[var(--line)] group-last-of-type:hidden" />
                <FillIcon icon={task.done ? Check : area.icon} color={area.color} percent={task.done ? 100 : 0} className="h-14 w-10" />
              </span>
              <span className="min-w-0 flex-1">{title}<span className="text-sm text-[var(--mute)]">{area.label}</span></span>
            </label>
            {trash}
          </div>
        );
      })}
      {!tasks.length && !adding && <p className="py-2 text-sm text-[var(--mute)]">Nada marcado.</p>}
      {adding ? <TaskForm date={date} onClose={() => setAdding(false)} /> : (
        <Button kind="ghost" className="mt-1" onClick={() => setAdding(true)}><Plus className="h-4 w-4" aria-hidden="true" /> Adicionar</Button>
      )}
    </div>
  );
}

function SampleNotice() {
  const { state, update } = usePlannerContext();
  if (!state.sample) return null;
  return (
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-3xl bg-[var(--wash)] px-5 py-3 text-sm text-[var(--ink)]">
      Os números são de exemplo. Ao começar, as metas ficam e os registros são apagados.
      <ConfirmButton confirm="Apagar os registros?" onConfirm={() => update(startFresh)}>Começar o meu</ConfirmButton>
    </div>
  );
}
/** Limpa os registros e mantém metas, alvos e aparência, com o progresso em zero. */
const startFresh = (s) => ({
  ...s, sample: false, days: {}, tasks: [], money: [], reviews: {}, tips: {}, timer: null,
  goals: s.goals.map((g) => ({ ...g, current: g.start, log: [] })),
});

/** Cada dia enche conforme os hábitos cumpridos; tocar abre o dia. */
function WeekStrip() {
  const { state, today, date, setDate } = usePlannerContext();
  return (
    <div className="mb-5 grid grid-cols-7 gap-1.5 sm:gap-3">
      {weekOf(date).map((key) => {
        const score = dayScore(state, key);
        return (
          <button key={key} type="button" disabled={key > today} aria-pressed={key === date} onClick={() => setDate(key)}
            aria-label={`${format(key, { weekday: "long", day: "numeric" })}, ${score.done} de ${score.total} hábitos`}
            className={`relative flex h-[72px] cursor-pointer flex-col items-center justify-center overflow-hidden rounded-2xl bg-[var(--card)] text-[var(--ink)] disabled:cursor-default disabled:bg-transparent disabled:text-[var(--mute)] ${key === date ? "ring-2 ring-[var(--ok)]" : ""} ${ring}`}>
            <span aria-hidden="true" className="absolute inset-x-0 bottom-0 bg-[color-mix(in_srgb,var(--ok)_22%,transparent)] transition-[height] duration-500" style={{ height: `${score.percent}%` }} />
            <span className="relative text-xs">{weekdayShort(key)}</span>
            <span className="relative text-xl font-bold">{Number(key.slice(8))}</span>
          </button>
        );
      })}
    </div>
  );
}

function TodayView() {
  const { state, today, date, setDate, go } = usePlannerContext();
  const { day, change } = useDay();
  const score = dayScore(state, date);
  const wait = diffDays(date, `${YEAR}-01-01`);

  return (
    <>
      <SampleNotice />
      <PageTitle title={<span className="inline-block first-letter:uppercase">{format(date, { weekday: "long", day: "numeric", month: "long" })}</span>}
        subtitle={`${date === today ? "" : "Editando um dia passado. "}${score.done} de ${score.total} hábitos cumpridos.${wait > 0 ? ` ${wait === 1 ? "Falta 1 dia" : `Faltam ${wait} dias`} para ${YEAR}.` : ""}`}>
        <div className="flex items-center">
          {date !== today && <Button onClick={() => setDate(today)}>Hoje</Button>}
          <IconButton icon={ChevronLeft} label="Dia anterior" onClick={() => setDate(addDays(date, -1))} />
          <IconButton icon={ChevronRight} label="Próximo dia" disabled={date >= today} className="disabled:opacity-30" onClick={() => setDate(addDays(date, 1))} />
        </div>
      </PageTitle>
      <WeekStrip />
      <Grid className="items-start lg:grid-cols-5">
        <Card title="Hábitos" className="lg:col-span-3" aside={<Button kind="ghost" className="-my-2 -mr-5" onClick={() => go("ajustes")}>Editar lista</Button>}>
          <ul className="-my-3">{activeHabits(state).map((h) => <HabitRow key={h.id} habit={h} />)}</ul>
        </Card>
        <div className="flex min-w-0 flex-col gap-5 lg:col-span-2">
          <Card title="Foco do dia"
            ask={{ title: "Foco do dia", tip: "focus", question: "Com a minha agenda e as minhas metas, qual deve ser o foco de hoje?" }}>
            <textarea rows={2} aria-label="Foco do dia" placeholder="A única coisa que não pode faltar" value={day.focus}
              onChange={(e) => change({ focus: e.target.value })} className={`${inputClass} resize-none text-lg leading-snug font-semibold`} />
            {day.focus && <CheckBox checked={day.focusDone} onChange={() => change({ focusDone: !day.focusDone })}>Feito</CheckBox>}
            {state.tips.focus && <Tip id="focus" />}
          </Card>
          <Card title="Agenda"><TaskList key={date} date={date} /></Card>
        </div>
      </Grid>

      <Section title="Suas empresas" />
      <Grid className="md:grid-cols-2">{COMPANIES.map((c) => <CompanyCard key={c.id} company={c} />)}</Grid>

      <Section title={`Metas de ${YEAR}`} />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5">
        {areasOf(state).map((area) => {
          const percent = areaPercent(state, area.id, today);
          return (
            <button key={area.id} type="button" onClick={() => go("metas", area.id)}
              className={`flex cursor-pointer flex-wrap items-center gap-3 rounded-3xl bg-[var(--card)] p-4 text-left hover:ring-2 hover:ring-[var(--edge)] sm:p-5 ${ring}`}>
              <FillIcon icon={area.icon} color={area.color} percent={percent} className="h-14 w-14" />
              <span className="min-w-0"><span className="block font-semibold text-[var(--ink)]">{area.label}</span><span className="text-sm text-[var(--mute)]">{percent}% em {plural(state.goals.filter((g) => g.area === area.id).length, "meta", "metas")}</span></span>
            </button>
          );
        })}
      </div>
    </>
  );
}

/* ========================================================================== */
/* 8. Metas e painel de cada área                                             */
/* ========================================================================== */

const planOf = (state, goal) =>
  state.tasks.filter((t) => t.goal === goal.id).sort((a, b) => (a.date + a.time < b.date + b.time ? -1 : 1));
const shortDate = (key) => format(key, { day: "numeric", month: "short" }).replace(".", "");

/** Passos de uma meta. São tarefas comuns, então também aparecem na Semana e no Hoje. */
function GoalPlan({ goal }) {
  const { state, update, today, ask } = usePlannerContext();
  const [adding, setAdding] = useState(false);
  const steps = planOf(state, goal);
  const topic = {
    title: `Plano: ${goal.title}`, tip: `goal-${goal.id}`, goal,
    question: `Crie um plano de ação para eu atingir a meta "${goal.title}".`,
  };
  return (
    <div className="flex flex-col gap-1 sm:col-span-2">
      <h4 className="text-sm text-[var(--mute)]">Plano de ação</h4>
      {steps.map((t) => (
        <div key={t.id} className="flex items-center gap-1">
          <CheckBox checked={t.done} className="min-w-0 flex-1" onChange={() => update((s) => ({ ...s, tasks: s.tasks.map((x) => (x.id === t.id ? { ...x, done: !x.done } : x)) }))}>
            {t.title}
            <span className="block text-xs text-[var(--mute)]">{shortDate(t.date)}{!t.done && t.date < today && ", atrasado"}</span>
          </CheckBox>
          <IconButton icon={Trash2} label={`Excluir ${t.title}`} onClick={() => update((s) => ({ ...s, tasks: s.tasks.filter((x) => x.id !== t.id) }))} />
        </div>
      ))}
      {!steps.length && <p className="py-1 text-sm text-[var(--ink)]">Nenhum passo ainda. Os passos entram também na sua semana.</p>}
      {state.tips[`goal-${goal.id}`] && <Tip id={`goal-${goal.id}`} />}
      {adding ? <TaskForm date={today} goal={goal} onClose={() => setAdding(false)} /> : (
        <div className="mt-1 flex flex-wrap gap-2">
          <Button kind="main" onClick={() => ask(topic)}>Criar plano com o Claude</Button>
          <Button onClick={() => setAdding(true)}><Plus className="h-4 w-4" aria-hidden="true" /> Passo</Button>
        </div>
      )}
    </div>
  );
}

/** Barra do caminho com marcos em 25, 50 e 75%. */
function GoalTrack({ percent, label, color }) {
  return (
    <div className="relative">
      <Bar percent={percent} label={label} color={color} />
      {[25, 50, 75].map((at) => (
        <span key={at} aria-hidden="true" className="absolute top-1/2 h-1.5 w-1.5 -translate-1/2 rounded-full"
          style={{ left: `${at}%`, backgroundColor: percent >= at ? "var(--card)" : "var(--edge)" }} />
      ))}
    </div>
  );
}

/** Evolução dos valores digitados em "Onde estou", com a linha do destino. */
function GoalChart({ goal }) {
  const color = areaOf(usePlannerContext().state, goal.area).color;
  const { log } = goal;
  if (log.length < 2) return <p className="text-sm text-[var(--mute)]">O gráfico aparece a partir do segundo dia em que você atualizar “Onde estou”.</p>;
  const values = [...log.map((x) => x.value), goal.target, goal.start];
  const [low, high] = [Math.min(...values), Math.max(...values)];
  const x = (date) => (diffDays(log[0].date, date) / diffDays(log[0].date, log.at(-1).date)) * 100;
  const y = (value) => 100 - ((value - low) / (high - low || 1)) * 100;
  return (
    <figure>
      <div className="relative mx-2 my-3 h-32">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden="true">
          <line x1="0" x2="100" y1={y(goal.target)} y2={y(goal.target)} stroke="var(--edge)" strokeWidth="1.5" strokeDasharray="5 5" vectorEffect="non-scaling-stroke" />
          <polyline points={log.map((p) => `${x(p.date)},${y(p.value)}`).join(" ")} fill="none" stroke={color} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        </svg>
        {log.map((p) => (
          <span key={p.date} title={`${shortDate(p.date)}: ${goalAmount(goal, p.value)}`} className="absolute flex h-6 w-6 -translate-1/2 items-center justify-center" style={{ left: `${x(p.date)}%`, top: `${y(p.value)}%` }}>
            <span className="h-2.5 w-2.5 rounded-full border-2 border-[var(--card)]" style={{ backgroundColor: color }} />
            <span className="sr-only">{shortDate(p.date)}: {goalAmount(goal, p.value)}</span>
          </span>
        ))}
      </div>
      <figcaption className="flex justify-between text-sm text-[var(--mute)]"><span>{shortDate(log[0].date)}</span><span>Tracejado: destino, {goalAmount(goal, goal.target)}</span><span>{shortDate(log.at(-1).date)}</span></figcaption>
    </figure>
  );
}

const GOAL_POINTS = [["start", "Ponto de partida", "Partida"], ["current", "Onde estou", "Hoje"], ["target", "Onde quero chegar", "Meta"]];
const UNITS = ["kg", "km", "R$", "%", "dias", "vezes", "horas", "páginas", "livros", "cursos", "clientes", "assinantes", "obras", "visitas"];

function UnitInput(props) {
  const id = useId();
  return (
    <>
      <input list={id} placeholder="kg, R$, livros" className={inputClass} {...props} />
      <datalist id={id}>{UNITS.map((u) => <option key={u} value={u} />)}</datalist>
    </>
  );
}

function GoalRow({ goal }) {
  const { state, update, today } = usePlannerContext();
  const [open, setOpen] = useState(false);
  const change = (patch) => update(patchGoal(goal.id, patch));
  const issue = goalIssue(goal);
  const value = goalValue(state, goal, today);
  const percent = goalPercent(state, goal, today);
  const next = planOf(state, goal).find((t) => !t.done);
  const milestone = nextMilestone(state, goal, today);
  return (
    <div>
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className={`w-full cursor-pointer rounded-xl py-2 text-left ${ring}`}>
        <span className="flex items-baseline justify-between gap-3">
          <span className="min-w-0 font-semibold break-words text-[var(--ink)]">{goal.title || "Meta sem nome"}</span>
          <span className="flex shrink-0 items-baseline gap-2 font-bold text-[var(--ink)]">
            {wholePercent(percent)}%
            <ChevronDown className={`h-4 w-4 self-center text-[var(--mute)] transition-transform ${open ? "rotate-180" : ""}`} aria-hidden="true" />
          </span>
        </span>
      </button>
      <GoalTrack percent={percent} label={goal.title} color={areaOf(state, goal.area).color} />
      {open ? (
        <div className="mt-3 grid grid-cols-3 items-end gap-2 sm:gap-3">
          {GOAL_POINTS.map(([key, label]) => (
            <Field key={key} label={label}>
              {key === "current" && goal.auto
                ? <output className="flex min-h-12 items-center text-base font-semibold text-[var(--ink)]">{number(value, 1)}</output>
                : <NumberInput value={goal[key]} onChange={(n) => change(key === "current" ? currentPatch(goal, n, today) : { [key]: n })} />}
            </Field>
          ))}
        </div>
      ) : (
        <dl className="mt-2 grid grid-cols-3 gap-2 text-sm">
          {GOAL_POINTS.map(([key, , label], i) => (
            <div key={key} className={["text-left", "text-center", "text-right"][i]}>
              <dt className="text-[var(--mute)]">{label}</dt>
              <dd className={`break-words text-[var(--ink)] ${key === "current" ? "font-bold" : ""}`}>{goalAmount(key === "target" || goal.unit.length < 4 ? goal : { unit: isMoney(goal.unit) ? goal.unit : "" }, key === "current" ? value : goal[key])}</dd>
            </div>
          ))}
        </dl>
      )}
      <p className="mt-2 text-sm text-[var(--mute)]">{goalPace(state, goal, today)}{milestone && ` Próximo marco: ${milestone}.`}</p>
      {issue && (
        <div role="note" className="mt-3 rounded-2xl bg-[var(--wash)] p-4">
          <p className="flex gap-2 text-sm text-[var(--ink)]"><AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--warn)]" aria-hidden="true" /> {issue.text}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {issue.fixes.filter((f) => !f.open || !open).map((f) => <Button key={f.label} onClick={() => (f.open ? setOpen(true) : change(f.patch))}>{f.label}</Button>)}
            <Button kind="ghost" onClick={() => change({ ignored: [...goal.ignored, issue.kind] })}>Está certo assim</Button>
          </div>
        </div>
      )}
      {next && !open && <p className="mt-1 text-sm break-words text-[var(--ink)]">Próximo passo: {next.title}, {next.date === today ? "hoje" : shortDate(next.date)}</p>}
      {open && (
        <div className="mt-4 mb-2 grid gap-4 sm:grid-cols-2">
          {!goal.auto && <div className="sm:col-span-2"><GoalChart goal={goal} /></div>}
          <GoalPlan goal={goal} />
          <div className="mt-2 sm:col-span-2"><Field label="Nome da meta"><input value={goal.title} onChange={(e) => change({ title: e.target.value })} className={inputClass} /></Field></div>
          <Field label="Como atualiza">
            <select value={goal.auto} onChange={(e) => change({ auto: e.target.value, ...(e.target.value ? {} : { current: value }) })} className={inputClass}>
              <option value="">Eu atualizo</option>
              {Object.entries(autoSources(state)).map(([id, source]) => <option key={id} value={id}>{source.label}</option>)}
            </select>
          </Field>
          <Field label="Unidade"><UnitInput value={goal.unit} onChange={(e) => change({ unit: e.target.value })} /></Field>
          <Field label="Aba"><AreaSelect value={goal.area} onChange={(e) => change({ area: e.target.value })} /></Field>
          <fieldset className="sm:col-span-2">
            <legend className="mb-2 text-sm text-[var(--mute)]">Hábitos que ajudam nesta meta</legend>
            <div className="flex flex-wrap gap-2">
              {activeHabits(state).map((h) => {
                const on = goalHabits(state, goal).some((x) => x.id === h.id);
                return (
                  <button key={h.id} type="button" aria-pressed={on} onClick={() => change({ habits: on ? goal.habits.filter((id) => id !== h.id) : [...goal.habits, h.id] })}
                    className={`flex min-h-11 cursor-pointer items-center gap-2 rounded-full px-4 text-sm font-semibold ${on ? "bg-[var(--ink)] text-[var(--bg)]" : "bg-[var(--wash)] text-[var(--ink)] hover:bg-[var(--line)]"} ${ring}`}>
                    <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: h.color }} />{h.label}
                  </button>
                );
              })}
            </div>
          </fieldset>
          {goal.auto && <p className="text-sm text-[var(--mute)] sm:col-span-2">“Onde estou” é o ponto de partida mais o que você registra no planner. Para digitar à mão, escolha “Eu atualizo”.</p>}
          <ConfirmButton className="sm:justify-self-start" confirm="Excluir mesmo?" onConfirm={() => update((s) => ({ ...s, goals: s.goals.filter((g) => g.id !== goal.id) }))}>
            <Trash2 className="h-4 w-4" aria-hidden="true" /> Excluir meta
          </ConfirmButton>
        </div>
      )}
    </div>
  );
}

function GoalForm({ area }) {
  const { update } = usePlannerContext();
  const [draft, setDraft] = useState(null);
  if (!draft) {
    return <Button className="self-start" onClick={() => setDraft({ title: "", start: "", current: "", target: "", unit: "" })}><Plus className="h-4 w-4" aria-hidden="true" /> Nova meta</Button>;
  }
  const set = (field) => (e) => setDraft({ ...draft, [field]: e.target.value });
  const [start, target] = [Number(draft.start), Number(draft.target)];
  const filled = draft.start !== "" && draft.target !== "";
  const unit = draft.unit.trim();
  const submit = (e) => {
    e.preventDefault();
    if (!draft.title.trim() || !filled || start === target) return;
    update((s) => ({ ...s, goals: [...s.goals, { id: newId(), area, title: draft.title.trim(), start, current: draft.current === "" ? start : Number(draft.current), target, unit, auto: "", log: [], ignored: [], habits: suggestHabits(draft.title) }] }));
    setDraft(null);
  };
  const point = { type: "number", min: "0", step: "any", inputMode: "decimal", className: inputClass };
  return (
    <form onSubmit={submit} className="grid grid-cols-3 items-end gap-3 border-t border-[var(--line)] pt-4">
      <div className="col-span-3"><Field label="Nome da meta"><input autoFocus required value={draft.title} onChange={set("title")} placeholder="Chegar a 95 kg" className={inputClass} /></Field></div>
      <Field label="Ponto de partida"><input required {...point} value={draft.start} onChange={set("start")} placeholder="105" /></Field>
      <Field label="Onde estou"><input {...point} value={draft.current} onChange={set("current")} placeholder={draft.start || "105"} /></Field>
      <Field label="Onde quero chegar"><input required {...point} value={draft.target} onChange={set("target")} placeholder="95" /></Field>
      <div className="col-span-3"><Field label="Unidade"><UnitInput value={draft.unit} onChange={set("unit")} /></Field></div>
      {filled && (
        <p role="status" className="col-span-3 text-sm text-[var(--ink)]">
          {start === target ? "A partida e o destino precisam ser diferentes." : `Caminho: ${target > start ? "aumentar" : "reduzir"} ${goalAmount({ unit }, Math.abs(target - start))}.`}
        </p>
      )}
      <div className="col-span-3 flex gap-2">
        <Button kind="main" type="submit" disabled={filled && start === target}>Salvar meta</Button>
        <Button onClick={() => setDraft(null)}>Cancelar</Button>
      </div>
    </form>
  );
}

const areaTopic = (area) => ({
  title: `Área ${area.label}`, tip: `area-${area.id}`, tasks: true,
  question: `Olhe só para a área ${area.label}. Qual é o próximo passo para avançar nessas metas?`,
});

function AreaCard({ area }) {
  const { state, today, go } = usePlannerContext();
  const goals = state.goals.filter((g) => g.area === area.id);
  const tip = state.tips[`area-${area.id}`];
  return (
    <Card>
      <header className="flex items-center gap-4">
        <FillIcon icon={area.icon} color={area.color} percent={areaPercent(state, area.id, today)} className="h-14 w-14" />
        <div className="min-w-0 flex-1">
          <h2 className={`text-xl text-[var(--ink)] ${display}`}>{area.label} <span className="text-[var(--mute)]">{areaPercent(state, area.id, today)}%</span></h2>
          <button type="button" onClick={() => go("metas", area.id)} className={`cursor-pointer rounded text-sm font-medium text-[var(--hi)] underline underline-offset-4 ${ring}`}>Abrir painel</button>
        </div>
        <AskButton topic={areaTopic(area)} />
      </header>
      {goals.map((g) => <GoalRow key={g.id} goal={g} />)}
      {!goals.length && <p className="text-sm text-[var(--mute)]">Nenhuma meta nesta área ainda.</p>}
      {tip && <Tip id={`area-${area.id}`} />}
      <GoalForm area={area.id} />
    </Card>
  );
}

/** Cada meta da área com o que move o número dela, na mesma ordem da lista ao lado. */
function GoalMovers({ goals, area }) {
  const { state, update, today, go } = usePlannerContext();
  const { day, change, date } = useDay();
  const linked = new Set(goals.flatMap((g) => goalHabits(state, g).map((h) => h.id)));
  const loose = activeHabits(state).filter((h) => h.area === area.id && !linked.has(h.id));
  return (
    <Card title="Atualizar as metas" subtitle={date === today ? "Na mesma ordem da lista de metas" : `Registrando em ${weekdayShort(date)}, ${shortDate(date)}`}>
      <ul className="-my-4">
        {goals.map((goal) => {
          const value = goalValue(state, goal, today);
          const kpi = KPI_KEYS.includes(goal.auto) ? goal.auto : "";
          const counted = !goal.auto && isWhole(goal.unit) && Math.abs(goal.target - goal.start) <= 1000;
          const step = (n) => update(kpi
            ? (s) => { const d = dayOf(s, date); return { ...s, days: { ...s.days, [date]: { ...d, kpis: { ...d.kpis, [kpi]: Math.max(0, d.kpis[kpi] + n) } } } }; }
            : patchGoal(goal.id, currentPatch(goal, Math.max(0, goal.current + n), today)));
          return (
            <li key={goal.id} className="border-t border-[var(--line)] py-4 first:border-t-0">
              <div className="flex items-center gap-3">
                <div className="min-w-0 flex-1">
                  <p className="font-semibold break-words text-[var(--ink)]">{goal.title || "Meta sem nome"}</p>
                  <p className="text-sm text-[var(--mute)]">{goal.target < goal.start ? `Hoje ${goalAmount(goal, value)}, destino ${goalAmount(goal, goal.target)}` : `${number(value, 2)} de ${goalAmount(goal, goal.target)}`}</p>
                </div>
                {(kpi || counted) && (
                  <div className="flex shrink-0 gap-1">
                    <IconButton icon={Minus} label={`Tirar 1 de ${goal.title}`} disabled={kpi ? !day.kpis[kpi] : !goal.current} onClick={() => step(-1)} className="disabled:opacity-30" />
                    <IconButton icon={Plus} label={`Somar 1 em ${goal.title}`} onClick={() => step(1)} className="bg-[var(--line)] text-[var(--ink)]" />
                  </div>
                )}
                {!goal.auto && !counted && <div className="w-28 shrink-0"><NumberInput aria-label={`Atualizar ${goal.title}`} value={goal.current} onChange={(n) => update(patchGoal(goal.id, currentPatch(goal, n, today)))} /></div>}
              </div>
              {goalHabits(state, goal).map((h) => (
                <div key={h.id} className="mt-2 flex min-h-11 items-center gap-3">
                  <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: h.color }} aria-hidden="true" />
                  <span className="min-w-0 flex-1 text-sm text-[var(--ink)]">{h.label}</span>
                  <span className="flex gap-1" role="img" aria-label={`${weekOf(date).filter((k) => h.done(dayOf(state, k), state.targets)).length} de 7 dias na semana`}>
                    {weekOf(date).map((k) => <span key={k} className="h-5 w-2 rounded-full" style={{ backgroundColor: h.done(dayOf(state, k), state.targets) ? h.color : "var(--line)" }} />)}
                  </span>
                  <span className="flex w-24 shrink-0 justify-end"><HabitAction habit={h} onOpen={() => go("hoje", h.id)} /></span>
                </div>
              ))}
            </li>
          );
        })}
      </ul>
      {loose.length > 0 && <p className="text-sm text-[var(--mute)]">Sem meta ligada: {loose.map((h) => h.label).join(", ")}. Para ligar, abra uma meta e toque no hábito.</p>}
    </Card>
  );
}

function AreaPanel({ area }) {
  const { state, today, go } = usePlannerContext();
  const goals = state.goals.filter((g) => g.area === area.id);
  const tasks = state.tasks.filter((t) => t.area === area.id && !t.done && t.date >= today).sort((a, b) => (a.date + a.time < b.date + b.time ? -1 : 1)).slice(0, 6);
  const month = moneyOf(state, today.slice(0, 7));
  // Os quadros de dinheiro só aparecem quando alguma meta da aba depende deles.
  const inMoney = goals.some((g) => isMoney(g.unit));
  const saving = goals.some((g) => g.auto === "save");
  const sources = activeSources(state).filter((x) => goals.some((g) => g.auto === `income:${x.id}`) || (x.id === area.id && inMoney));
  const percent = areaPercent(state, area.id, today);

  return (
    <Grid className="lg:grid-cols-5">
      <div className="flex min-w-0 flex-col gap-5 lg:col-span-3">
        <Card title="Metas da área" subtitle={goals.length ? `${percent}% do caminho, na média` : "Comece com uma meta que dê para medir"}>
          {goals.map((g) => <GoalRow key={g.id} goal={g} />)}
          <GoalForm area={area.id} />
        </Card>
        <Card title="Próximos passos" ask={areaTopic(area)}>
          {tasks.map((t) => (
            <div key={t.id} className="flex gap-4">
              <span className="w-20 shrink-0 text-sm text-[var(--mute)]">{t.date === today ? "hoje" : `${weekdayShort(t.date)} ${Number(t.date.slice(8))}`} {t.time}</span>
              <span className="min-w-0 break-words text-[var(--ink)]">{t.title}</span>
            </div>
          ))}
          {!tasks.length && <p className="text-sm text-[var(--mute)]">Nenhuma tarefa futura nesta área.</p>}
          {state.tips[`area-${area.id}`] && <Tip id={`area-${area.id}`} />}
          <Button onClick={() => go("semana")}>Abrir a semana</Button>
        </Card>
      </div>
      <div className="flex min-w-0 flex-col gap-5 lg:col-span-2">
        {goals.length > 0 && <GoalMovers goals={goals} area={area} />}
        {sources.map((x) => <IncomeCard key={x.id} source={x} month={today.slice(0, 7)} />)}
        {saving && <SavingCard />}
        {area.id === "dinheiro" && inMoney && (
          <Card title="Gastos pessoais do mês" aside={<Button onClick={() => go("dinheiro")}>Abrir</Button>}>
            <Big value={money(month.spent)} />
            <SpendMeter spent={month.spent} limit={state.targets.spend} />
          </Card>
        )}
      </div>
    </Grid>
  );
}

function AreaDialog({ area, onClose }) {
  const { state, update, go } = usePlannerContext();
  const goals = area ? state.goals.filter((g) => g.area === area.id).length : 0;
  const rest = area ? state.areas.filter((a) => a.id !== area.id) : [];
  const id = useRef(area?.id ?? `a-${newId()}`).current;
  const save = ({ name, icon, color }) => {
    update((s) => ({ ...s, areas: area ? s.areas.map((a) => (a.id === id ? { ...a, name, icon, color } : a)) : [...s.areas, { id, name, icon, color }] }));
    if (!area) go("metas", id);
  };
  const move = (x) => (x.area === id ? { ...x, area: rest[0].id } : x);
  const remove = () => {
    update((s) => ({ ...s, areas: s.areas.filter((a) => a.id !== id), tasks: s.tasks.map(move), habits: s.habits.map(move) }));
    go("metas");
  };
  return (
    <ItemDialog title={area ? `Editar ${area.label}` : "Nova aba de metas"}
      subtitle={goals ? `Mudar o nome mantém as metas. Para excluir a aba, antes mova ou exclua ${goals === 1 ? "a meta dela" : `as ${goals} metas dela`}.` : "Exemplos: Família, Viagens, Saúde mental."}
      item={area ? state.areas.find((a) => a.id === area.id) : { name: "", icon: "Star", color: Object.keys(COLORS)[state.areas.length % 10] }}
      taken={state.areas.map((a) => a.name)} onSave={save} onDelete={area && !goals && rest.length > 0 && remove} deleteLabel="Excluir aba" onClose={onClose}
      fields={(draft, change) => <ColorPicker value={draft.color} onPick={(color) => change({ color })} />} />
  );
}

function GoalsView() {
  const { state, today, area, go } = usePlannerContext();
  const [dialog, setDialog] = useState(null);
  const areas = areasOf(state);
  const selected = areas.find((a) => a.id === area);
  const active = areas.filter((a) => state.goals.some((g) => g.area === a.id));
  const average = active.length ? Math.round(sum(active.map((a) => areaPercent(state, a.id, today))) / active.length) : 0;
  return (
    <>
      <PageTitle title={selected ? selected.label : `Minhas metas de ${YEAR}`}
        subtitle={selected ? "" : `${plural(state.goals.length, "meta", "metas")} em ${plural(active.length, "área", "áreas")}, ${average}% do caminho feito`}>
        {selected && <Button onClick={() => setDialog(selected)}><Pencil className="h-4 w-4" aria-hidden="true" /> Editar aba</Button>}
      </PageTitle>
      <div className="mb-6 flex flex-wrap gap-2">
        {[{ id: null, label: "Todas" }, ...areas].map((a) => (
          <button key={a.id ?? "todas"} type="button" aria-pressed={area === a.id} onClick={() => go("metas", a.id)}
            className={`flex min-h-11 cursor-pointer items-center gap-2 rounded-full px-4 text-sm font-semibold transition-colors ${area === a.id ? "bg-[var(--ink)] text-[var(--bg)]" : "bg-[var(--card)] text-[var(--ink)] hover:bg-[var(--line)]"} ${ring}`}>
            {a.color && <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: a.color }} />}
            {a.label}
          </button>
        ))}
        <Button kind="ghost" onClick={() => setDialog({})}><Plus className="h-4 w-4" aria-hidden="true" /> Nova aba</Button>
      </div>
      {dialog && <AreaDialog area={dialog.id ? dialog : null} onClose={() => setDialog(null)} />}
      {selected ? <AreaPanel key={selected.id} area={selected} /> : (
        <Grid className="items-start lg:grid-cols-2 2xl:grid-cols-3">{areas.map((a) => <AreaCard key={a.id} area={a} />)}</Grid>
      )}
    </>
  );
}

/* ========================================================================== */
/* 9. Semana e mês                                                            */
/* ========================================================================== */

function WeekView() {
  const { state, today, setDate, go } = usePlannerContext();
  const [anchor, setAnchor] = useState(today);
  const week = weekOf(anchor);
  const tasks = state.tasks.filter((t) => t.date >= week[0] && t.date <= week[6]);
  const label = `${format(week[0], { day: "numeric", month: "short" })} a ${format(week[6], { day: "numeric", month: "short" })}`.replaceAll(".", "");
  return (
    <>
      <PageTitle title="Semana" subtitle={`${tasks.filter((t) => t.done).length} de ${plural(tasks.length, "tarefa feita", "tarefas feitas")}`}>
        <div className="flex flex-wrap items-center gap-2">
          <Stepper label={label} onPrevious={() => setAnchor(addDays(anchor, -7))} onNext={() => setAnchor(addDays(anchor, 7))} />
          <AskButton topic={{ title: "Semana", tip: "week", tasks: true, question: "Monte o que falta na minha semana com base nas minhas metas e na agenda." }} />
        </div>
      </PageTitle>
      {state.tips.week && <div className="mb-5"><Tip id="week" /></div>}
      <Grid className="items-start sm:grid-cols-2 xl:grid-cols-4">
        {week.map((key) => {
          const score = dayScore(state, key);
          return (
            <section key={key} className={`min-w-0 rounded-3xl bg-[var(--card)] p-4 ${key === today ? "ring-2 ring-[var(--ok)]" : ""}`}>
              <button type="button" disabled={key > today} onClick={() => { setDate(key); go("hoje"); }}
                className={`mb-3 w-full rounded-xl text-left enabled:cursor-pointer ${ring}`} aria-label={`Abrir ${format(key, { weekday: "long", day: "numeric", month: "long" })}`}>
                <span className="flex items-baseline justify-between">
                  <span className="text-sm text-[var(--mute)] first-letter:uppercase">{key === today ? "hoje" : weekdayShort(key)}</span>
                  <span className={`text-2xl leading-none text-[var(--ink)] ${display}`}>{Number(key.slice(8))}</span>
                </span>
                <span className="mt-2 flex gap-1" aria-hidden="true">
                  {habitsOn(state, key).map((h) => (
                    <span key={h.id} className="h-2 flex-1 rounded-full" style={{ backgroundColor: h.done(dayOf(state, key), state.targets) ? h.color : "var(--line)" }} />
                  ))}
                </span>
                <span className="mt-1.5 block text-xs text-[var(--mute)]">{key > today ? "ainda não chegou" : `${score.done} de ${score.total} hábitos`}</span>
              </button>
              <TaskList date={key} compact />
            </section>
          );
        })}
      </Grid>
    </>
  );
}

function MonthView() {
  const { state, today, setDate, go } = usePlannerContext();
  const [month, setMonth] = useState(today.slice(0, 7));
  const all = monthDays(month);
  const stats = monthStats(state, month, today);
  const offset = (toDate(all[0]).getDay() + 6) % 7;
  const open = (key) => { setDate(key); go("hoje"); };
  const history = monthHistory(state, month, today);
  const previous = history.find((m) => m.month === addMonths(month, -1));
  const change = (now, before) => {
    const diff = now - before;
    return diff ? `${diff > 0 ? "+" : "−"}${Math.abs(diff)}` : "igual";
  };
  return (
    <>
      <PageTitle title="Consistência" subtitle="Cada quadrado colorido é um dia cumprido">
        <Stepper label={monthName(month)} onPrevious={() => setMonth(addMonths(month, -1))} onNext={() => setMonth(addMonths(month, 1))} />
      </PageTitle>
      <Grid className="items-start xl:grid-cols-5">
        <Card className="xl:col-span-3" title="Hábito por hábito"
          ask={{ title: "Consistência do mês", tip: "month", question: "Que padrão você vê nos meus hábitos e qual ajuste traria mais resultado?" }}>
          <div className="grid grid-cols-2 gap-5">
            <Stat value={`${stats.average}%`} label="consistência média" />
            <Stat value={`${stats.strong}/${stats.elapsed.length}`} label="dias acima de 80%" />
          </div>
          <div className="flex flex-col gap-4">
            {stats.habits.map((h) => (
              <div key={h.id}>
                <div className="mb-1.5 flex justify-between text-sm"><span className="font-medium text-[var(--ink)]">{h.label}</span><span className="text-[var(--mute)]">{h.percent}%</span></div>
                <div className="grid gap-[3px]" style={{ gridTemplateColumns: `repeat(${all.length}, minmax(0, 1fr))` }} role="img" aria-label={`${h.count} dias cumpridos`}>
                  {all.map((key) => (
                    <span key={key} title={`Dia ${Number(key.slice(8))}`} className="h-6 rounded-[30%]"
                      style={{ backgroundColor: h.done(dayOf(state, key), state.targets) ? h.color : key > today ? "var(--wash)" : "var(--line)" }} />
                  ))}
                </div>
              </div>
            ))}
          </div>
          {state.tips.month && <Tip id="month" />}
        </Card>
        <div className="flex min-w-0 flex-col gap-5 xl:col-span-2">
        <Card title="O mês inteiro" subtitle="Quanto mais cheio, mais hábitos cumpridos. Toque para editar.">
          <div className="grid grid-cols-7 gap-1.5 text-center">
            {WEEK_LETTERS.map((letter, i) => <span key={i} className="pb-1 text-xs text-[var(--mute)]">{letter}</span>)}
            {Array.from({ length: offset }, (_, i) => <span key={`v${i}`} />)}
            {all.map((key) => {
              const score = dayScore(state, key);
              return (
                <button key={key} type="button" disabled={key > today} onClick={() => open(key)} aria-label={`Dia ${Number(key.slice(8))}: ${score.done} de ${score.total} hábitos`}
                  className={`relative aspect-square overflow-hidden rounded-xl bg-[var(--wash)] text-sm font-medium enabled:cursor-pointer enabled:hover:ring-2 enabled:hover:ring-[var(--edge)] disabled:text-[var(--mute)] ${key === today ? "ring-2 ring-[var(--hi)]" : ""} ${ring}`}>
                  <span className="absolute inset-x-0 bottom-0 bg-[color-mix(in_srgb,var(--ok)_26%,transparent)]" style={{ height: `${score.percent}%` }} />
                  <span className="relative">
                    {Number(key.slice(8))}
                    {key <= today && <span className="block text-[11px] leading-none font-medium">{Math.round(score.percent)}%</span>}
                  </span>
                </button>
              );
            })}
          </div>
        </Card>
        <Card title="Comparar meses" subtitle="Consistência média">
          {history.map((m) => (
            <button key={m.month} type="button" aria-pressed={m.month === month} onClick={() => setMonth(m.month)} className={`cursor-pointer rounded-xl py-1 text-left ${ring}`}>
              <span className="mb-1.5 flex justify-between text-sm"><span className={m.month === month ? "font-semibold text-[var(--ink)]" : "text-[var(--ink)]"}>{monthName(m.month)}</span><span className="text-[var(--mute)]">{m.average}%</span></span>
              <Bar percent={m.average} label={monthName(m.month)} color={m.month === month ? "var(--ok)" : "var(--edge)"} thin />
            </button>
          ))}
          {previous && stats.elapsed.length >= 7 ? (
            <div>
              <p className="mb-2 text-sm text-[var(--mute)]">Mudança em relação a {format(`${previous.month}-01`, { month: "long" })}, em pontos</p>
              <dl className="grid grid-cols-2 gap-x-6 gap-y-1.5 text-sm">
                {stats.habits.map((h) => {
                  const before = previous.habits.find((x) => x.id === h.id);
                  const text = before ? change(h.percent, before.percent) : "novo";
                  return <div key={h.id} className="flex justify-between gap-2"><dt className="text-[var(--ink)]">{h.label}</dt><dd className={`tabular-nums ${text.startsWith("+") ? "font-semibold text-[var(--ok)]" : "text-[var(--mute)]"}`}>{text}</dd></div>;
                })}
              </dl>
            </div>
          ) : <p className="text-sm text-[var(--mute)]">A mudança por hábito aparece a partir do 7º dia do mês, se houver registros no mês anterior.</p>}
        </Card>
        </div>
      </Grid>
    </>
  );
}

/* ========================================================================== */
/* 10. Dinheiro e revisão                                                     */
/* ========================================================================== */

function SpendMeter({ spent, limit }) {
  const over = limit > 0 && spent > limit;
  return (
    <div className="flex flex-col gap-2">
      <Bar percent={percentOf(spent, limit)} label="Gasto em relação ao limite" color={over ? "#ef4444" : "var(--ok)"} />
      <p role="status" className={`flex items-start gap-2 text-sm ${over ? "text-[var(--warn)]" : "text-[var(--mute)]"}`}>
        {over && <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />}
        {limit <= 0 ? "Defina um limite de gastos em “Ajustes”."
          : over ? `Você passou do limite em ${money(spent - limit)}.` : `Saíram ${money(spent)} de ${money(limit)}. Restam ${money(limit - spent)}.`}
      </p>
    </div>
  );
}

/** Ícone de um card da tela Dinheiro, com a troca salva em "icons". */
function useCardIcon() {
  const { state, update } = usePlannerContext();
  return (key, initial) => ({
    icon: iconOf(state.icons[key] ?? initial),
    onPickIcon: (name) => update((s) => ({ ...s, icons: { ...s.icons, [key]: name } })),
  });
}

/** Gasto acumulado no mês contra o ritmo que cabe no limite. */
function SpendCard({ month }) {
  const cardIcon = useCardIcon();
  const { state, today } = usePlannerContext();
  const [picked, setPicked] = useState(null);
  const m = moneyOf(state, month);
  const limit = state.targets.spend;
  const days = monthDays(month);
  const elapsed = days.filter((k) => k <= today);
  const totals = elapsed.map((k) => sum(m.entries.filter((e) => e.type === "out" && e.origin === "pessoal" && e.date <= k).map((e) => e.amount)));
  const scale = Math.max(limit, m.spent, 1);
  const x = (i) => ((i + 1) / days.length) * 100;
  const y = (v) => 100 - (v / scale) * 100;
  const at = Math.min(picked ?? elapsed.length - 1, elapsed.length - 1);
  const expected = (limit * (at + 1)) / days.length;
  const gap = expected - (totals[at] ?? 0);
  const over = limit > 0 && m.spent > limit;
  const color = over ? "var(--warn)" : areaOf(state, "dinheiro").color;
  const move = (e) => {
    const box = e.currentTarget.getBoundingClientRect();
    setPicked(Math.max(0, Math.min(elapsed.length - 1, Math.round(((e.clientX - box.left) / box.width) * days.length) - 1)));
  };
  return (
    <Card {...cardIcon("spend", "Wallet")} title="Gastos pessoais" subtitle={limit > 0 ? `Limite do mês: ${money(limit)}` : "Sem limite definido"}>
      <Big value={money(limit > 0 ? Math.abs(limit - m.spent) : m.spent)}>{limit <= 0 ? "gastos no mês" : over ? "acima do limite" : "ainda pode gastar"}</Big>
      {over && <p role="status" className="flex items-start gap-2 text-sm text-[var(--warn)]"><AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />Você passou do limite em {money(m.spent - limit)}.</p>}
      {limit > 0 && elapsed.length > 0 && (
        <div className="flex flex-1 flex-col">
          <div className="relative min-h-32 flex-1 touch-pan-y" onPointerMove={move} onPointerLeave={() => setPicked(null)}
            role="img" aria-label={`Saíram ${money(m.spent)} de ${money(limit)} até o dia ${elapsed.length}`}>
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden="true">
              <line x1="0" y1="100" x2="100" y2={y(limit)} stroke="var(--edge)" strokeWidth="1.5" strokeDasharray="5 5" vectorEffect="non-scaling-stroke" />
              <polygon points={`0,100 ${totals.map((v, i) => `${x(i)},${y(v)}`).join(" ")} ${x(totals.length - 1)},100`} fill={color} opacity=".12" />
              <polyline points={`0,100 ${totals.map((v, i) => `${x(i)},${y(v)}`).join(" ")}`} fill="none" stroke={color} strokeWidth="2.5" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
            </svg>
            <span aria-hidden="true" className="absolute h-3 w-3 -translate-1/2 rounded-full border-2 border-[var(--card)]" style={{ left: `${x(at)}%`, top: `${y(totals[at])}%`, backgroundColor: color }} />
          </div>
          <p className="mt-3 text-sm text-[var(--mute)]">
            Dia {at + 1}: saíram <strong className="text-[var(--ink)]">{money(totals[at])}</strong>, {money(Math.abs(gap))} {gap >= 0 ? "abaixo" : "acima"} do ritmo tracejado.
          </p>
        </div>
      )}
    </Card>
  );
}

function SavingCard({ className = "" }) {
  const cardIcon = useCardIcon();
  const { state, update, today } = usePlannerContext();
  const { saveStart, save: target } = state.targets;
  const plan = savingPlan(state, today);
  const [draft, setDraft] = useState("");
  const [editing, setEditing] = useState(false);
  const setTarget = (key) => (value) => update((s) => setSaving(s, { [key]: value }));
  const save = (value) => update((s) => ({
    ...s, money: [...s.money, { id: newId(), date: today, type: "save", origin: "pessoal", bank: "", category: s.categories.save[0].name, note: "Guardado", amount: value }],
  }));
  const submit = (e) => {
    e.preventDefault();
    if (!(Number(draft) > 0)) return;
    save(Number(draft));
    setDraft("");
  };
  return (
    <Card {...cardIcon("saving", "PiggyBank")} title={saveStart ? `Chegar a ${money(target)} guardados` : `Guardar ${money(target)} em ${YEAR}`} className={className}
      aside={<IconButton icon={Pencil} label="Editar partida e meta da reserva" onClick={() => setEditing(true)} className="-my-2 -mr-2" />}>
      <Big value={money(plan.have)}>{plan.percent}% do caminho</Big>
      <Bar percent={plan.percent} label="Dinheiro guardado" color={areaOf(state, "dinheiro").color} />
      <dl className="flex justify-between gap-4 text-sm">
        <div><dt className="text-[var(--mute)]">Partida</dt><dd className="text-[var(--ink)]">{money(saveStart)}</dd></div>
        <div className="text-right"><dt className="text-[var(--mute)]">Meta</dt><dd className="text-[var(--ink)]">{money(target)}</dd></div>
      </dl>
      {editing && (
        <Modal title="Sua reserva" subtitle="Onde estou é a partida mais o que você lançar em “Guardei”." onClose={() => setEditing(false)}>
          <Field label="Ponto de partida (R$)"><NumberInput value={saveStart} onChange={setTarget("saveStart")} /></Field>
          <p className="text-sm text-[var(--mute)]">Onde estou: <strong className="text-[var(--ink)]">{money(plan.have)}</strong></p>
          <Field label="Onde quero chegar (R$)"><NumberInput value={target} onChange={setTarget("save")} /></Field>
          <Button kind="main" onClick={() => setEditing(false)}>Pronto</Button>
        </Modal>
      )}
      <p className="text-[var(--ink)]">
        {plan.left ? <>Para bater a meta: <strong className="text-[var(--ink)]">{money(plan.perMonth)}</strong> por mês, {plan.months ? `em ${plural(plan.months, "mês", "meses")}` : "ainda faltando"}.</> : "Meta batida."}
      </p>
      <form onSubmit={submit} className="flex gap-2">
        <input type="number" min="0.01" step="0.01" inputMode="decimal" aria-label="Quanto guardou hoje, em reais" placeholder="Quanto guardou?" value={draft} onChange={(e) => setDraft(e.target.value)} className={inputClass} />
        <Button kind="main" type="submit">Guardar</Button>
      </form>
      <div className="flex flex-wrap gap-2">{[100, 250, 500].map((v) => <Button key={v} onClick={() => save(v)}>+ R$ {v}</Button>)}</div>
    </Card>
  );
}

function SourceDialog({ source, onClose }) {
  const { state, update } = usePlannerContext();
  const used = source && state.money.some((m) => m.origin === source.id);
  const save = (item) => update((s) => ({
    ...s, sources: source ? s.sources.map((x) => (x.id === source.id ? { ...x, ...item } : x)) : [...s.sources, { ...item, id: newId(), archived: false }],
  }));
  return (
    <ItemDialog title={source ? `Editar ${source.name}` : "Nova fonte de faturamento"}
      subtitle={used ? "Se você excluir, os lançamentos dela continuam no histórico." : "Uma empresa, um cliente fixo, um aluguel recebido."}
      item={source ?? { name: "", icon: "Store", color: Object.keys(COLORS)[state.sources.length % 10], target: 0 }}
      taken={["Pessoal", ...state.sources.map((x) => x.name)]} onSave={save} deleteLabel="Excluir fonte"
      onDelete={source && (() => update(removeFrom("sources", "origin", source.id)))} onClose={onClose}
      fields={(draft, change) => (
        <>
          <Field label="Meta de faturamento por mês (R$)"><NumberInput value={draft.target} onChange={(target) => change({ target })} /></Field>
          <ColorPicker value={draft.color} onPick={(color) => change({ color })} />
        </>
      )} />
  );
}

function CategoryDialog({ type, category, onSaved, onClose }) {
  const { state, update } = usePlannerContext();
  const names = state.categories[type].map((c) => c.name);
  const listed = category && names.includes(category.name);
  return (
    <ItemDialog title={category ? `Editar ${category.name}` : "Nova categoria"}
      subtitle={{ out: "Aparece nos lançamentos de saída.", in: "Aparece nos lançamentos de entrada.", save: "Aparece no que você guarda." }[type]}
      item={category ?? { name: "", icon: "Star" }} taken={names} onClose={onClose}
      onSave={(item) => { update(saveCategory(type, listed ? category.name : null, item)); onSaved?.(item.name); }}
      onDelete={listed && names.length > 1 && (() => update(removeCategory(type, category.name)))} deleteLabel="Excluir categoria" />
  );
}

function BankDialog({ bank, onSaved, onClose }) {
  const { state, update } = usePlannerContext();
  const save = (item) => {
    const id = bank?.id ?? newId();
    update((s) => ({ ...s, banks: bank ? s.banks.map((b) => (b.id === id ? { ...b, ...item } : b)) : [...s.banks, { ...item, id, archived: false }] }));
    onSaved?.(id);
  };
  return (
    <ItemDialog title={bank ? `Editar ${bank.name}` : "Novo banco"} subtitle="Só o nome. Não coloque número de conta nem senha."
      item={bank ?? { name: "", icon: "Landmark" }} taken={state.banks.filter((b) => !b.archived).map((b) => b.name)} onSave={save} onClose={onClose}
      onDelete={bank && (() => update(removeFrom("banks", "bank", bank.id)))} deleteLabel="Excluir banco" />
  );
}

function IncomeCard({ source, month }) {
  const { state, update, today } = usePlannerContext();
  const [editing, setEditing] = useState(false);
  const now = moneyOf(state, month).source(source.id);
  const before = moneyOf(state, addMonths(month, -1)).source(source.id);
  const length = monthDays(month).length;
  const current = month === today.slice(0, 7);
  const projection = current ? (now.income / Number(today.slice(8))) * length : now.income;
  const year = sum(state.money.filter((m) => m.type === "in" && m.origin === source.id && m.date.startsWith(month.slice(0, 4))).map((m) => m.amount));
  return (
    <Card icon={iconOf(source.icon)} color={source.color} title={`Faturamento ${source.name}`} subtitle={source.target ? `Meta do mês: ${money(source.target)}` : "Sem meta definida"}
      onPickIcon={(icon) => update((s) => ({ ...s, sources: s.sources.map((x) => (x.id === source.id ? { ...x, icon } : x)) }))}
      aside={<IconButton icon={Pencil} label={`Editar ou excluir ${source.name}`} onClick={() => setEditing(true)} className="-my-2 -mr-2" />}>
      <Big value={money(now.income)}>{source.target > 0 && `${Math.round(percentOf(now.income, source.target))}% da meta`}</Big>
      <Bar percent={percentOf(now.income, source.target)} label={`Meta de faturamento ${source.name}`} color={source.color} />
      <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
        {[[current ? "No ritmo atual" : "Fechou em", projection], ["Mês anterior", before.income], ["Resultado do mês", now.income - now.spent], [`Em ${month.slice(0, 4)}`, year]].map(([label, value]) => (
          <div key={label}><dt className="text-[var(--mute)]">{label}</dt><dd className="font-semibold text-[var(--ink)]">{money(value)}</dd></div>
        ))}
      </dl>
      {editing && <SourceDialog source={source} onClose={() => setEditing(false)} />}
    </Card>
  );
}

const NEW = "__novo";

/** Serve para lançar e para corrigir: com "entry", altera o lançamento existente. */
function MoneyForm({ month, entry, onDone }) {
  const { state, update, today } = usePlannerContext();
  const defaultDate = today.startsWith(month) ? today : `${month}-01`;
  const [draft, setDraft] = useState(() => entry ?? { type: "out", origin: "pessoal", bank: "", amount: "", category: state.categories.out[0].name, note: "", date: defaultDate });
  const [creating, setCreating] = useState(null);
  const set = (field) => (e) => setDraft({ ...draft, [field]: e.target.value });
  const choose = (field) => (e) => (e.target.value === NEW ? setCreating(field) : set(field)(e));
  const setType = (type) => type !== draft.type && setDraft({ ...draft, type, category: state.categories[type][0].name, origin: type === "save" ? "pessoal" : draft.origin });

  // O valor atual aparece na lista mesmo que a fonte, a categoria ou o banco já tenham sido excluídos.
  const categories = state.categories[draft.type].map((c) => c.name);
  if (!categories.includes(draft.category)) categories.push(draft.category);
  const origins = ["pessoal", ...activeSources(state).map((x) => x.id)];
  if (!origins.includes(draft.origin)) origins.push(draft.origin);
  const banks = state.banks.filter((b) => !b.archived || b.id === draft.bank);

  const submit = (e) => {
    e.preventDefault();
    if (!(Number(draft.amount) > 0) || !isDateKey(draft.date)) return;
    const saved = { ...draft, amount: Number(draft.amount), note: draft.note.trim() };
    if (entry) {
      update((s) => ({ ...s, money: s.money.map((m) => (m.id === entry.id ? saved : m)) }));
      onDone();
      return;
    }
    update((s) => ({ ...s, money: [...s.money, { ...saved, id: newId() }] }));
    setDraft({ ...draft, amount: "", note: "" });
  };
  return (
    <>
      <form onSubmit={submit} className="flex flex-col gap-3">
        <div className="grid grid-cols-3 gap-2">
          {Object.entries(ENTRY_TYPES).map(([type, label]) => (
            <button key={type} type="button" aria-pressed={draft.type === type} onClick={() => setType(type)}
              className={`min-h-11 cursor-pointer rounded-xl text-sm font-semibold ${draft.type === type ? "bg-[var(--ink)] text-[var(--bg)]" : "bg-[var(--wash)] text-[var(--ink)] hover:bg-[var(--line)]"} ${ring}`}>{label}</button>
          ))}
        </div>
        <Field label="Valor (R$)"><input required type="number" min="0.01" step="0.01" inputMode="decimal" value={draft.amount} onChange={set("amount")} placeholder="0,00" className={inputClass} /></Field>
        <Field label="Categoria">
          <select value={draft.category} onChange={choose("category")} className={inputClass}>
            {categories.map((c) => <option key={c} value={c}>{c}</option>)}
            <option value={NEW}>+ Nova categoria…</option>
          </select>
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="De quem">
            <select disabled={draft.type === "save"} value={draft.origin} onChange={set("origin")} className={`${inputClass} disabled:opacity-50`}>
              {origins.map((id) => <option key={id} value={id}>{originName(state, id)}</option>)}
            </select>
          </Field>
          <Field label="Banco">
            <select value={banks.some((b) => b.id === draft.bank) ? draft.bank : ""} onChange={choose("bank")} className={inputClass}>
              <option value="">Não informar</option>
              {banks.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
              <option value={NEW}>+ Novo banco…</option>
            </select>
          </Field>
        </div>
        <Field label="Descrição (opcional)"><input value={draft.note} onChange={set("note")} className={inputClass} /></Field>
        <Field label="Data"><input required type="date" value={draft.date} onChange={set("date")} className={inputClass} /></Field>
        <Button kind="main" type="submit">{entry ? "Salvar correção" : "Lançar"}</Button>
      </form>
      {creating === "category" && <CategoryDialog type={draft.type} onSaved={(category) => setDraft((d) => ({ ...d, category }))} onClose={() => setCreating(null)} />}
      {creating === "bank" && <BankDialog onSaved={(bank) => setDraft((d) => ({ ...d, bank }))} onClose={() => setCreating(null)} />}
    </>
  );
}

function CategoryManager({ onClose }) {
  const { state } = usePlannerContext();
  const [open, setOpen] = useState(null);
  return (
    <Modal title="Categorias" subtitle="Toque em uma para renomear, trocar o ícone ou excluir." onClose={onClose}>
      {[["out", "Saídas"], ["in", "Entradas"], ["save", "Guardado"]].map(([type, label]) => (
        <section key={type}>
          <h3 className="mb-2 text-sm text-[var(--mute)]">{label}</h3>
          <div className="flex flex-wrap gap-2">
            {state.categories[type].map((category) => {
              const Icon = iconOf(category.icon);
              return <Button key={category.name} onClick={() => setOpen({ type, category })}><Icon className="h-4 w-4" aria-hidden="true" /> {category.name}</Button>;
            })}
            <Button aria-label={`Nova categoria em ${label}`} onClick={() => setOpen({ type })}><Plus className="h-4 w-4" aria-hidden="true" /> Nova</Button>
          </div>
        </section>
      ))}
      {open && <CategoryDialog {...open} onClose={() => setOpen(null)} />}
    </Modal>
  );
}

function BanksCard({ entries, className }) {
  const { state } = usePlannerContext();
  const cardIcon = useCardIcon();
  const [open, setOpen] = useState(null);
  const total = (id, type) => sum(entries.filter((m) => m.bank === id && m.type === type).map((m) => m.amount));
  const banks = state.banks.filter((b) => !b.archived || entries.some((m) => m.bank === b.id));
  return (
    <Card {...cardIcon("banks", "Landmark")} title="Bancos" subtitle="Movimento lançado no mês" className={className}>
      {banks.map((b) => {
        const Icon = iconOf(b.icon);
        const saved = total(b.id, "save");
        return (
          <div key={b.id} className="flex items-center gap-3">
            <Icon className="h-5 w-5 shrink-0 text-[var(--mute)]" aria-hidden="true" />
            <div className="min-w-0 flex-1">
              <p className="break-words text-[var(--ink)]">{b.name}</p>
              <p className="text-sm text-[var(--mute)]">entrou {money(total(b.id, "in"))}, saiu {money(total(b.id, "out"))}{saved > 0 && `, guardado ${money(saved)}`}</p>
            </div>
            {!b.archived && <IconButton icon={Pencil} label={`Editar ou excluir ${b.name}`} onClick={() => setOpen({ bank: b })} />}
          </div>
        );
      })}
      {!banks.length && <p className="text-sm text-[var(--mute)]">Cadastre os bancos que você usa para separar os lançamentos.</p>}
      <Button className="mt-auto" onClick={() => setOpen({})}><Plus className="h-4 w-4" aria-hidden="true" /> Adicionar banco</Button>
      {open && <BankDialog {...open} onClose={() => setOpen(null)} />}
    </Card>
  );
}

function EntriesCard({ entries, month, className }) {
  const { state, update } = usePlannerContext();
  const cardIcon = useCardIcon();
  const [editing, setEditing] = useState(null);
  const sign = { in: "+", out: "−", save: "" };
  return (
    <Card {...cardIcon("entries", "FileText")} title="Lançamentos" subtitle={`${number(entries.length)} no mês`} className={className}>
      <div className="-mr-2 max-h-[32rem] overflow-y-auto">
        {[...entries].sort((a, b) => (a.date < b.date ? 1 : -1)).map((e) => {
          const label = e.note || e.category;
          return (
            <div key={e.id} className="flex items-center gap-2 py-1 sm:gap-3">
              <span className="w-6 shrink-0 text-sm text-[var(--mute)]">{e.date.slice(8)}</span>
              <span className="min-w-0 flex-1">
                <span className="block break-words text-[var(--ink)]">{label}</span>
                <span className="block text-sm text-[var(--mute)]">{[originName(state, e.origin), e.category, bankName(state, e.bank)].filter(Boolean).join(", ")}</span>
                <span className={`block text-sm sm:hidden ${e.type === "in" ? "font-semibold text-[var(--ok)]" : "text-[var(--ink)]"}`}>{sign[e.type]}{money(e.amount)}</span>
              </span>
              <span className={`hidden text-sm sm:block ${e.type === "in" ? "font-semibold text-[var(--ok)]" : "text-[var(--ink)]"}`}>{sign[e.type]}{money(e.amount)}</span>
              <span className="flex shrink-0">
                <IconButton icon={Pencil} label={`Editar ${label}`} onClick={() => setEditing(e)} />
                <IconButton icon={Trash2} label={`Excluir ${label}`} onClick={() => update((s) => ({ ...s, money: s.money.filter((x) => x.id !== e.id) }))} />
              </span>
            </div>
          );
        })}
        {!entries.length && <p className="text-sm text-[var(--mute)]">Nenhum lançamento neste mês.</p>}
      </div>
      {editing && (
        <Modal title="Corrigir lançamento" onClose={() => setEditing(null)}>
          <MoneyForm month={month} entry={editing} onDone={() => setEditing(null)} />
        </Modal>
      )}
    </Card>
  );
}

function MoneyView() {
  const { state, update, today } = usePlannerContext();
  const cardIcon = useCardIcon();
  const [month, setMonth] = useState(today.slice(0, 7));
  const [dialog, setDialog] = useState(null);
  const m = moneyOf(state, month);
  const outs = m.entries.filter((e) => e.type === "out");
  const totalOut = sum(outs.map((e) => e.amount));
  const categories = Object.entries(outs.reduce((all, e) => ({ ...all, [e.category]: (all[e.category] ?? 0) + e.amount }), {})).sort((a, b) => b[1] - a[1]);
  const year = month.slice(0, 4);
  const saved = Array.from({ length: 12 }, (_, i) => `${year}-${pad(i + 1)}`).map((k) => ({ month: k, value: moneyOf(state, k).saved }));
  const goal = Math.max(0, state.targets.save - state.targets.saveStart) / 12;
  const scale = Math.max(1, goal, ...saved.map((x) => x.value));
  const removed = state.sources.filter((x) => x.archived);
  return (
    <>
      <PageTitle title="Dinheiro" subtitle="O que entra, o que você gasta e o que fica guardado">
        <Stepper label={monthName(month)} onPrevious={() => setMonth(addMonths(month, -1))} onNext={() => setMonth(addMonths(month, 1))} />
      </PageTitle>
      <Grid className="md:grid-cols-2">
        <SpendCard month={month} />
        <SavingCard />
      </Grid>

      <Section title="Fontes de faturamento">
        <Button onClick={() => setDialog("source")}><Plus className="h-4 w-4" aria-hidden="true" /> Adicionar fonte</Button>
      </Section>
      <Grid className="md:grid-cols-2 md:[&>*:last-child:nth-child(odd)]:col-span-2">
        {activeSources(state).map((x) => <IncomeCard key={x.id} source={x} month={month} />)}
      </Grid>
      {removed.length > 0 && (
        <p className="mt-4 flex flex-wrap items-center gap-2 text-sm text-[var(--mute)]">
          Excluídas, com histórico guardado:
          {removed.map((x) => (
            <Button key={x.id} onClick={() => update((s) => ({ ...s, sources: s.sources.map((y) => (y.id === x.id ? { ...y, archived: false } : y)) }))}>
              <Undo2 className="h-4 w-4" aria-hidden="true" /> Restaurar {x.name}
            </Button>
          ))}
        </p>
      )}

      <Section title="Movimento do mês" />
      <Grid className="md:grid-cols-2 xl:grid-cols-6">
        <Card {...cardIcon("new", "Plus")} title="Novo lançamento" className="xl:col-span-2"><MoneyForm key={month} month={month} /></Card>
        <EntriesCard entries={m.entries} month={month} className="xl:col-span-4" />
        <Card {...cardIcon("where", "BarChart3")} title="Para onde foi" className="xl:col-span-2" ask={{ title: "Dinheiro", tip: "money", question: "Onde posso cortar gastos este mês sem travar as empresas?" }}>
          {categories.map(([name, value]) => {
            const category = state.categories.out.find((c) => c.name === name);
            const Icon = iconOf(category?.icon);
            return (
              <div key={name}>
                <div className="mb-1.5 flex justify-between gap-3 text-sm">
                  <span className="flex min-w-0 items-center gap-2 text-[var(--ink)]"><Icon className="h-4 w-4 shrink-0 text-[var(--mute)]" aria-hidden="true" /><span className="min-w-0 break-words">{name}</span></span>
                  <span className="shrink-0 text-[var(--mute)]">{money(value)}</span>
                </div>
                <Bar percent={percentOf(value, totalOut)} label={name} color={areaOf(state, "dinheiro").color} thin />
              </div>
            );
          })}
          {!categories.length && <p className="text-sm text-[var(--mute)]">Nenhum gasto lançado neste mês.</p>}
          {state.tips.money && <Tip id="money" />}
          <Button className="mt-auto" onClick={() => setDialog("categories")}><Pencil className="h-4 w-4" aria-hidden="true" /> Editar categorias e ícones</Button>
        </Card>
        <div className="flex min-w-0 flex-col gap-5 xl:col-span-4">
        <Card {...cardIcon("savedChart", "BarChart3")} title={`Guardado em ${year}, mês a mês`} subtitle={`Linha: ${money(goal)} por mês`}>
          <div className="mt-auto">
            <div className="relative grid h-40 grid-cols-12 items-end gap-1.5">
              {saved.map((x) => (
                <motion.div key={x.month} title={`${monthName(x.month)}: ${money(x.value)}`} className="min-h-0.5 rounded-sm" initial={{ height: 0 }} animate={{ height: `${(x.value / scale) * 100}%` }}
                  style={{ backgroundColor: x.value >= goal && x.value > 0 ? areaOf(state, "dinheiro").color : `color-mix(in srgb, ${areaOf(state, "dinheiro").color} 35%, var(--card))` }} />
              ))}
              {goal > 0 && <div className="pointer-events-none absolute inset-x-0 border-t-2 border-dashed border-[var(--edge)]" style={{ bottom: `${(goal / scale) * 100}%` }} />}
            </div>
            <div className="mt-2 grid grid-cols-12 gap-1.5 text-center text-xs">
              {saved.map((x) => <span key={x.month} className={x.month === month ? "font-semibold text-[var(--hi)]" : "text-[var(--mute)]"}>{format(`${x.month}-01`, { month: "short" }).slice(0, 3)}<span className="sr-only">: {money(x.value)}</span></span>)}
            </div>
          </div>
        </Card>
        <BanksCard entries={m.entries} className="flex-1" />
        </div>
      </Grid>
      {dialog === "source" && <SourceDialog onClose={() => setDialog(null)} />}
      {dialog === "categories" && <CategoryManager onClose={() => setDialog(null)} />}
    </>
  );
}

const GOAL_STATUS = { done: "Meta batida", ok: "No ritmo", behind: "Atrás do ritmo", invalid: "Ajustar partida e destino" };

/** As metas do ano vistas pelo mês escolhido, com o acumulado de janeiro a dezembro. */
function GoalsReview({ month }) {
  const { state, today, go } = usePlannerContext();
  const areas = areasOf(state).filter((a) => state.goals.some((g) => g.area === a.id));
  const name = format(`${month}-01`, { month: "long" });
  return (
    <Card className="mt-5" title="Evolução das metas do ano" subtitle={`O que mudou em ${name} e o acumulado mês a mês`}>
      <div className="grid gap-x-12 gap-y-8 lg:grid-cols-2">
        {areas.map((area) => (
          <section key={area.id} className="min-w-0">
            <h4 className="flex items-center gap-3">
              <FillIcon icon={area.icon} color={area.color} className="h-9 w-9" />
              <button type="button" onClick={() => go("metas", area.id)} className={`min-h-11 cursor-pointer rounded text-left font-bold text-[var(--ink)] underline-offset-4 hover:underline ${ring}`}>{area.label}</button>
            </h4>
            <ul>
              {state.goals.filter((g) => g.area === area.id).map((goal) => {
                const m = goalMonth(state, goal, month, today);
                return (
                  <li key={goal.id} className="border-t border-[var(--line)] py-4 first:border-t-0">
                    <div className="flex items-start justify-between gap-4">
                      <p className="min-w-0 font-semibold break-words text-[var(--ink)]">{goal.title || "Meta sem nome"}</p>
                      <p className={`shrink-0 text-right font-bold ${m.change ? "text-[var(--ink)]" : "text-[var(--mute)]"}`}>{m.change ? signedAmount(goal, m.change) : "Sem mudança"}</p>
                    </div>
                    <div className="mt-2 flex items-end gap-4">
                      <p className="min-w-0 flex-1 text-sm text-[var(--mute)]">
                        <span className={m.status === "behind" || m.status === "invalid" ? "font-medium text-[var(--warn)]" : "font-medium text-[var(--ink)]"}>{GOAL_STATUS[m.status]}</span>
                        {m.status !== "invalid" && <>, {m.percent}% da meta feita.</>}
                        {(m.status === "ok" || m.status === "behind") && m.big && ` Para ${name}, o plano é ${goal.target < goal.start ? "reduzir " : ""}${goalAmount(goal, m.share)}.`}
                      </p>
                      <div className="flex h-9 shrink-0 items-end gap-0.5" role="img" aria-label={`Acumulado por mês: ${monthsUntil(today).map((k) => `${format(`${k}-01`, { month: "short" })} ${goalMonth(state, goal, k, today).percent}%`).join(", ")}`}>
                        {YEAR_MONTHS.map((k) => {
                          const known = k <= today.slice(0, 7);
                          const percent = known ? goalMonth(state, goal, k, today).percent : 0;
                          return (
                            <span key={k} title={known ? `${monthName(k)}: ${percent}%` : `${monthName(k)}: ainda não chegou`} className="flex h-full w-2 items-end overflow-hidden rounded-sm bg-[var(--wash)]">
                              <span className="w-full rounded-sm" style={{ height: known ? `max(3px, ${percent}%)` : 0, backgroundColor: k === month ? area.color : `color-mix(in srgb, ${area.color} 45%, var(--card))` }} />
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
      <p className="text-sm text-[var(--mute)]">As barrinhas vão de janeiro a dezembro. Nas metas que você atualiza à mão, a evolução só aparece se “Onde estou” for atualizado pelo menos uma vez no mês.</p>
    </Card>
  );
}

function ReviewView() {
  const { state, update, today } = usePlannerContext();
  const [month, setMonth] = useState(today.slice(0, 7));
  const stats = monthStats(state, month, today);
  const ranked = [...stats.habits].sort((a, b) => b.percent - a.percent);
  const tasks = state.tasks.filter((t) => t.date.startsWith(month));
  const m = moneyOf(state, month);
  const blank = { good: "", stuck: "", next: "", score: 0 };
  const review = { ...blank, ...state.reviews[month] };
  const patch = (change) => update((s) => ({ ...s, reviews: { ...s.reviews, [month]: { ...blank, ...s.reviews[month], ...change } } }));
  const scored = Object.entries(state.reviews).filter(([, r]) => r.score > 0).sort(([a], [b]) => (a < b ? -1 : 1)).slice(-12);
  const yearly = month.startsWith(`${YEAR}-`) && month <= today.slice(0, 7) && state.goals.length > 0;
  const moved = yearly ? state.goals.filter((g) => goalMonth(state, g, month, today).gain > 0).length : 0;
  const hasData = stats.elapsed.some((k) => state.days[k]);
  return (
    <>
      <PageTitle title="Revisão do mês" subtitle="Três perguntas e uma nota. Salva sozinho.">
        <Stepper label={monthName(month)} onPrevious={() => setMonth(addMonths(month, -1))} onNext={() => setMonth(addMonths(month, 1))} />
      </PageTitle>
      <Grid className="lg:grid-cols-5">
        <Card className="lg:col-span-2" title="O que os números dizem">
          <div className="grid grid-cols-2 gap-6">
            <Stat value={`${stats.average}%`} label="consistência média" />
            <Stat value={`${tasks.filter((t) => t.done).length}/${tasks.length}`} label="tarefas feitas" />
            <Stat value={money(m.earned)} label="faturados pelas empresas" />
            <Stat value={money(m.saved)} label="guardados" />
            {yearly && <Stat value={`${moved}/${state.goals.length}`} label="metas avançaram" />}
          </div>
          {scored.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {scored.map(([k, x]) => (
                <button key={k} type="button" onClick={() => setMonth(k)} aria-pressed={k === month} className={`min-h-11 cursor-pointer rounded-xl px-3 text-sm ${k === month ? "bg-[var(--ink)] font-semibold text-[var(--bg)]" : "bg-[var(--wash)] text-[var(--ink)] hover:bg-[var(--line)]"} ${ring}`}>
                  {format(`${k}-01`, { month: "short" }).replace(".", "")}: nota {x.score}
                </button>
              ))}
            </div>
          )}
          {hasData && ranked.length > 1 && (
            <div className="flex flex-col gap-2 text-[var(--ink)]">
              <p>Mais forte: <strong className="text-[var(--ink)]">{ranked[0].label}</strong>, {ranked[0].percent}% dos dias.</p>
              <p>Pede atenção: <strong className="text-[var(--ink)]">{ranked.at(-1).label}</strong>, {ranked.at(-1).percent}% dos dias.</p>
            </div>
          )}
        </Card>
        <Card className="lg:col-span-3" title="Sua revisão" ask={{ title: "Revisão do mês", tip: `review-${month}`, question: `Faça a revisão de ${monthName(month)}: o que funcionou, o que travou e a única mudança para o próximo mês.` }}>
          {[["good", "O que funcionou"], ["stuck", "O que travou"], ["next", "Uma coisa para repetir ou mudar"]].map(([field, label]) => (
            <Field key={field} label={label}><textarea rows={3} value={review[field]} onChange={(e) => patch({ [field]: e.target.value })} className={`${inputClass} resize-y leading-relaxed`} /></Field>
          ))}
          <div>
            <p className="mb-2 text-sm text-[var(--mute)]">Minha nota para o mês</p>
            <div className="grid grid-cols-5 gap-2 sm:grid-cols-10">
              {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
                <button key={n} type="button" aria-pressed={review.score === n} aria-label={`Nota ${n}`} onClick={() => patch({ score: review.score === n ? 0 : n })}
                  className={`h-11 cursor-pointer rounded-xl text-sm font-semibold transition-colors ${review.score === n ? "bg-[var(--ok)] text-[var(--on)]" : "bg-[var(--wash)] text-[var(--ink)] hover:bg-[var(--line)]"} ${ring}`}>{n}</button>
              ))}
            </div>
          </div>
          {state.tips[`review-${month}`] && <Tip id={`review-${month}`} />}
        </Card>
      </Grid>
      {yearly && <GoalsReview month={month} />}
    </>
  );
}

/* ========================================================================== */
/* 11. Ajustes                                                           */
/* ========================================================================== */

function HabitDialog({ habit, onClose }) {
  const { state, update, today } = usePlannerContext();
  const save = (draft) => {
    const item = { ...draft, target: positive(draft.target), step: positive(draft.step), unit: draft.unit.trim() };
    update((s) => ({
      ...s, habits: habit ? s.habits.map((h) => (h.id === habit.id ? { ...h, ...item } : h)) : [...s.habits, { ...item, id: `c-${newId()}`, since: today }],
    }));
  };
  const remove = () => update((s) => {
    const { [habit.id]: _, ...cards } = s.cards;
    return { ...s, cards, habits: s.habits.filter((h) => h.id !== habit.id) };
  });
  return (
    <ItemDialog title={habit ? `Editar ${habit.name}` : "Novo card"} subtitle="Aparece em Hoje e conta na sua consistência a partir da criação."
      item={habit ?? { name: "", icon: "Star", area: areaIdOr(state, "disciplina"), kind: "check", unit: "", target: 1, step: 1 }}
      taken={allHabits(state).map((h) => h.label)} onSave={save} onDelete={habit && remove} deleteLabel="Excluir card" onClose={onClose}
      fields={(draft, change) => (
        <>
          {!habit && (
            <div className="grid grid-cols-2 gap-2">
              {[["check", "Marcar feito"], ["count", "Somar até a meta"]].map(([kind, label]) => (
                <button key={kind} type="button" aria-pressed={draft.kind === kind} onClick={() => change(kind === "check" ? { kind, target: 1, step: 1 } : { kind, target: 30, step: 10 })}
                  className={`min-h-11 cursor-pointer rounded-xl px-2 text-sm font-semibold ${draft.kind === kind ? "bg-[var(--ink)] text-[var(--bg)]" : "bg-[var(--wash)] text-[var(--ink)] hover:bg-[var(--line)]"} ${ring}`}>{label}</button>
              ))}
            </div>
          )}
          {draft.kind === "count" && (
            <div className="grid grid-cols-3 gap-3">
              <Field label="Meta por dia"><NumberInput value={draft.target} onChange={(target) => change({ target })} /></Field>
              <Field label="Cada toque"><NumberInput value={draft.step} onChange={(step) => change({ step })} /></Field>
              <Field label="Unidade"><input value={draft.unit} maxLength={12} placeholder="min" onChange={(e) => change({ unit: e.target.value })} className={inputClass} /></Field>
            </div>
          )}
          <Field label="Área"><AreaSelect value={draft.area} onChange={(e) => change({ area: e.target.value })} /></Field>
        </>
      )} />
  );
}

function HabitsCard() {
  const { state, update } = usePlannerContext();
  const [open, setOpen] = useState(null);
  return (
    <Card title="Cards do dia" subtitle="Desligar um card não apaga os registros dele">
      <div className="grid gap-x-4 sm:grid-cols-2">
        {allHabits(state).map((h) => {
          const on = state.cards[h.id] !== false;
          return (
            <div key={h.id} className="flex min-w-0 items-center gap-1">
              <label className="flex min-h-12 min-w-0 flex-1 cursor-pointer items-center justify-between gap-3">
                <span className="flex min-w-0 items-center gap-3 text-[var(--ink)]"><h.icon className="h-5 w-5 shrink-0 text-[var(--mute)]" aria-hidden="true" /><span className="min-w-0 break-words">{h.label}</span></span>
                <input type="checkbox" role="switch" className="peer sr-only" checked={on} onChange={() => update((s) => ({ ...s, cards: { ...s.cards, [h.id]: !on } }))} />
                <span aria-hidden="true" className={`flex h-7 w-12 shrink-0 rounded-full p-1 transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-[var(--hi)] ${on ? "justify-end bg-[var(--ok)]" : "bg-[var(--line)]"}`}>
                  <motion.span layout className={`h-5 w-5 rounded-full ${on ? "bg-[var(--on)]" : "bg-[var(--mute)]"}`} />
                </span>
              </label>
              {h.custom && <IconButton icon={Pencil} label={`Editar ou excluir ${h.label}`} onClick={() => setOpen({ habit: h.custom })} />}
            </div>
          );
        })}
      </div>
      <Button kind="main" className="self-start" onClick={() => setOpen({})}><Plus className="h-4 w-4" aria-hidden="true" /> Criar novo card</Button>
      {open && <HabitDialog {...open} onClose={() => setOpen(null)} />}
    </Card>
  );
}

function AppCard() {
  const { desktop } = usePlannerContext();
  const [note, setNote] = useState("");
  const click = async () => {
    const result = await desktop.run();
    setNote(result === "failed" || result === "unavailable" ? "Não deu certo por aqui. Use o menu do planner no app do Claude e escolha Install as app." : "");
  };
  return (
    <Card title="App no computador" subtitle="Janela e ícone próprios, com os mesmos dados">
      {desktop.action && (
        <Button kind="main" onClick={click}><Download className="h-4 w-4" aria-hidden="true" /> {desktop.action === "open" ? "Abrir o app" : "Instalar como app"}</Button>
      )}
      {!desktop.action && !desktop.inApp && <p className="text-[var(--ink)]">Para instalar, abra este planner no app do Claude para Mac ou Windows e volte a esta tela.</p>}
      <p className="text-sm text-[var(--mute)]">No app, os atalhos ⌘1 a ⌘7 (Mac) trocam de tela.</p>
      <p role="status" className="text-sm text-[var(--ink)]">{note}</p>
    </Card>
  );
}

function SettingsView() {
  const { state, update } = usePlannerContext();
  const [message, setMessage] = useState("");
  const [backup, setBackup] = useState(null);
  const fileInput = useRef(null);
  const setTarget = (key) => (value) => update((s) => (key.startsWith("save") ? setSaving(s, { [key]: value }) : { ...s, targets: { ...s.targets, [key]: value } }));
  const replace = (next, note) => {
    setBackup(state);
    setMessage(note);
    update(next);
  };
  const exportJson = async () => {
    try {
      await saveFile("planner-2027.json", JSON.stringify(state, null, 2));
    } catch (error) {
      if (error?.code !== "declined") setMessage("Não foi possível baixar o arquivo aqui. Tente pelo navegador do computador.");
    }
  };
  const importJson = async (event) => {
    const [file] = event.target.files;
    event.target.value = "";
    if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      if (!isObject(data) || !isObject(data.days) || !isObject(data.targets)) throw new Error("formato");
      const next = normalize(data);
      replace(() => next, "Planner importado.");
    } catch {
      setMessage("Esse arquivo não é uma exportação deste planner. Nada foi alterado.");
    }
  };
  const targets = [
    ["sleep", "Sono (horas por noite)"], ["water", "Água (ml por dia)"], ["workout", "Treinos por semana"], ["protein", "Proteína (g por dia)"],
    ["deep", "Foco profundo (min por dia)"], ["reading", "Leitura (páginas por dia)"], ["posts", "Robotizz: peças por semana"], ["leads", "Robotizz: leads por semana"],
    ["visits", "Dejavite: visitas por semana"], ["quotes", "Dejavite: orçamentos por semana"],
    ["saveStart", "Reserva: ponto de partida (R$)"], ["save", "Reserva: onde quero chegar (R$)"], ["spend", "Gastos pessoais por mês (R$)"],
  ];
  return (
    <>
      <PageTitle title="Ajustes" />
      <Grid className="lg:grid-cols-2">
        <Card title="Você">
          <Field label="Como quer ser chamado"><input value={state.name} onChange={(e) => update((s) => ({ ...s, name: e.target.value }))} placeholder="Seu nome" className={inputClass} /></Field>
        </Card>
        <Card title="Cores" subtitle="Escolha um tema ou monte as suas cores">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {Object.entries(THEMES).map(([id, theme]) => (
              <button key={id} type="button" aria-pressed={state.theme === id} onClick={() => update((s) => ({ ...s, theme: id, accent: null }))}
                className={`cursor-pointer rounded-xl border p-3 text-left text-sm font-medium ${state.theme === id ? "border-[var(--hi)] ring-1 ring-[var(--hi)]" : "border-[var(--edge)] hover:border-[var(--mute)]"} ${ring}`} style={{ backgroundColor: theme.bg, color: theme.light ? "#161616" : "#f4f4f5" }}>
                <span className="mb-2 flex gap-1.5" aria-hidden="true">{[theme.ok, theme.hi].map((c) => <span key={c} className="h-5 w-5" style={{ backgroundColor: c }} />)}</span>
                {theme.label}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-3">
            {[["ok", "Cor do progresso"], ["hi", "Cor dos destaques"]].map(([key, label]) => (
              <Field key={key} label={label}>
                <input type="color" value={(state.accent ?? THEMES[state.theme])[key]} className={`h-11 w-full cursor-pointer rounded-xl border border-[var(--line)] bg-[var(--bg)] p-1.5 ${ring}`}
                  onChange={(e) => { const color = e.target.value; update((s) => ({ ...s, accent: { ok: THEMES[s.theme].ok, hi: THEMES[s.theme].hi, ...s.accent, [key]: color } })); }} />
              </Field>
            ))}
          </div>
          {state.accent
            ? <Button onClick={() => update((s) => ({ ...s, accent: null }))}><Undo2 className="h-4 w-4" aria-hidden="true" /> Voltar às cores do tema</Button>
            : <p className="text-sm text-[var(--mute)]">Se a cor escolhida ficar difícil de ler sobre o fundo, ela é ajustada.</p>}
        </Card>
        <HabitsCard />
        <Card title="Alvos" subtitle="Valem para todos os dias, inclusive os passados">
          <div className="grid gap-4 sm:grid-cols-2">
            {targets.map(([key, label]) => <Field key={key} label={label}><NumberInput value={state.targets[key]} onChange={setTarget(key)} /></Field>)}
          </div>
        </Card>
        <AppCard />
        <Card title="Seus dados" subtitle="Exporte de vez em quando para ter uma cópia sua">
          <div className="grid gap-3 sm:grid-cols-2">
            <Button kind="main" onClick={exportJson}><Download className="h-4 w-4" aria-hidden="true" /> Exportar JSON</Button>
            <Button onClick={() => fileInput.current.click()}><Upload className="h-4 w-4" aria-hidden="true" /> Importar JSON</Button>
            <ConfirmButton confirm="Apagar os registros?" onConfirm={() => replace(startFresh, "Registros apagados. As metas continuam.")}>Zerar registros</ConfirmButton>
            <ConfirmButton confirm="Trocar pelo exemplo?" onConfirm={() => { const next = sampleState(); replace((s) => ({ ...next, ...Object.fromEntries(["name", "theme", "accent", "icons", "habits", "cards", "sources", "categories", "banks"].map((k) => [k, s[k]])) }), "Exemplo restaurado."); }}>Restaurar exemplo</ConfirmButton>
          </div>
          <input ref={fileInput} type="file" accept=".json,application/json" onChange={importJson} className="hidden" aria-label="Arquivo do planner" />
          <div role="status" className="flex min-h-11 flex-wrap items-center gap-3 text-sm text-[var(--ink)]">
            {message}
            {backup && <Button onClick={() => { update(() => backup); setBackup(null); setMessage("Desfeito."); }}><Undo2 className="h-4 w-4" aria-hidden="true" /> Desfazer</Button>}
          </div>
        </Card>
      </Grid>
    </>
  );
}

/* ========================================================================== */
/* 12. Pedir ao Claude                                                        */
/* ========================================================================== */

const CLAUDE_RULES = "Você ajuda uma pessoa a usar o planner pessoal dela. Responda em português do Brasil, em texto simples, sem markdown. Baseie-se apenas nos dados abaixo; se faltarem dados, diga isso. Não invente números. Não dê orientação médica.";

const claudeError = (code) => ({
  rate_limited: "Muitos pedidos por agora, ou seu limite de uso foi atingido. Tente mais tarde.",
  not_granted: "O uso do Claude não foi autorizado nesta página. Você pode copiar a pergunta.",
  sampling_disabled: "O Claude não está disponível nesta conta. Você pode copiar a pergunta.",
  session_expired: "Sua sessão expirou. Entre de novo no Claude e tente outra vez.",
  refused: "O Claude não respondeu a esse pedido. Tente perguntar de outro jeito.",
  invalid_json: "As sugestões vieram incompletas. Tente de novo.",
}[code] ?? "O Claude não respondeu. Tente de novo.");

function AskDialog({ topic, onClose, sample }) {
  const { state, update, today } = usePlannerContext();
  const dialog = useRef(null);
  const controller = useRef(null);
  const titleId = useId();
  const [question, setQuestion] = useState(topic.question);
  const [answer, setAnswer] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [status, setStatus] = useState("idle");
  const [note, setNote] = useState("");
  const [manual, setManual] = useState("");
  const busy = status === "busy";

  useEffect(() => {
    const element = dialog.current;
    if (!element.open) element.showModal();
    return () => controller.current?.abort();
  }, []);

  const prompt = (format) => `${CLAUDE_RULES}\n\n${format}\n\nPedido: ${question}\n\nDADOS DO PLANNER\n${buildContext(state, today)}`;

  const run = async (action) => {
    controller.current = new AbortController();
    setStatus("busy");
    setNote("");
    setAnswer("");
    setSuggestions([]);
    try {
      await action(controller.current.signal);
    } catch (error) {
      setAnswer(error?.code === "invalid_json" ? "" : error?.text ?? "");
      if (error?.code !== "cancelled") setNote(claudeError(error?.code));
    } finally {
      setStatus("idle");
    }
  };

  const askText = () => run(async (signal) => {
    const result = await sample(prompt("Responda em no máximo 3 frases curtas, com uma ação concreta."), { signal, onText: (part) => setAnswer(part.text) });
    setAnswer(result.text);
  });

  const askTasks = () => run(async (signal) => {
    const { goal } = topic;
    const last = addDays(today, goal ? 60 : 7);
    const request = goal
      ? `Monte um plano de ação com 4 a 6 passos concretos e verificáveis, em ordem, para a meta "${goal.title}" (${goalSummary(state, goal, today)}). Distribua as datas entre ${today} e ${last}, com o primeiro passo nos próximos 3 dias, sem repetir nem colidir com a agenda.`
      : `Sugira de 3 a 6 tarefas novas, entre ${today} e ${last}, que não repitam nem colidam com a agenda.`;
    const list = await sample.json(prompt(
      `${request} Responda só com um array JSON neste formato: [{"date":"${today}","time":"08:00","title":"texto curto","area":"robotizz"}]. Áreas permitidas: ${state.areas.map((a) => `${a.id} (${a.name})`).join(", ")}.`
    ), { signal });
    const valid = (Array.isArray(list) ? list : []).filter((t) => isObject(t) && isDateKey(t.date) && t.date >= today && t.date <= last && text(t.title).trim())
      .slice(0, 8).map((t) => ({
        id: newId(), date: t.date, time: /^\d{2}:\d{2}$/.test(t.time) ? t.time : "", title: t.title.trim().slice(0, 120),
        area: goal?.area ?? areaIdOr(state, t.area), goal: goal?.id ?? "", done: false, chosen: true,
      }));
    if (!valid.length) throw { code: "invalid_json" };
    setSuggestions(valid);
  });

  const copy = async () => {
    const full = prompt(topic.goal ? "Responda com 4 a 6 passos concretos, em ordem, cada um com uma data." : "Responda em no máximo 3 frases curtas, com uma ação concreta.");
    try {
      await navigator.clipboard.writeText(full);
      setNote("Copiado. Agora é só colar em uma conversa com o Claude.");
    } catch {
      setManual(full);
      setNote("Selecione o texto abaixo e copie.");
    }
  };

  const addSuggestions = () => {
    const chosen = suggestions.filter((t) => t.chosen).map(({ chosen: _, ...task }) => task);
    update((s) => ({ ...s, tasks: [...s.tasks, ...chosen] }));
    onClose();
  };

  return (
    <dialog ref={dialog} onClose={onClose} aria-labelledby={titleId} onClick={(e) => e.target === dialog.current && onClose()}
      className="m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-xl overflow-y-auto rounded-3xl border border-[var(--line)] bg-[var(--card)] p-0 text-[var(--ink)] backdrop:bg-black/70">
      <div className="flex flex-col gap-4 p-5 sm:p-6">
        <header className="flex items-start justify-between gap-3">
          <div><h2 id={titleId} className="text-xl font-semibold text-[var(--ink)]">{topic.title}</h2>
            <p className="mt-1 text-sm text-[var(--mute)]">A pergunta vai junto com seus registros recentes, metas, agenda e dinheiro do mês.</p></div>
          <IconButton icon={X} label="Fechar" onClick={onClose} />
        </header>
        <textarea aria-label="Sua pergunta" rows={3} value={question} onChange={(e) => setQuestion(e.target.value)} className={`${inputClass} resize-none leading-relaxed`} />
        <div className="flex flex-wrap gap-2">
          {sample && !busy && <Button kind={topic.goal ? "soft" : "main"} className={topic.goal ? "order-1" : ""} onClick={askText} disabled={!question.trim()}>Perguntar</Button>}
          {sample && !busy && (topic.tasks || topic.goal) && <Button kind={topic.goal ? "main" : "soft"} onClick={askTasks} disabled={!question.trim()}>{topic.goal ? "Criar plano" : "Sugerir tarefas"}</Button>}
          {busy && <Button onClick={() => controller.current.abort()}>Parar</Button>}
          <Button kind={sample ? "soft" : "main"} className="order-2" onClick={copy}>Copiar pergunta</Button>
        </div>
        <div aria-live="polite" className="flex flex-col gap-3">
          {busy && !answer && <p className="text-[var(--mute)]">Pensando…</p>}
          {answer && <p className="rounded-xl bg-[var(--wash)] p-4 leading-relaxed whitespace-pre-line">{answer}</p>}
          {note && <p className="text-sm text-[var(--ink)]">{note}</p>}
        </div>
        {manual && <textarea readOnly rows={6} value={manual} aria-label="Pergunta para copiar" onFocus={(e) => e.target.select()} className={`${inputClass} text-sm`} />}
        {answer && !busy && <Button onClick={() => { update((s) => ({ ...s, tips: { ...s.tips, [topic.tip]: answer } })); onClose(); }}>{topic.goal ? "Fixar na meta" : "Fixar como dica no card"}</Button>}
        {suggestions.length > 0 && (
          <div className="flex flex-col gap-1">
            {suggestions.map((t) => (
              <label key={t.id} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-xl bg-[var(--wash)] px-4 py-2">
                <input type="checkbox" checked={t.chosen} onChange={() => setSuggestions(suggestions.map((x) => (x.id === t.id ? { ...x, chosen: !x.chosen } : x)))} className="h-5 w-5 accent-[var(--ok)]" />
                <span className="min-w-0"><span className="block break-words">{t.title}</span><span className="text-sm text-[var(--mute)]">{weekdayShort(t.date)}, {shortDate(t.date)} {t.time}, {areaOf(state, t.area).label}</span></span>
              </label>
            ))}
            <Button kind="main" className="mt-2" onClick={addSuggestions} disabled={!suggestions.some((t) => t.chosen)}>{topic.goal ? "Usar este plano" : "Adicionar à semana"}</Button>
          </div>
        )}
      </div>
    </dialog>
  );
}

/* ========================================================================== */
/* 13. Estrutura do app                                                       */
/* ========================================================================== */

function SyncStatus({ sync, retry }) {
  const label = { cloud: "Salvo na sua conta", saving: "Salvando…", local: "Salvo neste navegador", offline: "Só neste aparelho", error: "Não salvou ainda" }[sync];
  return (
    <p role="status" className={`text-sm ${sync === "error" ? "text-[var(--warn)]" : "text-[var(--mute)]"}`}>
      {label}
      {sync === "error" && <button type="button" onClick={retry} className={`ml-2 cursor-pointer rounded underline underline-offset-4 ${ring}`}>Tentar de novo</button>}
    </p>
  );
}

function Navigation({ view, go, name, sync, retry }) {
  const [more, setMore] = useState(false);
  const rest = VIEWS.filter((v) => !v.tab);
  const tab = (active) => `flex h-16 min-w-0 cursor-pointer flex-col items-center justify-center gap-1 text-xs ${active ? "font-semibold text-[var(--hi)]" : "text-[var(--mute)]"} ${ring}`;
  return (
    <>
      <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col py-10 pl-6 lg:flex">
        <p className={`px-4 text-xl text-[var(--ink)] ${display}`}>Planner {YEAR}</p>
        {name && <p className="px-4 text-sm break-words text-[var(--mute)]">{name}</p>}
        <nav aria-label="Telas" className="mt-8 flex flex-col gap-1">
          {VIEWS.map((v) => (
            <button key={v.id} type="button" onClick={() => go(v.id)} aria-current={view === v.id ? "page" : undefined}
              className={`flex min-h-11 cursor-pointer items-center gap-3 rounded-2xl px-4 text-left transition-colors ${view === v.id ? "bg-[var(--card)] font-semibold text-[var(--ink)]" : "text-[var(--mute)] hover:text-[var(--ink)]"} ${ring}`}>
              <v.icon className={`h-5 w-5 ${view === v.id ? "text-[var(--hi)]" : ""}`} aria-hidden="true" />{v.label}</button>
          ))}
        </nav>
        <div className="mt-auto px-4"><SyncStatus sync={sync} retry={retry} /></div>
      </aside>
      <nav aria-label="Telas" className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-5 border-t border-[var(--line)] bg-[var(--card)] pb-[env(safe-area-inset-bottom)] lg:hidden">
        {VIEWS.filter((v) => v.tab).map((v) => (
          <button key={v.id} type="button" onClick={() => go(v.id)} aria-label={v.label} aria-current={view === v.id ? "page" : undefined} className={tab(view === v.id)}>
            <v.icon className="h-5 w-5" aria-hidden="true" />{v.short}
          </button>
        ))}
        <button type="button" onClick={() => setMore(true)} aria-haspopup="dialog" className={tab(rest.some((v) => v.id === view))}><Menu className="h-5 w-5" aria-hidden="true" />Mais</button>
      </nav>
      {more && (
        <Modal title="Mais telas" onClose={() => setMore(false)}>
          <div className="flex flex-col">
            {rest.map((v) => (
              <button key={v.id} type="button" onClick={() => { setMore(false); go(v.id); }} aria-current={view === v.id ? "page" : undefined}
                className={`flex min-h-14 cursor-pointer items-center gap-3 border-t border-[var(--line)] text-left text-lg ${view === v.id ? "font-bold text-[var(--hi)]" : ""} ${ring}`}>
                <v.icon className="h-5 w-5" aria-hidden="true" />{v.label}
              </button>
            ))}
          </div>
        </Modal>
      )}
    </>
  );
}

function LoadingScreen({ onSkip }) {
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setSlow(true), 10000);
    return () => clearTimeout(timer);
  }, []);
  return (
    <div role="status" className="flex min-h-dvh flex-col items-center justify-center gap-4 px-6 text-center">
      <p className="text-2xl font-semibold text-[var(--ink)]">Planner {YEAR}</p>
      <p className="max-w-sm text-[var(--mute)]">{slow ? "Ainda não consegui abrir seus dados. Continuo tentando. Se seguir agora, o que você registrar fica só neste aparelho." : "Abrindo seus dados…"}</p>
      {slow && <Button onClick={onSkip}>Usar só neste aparelho</Button>}
    </div>
  );
}

const SCREENS = { hoje: TodayView, metas: GoalsView, semana: WeekView, mes: MonthView, dinheiro: MoneyView, revisao: ReviewView, ajustes: SettingsView };

export default function App() {
  const { state, update, sync, useOnlyHere, retry } = usePlanner();
  const today = useToday();
  const [view, setView] = useState("hoje");
  const [area, setArea] = useState(null);
  const [picked, setPicked] = useState(null);
  const [topic, setTopic] = useState(null);
  const [sample, setSample] = useState(null);

  useEffect(() => {
    if (!isHosted()) return undefined;
    let active = true;
    window.claude.use("sample").then((fn) => active && setSample(() => fn)).catch(() => {});
    return () => { active = false; };
  }, []);

  const go = (next, nextArea = null) => {
    setView(next);
    setArea(nextArea);
    window.scrollTo(0, 0);
  };
  const desktop = useDesktop(go);
  const date = picked ?? today;
  const setDate = (key) => setPicked(key >= today ? null : key);
  const palette = paletteOf(state);
  useEffect(() => { document.body.style.backgroundColor = palette["--bg"]; }, [palette["--bg"]]);
  const Screen = SCREENS[view];

  return (
    <MotionConfig reducedMotion="user">
      <Planner.Provider value={{ state, update, today, date, setDate, area, go, desktop, ask: setTopic }}>
        <div className="min-h-dvh bg-[var(--bg)] text-[var(--ink)] antialiased" style={{ ...palette, fontFamily: FONT }}>
          {sync === "loading" ? <LoadingScreen onSkip={useOnlyHere} /> : (
            <div className="mx-auto flex max-w-[1400px]">
              <Navigation view={view} go={go} name={state.name.trim()} sync={sync} retry={retry} />
              <main className="min-w-0 flex-1 px-4 pt-6 pb-28 sm:px-8 sm:pt-10 lg:px-10 lg:pb-16">
                <Screen key={view} />
                <div className="mt-8 lg:hidden"><SyncStatus sync={sync} retry={retry} /></div>
              </main>
            </div>
          )}
          {topic && <AskDialog topic={topic} sample={sample} onClose={() => setTopic(null)} />}
        </div>
      </Planner.Provider>
    </MotionConfig>
  );
}
