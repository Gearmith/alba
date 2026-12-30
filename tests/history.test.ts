import assert from "node:assert/strict";
import { beforeEach, mock, test } from "node:test";

const saved = new Map<string, string>();
Object.assign(globalThis, {
  window: {
    localStorage: {
      getItem: (key: string) => saved.get(key) ?? null,
      setItem: (key: string, value: string) => saved.set(key, value),
    },
    addEventListener: () => {},
  },
});

const { DATA_KEY, habitsForDate, loadStoredData } = await import("@/lib/alba");
const { ruleOf } = await import("@/lib/habit-history");
const store = await import("@/lib/alba-store");
const stats = await import("@/lib/stats");
const { parseBackup, serializeBackup } = await import("@/lib/backup");

const ALL = [0, 1, 2, 3, 4, 5, 6];
const WATER = {
  id: "agua",
  name: "Beber agua",
  icon: "droplets",
  color: "blue",
  type: "count",
  goal: 8,
  step: 1,
  unitOne: "vaso",
  unitMany: "vasos",
  weekdays: ALL,
  createdAt: new Date(2026, 11, 1, 9).toISOString(),
};
const day = (n: number) => new Date(2026, 11, n, 12);
const key = (n: number) => `2026-12-${String(n).padStart(2, "0")}`;

/** Agua cumplida (8 vasos) del 1 al 29; hoy es 30, con 5 vasos. */
function seed(habit: object = WATER, today = 5) {
  const entries: Record<string, Record<string, number>> = {};
  for (let n = 1; n <= 29; n++) entries[key(n)] = { agua: 8 };
  entries[key(30)] = { agua: today };
  saved.set(DATA_KEY, JSON.stringify({ version: 1, habits: [habit], entries }));
  store.reloadData();
}

/** Lo que leería la app al volver a abrirse. */
function stored() {
  const result = loadStoredData();
  assert.ok(result.ok);
  return result.data;
}
const water = () => stored().habits[0];
const progress = (n: number) => stats.habitProgress(stored(), water(), day(n));
const edit = (patch: object) => {
  const { name, icon, color } = water();
  const draft = { name, icon, color, ...ruleOf(water()), ...patch };
  return store.updateHabit("agua", draft);
};

beforeEach(() => {
  mock.timers.reset();
  mock.timers.enable({ apis: ["Date"], now: day(30) });
  seed();
});

test("subir la meta no cambia los días anteriores ni la racha", () => {
  edit({ goal: 10 });
  assert.equal(progress(29)?.complete, true);
  assert.equal(progress(30)?.ratio, 0.5);
  assert.equal(stats.habitStreaks(stored(), water(), day(30)).current, 29);
  assert.equal(stats.totalStreaks(stored(), day(30)).best, 29);
});

test("bajar la meta conserva lo registrado y sigue contando con la meta de ese día", () => {
  store.setHabitValue(key(28), "agua", 6);
  edit({ goal: 4 });
  assert.equal(stored().entries[key(29)].agua, 8);
  assert.equal(progress(28)?.ratio, 0.75);
  assert.equal(stored().entries[key(30)].agua, 4, "hoy se ajusta a la meta nueva");
});

test("cambiar los días de la semana vale desde hoy", () => {
  edit({ weekdays: [0] }); // solo lunes; el 30 es miércoles
  assert.notEqual(progress(29), null, "el martes 29 sí tocaba");
  assert.equal(progress(30), null);
  assert.equal(stats.habitStreaks(stored(), water(), day(30)).current, 29);
});

test("cambiar el tipo no toca los días anteriores", () => {
  edit({ type: "check", goal: 1, step: 1, unitOne: "vez", unitMany: "veces" });
  assert.equal(stored().entries[key(29)].agua, 8);
  const past = habitsForDate(stored(), day(29))[0];
  assert.deepEqual([past.type, past.goal, past.unitMany], ["count", 8, "vasos"]);
});

test("corregir un día pasado usa la meta de ese día", () => {
  edit({ goal: 10 });
  store.setHabitValue(key(20), "agua", 10);
  assert.equal(stored().entries[key(20)].agua, 8);
});

test("nombre, icono y color cambian en todo el historial, sin periodos nuevos", () => {
  edit({ name: "Agua", color: "red", step: 2 });
  assert.equal(habitsForDate(stored(), day(10))[0].name, "Agua");
  assert.equal(water().past, undefined);
});

test("varios cambios: cada día usa el suyo, y volver atrás el mismo día no deja rastro", () => {
  edit({ goal: 10 });
  edit({ goal: 12 });
  assert.equal(water().past?.length, 1);
  edit({ goal: 8 });
  assert.equal(water().past, undefined);
  edit({ goal: 10 });
  mock.timers.setTime(day(31).getTime());
  edit({ goal: 12 });
  assert.deepEqual(
    [29, 30, 31].map((n) => habitsForDate(stored(), day(n))[0].goal),
    [8, 10, 12],
  );
});

