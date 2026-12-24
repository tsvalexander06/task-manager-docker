// Daily Five: five non-negotiable goals a day. The goals are typed in Edit Widget, with commas between them.
const settingsOf = ctx => ctx.settings ?? Object.fromEntries(Object.entries(widget.settings).map(([key, s]) => [key, s.default]));
const N = 5, KEEP = 730;

const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const DAY = 86400000;
const dayAt = (year, month, day) => Date.UTC(year, month - 1, day) / DAY;
const FORMATS = new Map(), formatOf = (locale, options) => { const key = locale + JSON.stringify(options); if (!FORMATS.has(key)) FORMATS.set(key, new Intl.DateTimeFormat(locale, options)); return FORMATS.get(key); };
const dayOf = (when, zone) => {
  if (typeof when === "string" && /^\d{4}-\d{2}-\d{2}([T ][\d:.]+)?$/.test(when)) return dayAt(+when.slice(0, 4), +when.slice(5, 7), +when.slice(8, 10));
  if (typeof when === "number" && Math.abs(when) < 1e7) return when;
  const date = new Date(typeof when === "number" && when >= 1e9 && when < 4e9 ? when * 1000 : when ?? NaN), p = {};
  if (isNaN(date)) return NaN;
  for (const { type, value } of formatOf("en-US", { timeZone: zone, year: "numeric", month: "numeric", day: "numeric" }).formatToParts(date)) p[type] = +value;
  return dayAt(p.year, p.month, p.day);
};
const sayDay = (day, locale, options = { weekday: "short", month: "short", day: "numeric" }) => formatOf(locale, { ...options, timeZone: "UTC" }).format(new Date(day * DAY));
const daysFrom = (first, n) => Array.from({ length: n }, (_, i) => first + i);
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });
const streak = (markOf, today) => { if (markOf(today) === false) return 0; let n = 0; for (let day = markOf(today) ? today : today - 1; markOf(day) && n < 3660; day--) n++; return n; };

const INK = { light: "#321800", dark: "#FEEFE3" }, GRAY = { light: "#321800BF", dark: "#FEEFE3B8" }, ACCENT = { light: "#6B3900", dark: "#FFB578" };
const GROUND = { light: "#FFC79B", dark: "#3C1E01" }, WELL = { light: "#FFB06E", dark: "#512A01" };
const faint = opacity => ({ color: INK, opacity });
const LEFT = { maxWidth: "infinity", frameAlign: "leading" };
const base = { containerBackground: { linear: [GROUND, GROUND] }, tint: ACCENT, color: INK, design: "rounded", lineGap: 3, padding: 4, align: "leading", spacing: 0, ...FULL };
const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: INK, lineLimit: 1, ...o });

// log: { day: [the goals ticked that day, in the order of the taps] }
const doneOn = (ctx, day) => ctx.state.log[day] ?? [];
const today = ctx => dayOf(ctx.now, ctx.timeZone);
const goalsOf = ctx => {
  const typed = String(settingsOf(ctx).habits ?? "").split(/[,;\n]+/).map(s => s.trim()).filter(Boolean);
  return Array.from({ length: N }, (_, i) => typed[i] ?? "Goal " + (i + 1));
};
const save = (ctx, list) => {
  const day = today(ctx), log = { ...ctx.state.log, [day]: list };
  for (const k of Object.keys(log)) if (+k < day - KEEP) delete log[k];
  ctx.state.log = log;
};

// The motif: a tally of five. Each tick makes one more stroke solid, the fifth is the slash.
const STROKES = [0.14, 0.38, 0.62, 0.86].map(x => [["M", x, 0.08], ["L", x, 0.92]]).concat([[["M", 0.05, 0.76], ["L", 0.95, 0.24]]]);
const tally = (w, h, n) => {
  const paint = color => ({ width: w, height: h, stroke: color, lineWidth: Math.round(w / 11), lineCap: "round" });
  return ZStack({ width: w, height: h, label: n + " of 5 done" },
    Path({ d: STROKES.flat(), ...paint(faint(0.2)) }),
    n ? Path({ d: STROKES.slice(0, Math.min(n, 4)).flat(), ...paint(ACCENT) }) : null,
    n >= N ? Path({ d: STROKES[4], ...paint(INK) }) : null);
};
const tick = on => Icon(on ? "check-circle" : "circle", { style: on ? "fill" : "regular", label: on ? "Done" : "Not done", font: 20, color: on ? ACCENT : faint(0.6), effect: { value: on } });

