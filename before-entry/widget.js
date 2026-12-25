// Before entry: a tick list. Tap to tick, tap again to untick. Ticks stay until Reset.
const TITLE = "Before entry";
// Each row: [the wording, the heading over it if a group starts here]. Ticks are saved by place in this list, so add new rows at the end.
const ITEMS = [
  ["No major news close to the position"],
  ["The 4H and 1H are not against me", "Higher timeframe candles"],
  ["No wicks showing clear pressure against me"],
  ["The entry I forecasted this morning is present", "Setup"],
  ["Ray lines tapped: RE. If not, wait for another candle to confirm the bias, then RE"],
  ["We have broken past the entry structure impulsively"],
  ["The 15M/5M stack has 2 clear bottoms/tops and 6-8 candles"],
  ["Checked if we are reacting from anywhere, and if it changes the risk"],
  ["Risk graded. If I have to think about it, it's Medium", "Risk"],
  ["The risk size matches the grade"],
  ["Alert for BE is set"],
];

// The look of Daily Five
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const INK = { light: "#321800", dark: "#FEEFE3" }, GRAY = { light: "#321800BF", dark: "#FEEFE3B8" }, ACCENT = { light: "#6B3900", dark: "#FFB578" };
const GROUND = { light: "#FFC79B", dark: "#3C1E01" };
const faint = opacity => ({ color: INK, opacity });
const LEFT = { maxWidth: "infinity", frameAlign: "leading" };
const base = { containerBackground: { linear: [GROUND, GROUND] }, tint: ACCENT, color: INK, design: "rounded", padding: { horizontal: 4, bottom: 4 }, align: "leading", spacing: 0, ...FULL };
const t = (s, font, weight, o = {}) => Text(s, { font, weight, color: INK, lineLimit: 1, ...o });
const tick = on => Icon(on ? "check-circle" : "circle", { style: on ? "fill" : "regular", label: on ? "Ticked" : "Not ticked", font: 20, color: on ? ACCENT : faint(0.6), effect: { value: on } });

widget = {
  layout: 2,
  initialState: { done: [] },
  actions: {
    toggle(ctx, a) { const d = ctx.state.done; ctx.state.done = d.includes(a.i) ? d.filter(i => i !== a.i) : [...d, a.i]; },
    reset(ctx) { ctx.state.done = []; },
  },
  render(ctx) {
    const f = ctx.family, small = f === "small", done = ctx.state.done;
    const reset = Button({ action: "reset", hidden: !done.length }, HStack({ height: 32, padding: { horizontal: small ? 8 : 12 }, clip: "capsule", border: { color: faint(0.3), width: 1 } }, t("Reset", 13, "semibold")));
    if (small) { // too narrow for the list: the next open row, in full
      const next = ITEMS.findIndex((_, i) => !done.includes(i));
      return VStack(base, HStack({ spacing: 0, height: 32, maxWidth: "infinity" },
        next < 0 ? tick(true) : Button({ action: "toggle", args: { i: next } }, Icon("circle", { label: "Not ticked", font: 20, color: faint(0.6), width: 32, height: 32, frameAlign: "leading" })), Spacer({ minLength: 0 }), reset),
        t(next < 0 ? "All ticked" : ITEMS[next][0], next < 0 ? 20 : 13, "semibold", { lineLimit: 6, lineGap: 0, ...FULL, frameAlign: "bottomLeading" }));
    }
    const line = (words, i, font, height, o = {}) => { const on = done.includes(i);
      return Button({ action: "toggle", args: { i } }, HStack({ spacing: 8, height, maxWidth: "infinity" }, tick(on),
        t(words, font, on ? "regular" : "semibold", { color: on ? GRAY : INK, lineLimit: 4, lineGap: 0, ...LEFT, ...o }))); };
    const title = t(TITLE, f === "extraLarge" ? 28 : 17, "bold", { ...LEFT, minScale: 0.8, height: f === "extraLarge" ? 34 : 24 });
    const group = (head, height) => t(head, 13, "bold", { color: ACCENT, height, maxWidth: "infinity", frameAlign: "bottomLeading" });
    if (f === "extraLarge") // all rows at once: 1, 2 or 3 lines each
      return VStack(base, HStack({ spacing: 8, height: 34, maxWidth: "infinity" }, title, reset), Spacer({ minLength: 0 }),
        ITEMS.map(([words, head], i) => [head ? group(head, 27) : null, line(words, i, 13, words.length > 76 ? 48 : words.length > 36 ? 36 : 32)]));
    const medium = f === "medium", high = Math.floor((ctx.height - 68) / (medium ? 2 : 6));
    return ZStack({ ...base, align: "topTrailing" },
      List({ id: "items", spacing: 0 }, Header({ height: 32, align: "top", padding: { trailing: 68 } }, title),
        ITEMS.map(([words, head], i) => head && !medium ? VStack({ spacing: 0, height: high, maxWidth: "infinity" }, group(head, 16), line(words, i, 13, high - 16)) : line(words, i, 13, high))), reset);
  },
};