test("un hábito creado hoy se cambia sin guardar periodos", () => {
  const habits = [{ ...WATER, createdAt: day(30).toISOString() }];
  const entries = { [key(30)]: { agua: 5 } };
  saved.set(DATA_KEY, JSON.stringify({ version: 1, habits, entries }));
  store.reloadData();
  edit({ goal: 10 });
  assert.equal(water().past, undefined);
});

test("pausar quita el hábito desde hoy y no corta la racha", () => {
  assert.ok(store.pauseHabit("agua"));
  assert.equal(habitsForDate(stored(), day(30)).length, 0);
  assert.equal(progress(29)?.complete, true);
  mock.timers.setTime(new Date(2027, 0, 10, 12).getTime());
  store.resumeHabit("agua");
  const january = new Date(2027, 0, 10, 12);
  assert.equal(habitsForDate(stored(), january).length, 1);
  assert.equal(habitsForDate(stored(), new Date(2027, 0, 9, 12)).length, 0);
  assert.equal(stats.habitStreaks(stored(), water(), january).current, 29);
});

test("si hoy ya está cumplido, la pausa empieza mañana", () => {
  seed(WATER, 8);
  store.pauseHabit("agua");
  assert.equal(progress(30)?.complete, true);
  assert.equal(progress(31), null);
});

test("pausar y reanudar el mismo día no deja rastro", () => {
  store.pauseHabit("agua");
  store.resumeHabit("agua");
  assert.equal(water().breaks, undefined);
  assert.equal(stored().entries[key(30)].agua, 5);
});

test("archivar conserva el historial, y se puede deshacer y recuperar", () => {
  const undo = store.archiveHabit("agua");
  assert.equal(water().archived, true);
  assert.equal(stored().entries[key(29)].agua, 8);
  assert.equal(stats.totalStreaks(stored(), day(30)).best, 29);
  undo?.();
  assert.equal(water().archived, undefined);
  assert.equal(habitsForDate(stored(), day(30)).length, 1);

  store.pauseHabit("agua");
  store.archiveHabit("agua");
  store.resumeHabit("agua");
  assert.equal(water().archived, undefined);
  assert.equal(habitsForDate(stored(), day(30)).length, 1);
});

test("ordenar salta los archivados", () => {
  const habits = ["a", "b", "c"].map((id) => ({ ...WATER, id }));
  saved.set(DATA_KEY, JSON.stringify({ version: 1, habits, entries: {} }));
  store.reloadData();
  store.archiveHabit("b");
  store.moveHabit("c", -1);
  assert.deepEqual(stored().habits.map((habit) => habit.id), ["c", "a", "b"]);
});

test("borrar y deshacer devuelve también periodos y pausas", () => {
  edit({ goal: 10 });
  store.pauseHabit("agua");
  const before = stored();
  const removed = store.deleteHabit("agua");
  assert.ok(removed);
  store.restoreHabit(removed);
  assert.deepEqual(stored(), before);
});

test("la copia lleva periodos, pausas y archivo", () => {
  edit({ goal: 4 });
  store.archiveHabit("agua");
  const copy = parseBackup(serializeBackup(stored()));
  assert.ok(copy.ok);
  assert.deepEqual(copy.data, stored());
});

test("los datos de antes se leen igual", () => {
  const before = saved.get(DATA_KEY)!;
  store.replaceData(stored());
  assert.deepEqual(JSON.parse(saved.get(DATA_KEY)!), JSON.parse(before));
});

test("los periodos y pausas que no se entienden se ignoran", () => {
  seed({
    ...WATER,
    archived: true,
    past: [null, { until: "ayer" }, { ...WATER, until: key(5), goal: -1 }],
    breaks: [3, { from: "x", to: null }, { from: key(9), to: key(8) }],
  });
  assert.equal(water().past, undefined);
  assert.equal(water().breaks, undefined);
  assert.equal(water().archived, undefined, "sin pausa abierta no está archivado");
});

test("el porcentaje no llama nuevo a un hábito viejo que estuvo en pausa", () => {
  store.pauseHabit("agua");
  mock.timers.setTime(new Date(2027, 2, 1, 12).getTime());
  const march = new Date(2027, 2, 1, 12);
  assert.equal(stats.habitRate(stored(), water(), march), "Sin días");
});

test("si la fecha local retrocede por un viaje, el pasado no cambia", () => {
  mock.timers.setTime(day(31).getTime());
  edit({ goal: 5 });
  mock.timers.setTime(day(30).getTime());
  edit({ goal: 6 });
  assert.equal(stored().entries[key(29)].agua, 8);
  assert.deepEqual(
    [29, 30, 31].map((n) => habitsForDate(stored(), day(n))[0].goal),
    [8, 6, 6],
  );
});

test("lo registrado antes de la fecha de creación local tampoco se recorta", () => {
  seed({ ...WATER, createdAt: day(30).toISOString() });
  edit({ goal: 5 });
  assert.equal(stored().entries[key(29)].agua, 8);
});
