// Before entry, for Android: a tick list. Tap to tick, tap again to untick. Ticks stay until Reset.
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
const M = Modifier, P = ColorProvider;
// Black with red details, the same in light and dark mode
const K = { ground: P("#000000", "#000000"), ink: P("#FFFFFF", "#FFFFFF"), soft: P("#B3B3B3", "#B3B3B3"), accent: P("#FF453A", "#FF453A"), onAccent: P("#000000", "#000000"), off: P("#8E8E93", "#8E8E93") };
const say = (text, size, weight, color, m = M, more) => Text(text, m, { fontSize: size, fontWeight: weight, color, letterSpacing: 0, lineHeight: size * 1.25, ...more });
const tick = on => Box((on ? M.size(22).background(K.accent, CircleShape) : M.size(22).border(2, K.off, CircleShape)).semantics({ contentDescription: on ? "Ticked" : "Not ticked" }), { contentAlignment: Alignment.Center },
  on ? Icon("check", M.size(14), { tint: K.onAccent, bold: true }) : null);

widget = {
  initialState: { done: [] },
  actions: {
    toggle(ctx, a) { const d = ctx.state.done; ctx.state.done = d.includes(a.i) ? d.filter(i => i !== a.i) : [...d, a.i]; },
    reset(ctx) { ctx.state.done = []; },
  },
  render(ctx) {
    const W = ctx.width, H = ctx.height, E = W < 150 || H < 130 ? 16 : 20, slim = W < 230, flat = H < 130, done = ctx.state.done, any = done.length > 0;
    const size = W >= 300 && H >= 640 ? 15 : 13, gap = slim ? 8 : 12, room = W - 2 * E - 22 - gap, scale = Math.min(ctx.fontScale, 1.3);
    // Where all rows fit, they share what is left of the height. Where not even 1 does, they take their own height. Else k whole rows fill the list, and the rest scrolls
    const lines = words => Math.ceil(words.length * (slim ? 0.7 : 0.52) * size * scale / room), high = ([words, head], air) => Math.max(32, lines(words) * size * 1.25 * scale + air) + (head ? (slim && head.length > 12 ? 40 : 24) * scale : 0);
    const area = flat ? H - 20 : H - 16 - 32 * Math.max(1, scale * 0.9) - 4 - 12, spare = area - ITEMS.reduce((sum, it) => sum + high(it, 8), 0), k = Math.floor(area / Math.max(...ITEMS.map(it => high(it, 3))));
    const all = spare >= 0 || !k, extra = Math.max(0, Math.min(12, spare / ITEMS.length));
    const reset = slim
      ? Box(M.size(32).border(1, any ? K.accent : K.off, CircleShape).clip(CircleShape).clickable(action("reset"), { enabled: any }), { contentAlignment: Alignment.Center }, Icon("arrowCounterClockwise", M.size(18), { tint: any ? K.accent : K.off, contentDescription: "Reset" }))
      : Box(M.height(32).border(1, any ? K.accent : K.off, CircleShape).clip(CircleShape).clickable(action("reset"), { enabled: any }).padding({ horizontal: 12 }), { contentAlignment: Alignment.Center },
        say("Reset", 13, FontWeight.SemiBold, any ? K.accent : K.off, M, { maxLines: 1 }));
    const row = ([words, head], i) => { const on = done.includes(i);
      return Column(all ? M.fillMaxWidth() : M.fillMaxWidth().fillParentMaxHeight(1 / k), { verticalArrangement: Arrangement.Center },
        head ? say(head, 13, FontWeight.Bold, K.accent, M.padding({ top: all ? 6 : 0, bottom: 2 }), { maxLines: slim ? 3 : 1 }) : null,
        Row(M.fillMaxWidth().heightIn({ min: 32 }).toggleable(on, action("toggle", { i })).padding({ vertical: all ? 4 + extra / 2 : 1 }), { horizontalArrangement: Arrangement.spacedBy(gap), verticalAlignment: Alignment.CenterVertically },
          tick(on), say(words, size, on ? FontWeight.Normal : FontWeight.SemiBold, on ? K.soft : K.ink, M.weight(1)))); };
    const list = m => LazyColumn(m, itemsIndexed(ITEMS, { key: i => i }, (i, it) => row(it, i)));
    return MaterialTheme({ colorScheme: { primary: "#FF453A", onPrimary: "#000000" } }, Surface({ color: K.ground, contentColor: K.ink }, flat
      ? Row(M.fillMaxSize().padding({ horizontal: E, vertical: 10 }), { verticalAlignment: Alignment.CenterVertically, horizontalArrangement: Arrangement.spacedBy(8) }, list(M.weight(1).fillMaxHeight()), reset)
      : Column(M.fillMaxSize().padding({ horizontal: E, top: 16 }),
        Row(M.fillMaxWidth().heightIn({ min: 32 }), { verticalAlignment: Alignment.CenterVertically, horizontalArrangement: Arrangement.spacedBy(8) },
          say(TITLE, slim ? 15 : 20, FontWeight.Bold, K.ink, M.weight(1), { maxLines: slim ? 2 : 1 }), reset),
        list(M.weight(1).padding({ top: 4, bottom: 12 })))));
  },
};
