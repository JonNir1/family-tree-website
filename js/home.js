/* Home page: "Tell me something" */
(function () {
  const F = window.FAMILY, box = document.querySelector(".tell");
  const deck = F.facts.map((f) => [Math.random(), f]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
  let i = -1;
  function next() {
    const f = deck[(i = (i + 1) % deck.length)];
    box.dataset.b = f.b;
    box.querySelector("h2").textContent = f.t;
    box.querySelector("p").innerHTML = f.d + F.cite(f.s);
    box.querySelector(".btns a").href = f.l;
  }
  box.querySelector("button").onclick = next;
  next();
})();
