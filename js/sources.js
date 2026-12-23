(function () {
  const F = window.FAMILY, groups = {};
  F.order.forEach((id, i) => (groups[F.sources[id].group] = groups[F.sources[id].group] || []).push([id, i + 1]));
  document.querySelector("[data-sources]").innerHTML = Object.entries(groups).map(([g, ids]) => `<section class="srcgroup"><h2>${g}</h2><ul class="srcs">${ids.map(([id, n]) => {
    const s = F.sources[id], title = s.url || s.record ? F.link(id, F.esc(s.title)) : F.esc(s.title);
    return `<li id="s-${id}"><span class="n">${n}</span><span>${title}${s.note ? `<small>${F.esc(s.note)}</small>` : ""}</span><span class="kind">${F.kinds[s.kind]}</span></li>`;
  }).join("")}</ul></section>`).join("");
})();
