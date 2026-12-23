(function () {
  const F = window.FAMILY, box = document.querySelector(".quizbox");
  let i, score;
  function start() { i = 0; score = 0; ask(); }
  function ask() {
    const q = F.quiz[i];
    box.dataset.b = q.b;
    box.innerHTML = `<p>Question ${i + 1} of ${F.quiz.length}</p><h2>${q.q}</h2><div class="opts">${q.o.map((o, k) => `<button data-k="${k}">${o}</button>`).join("")}</div><div class="after" aria-live="polite"></div>`;
    box.querySelector(".opts").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b && !b.disabled) answer(+b.dataset.k); });
  }
  function answer(k) {
    const q = F.quiz[i], good = k === q.a;
    score += good;
    box.querySelectorAll(".opts button").forEach((b, n) => { b.disabled = true; if (n === q.a) b.classList.add("right"); else if (n === k) b.classList.add("wrong"); });
    const last = i === F.quiz.length - 1;
    box.querySelector(".after").innerHTML = `<p><b>${good ? "Right." : `Not this time. It's “${q.o[q.a]}”.`}</b> ${q.why}${F.cite(q.s)}</p><button class="btn">${last ? "See my score" : "Next question"}</button>`;
    const next = box.querySelector(".after .btn");
    next.onclick = () => { i++; last ? end() : ask(); };
    next.focus({ preventScroll: true });
  }
  function end() {
    const n = F.quiz.length;
    const line = score === n ? "Perfect. You should be writing this website." : score >= 7 ? "Very good. Grandparents everywhere are proud." : score >= 4 ? "Not bad. A walk through the tree will fix the rest." : "Everyone starts somewhere. The tree is a good place.";
    box.removeAttribute("data-b");
    box.innerHTML = `<p>Your score</p><h2>${score} out of ${n}</h2><p class="lede">${line}</p><div class="btns"><button class="btn">Play again</button><a class="btn quiet" href="tree.html">Open the tree</a></div>`;
    box.querySelector("button").onclick = start;
  }
  start();
})();
