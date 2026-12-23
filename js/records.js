(function () {
  const F = window.FAMILY;
  const list = document.querySelector("[data-records]");
  list.innerHTML = Object.entries(F.records).map(([id, r]) => {
    const file = `assets/${r.src || "records/" + r.img}.jpg`;
    const spots = (r.spots || []).map(([x, y, w, h, t], k) => `<button class="spot" data-k="${k}" aria-label="${F.esc(t)}" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%"></button>`).join("");
    const pic = `<img src="${file}" alt="Scan of a record: ${F.esc(r.title)}, ${r.year}" width="${r.size[0]}" height="${r.size[1]}" loading="lazy">`;
    return `<section class="record ${r.spots ? "spots" : ""} ${r.tall ? "tall" : ""} ${r.lines ? "lines" : ""}" id="${id}"${r.lines ? ` style="--tilt:${r.lines}"` : ""} data-b="${r.b || "shtafinsky"}">
      <div><div class="year">${r.year}</div><h2>${r.title}</h2><p>${r.text}</p>
        ${r.spots ? `<div class="decode" aria-live="polite"><b>Read it with us</b><p>Tap a box on the page to see what it says.</p><button>Start from the top</button></div>` : ""}
        <p class="ref" style="margin-top:1rem">${r.ref}. ${r.url ? `<a href="${r.url}" target="_blank" rel="noopener noreferrer">${r.link || "See the whole book on Wikimedia Commons"}</a>` : ""}${r.spots ? ` · <a href="${file}" target="_blank">Open the scan at full size</a>` : ""}</p></div>
      <div class="scan">${r.spots ? pic + spots : `<a href="${file}" target="_blank" aria-label="Open the scan at full size">${pic}</a>`}</div></section>`;
  }).join("");
  list.querySelectorAll(".record.spots").forEach((sec) => {
    const r = F.records[sec.id], dec = sec.querySelector(".decode");
    const show = (k) => {
      sec.querySelectorAll(".spot").forEach((s, n) => s.classList.toggle("on", n === k));
      const [, , , , t, d] = r.spots[k], last = k === r.spots.length - 1;
      dec.innerHTML = `<b>${t}</b><p>${d}</p><button>${last ? "Back to the top" : "Next line"}</button>`;
      dec.querySelector("button").onclick = () => show(last ? 0 : k + 1);
    };
    dec.querySelector("button").onclick = () => show(0);
    sec.querySelectorAll(".spot").forEach((s) => { s.onclick = () => show(+s.dataset.k); });
  });
})();
