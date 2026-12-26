// Worker: turns MusicXML into engraved SVG plus the times each note is sounding.
let ready;
const boot = () => ready || (ready = new Promise((ok, no) => {
  try { importScripts('verovio.js'); } catch (e) { no(e); return; }
  const go = () => ok(new verovio.toolkit());
  if (verovio.module.calledRun) go(); else verovio.module.onRuntimeInitialized = go;
}));
self.onmessage = async ({ data: { id, xml, width, scale } }) => {
  try {
    const tk = await boot();
    tk.setOptions({ breaks: 'auto', pageWidth: Math.max(100, Math.round(width * 100 / scale)), pageHeight: 60000, adjustPageHeight: true, scale, header: 'none', footer: 'none', pageMarginLeft: 60, pageMarginRight: 40, pageMarginTop: 30, pageMarginBottom: 60, spacingSystem: 9, xmlIdSeed: 7 });
    if (!tk.loadData(xml)) throw new Error('load');
    const svg = tk.renderToSVG(1), tm = tk.renderToTimemap({ includeMeasures: true }), first = {}, on = [], off = {};
    let q0 = 0, ms = '', fresh = false; const base = (x) => x.replace(/-rend\d+$/, '');
    for (const e of tm) {
      if (e.measureOn) { ms = base(e.measureOn); q0 = e.qstamp; fresh = !(ms in first); first[ms] = 1; }
      if (e.off) for (const x of e.off) if (off[x] === undefined) off[x] = [ms, e.qstamp - q0, e.qstamp];
      if (e.on && fresh) for (const x of e.on) on.push([x, ms, +(e.qstamp - q0).toFixed(4), e.qstamp]);
    }
    postMessage({ id, svg, on: on.map(([x, m, s, q]) => [base(x), m, s, off[x] ? +(off[x][2] - q).toFixed(4) : 0.5]) });
  } catch (e) { postMessage({ id, err: String(e && e.message || e) }); }
};
