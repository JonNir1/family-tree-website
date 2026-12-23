/* Shared by every page: header, footer, source links, tooltips. */
(function () {
  const F = window.FAMILY;
  const order = Object.keys(F.sources);
  const kinds = { record: "Record", book: "Published work", testimony: "Testimony page", family: "Family memory", tree: "Online family tree" };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  function hrefOf(id) {
    const s = F.sources[id];
    if (s.url) return s.url;
    if (s.record) return "records.html#" + s.record;
    return "sources.html#s-" + id;
  }
  function link(id, label, cls) {
    const s = F.sources[id];
    const out = s.url ? ' target="_blank" rel="noopener noreferrer"' : "";
    return `<a class="${cls || ""}" href="${esc(hrefOf(id))}" data-src="${id}"${out}>${label}</a>`;
  }
  function cite(ids) {
    const list = (Array.isArray(ids) ? ids : ids.trim().split(/\s+/)).filter((id) => {
      if (!F.sources[id]) console.error("Unknown source:", id);
      return F.sources[id];
    });
    const links = list.map((id) => {
      const n = order.indexOf(id) + 1;
      return link(id, `<span aria-hidden="true">${n}</span>`, "cite").replace("<a ", `<a aria-label="Source ${n}: ${esc(F.sources[id].title)}" `);
    });
    return `<span class="cites">${links.join("")}</span>`;
  }
  Object.assign(F, { order, kinds, esc, link, cite, hrefOf });

  /* ---- shell ---- */
  const here = location.pathname.split("/").pop() || "index.html";
  const pages = [["tree.html", "Tree"], ["map.html", "Journeys"], ["zeev.html", "Zeev"], ["esther.html", "Esther"], ["menahem.html", "Menahem"], ["riva.html", "Riva"], ["records.html", "Old papers"], ["questions.html", "Open questions"], ["quiz.html", "Quiz"]];
  const nav = pages.map(([h, t]) => `<a href="${h}"${h === here ? ' aria-current="page"' : ""}>${t}</a>`).join("");
  document.body.insertAdjacentHTML("afterbegin", `
    <a class="skip" href="#main">Skip to content</a>
    <header class="top"><div class="wrap">
      <a class="brand" href="index.html">How we got to Haifa</a>
      <button class="menu" aria-expanded="false" aria-controls="nav">Menu</button>
      <nav class="nav" id="nav" aria-label="Main">${nav}</nav>
    </div></header>`);
  document.body.insertAdjacentHTML("beforeend", `
    <footer class="foot"><div class="wrap">
      <p>Every small number is a link to the source behind the sentence. <a href="sources.html">All sources, and how sure we are</a></p>
      <p>Spotted a mistake, or remember it differently? Tell whoever sent you this site. The <a href="questions.html">open questions</a> are waiting for you.</p>
    </div></footer>`);
  const menu = document.querySelector(".menu");
  menu.addEventListener("click", () => {
    const open = document.getElementById("nav").classList.toggle("open");
    menu.setAttribute("aria-expanded", open);
  });

  /* ---- <cite data-s="id id"> becomes numbered links ---- */
  F.hydrate = (root) => root.querySelectorAll("[data-s]").forEach((el) => { el.outerHTML = cite(el.dataset.s); });
  F.hydrate(document);

  /* ---- tooltips on source links ---- */
  let tip;
  const hide = () => { if (tip) { tip.remove(); tip = null; } };
  const show = (a) => {
    hide();
    const s = F.sources[a.dataset.src];
    tip = document.createElement("div");
    tip.className = "tip";
    tip.innerHTML = `<b>${esc(s.title)}</b><span>${kinds[s.kind]}${s.note ? ". " + esc(s.note) : ""}</span>`;
    document.body.append(tip);
    const r = a.getBoundingClientRect(), t = tip.getBoundingClientRect();
    const left = Math.min(Math.max(8, r.left + r.width / 2 - t.width / 2), innerWidth - t.width - 8);
    const above = r.top > t.height + 80;
    tip.style.left = left + scrollX + "px";
    tip.style.top = (above ? r.top - t.height - 8 : r.bottom + 8) + scrollY + "px";
  };
  const over = (e) => { const a = e.target.closest && e.target.closest("a[data-src]"); a ? show(a) : hide(); };
  document.addEventListener("mouseover", over);
  document.addEventListener("focusin", over);
  document.addEventListener("focusout", hide);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") hide(); });

  /* content drawn by scripts can move the target of a #link, so jump again once it is there */
  addEventListener("load", () => {
    if (location.hash.length < 2) return;
    const el = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (el) el.scrollIntoView({ behavior: "instant" });
  });
})();