widget = {
  layout: 2,
  settings: { habits: { title: "Habits", type: "text", default: "" } },
  initialState: { log: {} },
  refreshMinutes: 720,
  leftOut: { medium: ["undo"], large: ["undo"], extraLarge: ["undo"] }, // there a second tap on the goal takes it back
  timeline(ctx) { return midnights(ctx.now); },
  actions: {
    toggle(ctx, a) { const d = doneOn(ctx, today(ctx)); save(ctx, d.includes(a.i) ? d.filter(i => i !== a.i) : [...d, a.i]); },
    undo(ctx) { save(ctx, doneOn(ctx, today(ctx)).slice(0, -1)); },
  },
  render(ctx) {
    const f = ctx.family, day = today(ctx), goals = goalsOf(ctx), done = doneOn(ctx, day), n = done.length, left = N - n;
    const status = left ? left + " left" : "All done";
    const hero = font => VStack({ align: "leading", spacing: 2 }, t("Today's five", 15, "regular", { color: GRAY }), t(status, font, "bold", { contentTransition: "numericText", accentable: true }));
    const goal = (h, font, lines) => (name, i) => { const on = done.includes(i);
      return Button({ action: "toggle", args: { i } }, HStack({ spacing: 8, height: h, maxWidth: "infinity" }, tick(on),
        t(name, font, on ? "regular" : "semibold", { color: on ? GRAY : INK, lineLimit: lines, lineGap: 0, ...LEFT }))); };

    if (f === "small") {
      const next = goals.findIndex((_, i) => !done.includes(i));
      return VStack(base,
        HStack({ align: "top", spacing: 0 }, tally(60, 34, n), Spacer({ minLength: 0 }),
          Button({ action: "undo", hidden: !n }, Icon("arrow-bend-up-left", { label: "Undo", font: 17, color: GRAY, width: 32, height: 32, frameAlign: "topTrailing" }))),
        t(left ? left + " to do" : "All done", 28, "bold", { contentTransition: "numericText", accentable: true }),
        Spacer({ minLength: 0 }),
        left ? Button({ action: "toggle", args: { i: next }, margin: { horizontal: -4, bottom: -4 } },
          HStack({ spacing: 8, height: 40, maxWidth: "infinity", padding: { horizontal: 10 }, background: WELL, cornerRadius: 16 }, tick(false), t(goals[next], 13, "semibold", { lineLimit: 2, lineGap: 0, ...LEFT })))
          : VStack({ height: 36, align: "leading", ...LEFT }, t("New five tomorrow", 13, "regular", { color: GRAY })));
    }
    if (f === "medium") {
      const h = 36, head = ctx.height - 40 - 2 * h, cells = [
        HStack({ spacing: 8, height: head, frameAlign: "topLeading", ...LEFT }, tally(66, 46, n), t(left ? status : "Done", 20, "bold", { contentTransition: "numericText", accentable: true })),
        ...goals.map((name, i) => i === 2 ? VStack({ height: head, maxWidth: "infinity" }, goal(h, 13, 2)(name, i)) : goal(h, 13, 2)(name, i))];
      return HStack({ ...base, spacing: 16 }, [0, 3].map(k => VStack({ spacing: 0, ...FULL }, cells.slice(k, k + 3))));
    }

    const markOf = d => (doneOn(ctx, d).length >= N ? true : d === day ? undefined : false), run = streak(markOf, day);
    const top = h => HStack({ align: "top", spacing: 0, height: h, frameAlign: "top" }, hero(34), Spacer({ minLength: 0 }), tally(104, 62, n));
    const rows = (h, lines = 1) => List({ id: "goals", spacing: 0 }, goals.map(goal(h, 15, lines)));
    const letter = d => sayDay(d, ctx.locale, { weekday: "narrow" });
    const month = () => { const w = 302, days = daysFrom(day - 27, 28);
      return VStack({ align: "leading", spacing: 6 },
        HStack({ spacing: 8, height: 20, width: w }, t("Last 4 weeks", 15, "semibold", LEFT), t(run === 1 ? "1 full day" : run + " full days in a row", 13, "regular", { color: GRAY, hidden: !run })),
        HStack({ spacing: 0, width: w, height: 16 }, days.slice(0, 7).map(d => t(letter(d), 13, "regular", { color: GRAY, maxWidth: "infinity" }))),
        Dots({ data: days.map(d => doneOn(ctx, d).length / N), columns: 7, gap: 0.25, shape: "rounded", color: ACCENT, today: 27, width: w, height: 172, label: "Goals done on each of the last 28 days" })); };

    if (f === "extraWide") return HStack({ ...base, spacing: 32 },
      VStack({ align: "leading", spacing: 0, ...FULL }, top(76), Spacer({ minLength: 0 }), month()),
      VStack(FULL, rows(Math.floor((ctx.height - 40) / N))));
    if (f === "extraLarge") return VStack(base,
      HStack({ align: "top", spacing: 16, height: 272 }, VStack({ align: "leading", spacing: 0, ...FULL }, VStack({ height: 72, frameAlign: "top" }, hero(34)), rows(40, 2)), tally(112, 150, n)),
      Spacer({ minLength: 0 }), month());

    if (!Object.keys(ctx.state.log).some(d => +d < day)) return VStack(base, top(88), rows(Math.floor((ctx.height - 128) / N)));
    const week = daysFrom(day - 6, 7), bar = 30;
    return VStack(base, top(76), rows(36), Spacer({ minLength: 0 }),
      HStack({ spacing: 0, maxWidth: "infinity" }, week.map(d => { const v = doneOn(ctx, d).length;
        return VStack({ spacing: 4, maxWidth: "infinity" },
          ZStack({ align: "bottom", width: 10, height: bar }, Capsule({ fill: v ? ACCENT : faint(d === day ? 0.5 : 0.22), width: 10, height: Math.max(10, v / N * bar) })),
          t(letter(d), 13, d === day ? "bold" : "regular", { label: sayDay(d, ctx.locale, { weekday: "long" }) + ", " + v + " of 5 done", color: d === day ? INK : GRAY })); })));
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => { const n = doneOn(ctx, today(ctx)).length; return Gauge({ value: n, max: N, valueLabel: String(n), label: "Goals done", style: "circularCapacity" }); },
    rectangular: ctx => { const d = doneOn(ctx, today(ctx)), next = goalsOf(ctx).find((_, i) => !d.includes(i));
      return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" },
        Text(next ? count(N - d.length) : "All five done", { font: 15, weight: "semibold", lineLimit: 1 }),
        Text(next ?? "New five tomorrow", { font: 15, lineLimit: 1 }),
        Progress({ value: d.length, total: N })); },
    inline: ctx => { const left = N - doneOn(ctx, today(ctx)).length; return Text(left ? count(left) : "All five goals done"); },
  },
};
const count = left => left + (left === 1 ? " goal left" : " goals left");
