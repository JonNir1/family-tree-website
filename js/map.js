/* Journeys: a simplified hand-made map (not survey-accurate) and a camera that follows each step. */
(function () {
  const F = window.FAMILY;
  const K = 40;
  const px = (lon) => (lon - 8) * K;
  const merc = (lat) => Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)) * (180 / Math.PI);
  const TOP = merc(58);
  const py = (lat) => (TOP - merc(lat)) * K;
  const pts = (s) => s.trim().split(/\s+/).map((p) => p.split(",").map(Number)).map(([a, b]) => [px(a), py(b)]);
  function smooth(p, closed) {
    const n = p.length, at = (i) => (closed ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))]);
    let d = `M ${p[0].map((v) => v.toFixed(1)).join(" ")}`;
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), e = at(i + 2), k = 0.13;
      d += ` C ${[b[0] + (c[0] - a[0]) * k, b[1] + (c[1] - a[1]) * k, c[0] - (e[0] - b[0]) * k, c[1] - (e[1] - b[1]) * k, c[0], c[1]].map((v) => v.toFixed(1)).join(" ")}`;
    }
    return d + (closed ? " Z" : "");
  }

  const seas = [
    /* Mediterranean with the Adriatic and the Aegean */
    `4,43.4 7.5,43.8 8.9,44.4 9.8,44.05 10.3,43.5 10.5,42.95 11.1,42.4 11.8,42.1 12.3,41.75 13.05,41.22 13.6,41.22 14.25,40.8 14.4,40.6 14.8,40.65 15.3,40 15.65,40.05 16,39.35 15.85,38.65 15.65,38.1 16.05,37.92 16.6,38.4 17.15,39.05 16.5,39.7 17.2,40.45 18,40.05 18.37,39.8 18.5,40.15 18,40.65 16.9,41.13 15.9,41.6 16.2,41.88 15,42 14.2,42.5 13.5,43.62 12.6,44.07 12.3,44.45 12.5,44.95 12.3,45.4 13.4,45.68 13.75,45.65 13.5,45.5 13.63,45.08 13.85,44.8 14.15,45 14.4,45.33 14.57,45.25 14.9,45 14.92,44.7 15.07,44.53 15.2,44.12 15.9,43.7 16.45,43.5 17,43.3 17.45,43.03 18.1,42.65 19.1,42.1 19.4,41.85 19.45,41.3 19.4,40.45 20,39.85 20.25,39.5 20.75,38.95 21.3,38.33 21.75,38.3 22.5,38.3 22.95,37.97 22.2,38.13 21.7,38.2 21.35,38.15 21.15,37.9 21.6,37.25 21.7,36.8 22.1,37 22.48,36.4 22.6,36.75 23.2,36.45 22.9,37.15 22.8,37.55 23.5,37.4 23.05,37.9 23.6,37.93 24.03,37.65 24.05,38.1 24.55,38 24.2,38.6 23.3,39 23,39.3 23.35,39.2 22.6,40 22.6,40.3 22.9,40.6 23.35,40.2 23.4,39.95 23.7,40.2 24,39.95 23.85,40.35 24.35,40.15 23.8,40.6 24.4,40.93 25.9,40.85 26.05,40.65 26.8,40.65 26.2,40.08 26.05,39.5 26.9,39.55 26.65,39.25 26.75,38.7 27.1,38.42 26.4,38.65 26.3,38.25 27.25,37.85 27.25,37.35 27.3,37 28.2,37.03 27.4,36.68 28.3,36.8 29.1,36.6 29.65,36.17 30.4,36.2 30.7,36.85 32,36.53 32.8,36.03 34,36.3 34.65,36.78 35.4,36.55 36.15,36.6 35.8,36.3 35.95,36.05 35.75,35.5 35.87,34.9 35.8,34.45 35.47,33.9 35.2,33.27 35.1,33.09 35.07,32.93 35.07,32.85 35.02,32.815 34.98,32.835 34.95,32.82 34.93,32.7 34.87,32.45 34.75,32.07 34.4,31.5 33.8,31.15 32.3,31.28 31.85,31.53 30.4,31.47 29.9,31.2 28.95,30.85 27.25,31.38 25.15,31.55 24,32.1 22.65,32.78 21.6,32.93 20.05,32.1 20,31 19.2,30.3 16.6,31.2 15.2,32.35 13.2,32.9 12,32.95 10.1,33.9 10.75,34.75 11.05,35.5 10.6,36.4 11,37.05 10.3,36.85 9.8,37.3 7,36.9 4,36.8`,
    /* Black Sea */
    `29.1,41.22 28.05,41.85 27.5,42.5 27.95,43.2 28.45,43.38 28.65,44.17 29.65,44.8 29.75,45.3 30.75,46.48 31.5,46.6 31.9,46.4 32.4,46.1 33.6,46.1 32.5,45.35 33.4,45.18 33.4,44.6 33.75,44.4 34.2,44.5 35.4,45.02 36.45,45.08 37.3,44.9 37.8,44.65 39.05,44.1 39.7,43.58 41,43 41.65,42.15 41.6,41.65 40.5,41.05 39.7,41.02 38.4,40.93 36.4,41.3 36,41.73 35.2,42.05 33.75,41.98 31.8,41.47 30.2,41.17`,
    /* Azov, Marmara */
    `36.5,45.4 35.3,45.35 34.8,46.1 35.3,46.4 36.8,46.75 37.5,47.05 38.2,47.1 39.25,47.2 38.2,46.7 37.9,46 37.6,45.6 36.9,45.4`,
    `26.7,40.4 27.5,40.97 28.2,41.05 28.95,40.98 29.4,40.75 28.9,40.4 27.9,40.4 27.3,40.42`,
    /* Baltic */
    `10.1,54.4 10.9,53.97 12.1,54.17 12.5,54.48 13.4,54.65 14.2,53.93 15.6,54.18 17.5,54.77 18.4,54.8 18.7,54.37 19.9,54.65 19.95,54.95 21.1,55.7 21,56.5 21.5,57.4 21.6,60 16.9,60 16.45,57.2 16.35,56.6 15.6,56.17 14.35,55.55 13.15,55.37 12.95,55.6 12.65,56.05 12.6,56.9 11.9,57.6 11.3,60 9.8,60 10.5,57.5 10.9,56.4 10.2,55.9 9.7,55.4 9.9,54.8`,
  ];
  const isles = [
    `12.5,38 13.35,38.18 15.6,38.27 15.1,37.5 15.1,36.68 14.3,37 12.9,37.55`,
    `8.4,39.2 9,39 9.6,39.2 9.7,40.5 9.2,41.25 8.4,40.9`, `9.4,43 9.55,42.1 9.2,41.4 8.6,41.9 8.6,42.4`,
    `23.55,35.5 24.1,35.55 25.1,35.35 26.3,35.25 25.7,35 24.75,34.93 23.6,35.25`,
    `32.3,35.05 32.95,35.4 34.55,35.68 33.95,35 33,34.57 32.4,34.75`,
    `27.7,36.15 28.2,36.45 28.05,36.05 27.75,35.9`, `25.9,39.2 26.4,39.35 26.55,39 26.1,39.05`,
    `11.1,55.7 12.5,56.05 12.55,55.6 12.1,54.95 11.2,55.2`, `18.2,57.3 18.8,57.9 18.7,57.3 18.2,56.95`,
    `14.45,45.15 14.68,45.2 14.75,45.05 14.7,44.97 14.5,44.98`, `14.35,45.1 14.42,44.85 14.45,44.65 14.3,44.9`, `14.68,44.83 14.78,44.8 14.86,44.72 14.76,44.72`,
    `14.85,44.6 15,44.45 15.2,44.3 14.95,44.42`, `19.65,39.8 19.95,39.7 20.1,39.4 19.8,39.55`,
  ];
  const rivers = [
    `18.9,49.6 19.9,50.05 21.4,50.6 21.9,51.4 21.25,51.95 21,52.25 19.7,52.55 18.6,53.05 18.75,54.35`,
    `32,54.8 30.35,53.9 30.3,52.4 30.55,50.45 31.45,49.75 32.05,49.43 33.4,49.05 35.05,48.5 35.15,47.85 33.4,46.8 32.3,46.5`,
    `8,48 10,48.4 13.4,48.6 16.37,48.2 17.1,48.15 18.75,47.8 19.05,47.5 18.85,46 19,45.3 20.45,44.8 22.5,44.6 24,43.75 27.3,44.1 28,45.3 29.6,45.2`,
    `14,46.4 15.97,45.78 16.4,45.47 18,45.1 20.4,44.8`,
  ];

  const at = {
    zagreb: [15.98, 45.81, "Zagreb"], coast: [14.57, 45.27, "Kraljevica"], rijeka: [14.42, 45.32, "Rijeka"], rab: [14.76, 44.76, "Rab"], banija: [16.28, 45.33, "Banija"], gradac: [16.22, 45.27, "Mali Gradac"],
    budapest: [19.04, 47.5, "Budapest"], istanbul: [28.98, 41.02, "Istanbul"], aleppo: [37.16, 36.2, "Aleppo"], beirut: [35.5, 33.89, "Beirut"], rosh: [35.1, 33.09, "Rosh HaNikra"], atlit: [34.95, 32.69, "Atlit"], shaar: [35.11, 32.72, "Sha'ar HaAmakim"], haifa: [35.0, 32.8, "Haifa"], jerusalem: [35.21, 31.77, "Jerusalem"],
    ger: [21.24, 51.98, "Góra Kalwaria"], lodz: [19.46, 51.76, "Łódź"], warsaw: [21.01, 52.23, "Warsaw"],
    vienna: [16.37, 48.21, "Vienna"], wysz: [20.19, 52.39, "Wyszogród"], horod: [31.45, 49.29, "Horodyshche"],
    helm: [31.8, 49.86, "Helmiaziv"], zapor: [35.14, 47.84, "Zaporizhzhia"], makey: [37.97, 48.05, "Makeyevka"], moscow: [37.62, 55.75, "Moscow"], vladimir: [40.41, 56.13, "Vladimir"], luki: [30.52, 56.34, "Velikiye Luki"], east: [45.5, 53.6, "Somewhere in the east →"], zolo: [32.04, 49.67, "Zolotonosha"],
    press: [17.11, 48.15, "Pressburg (Bratislava)"], bielsko: [19.05, 49.82, "Bielsko"], lwow: [24.03, 49.84, "Lwów"], tagil: [45.5, 56.2, "Nizhny Tagil, the Urals →"], siberia: [45.5, 55.4, "Siberia, far to the east →"],
  };

  /* u:true = we don't know the way between the previous stop and this one. z = map width in degrees. via = points on the way, for a leg by sea */
  const journeys = {
    esther: { b: "deutsch", name: "Esther, 1943", steps: [
      { a: "zagreb", z: 9, w: "7 February 1943", h: "Eleven children leave", t: "They set out from the Jewish community's building at Trenkova 9. The youngest is 11, the oldest 16. A nurse takes them as far as the Hungarian border.", s: "lebl" },
      { a: "budapest", z: 11, w: "February 1943", h: "Through Budapest", t: "Theirs was the last such group to reach Palestine by way of Budapest.", s: "lebl" },
      { a: "istanbul", z: 24, w: "February 1943", h: "A meeting in Istanbul", t: "Marija Bauer, whose efforts had started the rescue, was waiting for them. Her own grandson was not in the group.", s: "lebl" },
      { a: "aleppo", z: 17, w: "February 1943", h: "Across Turkey to Aleppo", t: "From Istanbul the route ran south and east, into Syria.", s: "lebl" },
      { a: "beirut", z: 8, w: "February 1943", h: "Down the coast", t: "Beirut, and then the last stretch along the sea.", s: "lebl" },
      { a: "rosh", z: 2.6, w: "February 1943", h: "The border at Rosh HaNikra", t: "The children cross into Palestine.", s: "lebl" },
      { a: "atlit", z: 1.7, w: "23 February 1943", h: "Atlit, sixteen days later", t: "Henrietta Szold interviews the children. They ask for one thing: to stay together.", s: "lebl" },
      { a: "shaar", z: 1.2, w: "1943", h: "A kibbutz for all eleven", t: "They get their wish. The first home is Kibbutz Sha'ar HaAmakim.", s: "lebl" },
    ] },
    zeev: { b: "kronfeld", name: "Zeev, 1941–1948", steps: [
      { a: "zagreb", z: 7, w: "1922", h: "Zdenko Kronfeld of Zagreb", t: "Born on 14 September 1922, the son of Albert and Ruža. He is 18 when the Ustaše take power in April 1941.", s: "zbl-zdenko" },
      { a: "coast", z: 4.5, w: "1941–1942", h: "Escape to the coast", t: "He flees to the Croatian coast. In early November 1942 the Italians intern him in the camp at Kraljevica. His mother is on the same camp's list.", s: "zbl-zdenko romano yv-zdenko-1943 yv-ruza-1943" },
      { a: "rab", z: 3, w: "June 1943", h: "The island of Rab", t: "The prisoners are moved to a camp on the island.", s: "romano zbl-zdenko" },
      { a: "banija", z: 4.5, w: "9 September 1943", h: "With the partisans", t: "He joins the Rab Jewish Battalion, then units of the 7th Banija Division. Vlado Granski, the son of his cousin Stefa, joins on the same day. The pin marks the Banija region; we don't know exactly where he fought.", s: "romano zbl-zdenko" },
      { a: "gradac", z: 3, w: "11 March 1945", h: "A portrait in Mali Gradac", t: "In this village in Banija he draws Josip Vitlin with a cigarette. A year earlier, in February 1944, he drew two people at Kestenova Gora, where the partisans had a hospital. We could not find that place on a map.", s: "drawings romano" },
      { a: "zagreb", z: 6, w: "1945", h: "Home, for a while", t: "His name is on the list of survivors who returned to Zagreb. He starts to study engineering.", s: "yv-zdenko-1945 zbl-zdenko" },
      { a: "rijeka", z: 4.5, w: "15 December 1948", h: "Aboard the Radnik", t: "The ship leaves the Rijeka area with 919 emigrants. Zdenko and his mother are on the list. So are Vlado and Stefa Granski, and Esther's parents and brother.", s: "radovanovic ship-kronfeld ship-deutsch" },
      { a: "haifa", z: 27, via: "14.22,45 14,44.4 15.3,43.4 17.2,42.2 18.75,40.7 19,39 20.6,37.2 22.4,35.9 24.5,34.4 27.5,34 31.5,33.2", w: "20 December 1948", h: "Five days at sea", t: "The Radnik reaches Haifa, and its passengers are sent on to Atlit. We drew the line through the sea, but the exact route is not known. Zeev studies at the Technion, becomes a doctor of engineering, and dies in Haifa in 1998.", s: "radovanovic ship-kronfeld zbl-zdenko" },
    ] },
    menahem: { b: "szymchowicz", name: "Menahem, 1922–2015", steps: [
      { a: "ger", z: 4.5, w: "Before 1922", h: "The town of the father", t: "His father's family lived in Góra Kalwaria, Ger in Yiddish, from at least the 1850s.", s: "gk-1859 gk-1902" },
      { a: "wysz", z: 4.5, u: true, w: "1834–1862", h: "The Rambams before Łódź", t: "His mother's family very probably lived here. A young man named Josek Rambam came from the town of Nasielsk, married in 1834 and made wadding. Dawid, Menahem's grandfather, was his grandson. So was Yosef, the conductor.", s: "wysz-1834 wysz-1854 wysz-1862 lodz-1913" },
      { a: "lodz", z: 4.5, w: "1900", h: "The city of the mother", t: "Later the Rambams lived in Łódź. His mother, Cyrla-Brucha, was born there.", s: "pot-cyrla lodz-1907" },
      { a: "warsaw", z: 4.5, w: "28 May 1922", h: "Born in Warsaw", t: "The family lived at Nowolipki 49, apartment 15.", s: "grave-menahem pot-symcha" },
      { a: "makey", z: 24, u: true, w: "1939–1941", h: "East", t: "On 3 November 1939, two months into the German occupation, he escapes to the USSR. He works as a labourer and an electrician, studies at a mining workers' school in Makeyevka, and in October 1941 is drafted into the Soviet army.", s: "bio-menahem card-back" },
      { a: "tagil", z: 34, u: true, w: "1943–1946", h: "The Urals", t: "From August 1943 he teaches physics and chemistry in the Urals. He serves again from December 1944 to October 1945, this time in the Polish army. In 1946 a card gives his address as Telman Street 43 in Nizhny Tagil, farther east than this map reaches.", s: "bio-menahem card-back" },
      { a: "vladimir", z: 16, w: "About 1947", h: "Vladimir and Moscow", t: "He teaches physics in Vladimir and takes a master's degree in Moscow. On 4 December 1948 he marries Riva. We don't know in which town.", s: "bio-menahem family" },
      { a: "luki", z: 17, w: "By 1954", h: "Velikiye Luki", t: "He lectures in physics and astronomy. In January 1957 he becomes a doctor, with a thesis called “The Concept of Force in Physics”.", s: "bio-menahem" },
      { a: "warsaw", z: 14, w: "August 1957", h: "Back in Warsaw", t: "He returns with Riva and their family, and works at the university's Physics Institute.", s: "bio-menahem family" },
      { a: "jerusalem", z: 28, u: true, w: "December 1959", h: "Jerusalem", t: "They leave for Israel. In January 1960 he starts at the Hebrew University. In 1990 he fills in fifteen pages for his relatives at Yad Vashem.", s: "bio-menahem family pot-symcha" },
      { a: "haifa", z: 3, w: "2015", h: "Haifa", t: "He died in Haifa on 29 June 2015, aged 93.", s: "grave-menahem" },
    ] },
    riva: { b: "shtafinsky", name: "Riva, 1926–2026", steps: [
      { a: "helm", z: 3, w: "1925", h: "The father's side", t: "David Shtafinsky was living in Helmiaziv when he married Khana, who lived in Zolotonosha.", s: "rec-1925" },
      { a: "horod", z: 3, u: true, w: "1816–1858", h: "The mother's side, probably", t: "A Soltanov family lived in Horodyshche. By 1868 one of them, Aizik, was in Zolotonosha. We think that he was Khana's grandfather.", s: "sol-1816 sol-1858 sol-1868" },
      { a: "zolo", z: 3, w: "22 November 1926", h: "Born in Zolotonosha", t: "Her father's family had been in the town since at least 1835.", s: "gravez-riva rec-1835" },
      { a: "zapor", z: 9, w: "About 1928", h: "A furnace in Zaporizhzhia", t: "Riva is two or three when the family moves here. Her father works at a factory furnace. Her uncle Zinoviy lives in the city too.", s: "family yv-zinoviy" },
      { a: "east", z: 26, u: true, w: "1941", h: "The factory moves", t: "Before the Germans arrive, the factory and all its workers are sent east. We don't know which factory it was, or where it went, so this pin is only a guess.", s: "family" },
      { a: "moscow", z: 20, u: true, w: "After school", h: "Moscow", t: "She studies at a pedagogical institute and becomes a mathematics teacher.", s: "family" },
      { a: "vladimir", z: 9, w: "Years not known", h: "Vladimir", t: "The family lived here, probably in a house of their own. Riva's parents are buried here. On 4 December 1948 she married Menahem, who had been teaching in Vladimir. We don't know if the wedding was here.", s: "family toldot-david toldot-khana bio-menahem" },
      { a: "luki", z: 16, w: "1950s", h: "Velikiye Luki", t: "Riva and Menahem both teach here, and her parents live with them.", s: "family" },
      { a: "warsaw", z: 14, w: "August 1957", h: "Warsaw", t: "They move to Menahem's city. Their daughter Tsila is born here.", s: "family bio-menahem" },
      { a: "jerusalem", z: 28, u: true, w: "December 1959", h: "Jerusalem", t: "They come to Israel and settle in Jerusalem.", s: "family" },
      { a: "haifa", z: 3, w: "2026", h: "Haifa", t: "She died in Haifa in October 2026, and shares a stone with Menahem.", s: "gravez-riva" },
    ] },
    rabbi: { b: "deutsch", name: "Rabbi Steiner, 1865–1940s", steps: [
      { a: "press", z: 7, w: "22 May 1865", h: "Born in Pressburg", t: "Today the city is called Bratislava. His father was a master tailor.", s: "markus-1865 herman-1900" },
      { a: "budapest", z: 7, w: "From 1882 or 1884", h: "The seminary in Budapest", t: "He trained as a rabbi, wrote a doctorate on the Book of Micah, and was ordained in 1895.", s: "wiki-steiner-pl lexicon-1929 micah-1894" },
      { a: "vienna", z: 7, w: "21 April 1895", h: "A wedding in Vienna", t: "He marries Bertha Brody, who was born in the city. Both their mothers were born Obernbreit.", s: "markus-1895 bertha-1874" },
      { a: "bielsko", z: 8, w: "1896–1939", h: "Chief rabbi of Bielsko", t: "He served this community for over forty years.", s: "wiki-steiner-pl wiki-steiner-he" },
      { a: "lwow", z: 11, w: "1939", h: "Flight to Lwów", t: "He fled east when the war began.", s: "wiki-steiner-pl" },
      { a: "siberia", z: 34, u: true, w: "1940–1945", h: "Deported", t: "He was arrested, deported to Siberia, and died there. One former pupil wrote that he died in Lwów.", s: "wiki-steiner-pl yv-steiner-1 yv-steiner-2" },
    ] },
  };

  const box = document.querySelector(".mapbox"), panel = document.querySelector(".steps"), pick = document.querySelector(".picker");
  box.innerHTML = `<svg role="img" aria-label="Map of Europe and the eastern Mediterranean" preserveAspectRatio="xMidYMid slice">
    ${seas.map((s) => `<path class="sea" d="${smooth(pts(s), true)}"/>`).join("")}${isles.map((s) => `<path class="isle" d="${smooth(pts(s), true)}"/>`).join("")}
    ${rivers.map((s) => `<path class="riverline" d="${smooth(pts(s))}"/>`).join("")}<g class="legs"></g><g class="pins"></g></svg>`;
  const svg = box.querySelector("svg"), legs = svg.querySelector(".legs"), pins = svg.querySelector(".pins");
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  let cam = null, goal = null, raf = 0, j, n;

  function setCam(c) {
    cam = c;
    const r = box.clientHeight / box.clientWidth || 0.8, h = c.w * r;
    svg.setAttribute("viewBox", `${c.x - c.w / 2} ${c.y - h / 2} ${c.w} ${h}`);
    const k = c.w / box.clientWidth;
    pins.querySelectorAll(".pin").forEach((p) => p.setAttribute("transform", `translate(${p.dataset.x} ${p.dataset.y}) scale(${k})`));
  }
  function fly(to) {
    cancelAnimationFrame(raf);
    if (!cam || calm.matches || document.hidden) return setCam(to);
    const from = cam, t0 = performance.now(), far = Math.hypot(to.x - from.x, to.y - from.y);
    const hop = Math.max(0, Math.min(far * 1.1, 900) - Math.max(from.w, to.w)) * 0.9;
    const step = (now) => {
      const t = Math.min(1, (now - t0) / 1300), e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      setCam({ x: from.x + (to.x - from.x) * e, y: from.y + (to.y - from.y) * e, w: from.w * Math.pow(to.w / from.w, e) + hop * Math.sin(Math.PI * e) });
      if (t < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  }

  /* give each label a free spot beside its pin; hide the ones with no room */
  const LEFT = ["vienna", "horod", "wysz", "luki", "moscow", "tagil", "atlit", "rab", "lodz", "siberia", "helm"];
  function placeLabels(c) {
    const W = box.clientWidth, H = box.clientHeight, k = c.w / W, taken = [];
    const all = [...pins.querySelectorAll(".pin")].map((g) => ({ g, t: g.querySelector("text"), x: (g.dataset.x - c.x) / k + W / 2, y: (g.dataset.y - c.y) / k + H / 2 }));
    all.forEach((p) => taken.push([p.x - 8, p.y - 8, p.x + 8, p.y + 8, p.g]));
    const rank = (p) => (p.g.classList.contains("now") ? 0 : p.g.classList.contains("later") ? 2 : 1);
    all.sort((a, b) => rank(a) - rank(b)).forEach((p) => {
      const w = p.t.getComputedTextLength() + 6, right = [14, 5, "start", 0], left = [-14, 5, "end", w];
      const spots = [...(LEFT.includes(p.g.dataset.a) ? [left, right] : [right, left]), [0, -16, "middle", w / 2], [0, 27, "middle", w / 2]];
      const area = ([dx, dy, , back]) => [p.x + dx - back, p.y + dy - 15, p.x + dx - back + w, p.y + dy + 5];
      const free = (s) => { const r = area(s); return r[0] > 4 && r[2] < W - 4 && r[1] > 4 && r[3] < H - 4 && !taken.some((o) => o[4] !== p.g && r[0] < o[2] && r[2] > o[0] && r[1] < o[3] && r[3] > o[1]); };
      const hit = spots.find(free), s = hit || spots[2], show = hit || !rank(p);
      p.t.style.visibility = show ? "" : "hidden";
      p.t.setAttribute("x", s[0]); p.t.setAttribute("y", s[1]); p.t.setAttribute("text-anchor", s[2]);
      if (show) taken.push([...area(s), p.g]);
    });
  }

  function choose(id) {
    j = journeys[id]; n = 0;
    pick.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.j === id));
    [box, panel].forEach((x) => { x.dataset.b = j.b; });
    legs.innerHTML = j.steps.slice(1).map((s, i) => {
      const a = at[j.steps[i].a], b = at[s.a], x0 = px(a[0]), y0 = py(a[1]), x1 = px(b[0]), y1 = py(b[1]);
      if (s.via) return `<path class="leg" d="${smooth([[x0, y0], ...pts(s.via), [x1, y1]])}"/>`;
      const bend = i % 2 ? -0.13 : 0.13;
      return `<path class="leg ${s.u ? "unknown" : ""}" d="M ${x0} ${y0} Q ${(x0 + x1) / 2 + (y1 - y0) * bend} ${(y0 + y1) / 2 - (x1 - x0) * bend} ${x1} ${y1}"/>`;
    }).join("");
    const seen = [...new Set(j.steps.map((s) => s.a))];
    pins.innerHTML = seen.map((a) => {
      const [lon, lat, name] = at[a];
      return `<g class="pin" data-a="${a}" data-x="${px(lon)}" data-y="${py(lat)}"><circle r="7"/><text y="5">${name}</text></g>`;
    }).join("");
    show();
    history.replaceState(null, "", "#" + id);
  }
  function show() {
    const s = j.steps[n], p = at[s.a], total = j.steps.length;
    const seen = j.steps.slice(0, n + 1).map((x) => x.a);
    pins.querySelectorAll(".pin").forEach((g) => { g.classList.toggle("now", g.dataset.a === s.a); g.classList.toggle("later", !seen.includes(g.dataset.a)); });
    legs.querySelectorAll(".leg").forEach((l, i) => l.classList.toggle("done", i < n));
    /* look between the previous stop and this one, so the leg stays in view */
    const q = n ? at[j.steps[n - 1].a] : p, mid = n ? 0.34 : 0;
    goal = { x: px(p[0] + (q[0] - p[0]) * mid), y: py(p[1] + (q[1] - p[1]) * mid), w: s.z * K };
    placeLabels(goal);
    fly(goal);
    panel.innerHTML = `<div class="when">${s.w}</div><h2>${s.h}</h2><p>${s.t}${F.cite(s.s)}</p>${s.u ? `<p><span class="sure">Dotted line: the way there is not known</span></p>` : ""}
      <div class="count">Stop ${n + 1} of ${total}</div><div class="bar" aria-hidden="true">${j.steps.map((_, i) => `<i class="${i <= n ? "on" : ""}"></i>`).join("")}</div>
      <div class="btns"><button class="btn quiet" data-d="-1" ${n ? "" : "disabled"}>Back</button><button class="btn" data-d="1">${n === total - 1 ? "Start again" : "Next stop"}</button></div>`;
  }
  panel.addEventListener("click", (e) => {
    const b = e.target.closest("[data-d]");
    if (!b) return;
    n = b.dataset.d === "1" ? (n + 1) % j.steps.length : n - 1;
    show();
    (panel.querySelector(`[data-d="${b.dataset.d}"]:not([disabled])`) || panel.querySelector("[data-d='1']")).focus({ preventScroll: true });
  });
  pick.innerHTML = Object.entries(journeys).map(([id, x]) => `<button class="chip" data-b="${x.b}" data-j="${id}">${x.name}</button>`).join("");
  pick.addEventListener("click", (e) => { const b = e.target.closest("[data-j]"); if (b) choose(b.dataset.j); });
  addEventListener("resize", () => { if (goal) { cancelAnimationFrame(raf); setCam(goal); placeLabels(goal); } });
  if (document.fonts) document.fonts.ready.then(() => goal && placeLabels(goal));
  choose(journeys[location.hash.slice(1)] ? location.hash.slice(1) : "esther");
})();
