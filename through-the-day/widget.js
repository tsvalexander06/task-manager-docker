// Through the day: a tick list. Tap to tick, tap again to untick. Ticks stay until Reset.
const TITLE = "Through the day";
// Each row: [the wording, the heading over it if a group starts here]. Ticks are saved by place in this list, so add new rows at the end.
const ITEMS = [
  ["The idea is still valid"],
  ["Price has reached my area"],
  ["Price has reacted there on the 4H or 1H"],
  ["A 15M entry is forming (waiting for a stack: check the charts more often)"],
  ["Discord ideas saved for tonight's recap, not traded"],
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
    const medium = f === "medium", xl = f === "extraLarge", head = medium ? 32 : xl ? 48 : 40, font = medium ? 13 : xl ? 20 : 15;
    const high = Math.floor((ctx.height - 36 - head) / (medium ? 2 : ITEMS.length));
    return ZStack({ ...base, align: "topTrailing" },
      List({ id: "items", spacing: 0 }, Header({ height: head, align: "top", padding: { trailing: 68 } }, t(TITLE, medium ? 17 : xl ? 28 : 20, "bold", { ...LEFT, minScale: 0.7, height: 32 })),
        ITEMS.map(([words], i) => line(words, i, font, high))), reset);
  },
};
