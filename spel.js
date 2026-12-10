(() => {
  "use strict";

  const SYMBOLEN = window.SYMBOLEN;
  const CFG = Object.assign(
    { startCredits: 100, inzetten: [1, 2, 5, 10], aantalRollen: 3, holdKans: 0.45 },
    window.INSTELLINGEN || {}
  );
  const N = CFG.aantalRollen;
  const OPSLAG = "fruitautomaat-v1";

  // ---------- DOM ----------
  const $ = (id) => document.getElementById(id);
  const el = {
    kast: document.querySelector(".kast"),
    rollen: $("rollen"), holds: $("holds"),
    credits: $("credits"), inzet: $("inzet"), winst: $("winst"),
    melding: $("melding"), spin: $("spin"),
    inzetMin: $("inzetMin"), inzetPlus: $("inzetPlus"),
    bijvullen: $("bijvullen"), geluid: $("geluid"),
    wintabel: $("wintabel"),
  };

  // ---------- Toestand ----------
  let bewaard = {};
  try { bewaard = JSON.parse(localStorage.getItem(OPSLAG) || "{}") || {}; } catch (e) { /* geen opslag */ }
  const st = {
    credits: Number.isFinite(bewaard.credits) ? bewaard.credits : CFG.startCredits,
    inzetIdx: Math.min(bewaard.inzetIdx || 0, CFG.inzetten.length - 1),
    geluid: bewaard.geluid !== false,
    draait: false,
    holdMag: false,     // mogen de HOLD-knoppen gebruikt worden?
    vast: new Array(N).fill(false),
    zicht: [],          // per rol: [boven, midden, onder] als symboolindex
  };
  const inzet = () => CFG.inzetten[st.inzetIdx];
  const bewaar = () => {
    try { localStorage.setItem(OPSLAG, JSON.stringify({ credits: st.credits, inzetIdx: st.inzetIdx, geluid: st.geluid })); } catch (e) { /* geen opslag */ }
  };

  // ---------- Willekeur met gewichten ----------
  const totaalGewicht = SYMBOLEN.reduce((s, x) => s + (x.gewicht || 1), 0);
  function trekSymbool() {
    let r = Math.random() * totaalGewicht;
    for (let i = 0; i < SYMBOLEN.length; i++) {
      r -= SYMBOLEN[i].gewicht || 1;
      if (r < 0) return i;
    }
    return SYMBOLEN.length - 1;
  }

  // ---------- Plaatjes ----------
  function maakPlaatje(idx) {
    const s = SYMBOLEN[idx];
    const img = new Image();
    img.src = s.afbeelding;
    img.alt = s.naam;
    img.draggable = false;
    if (s.foto) img.className = "foto";
    img.onerror = () => {
      const t = document.createElement("span");
      t.className = "tekst";
      t.textContent = s.naam;
      img.replaceWith(t);
    };
    return img;
  }
  function maakCel(idx) {
    const c = document.createElement("div");
    c.className = "cel";
    c.appendChild(maakPlaatje(idx));
    return c;
  }
  // plaatjes alvast laden zodat het draaien niet hapert
  SYMBOLEN.forEach((s) => { const i = new Image(); i.src = s.afbeelding; });

  // ---------- Rollen opbouwen ----------
  const rolEls = [], strookEls = [], holdEls = [];
  for (let r = 0; r < N; r++) {
    const rol = document.createElement("div");
    rol.className = "rol";
    const strook = document.createElement("div");
    strook.className = "strook";
    rol.appendChild(strook);
    el.rollen.appendChild(rol);
    rolEls.push(rol); strookEls.push(strook);

    st.zicht[r] = [trekSymbool(), trekSymbool(), trekSymbool()];
    st.zicht[r].forEach((i) => strook.appendChild(maakCel(i)));

    const h = document.createElement("button");
    h.className = "knop hold";
    h.textContent = "HOLD";
    h.disabled = true;
    h.addEventListener("click", () => wisselHold(r));
    el.holds.appendChild(h);
    holdEls.push(h);
  }

  // ---------- Wintabel ----------
  const tabelRijen = [];
  function bouwWintabel() {
    el.wintabel.innerHTML = "";
    tabelRijen.length = 0;
    const regels = [];
    SYMBOLEN.forEach((s, i) => {
      if (s.drie) regels.push({ idx: i, aantal: 3, x: s.drie });
      if (s.twee) regels.push({ idx: i, aantal: 2, x: s.twee });
      if (s.een) regels.push({ idx: i, aantal: 1, x: s.een });
    });
    regels.sort((a, b) => b.x - a.x);
    regels.forEach((rg) => {
      const tr = document.createElement("tr");
      const tdP = document.createElement("td");
      tdP.className = "plaatjes";
      for (let k = 0; k < N; k++) {
        if (k < rg.aantal) tdP.appendChild(maakPlaatje(rg.idx));
        else { const l = document.createElement("span"); l.className = "leeg"; l.textContent = "•"; tdP.appendChild(l); }
      }
      const tdN = document.createElement("td");
      tdN.className = "naam";
      tdN.textContent = rg.aantal === 3 ? `3× ${SYMBOLEN[rg.idx].naam}`
        : rg.aantal === 2 ? `2× ${SYMBOLEN[rg.idx].naam} (links)`
        : `${SYMBOLEN[rg.idx].naam} op rol 1`;
      const tdB = document.createElement("td");
      tdB.className = "bedrag";
      tr.append(tdP, tdN, tdB);
      el.wintabel.appendChild(tr);
      tabelRijen.push({ ...rg, tr, tdB });
    });
    werkTabelBij();
  }
  function werkTabelBij() {
    tabelRijen.forEach((r) => (r.tdB.textContent = r.x * inzet()));
  }

  // ---------- Geluid (Web Audio, geen bestanden nodig) ----------
  let ac = null;
  function toon(freq, duur = 0.08, type = "square", vol = 0.06, wacht = 0) {
    if (!st.geluid) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      const t = ac.currentTime + wacht;
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = type; o.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + duur);
      o.connect(g).connect(ac.destination);
      o.start(t); o.stop(t + duur + 0.02);
    } catch (e) { /* geen geluid beschikbaar */ }
  }
  const geluidStop = () => toon(180, 0.12, "triangle", 0.15);
  const geluidKlik = () => toon(900, 0.03, "square", 0.03);
  function geluidWinst(groot) {
    const noten = groot ? [523, 659, 784, 1047, 784, 1047, 1319] : [659, 784, 1047];
    noten.forEach((f, i) => toon(f, 0.14, "square", 0.05, i * 0.11));
  }

  // ---------- Weergave ----------
  function toonTellers() {
    el.credits.textContent = st.credits;
    el.inzet.textContent = inzet();
    el.spin.disabled = st.draait || st.credits < inzet();
    el.inzetMin.disabled = st.draait || st.inzetIdx === 0;
    el.inzetPlus.disabled = st.draait || st.inzetIdx === CFG.inzetten.length - 1;
    el.bijvullen.hidden = st.credits >= CFG.inzetten[0];
    el.geluid.textContent = st.geluid ? "🔊" : "🔇";
    holdEls.forEach((h, r) => {
      h.disabled = st.draait || !st.holdMag;
      h.classList.toggle("beschikbaar", st.holdMag && !st.draait && !st.vast[r]);
      h.classList.toggle("aan", st.vast[r]);
      rolEls[r].classList.toggle("vast", st.vast[r]);
    });
  }
  function meld(tekst, winst = false) {
    el.melding.textContent = tekst;
    el.melding.classList.toggle("winst", winst);
  }

  // ---------- Hold ----------
  function wisselHold(r) {
    if (!st.holdMag || st.draait) return;
    const aantalVast = st.vast.filter(Boolean).length;
    if (!st.vast[r] && aantalVast >= N - 1) {
      meld("Je kunt niet alle rollen vasthouden!");
      return;
    }
    st.vast[r] = !st.vast[r];
    geluidKlik();
    toonTellers();
  }

  // ---------- Draaien ----------
  function draaiRol(r, nieuw, duur) {
    return new Promise((klaar) => {
      const strook = strookEls[r];
      const cel = rolEls[r].clientHeight / 3;
      const vulling = Math.max(10, Math.round(duur / 55));
      // nieuwe strook: [nieuw (3)] + [willekeurige vulling] + [oud (3)]
      strook.innerHTML = "";
      const reeks = [...nieuw];
      for (let i = 0; i < vulling; i++) reeks.push(trekSymbool());
      reeks.push(...st.zicht[r]);
      reeks.forEach((i) => strook.appendChild(maakCel(i)));

      const start = -(reeks.length - 3) * cel;
      strook.style.transition = "none";
      strook.style.transform = `translateY(${start}px)`;
      strook.offsetHeight; // reflow
      strook.classList.add("draait");
      strook.style.transition = `transform ${duur}ms cubic-bezier(.25,.1,.25,1.04)`;
      strook.style.transform = "translateY(0)";

      setTimeout(() => strook.classList.remove("draait"), duur - 180);
      const einde = () => {
        strook.removeEventListener("transitionend", einde);
        clearTimeout(vangnet);
        // strook opruimen: alleen de 3 zichtbare cellen bewaren
        while (strook.children.length > 3) strook.lastChild.remove();
        strook.style.transition = "none";
        strook.style.transform = "translateY(0)";
        st.zicht[r] = nieuw;
        geluidStop();
        klaar();
      };
      const vangnet = setTimeout(einde, duur + 300);
      strook.addEventListener("transitionend", einde);
    });
  }

  function bereken() {
    const lijn = st.zicht.map((z) => z[1]); // middelste rij = winlijn
    const eerste = lijn[0];
    let opRij = 1;
    while (opRij < N && lijn[opRij] === eerste) opRij++;
    const s = SYMBOLEN[eerste];
    let x = 0, aantal = 0;
    if (opRij === N && s.drie) { x = s.drie; aantal = N; }
    else if (opRij >= 2 && s.twee) { x = s.twee; aantal = 2; }
    else if (s.een) { x = s.een; aantal = 1; }
    return { idx: eerste, aantal, x, bedrag: x * inzet() };
  }

  function telOp(van, naar, duur) {
    return new Promise((klaar) => {
      const t0 = performance.now();
      const stap = (t) => {
        const p = Math.min(1, (t - t0) / duur);
        const w = Math.round(van + (naar - van) * p);
        el.credits.textContent = w;
        if (p < 1) { if (Math.random() < 0.3) toon(1200 + Math.random() * 400, 0.03, "square", 0.02); requestAnimationFrame(stap); }
        else klaar();
      };
      requestAnimationFrame(stap);
    });
  }

  async function spin() {
    if (st.draait || st.credits < inzet()) return;
    st.draait = true;
    const wasHoldBeurt = st.vast.some(Boolean);
    st.holdMag = false;
    st.credits -= inzet();
    el.winst.textContent = 0;
    el.kast.classList.remove("feest");
    document.querySelectorAll(".cel.winnaar").forEach((c) => c.classList.remove("winnaar"));
    tabelRijen.forEach((r) => r.tr.classList.remove("gewonnen"));
    meld(wasHoldBeurt ? "Vastgehouden... en draaien!" : "Draaien maar!");
    toonTellers();
    bewaar();

    const beloftes = [];
    let vertraging = 0;
    for (let r = 0; r < N; r++) {
      if (st.vast[r]) continue;
      const nieuw = [trekSymbool(), trekSymbool(), trekSymbool()];
      const duur = 1100 + vertraging;
      vertraging += 450;
      beloftes.push(draaiRol(r, nieuw, duur));
    }
    await Promise.all(beloftes);

    const uitslag = bereken();
    st.vast.fill(false);

    if (uitslag.bedrag > 0) {
      for (let r = 0; r < uitslag.aantal; r++) strookEls[r].children[1].classList.add("winnaar");
      const rij = tabelRijen.find((t) => t.idx === uitslag.idx && t.aantal === uitslag.aantal);
      if (rij) rij.tr.classList.add("gewonnen");
      const groot = uitslag.x >= 40;
      if (groot) el.kast.classList.add("feest");
      meld(groot ? `JACKPOT! ${uitslag.bedrag} credits gewonnen!` : `Gewonnen: ${uitslag.bedrag} credits!`, true);
      el.winst.textContent = uitslag.bedrag;
      geluidWinst(groot);
      const oud = st.credits;
      st.credits += uitslag.bedrag;
      bewaar();
      await telOp(oud, st.credits, Math.min(2000, 300 + uitslag.bedrag * 15));
    } else if (!wasHoldBeurt && Math.random() < CFG.holdKans) {
      st.holdMag = true;
      meld("HOLD! Kies welke rollen je wilt vasthouden.");
      toon(440, 0.1, "square", 0.05); toon(660, 0.1, "square", 0.05, 0.12);
    } else if (st.credits < CFG.inzetten[0]) {
      meld("Helaas, je credits zijn op. Druk op Bijvullen.");
    } else {
      meld("Helaas, probeer het nog eens!");
    }

    st.draait = false;
    if (st.credits < inzet()) {
      // inzet automatisch verlagen als je te weinig hebt
      while (st.inzetIdx > 0 && CFG.inzetten[st.inzetIdx] > st.credits) st.inzetIdx--;
      werkTabelBij();
    }
    bewaar();
    toonTellers();
  }

  // ---------- Knoppen ----------
  el.spin.addEventListener("click", spin);
  el.inzetMin.addEventListener("click", () => { if (st.inzetIdx > 0) { st.inzetIdx--; geluidKlik(); werkTabelBij(); bewaar(); toonTellers(); } });
  el.inzetPlus.addEventListener("click", () => { if (st.inzetIdx < CFG.inzetten.length - 1) { st.inzetIdx++; geluidKlik(); werkTabelBij(); bewaar(); toonTellers(); } });
  el.bijvullen.addEventListener("click", () => {
    st.credits = CFG.startCredits; st.inzetIdx = 0; st.holdMag = false; st.vast.fill(false);
    meld(`Bijgevuld! Je hebt weer ${CFG.startCredits} credits.`);
    werkTabelBij(); bewaar(); toonTellers();
  });
  el.geluid.addEventListener("click", () => { st.geluid = !st.geluid; bewaar(); toonTellers(); });

  document.addEventListener("keydown", (e) => {
    if (e.code === "Space" || e.key === "Enter") {
      if (e.target.tagName === "BUTTON" && e.key === "Enter") return;
      e.preventDefault(); spin();
    } else if (/^[1-9]$/.test(e.key) && +e.key <= N) {
      wisselHold(+e.key - 1);
    }
  });

  bouwWintabel();
  toonTellers();
})();
