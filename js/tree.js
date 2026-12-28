/* The family tree: fixed positions from data.js, native scrolling, zoom, and a details card. */
(function () {
  const F = window.FAMILY, P = F.people;
  const COL = 146, ROW = 158, PAD = 60, CW = 132, CH = 76;
  const stage = document.querySelector(".stage"), sizer = document.querySelector(".sizer"), canvas = document.querySelector(".canvas");
  const card = document.querySelector(".card");
  const xs = Object.values(P).map((p) => p.x), X0 = Math.min(...xs), Y0 = Math.min(...Object.values(P).map((p) => p.y));
  const px = (x) => PAD + (x - X0) * COL, py = (y) => PAD + (y - Y0) * ROW;
  const W = px(Math.max(...xs)) + CW + PAD, H = py(P.today.y) + CH + PAD;
  const cx = (id) => px(P[id].x) + CW / 2, top = (id) => py(P[id].y), cy = (id) => top(id) + CH / 2;
  let zoom = 1;

  /* ---- family relations ---- */
  const parents = {}, children = {}, partners = {};
  const add = (o, k, v) => { (o[k] = o[k] || []).includes(v) || o[k].push(v); };
  F.unions.forEach((u) => {
    if (u.p.length === 2) { add(partners, u.p[0], u.p[1]); add(partners, u.p[1], u.p[0]); }
    [...u.c, ...(u.maybe || [])].forEach((c) => u.p.forEach((p) => { add(parents, c, p); add(children, p, c); }));
  });

  /* ---- the people we descend from: every parent, and every likely parent, above "Our family today" ---- */
  const direct = new Set(["today"]);
  (function up(id) { (parents[id] || []).forEach((p) => { if (!direct.has(p)) { direct.add(p); up(p); } }); })("today");
  let pruned = false;

  /* ---- lines ---- */
  let edges = "";
  const line = (d, b, ids, cls) => { edges += `<path class="edge ${cls || ""} ${ids.every((i) => direct.has(i)) ? "direct" : ""}" data-b="${b}" data-ids="${ids.join(" ")}" d="${d}"/>`; };
  F.unions.forEach((u) => {
    const b = P[u.p[0]].b, y = cy(u.p[0]);
    if (u.far) {
      /* the grandparents stand far apart: both flow through the gap below their row, side by side, down to each child */
      const mid = top(u.p[0]) + CH + (ROW - CH) / 2, R = 34, tx = cx(u.c[0]);
      const byDistance = [...u.p].sort((a, b) => Math.abs(cx(b) - tx) - Math.abs(cx(a) - tx));
      byDistance.forEach((p, i) => u.c.forEach((c) => {
        const x = cx(p), y0 = top(p) + CH, off = i ? -5 : 5, y1 = mid + off, dir = Math.sign(cx(c) - x), x1 = cx(c) - dir * off;
        line(`M ${x} ${y0} Q ${x} ${y1} ${x + dir * R} ${y1} L ${x1 - dir * R} ${y1} Q ${x1} ${y1} ${x1} ${top(c)}`, P[p].b, [p, c], "far");
      }));
      return;
    }
    let mx = cx(u.p[0]), sy = top(u.p[0]) + CH;
    if (u.p.length === 2) {
      mx = (cx(u.p[0]) + cx(u.p[1])) / 2; sy = y;
      line(`M ${cx(u.p[0])} ${y} L ${cx(u.p[1])} ${y}`, b, u.p);
    }
    const kid = (c, cls) => {
      const yb = top(u.p[0]) + CH + 8, yt = top(c);
      line(`M ${mx} ${sy} L ${mx} ${yb} C ${mx} ${yb + 46} ${cx(c)} ${yt - 50} ${cx(c)} ${yt}`, b, [u.p[0], c], cls);
    };
    u.c.forEach((c) => kid(c));
    (u.maybe || []).forEach((c) => kid(c, "maybe"));
  });
  /* big family names, readable even when the whole tree is in view */
  const signs = [["Kronfeld", 2, 2.55, "kronfeld"], ["Schönberg", 4.2, 1.55, "kronfeld"], ["Deutsch", 7.4, 1.55, "deutsch"], ["Freund", 10, 0.55, "deutsch"], ["Obernbreit", 12.8, 0.55, "deutsch"], ["Steiner", 14.85, 3.3, "deutsch"], ["Brody", 14.8, 1.55, "deutsch"], ["Rambam", 16.7, -0.45, "szymchowicz"], ["Szymchowicz", 22.8, 0.55, "szymchowicz"], ["Shtafinsky", 30.9, 0.4, "shtafinsky"], ["Soltanov", 34.8, 0.4, "shtafinsky"]]
    .map(([t, x, y, b]) => `<text class="sign" data-b="${b}" x="${px(x) + CW / 2}" y="${py(y)}" text-anchor="middle">${t}</text>`).join("");
  canvas.style.width = W + "px";
  canvas.style.height = H + "px";
  canvas.innerHTML = `<svg width="${W}" height="${H}" aria-hidden="true">${edges}${signs}</svg>` + Object.entries(P).map(([id, p]) => {
    const cls = ["node", p.star && "star", p.sure === false && "maybe", p.today && "today", p.mix && "mix"].filter(Boolean).join(" ");
    const mix = p.mix ? `;--one:var(--${p.mix[0]}-tint);--two:var(--${p.mix[1]}-tint)` : "";
    const left = p.today ? cx(id) - 115 : px(p.x);
    return `<button class="${cls}" data-b="${p.b}" data-id="${id}" style="left:${left}px;top:${top(id)}px${mix}"><b>${p.name}</b>${p.dates ? `<span>${p.dates}</span>` : ""}</button>`;
  }).join("");
  const nodeOf = (id) => canvas.querySelector(`[data-id="${id}"]`);

  /* ---- "Ancestors only" ---- */
  const toggle = document.querySelector(".chip.direct");
  function prune(on) {
    pruned = on;
    toggle.setAttribute("aria-pressed", on);
    canvas.classList.toggle("pruned", on);
    canvas.querySelectorAll(".node").forEach((n) => { n.inert = on && !direct.has(n.dataset.id); });
    const now = canvas.querySelector(".node.on");
    if (now && now.inert) close();
  }

  /* ---- zoom and movement ---- */
  /* on a phone the card covers the bottom, so leave room to scroll the lowest people above it */
  function sizeUp() { sizer.style.height = H * zoom + (innerWidth < 640 && !card.hidden ? stage.clientHeight * 0.62 : 0) + "px"; }
  const wholeTree = () => Math.min(stage.clientWidth / W, stage.clientHeight / H);
  function setZoom(z, keep) {
    const old = zoom, mx = (stage.scrollLeft + stage.clientWidth / 2) / old, my = (stage.scrollTop + stage.clientHeight / 2) / old;
    zoom = Math.min(1.5, Math.max(Math.min(0.2, wholeTree()), z));
    canvas.style.transform = `scale(${zoom})`;
    sizer.style.width = W * zoom + "px";
    sizeUp();
    if (keep !== false) { stage.scrollLeft = mx * zoom - stage.clientWidth / 2; stage.scrollTop = my * zoom - stage.clientHeight / 2; }
  }
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function centre(x, y, smooth) {
    stage.scrollTo({ left: x * zoom - stage.clientWidth / 2, top: y * zoom - stage.clientHeight / 2, behavior: smooth && !calm ? "smooth" : "auto" });
  }
  function showBranch(b) {
    const ids = Object.keys(P).filter((id) => (b === "all" || P[id].b === b) && (!pruned || direct.has(id)));
    const xs = ids.map(cx), ys = ids.map(cy);
    const x0 = Math.min(...xs) - CW, x1 = Math.max(...xs) + CW, y0 = Math.min(...ys) - CH, y1 = Math.max(...ys) + CH;
    const fit = Math.min(stage.clientWidth / (x1 - x0), stage.clientHeight / (y1 - y0));
    setZoom(b === "all" ? wholeTree() : Math.min(1, Math.max(0.62, fit)), false);
    /* on small screens a branch does not fit, so aim at the grandparent */
    const g = b !== "all" && fit < 0.62 && F.branches[b].grandparent;
    g ? centre(cx(g), cy(g) - ROW) : centre((x0 + x1) / 2, (y0 + y1) / 2);
  }
  document.querySelector("[data-zoom=in]").onclick = () => setZoom(zoom * 1.25);
  document.querySelector("[data-zoom=out]").onclick = () => setZoom(zoom / 1.25);
  document.querySelectorAll("[data-show]").forEach((x) => { x.onclick = () => { close(); if (x.matches(".chip.plain")) prune(false); showBranch(x.dataset.show); }; });
  toggle.onclick = () => prune(!pruned);

  let drag = null, moved = false;
  stage.addEventListener("pointerdown", (e) => { if (e.pointerType === "mouse" && e.button === 0) { drag = [e.clientX, e.clientY, stage.scrollLeft, stage.scrollTop]; moved = false; } });
  addEventListener("pointermove", (e) => {
    if (!drag) return;
    const dx = e.clientX - drag[0], dy = e.clientY - drag[1];
    if (Math.abs(dx) + Math.abs(dy) > 5) { moved = true; stage.classList.add("drag"); }
    if (moved) { stage.scrollLeft = drag[2] - dx; stage.scrollTop = drag[3] - dy; }
  });
  addEventListener("pointerup", () => { drag = null; stage.classList.remove("drag"); });
  stage.addEventListener("wheel", (e) => { if (e.ctrlKey) { e.preventDefault(); setZoom(zoom * (e.deltaY < 0 ? 1.1 : 0.9)); } }, { passive: false });

  /* ---- one person ---- */
  function kinOf(id) {
    const kin = new Set([id]);
    const walk = (map, x) => (map[x] || []).forEach((y) => { if (!kin.has(y)) { kin.add(y); walk(map, y); } });
    walk(parents, id);
    const down = new Set(kin); walk(children, id); down.forEach((x) => kin.add(x));
    (partners[id] || []).forEach((x) => kin.add(x));
    return kin;
  }
  const people = (label, ids) => ids && ids.length ? `<p class="rel">${label}: ${ids.map((i) => `<button data-go="${i}">${P[i].name}</button>`).join(", ")}</p>` : "";
  function open(id, move, instant) {
    const p = P[id];
    if (pruned && !direct.has(id)) prune(false); /* found by name, or through a link on a card */
    canvas.querySelectorAll(".on").forEach((x) => x.classList.remove("on"));
    nodeOf(id).classList.add("on");
    canvas.classList.toggle("dimmed", !p.today);
    const kin = kinOf(id);
    canvas.querySelectorAll(".node").forEach((n) => n.classList.toggle("kin", kin.has(n.dataset.id)));
    canvas.querySelectorAll(".edge").forEach((e) => e.classList.toggle("kin", e.dataset.ids.split(" ").every((i) => kin.has(i))));
    card.dataset.b = p.b;
    card.innerHTML = `<button class="x" aria-label="Close">✕</button>${p.pic ? `<figure class="face"><img src="assets/pictures/${p.pic}.jpg" alt="Portrait of ${F.esc(p.name)}"><figcaption><a href="sources.html#pictures">Picture credit</a></figcaption></figure>` : ""}<h2>${p.name}</h2>
      ${p.alt ? `<p class="alt">${p.alt}</p>` : ""}${p.dates ? `<p class="dates">${p.dates}</p>` : ""}
      ${p.sure === false ? `<p><span class="sure">Link is likely, not proven</span></p>` : ""}
      <p>${p.text}</p>
      ${people("Parents", parents[id])}${people("Partner", partners[id])}${people("Children", children[id])}${(p.also || []).map(([l, i]) => people(l, [i])).join("")}
      ${p.src.length ? `<h3>Where this comes from</h3><ul>${p.src.map((s) => `<li>${F.link(s, F.esc(F.sources[s].title))}</li>`).join("")}</ul>` : ""}
      ${p.page ? `<a class="btn" href="${p.page}">Read ${p.star ? p.name.split(" ")[0] + "'s" : "the"} story</a>` : ""}`;
    card.hidden = false;
    card.scrollTop = 0;
    sizeUp();
    if (move) {
      if (zoom < 0.62) setZoom(0.85, false);
      const small = innerWidth < 640;
      centre(cx(id) + (small ? 0 : 170), cy(id) + (small ? (stage.clientHeight * 0.31) / zoom : 0), !instant);
    }
    history.replaceState(null, "", "#" + id);
  }
  function close() {
    card.hidden = true;
    sizeUp();
    canvas.classList.remove("dimmed");
    canvas.querySelectorAll(".on").forEach((x) => x.classList.remove("on"));
  }
  canvas.addEventListener("click", (e) => { const n = e.target.closest(".node"); if (n && !moved) open(n.dataset.id, zoom < 0.5); });
  card.addEventListener("click", (e) => {
    if (e.target.closest(".x")) return close();
    const g = e.target.closest("[data-go]");
    if (g) open(g.dataset.go, true);
  });
  addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });

  /* ---- find ---- */
  const find = document.querySelector(".find"), list = document.getElementById("everyone");
  const labels = {};
  Object.entries(P).forEach(([id, p]) => { if (!p.today) labels[`${p.name}${p.dates ? ` (${p.dates})` : ""}`] = id; });
  list.innerHTML = Object.keys(labels).map((l) => `<option value="${F.esc(l)}">`).join("");
  find.addEventListener("change", () => {
    const q = find.value.trim().toLowerCase();
    if (!q) return;
    const hit = labels[find.value] || Object.entries(P).map(([id, p]) => [id, (p.name + " " + (p.alt || "")).toLowerCase()]).filter(([, n]) => n.includes(q)).map(([id]) => id)[0];
    document.getElementById("nohit").hidden = !!hit;
    if (hit) { open(hit, true); find.value = ""; }
  });

  setZoom(1, false);
  const start = location.hash.slice(1);
  if (P[start]) open(start, true, true); else showBranch(innerWidth < 640 ? "kronfeld" : "all");
})();
