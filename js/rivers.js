/* Home page: eight families as eight rivers, time as the direction of flow. */
(function () {
  const F = window.FAMILY;
  const box = document.querySelector(".rivers");
  const moment = document.querySelector(".moment");
  const wide = matchMedia("(min-width: 53rem)");
  const color = { kronfeld: ["#2a5cb0", "#7ea3e0"], deutsch: ["#ae2c5b", "#e08aa9"], szymchowicz: ["#a5550a", "#e0a35c"], shtafinsky: ["#14755a", "#6dbfa4"] };

  /* start = earliest birth that we are sure of, or almost sure of, in that line; a river joins its partner when the couple's first child is born */
  const feeders = [
    { id: "kronfeld", name: "Kronfeld", b: "kronfeld", k: 0, lane: 0.02, from: 1886, join: 1922, to: "zeev" },
    { id: "schonberg", name: "Schönberg", b: "kronfeld", k: 1, lane: 0.14, from: 1881, join: 1922, to: "zeev" },
    { id: "deutsch", name: "Deutsch", b: "deutsch", k: 0, lane: 0.29, from: 1835, join: 1924, to: "esther" },
    { id: "steiner", name: "Steiner", b: "deutsch", k: 1, lane: 0.41, from: 1822, join: 1924, to: "esther" },
    { id: "szymchowicz", name: "Szymchowicz", b: "szymchowicz", k: 0, lane: 0.57, from: 1822, join: 1922, to: "menahem" },
    { id: "rambam", name: "Rambam", b: "szymchowicz", k: 1, lane: 0.69, from: 1835, join: 1922, to: "menahem" },
    { id: "shtafinsky", name: "Shtafinsky", b: "shtafinsky", k: 0, lane: 0.85, from: 1798, join: 1926, to: "riva" },
    { id: "soltanov", name: "Soltanov", b: "shtafinsky", k: 1, lane: 0.97, from: 1863, join: 1926, to: "riva" },
  ];
  const mains = [
    { id: "zeev", name: "Zeev", b: "kronfeld", lane: 0.08, meet: 0.205, end: 0.41, from: 1922, join: 1956 },
    { id: "esther", name: "Esther", b: "deutsch", lane: 0.35, meet: 0.24, end: 0.445, from: 1924, join: 1956 },
    { id: "menahem", name: "Menahem", b: "szymchowicz", lane: 0.63, meet: 0.76, end: 0.555, from: 1922, join: 1949 },
    { id: "riva", name: "Riva", b: "shtafinsky", lane: 0.91, meet: 0.795, end: 0.59, from: 1926, join: 1949 },
  ];
  const moments = [
    { on: "shtafinsky", y: 1835, t: "A clerk in Zolotonosha counts Evel, Sura and their children. Their son Yankel is six.", s: "rec-1835", l: "records.html#r1835" },
    { on: "szymchowicz", y: 1859, t: "Szyja Szymchowicz is born in Góra Kalwaria. Menahem is his great-grandson.", s: "gk-1859", l: "menahem.html" },
    { on: "steiner", y: 1865, t: "Marcus, a tailor's son, is born in Pressburg. He will be the chief rabbi of Bielsko, and Esther's grandfather.", s: "markus-1865 herman-1900", l: "esther.html#pressburg" },
    { on: "deutsch", y: 1900, t: "Julio Deutsch, a timber man from Sisak, marries Laura Freund in Hungary. They will be Esther's grandparents.", s: "julio-1900", l: "esther.html#sisters" },
    { on: "rambam", y: 1862, t: "A teacher in Wyszogród registers his son Dawid, three years late. He is very probably Menahem's grandfather.", s: "wysz-1862", l: "menahem.html#rambam" },
    { on: "kronfeld", y: 1907, at: 1905, t: "Paul Kronfeld, 20, sails from Bremen to New York. He is Zeev's uncle.", s: "ship-paul family", l: "zeev.html#paul" },
    { on: "steiner", y: 1896, t: "Markus Steiner becomes chief rabbi of Bielsko.", s: "wiki-steiner-pl", l: "esther.html" },
    { on: "kronfeld", y: 1886, at: 1889, t: "Albert Kronfeld is born in Sisak. He will be Zeev's father.", s: "yv-albert-pot", l: "zeev.html" },
    { on: "soltanov", y: 1917, t: "The town census finds nine people at the Soltanovs'. Nison sells flour.", s: "rec-1917", l: "records.html#r1917" },
    { on: "shtafinsky", y: 1925, at: 1919, t: "David Shtafinsky marries Khana Soltanova, and signs his name his own way.", s: "rec-1925", l: "records.html#r1925" },
    { on: "esther", y: 1943, t: "Eleven children leave Zagreb. Sixteen days later they are in Palestine.", s: "lebl", l: "esther.html" },
    { on: "zeev", y: 1943, t: "Zdenko leaves the Rab camp and joins the partisans, five days before he turns 21.", s: "romano zbl-zdenko", l: "zeev.html" },
    { on: "menahem", y: 1942, t: "Menahem's parents and sister are taken from the Warsaw Ghetto. He is in the USSR.", s: "pot-symcha pot-cyrla pot-miriam family", l: "menahem.html" },
    { on: "riva", y: 1941, t: "Riva's father works at a factory in Zaporizhzhia. Before the Germans arrive it is moved east with all its workers, and the family goes too.", s: "family", l: "riva.html" },
    { on: "riva", y: 1948, t: "Riva and Menahem, two teachers, get married on 4 December, somewhere in the USSR.", s: "family", l: "riva.html" },
    { on: "zeev", y: 1948, t: "On 20 December the Radnik reaches Haifa. Zeev and his mother are on board, and so are Esther's parents and brother.", s: "ship-kronfeld ship-deutsch", l: "zeev.html#ship" },
    { on: "zeev", y: 1945, at: 1945.5, t: "In a village called Mali Gradac, Zdenko draws a man with a cigarette. He is with the partisans, and carries a pencil.", s: "drawings", l: "zeev.html#drawings" },
    { on: "esther", y: 1949, at: 1952, when: "After 1948", t: "At the gate of the port of Haifa, Zeev makes a cynical remark about Esther's navy hat. They get married.", s: "family zbl-zdenko", l: "esther.html#hat" },
    { on: "zeev", y: 1971, t: "The Kronfelds become the Nirs. It is official: it is in the gazette.", s: "gazette-1971", l: "zeev.html" },
    { on: "menahem", y: 1960, t: "Menahem starts work as a physicist at the Hebrew University in Jerusalem.", s: "bio-menahem", l: "menahem.html#physics" },
    { on: "menahem", y: 1990, t: "In one day Menahem writes fifteen pages, one for each relative he could name.", s: "pot-symcha", l: "menahem.html" },
  ];

  const scale = [[1795, 0], [1880, 0.24], [1918, 0.46], [1950, 0.76], [2026, 1]];
  function t(year) {
    for (let i = 1; i < scale.length; i++) {
      const [y0, a] = scale[i - 1], [y1, b] = scale[i];
      if (year <= y1) return a + ((year - y0) / (y1 - y0)) * (b - a);
    }
    return 1;
  }

  function draw() {
    const h = wide.matches;
    const W = h ? 1200 : 400, H = h ? 590 : 1240;
    const pt = (year, lane) => h ? [70 + t(year) * 990, 34 + lane * 490] : [44 + lane * 330, 105 + t(year) * 990];
    const seaAt = h ? 1045 : 1085;
    const f = (n) => n.toFixed(1);
    const P = (p) => p.map(f).join(" ");
    const seg = (a, b) => h
      ? `C ${P([(a[0] + b[0]) / 2, a[1]])} ${P([(a[0] + b[0]) / 2, b[1]])} ${P(b)}`
      : `C ${P([a[0], (a[1] + b[1]) / 2])} ${P([b[0], (a[1] + b[1]) / 2])} ${P(b)}`;
    const main = Object.fromEntries(mains.map((m) => [m.id, m]));
    const paths = {};
    let flows = "";
    const flow = (id, d, col, w, delay) => { paths[id] = d; flows += `<path class="flow" id="f-${id}" pathLength="1" d="${d}" stroke="${col}" stroke-width="${w}" style="--d:${delay}s"/>`; };

    [...feeders].reverse().forEach((r) => {
      const m = main[r.to];
      const a = pt(r.from, r.lane), b = pt(Math.max(r.from + 4, r.join - 20), r.lane), c = pt(r.join, m.lane);
      flow(r.id, `M ${P(a)} L ${P(b)} ${seg(b, c)}`, color[r.b][r.k], h ? 11 : 9, t(r.from) * 0.8);
    });
    mains.forEach((m) => {
      const a = pt(m.from, m.lane), b = pt(1940, m.lane), c = pt(m.join, m.meet), d = pt(1990, m.meet), e = pt(2026, m.end);
      const tail = h ? `L ${f(seaAt + 60)} ${f(e[1])}` : `L ${f(e[0])} ${f(seaAt + 60)}`;
      flow(m.id, `M ${P(a)} L ${P(b)} ${seg(b, c)} L ${P(d)} ${seg(d, e)} ${tail}`, color[m.b][0], h ? 17 : 12, 1.1);
    });

    /* years */
    let axis = "";
    [1800, 1850, 1900, 1925, 1950, 1975, 2000].forEach((y) => {
      const p = pt(y, 0);
      axis += h
        ? `<line x1="${f(p[0])}" x2="${f(p[0])}" y1="14" y2="548" stroke="#cbdad9"/><text class="yr" x="${f(p[0])}" y="570" text-anchor="middle">${y}</text>`
        : `<line y1="${f(p[1])}" y2="${f(p[1])}" x1="34" x2="400" stroke="#cbdad9"/><text class="yr" x="0" y="${f(p[1] + 4)}">${y}</text>`;
    });
    const w0 = pt(1939, 0), w1 = pt(1945, 0);
    const war = h
      ? `<rect x="${f(w0[0])}" y="14" width="${f(w1[0] - w0[0])}" height="534" fill="#15283a" opacity=".13"/><text class="war" x="${f((w0[0] + w1[0]) / 2)}" y="8" text-anchor="middle">War</text>`
      : `<rect y="${f(w0[1])}" x="34" height="${f(w1[1] - w0[1])}" width="366" fill="#15283a" opacity=".13"/><text class="war" x="0" y="${f((w0[1] + w1[1]) / 2 + 4)}">War</text>`;

    /* names */
    let names = "";
    feeders.forEach((r) => {
      const p = pt(r.from, r.lane);
      names += h
        ? (r.from < 1810
          ? `<text class="src" x="${f(p[0] - 6)}" y="${f(p[1] - 14)}" style="fill:${color[r.b][0]}">${r.name}</text>`
          : `<text class="src" x="${f(p[0] - 14)}" y="${f(p[1] + 6)}" text-anchor="end" style="fill:${color[r.b][0]}">${r.name}</text>`)
        : `<text class="src" transform="translate(${f(p[0] + 4)} ${f(p[1] - 13)}) rotate(-62)" style="fill:${color[r.b][0]};font-size:16px">${r.name}</text>`;
    });
    mains.forEach((m) => {
      const p = pt(h ? 1932.5 : 1931, m.lane);
      names += `<text class="gp" x="${f(p[0])}" y="${f(h ? p[1] - 16 : p[1] + 7)}" text-anchor="middle" style="fill:${color[m.b][0]}${h ? "" : ";font-size:20px"}">${m.name}</text>`;
    });

    /* the sea */
    const wavy = (off, amp) => {
      let d = "";
      if (h) { d = `M ${W + 40} -80 L ${off} -80`; for (let y = -80; y < H + 20; y += 60) d += ` q ${amp} 15 0 30 q ${-amp} 15 0 30`; d += ` L ${W + 40} ${H + 40} Z`; }
      else { d = `M -40 ${H + 40} L -40 ${off}`; for (let x = -40; x < W + 40; x += 60) d += ` q 15 ${amp} 30 0 q 15 ${-amp} 30 0`; d += ` L ${W + 80} ${H + 40} Z`; }
      return d;
    };
    const sway = h ? "--sy:26px;--sx:-6px" : "--sx:26px;--sy:-5px";
    const sea = `<g clip-path="url(#seaclip)"><path class="wave" style="${sway}" d="${wavy(seaAt - 14, 20)}" fill="#8cc6cd"/><path class="wave b" style="${sway}" d="${wavy(seaAt + 8, 18)}" fill="#3f93a2"/><path class="wave" style="${sway}" d="${wavy(seaAt + 34, 16)}" fill="#0d5c6e"/></g>
      <text class="haifa" x="${h ? 1137 : 200}" y="${h ? 292 : 1192}" text-anchor="middle">Haifa</text>`;

    box.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="group" aria-label="Eight families drawn as rivers from 1798 to today. They join in pairs, become four grandparents, and reach the sea at Haifa.">
      <defs><clipPath id="seaclip"><rect x="0" y="0" width="${W}" height="${H}" rx="${h ? 22 : 16}"/></clipPath></defs>
      ${axis}${war}${flows}${sea}${names}<g class="dots"></g></svg>`;

    const dots = box.querySelector(".dots");
    moments.forEach((m) => {
      const path = box.querySelector("#f-" + m.on);
      const target = pt(m.at || m.y, 0)[h ? 0 : 1];
      let lo = 0, hi = path.getTotalLength();
      for (let i = 0; i < 24; i++) { const mid = (lo + hi) / 2; path.getPointAtLength(mid)[h ? "x" : "y"] < target ? (lo = mid) : (hi = mid); }
      const p = path.getPointAtLength(lo);
      const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
      g.setAttribute("class", "dot");
      g.setAttribute("tabindex", "0");
      g.setAttribute("role", "button");
      g.setAttribute("aria-label", `${m.when || m.y}: ${m.t}`);
      g.innerHTML = `<circle class="hit" cx="${f(p.x)}" cy="${f(p.y)}" r="${h ? 18 : 20}"/><circle class="pip" cx="${f(p.x)}" cy="${f(p.y)}" r="7.5"/>`;
      const go = () => { dots.querySelectorAll(".on").forEach((x) => x.classList.remove("on")); g.classList.add("on"); tell(m); };
      g.addEventListener("click", go);
      g.addEventListener("mouseenter", go);
      g.addEventListener("focus", go);
      g.addEventListener("keydown", (e) => { if (e.key === "Enter") location.href = m.l; });
      dots.append(g);
    });
    requestAnimationFrame(() => requestAnimationFrame(() => box.classList.add("go")));
  }

  function tell(m) {
    const line = [...feeders, ...mains].find((r) => r.id === m.on);
    moment.dataset.b = line.b;
    moment.innerHTML = `<div class="when">${m.when || m.y}</div><p>${m.t}${F.cite(m.s)}</p><a href="${m.l}">Read more</a>`;
  }

  draw();
  wide.addEventListener("change", draw);
})();
