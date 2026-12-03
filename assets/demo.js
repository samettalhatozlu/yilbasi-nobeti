/* Yılbaşı Nöbeti · tarayıcı demosu
   Uygulamadaki 8 krizden 4'ü ve gece yarısı narı. Hiçbir veri kaydetmez, hiçbir yere göndermez. */
(function () {
  "use strict";
  const kok = document.getElementById("demo");
  if (!kok) return;
  const EN = document.documentElement.lang === "en";
  const T = EN ? {
    baslik: "Table demo", altBaslik: "4 crises, 1 pomegranate. The phone is yours.",
    kapi: "Open the door", sira: "YOUR TURN", ses: "Sound", acik: "on", kapali: "off",
    fistikB: "SAVE THE PISTACHIOS!", fistikA: "Tap only the pistachios, not the chickpeas!",
    salterB: "THE BREAKER TRIPPED!", salterA: "Unplug the red ones, then flip the breaker!",
    ampulB: "LIGHT ORDER!", ampulA: "Watch the lights, tap them in the same order!",
    cayB: "POUR THE TEA!", cayA: "Hold, release inside the band!",
    izle: "WATCH", sende: "YOUR TURN", tut: "HOLD", azDaha: "A bit more",
    tamam: "DONE", olmadi: "MISSED", sure: "TIME'S UP",
    finalB: "MIDNIGHT", finalA: "The last seconds are hidden. Tap at exactly 00:00!",
    amca: "I'm counting! Get ready!", patlat: "POP!", kacti: "The pomegranate got away",
    fis: "KARDELEN APT. · DEMO RECEIPT", pencere: "Lit windows", sapma: "00:00 offset",
    puan: "Score", unvan: "Title", tekrar: "Play again", uygulamada: "The app has 8 crises, a 3-8 player table mode and a 17-night calendar.",
    erken: "early", gec: "late", sn: "s",
    unvanlar: ["Apartment's Pride", "Steady Neighbour", "Night Owl", "Left in the Dark"],
    plugs: ["IRON", "MIXER", "TOASTER", "KETTLE"], salter: "BREAKER",
    fistik: "Pistachio", leblebi: "Chickpea", ampul: "Bulb", fis2: "Plug", kirmizi: "red", yesil: "green",
    canli: (b) => "Crisis: " + b
  } : {
    baslik: "Sofra demosu", altBaslik: "4 kriz, 1 nar. Telefon sende.",
    kapi: "Kapıyı aç", sira: "SIRA SENDE", ses: "Ses", acik: "açık", kapali: "kapalı",
    fistikB: "FISTIKLARI KURTAR!", fistikA: "Sadece Antep fıstığına dokun, leblebi yasak!",
    salterB: "ŞALTER ATIYOR!", salterA: "Kırmızı fişleri çek, sonra şalteri kaldır!",
    ampulB: "AMPUL SIRASI!", ampulA: "Işıkları izle, aynı sırayla dokun!",
    cayB: "ÇAY KOY!", cayA: "Basılı tut, tavşan kanında bırak!",
    izle: "İZLE", sende: "SIRA SENDE", tut: "BASILI TUT", azDaha: "Biraz daha",
    tamam: "TAMAM", olmadi: "OLMADI", sure: "SÜRE BİTTİ",
    finalB: "GECE YARISI", finalA: "Son saniyeler gizli. Narı tam 00:00'da patlat!",
    amca: "Sayıyorum! Hazır olun!", patlat: "PATLAT!", kacti: "Nar kaçtı",
    fis: "KARDELEN APT. · DEMO FİŞİ", pencere: "Yanan pencere", sapma: "00:00 sapması",
    puan: "Puan", unvan: "Unvan", tekrar: "Tekrar oyna", uygulamada: "Uygulamada 8 kriz, 3-8 kişilik sofra modu ve 17 gecelik takvim var.",
    erken: "erken", gec: "geç", sn: "sn",
    unvanlar: ["Apartmanın Gururu", "Sağlam Komşu", "Gece Kuşu", "Karanlıkta Kalan Nöbetçi"],
    plugs: ["ÜTÜ", "MİKSER", "TOST", "ÇAYDANLIK"], salter: "ŞALTER",
    fistik: "Antep fıstığı", leblebi: "Leblebi", ampul: "Ampul", fis2: "Fiş", kirmizi: "kırmızı", yesil: "yeşil",
    canli: (b) => "Kriz: " + b
  };
  const ondalik = (n) => EN ? n.toFixed(2) : n.toFixed(2).replace(".", ",");
  const azHareket = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- ses: tamamen tarayıcıda sentezlenir ---------- */
  let sesAcik = false, ac = null;
  function bip(f, d, tip, hacim) {
    if (!sesAcik) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime;
      o.type = tip || "triangle"; o.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(hacim || 0.12, t); g.gain.exponentialRampToValueAtTime(0.0001, t + (d || 0.12));
      o.connect(g).connect(ac.destination); o.start(t); o.stop(t + (d || 0.12) + 0.02);
    } catch (e) { /* ses yoksa sessiz devam */ }
  }
  const sesler = {
    dokun: () => bip(660, 0.06), iyi: () => { bip(784, 0.09); setTimeout(() => bip(1046, 0.14), 80); },
    kotu: () => bip(170, 0.25, "sawtooth", 0.09), not: (i) => bip([392, 494, 587, 698][i], 0.22, "sine", 0.16),
    tik: () => bip(1200, 0.03, "square", 0.05), nar: () => { bip(220, 0.3, "sawtooth", 0.12); setTimeout(() => bip(880, 0.3), 60); }
  };

  /* ---------- yardımcılar ---------- */
  const el = (h) => { const d = document.createElement("div"); d.innerHTML = h.trim(); return d.firstElementChild; };
  const karistir = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  let zamanlayicilar = [];
  const sonra = (ms, f) => { const id = setTimeout(f, ms); zamanlayicilar.push(id); return id; };
  const temizle = () => { zamanlayicilar.forEach(clearTimeout); zamanlayicilar = []; };
  const canli = el('<p class="sr" aria-live="polite" style="position:absolute;left:-9999px"></p>');

  const durum = { yanik: 0, cozulen: 0, kriz: 0, delta: null };
  const SIRA = ["fistik", "salter", "ampul", "cay"];

  /* ---------- çizimler ---------- */
  function bina(yanik) {
    let p = "";
    for (let i = 0; i < 8; i++) {
      const x = 16 + (i % 2) * 34, y = 22 + Math.floor((7 - i) / 2) * 24;
      p += `<rect x="${x}" y="${y}" width="26" height="16" rx="2" fill="${i < yanik ? "#E6A934" : "#141b30"}" stroke="#F1E8D6" stroke-width="1.5"/>`;
    }
    return `<svg viewBox="0 0 92 140" class="d-bina" aria-hidden="true">
      <path d="M4 22 L46 2 L88 22 Z" fill="#7a2229"/><rect x="58" y="4" width="8" height="12" fill="#7a2229"/>
      <rect x="20" y="8" width="52" height="6" rx="3" fill="#F8F1E3"/>
      <rect x="8" y="20" width="76" height="118" fill="#B8323A" stroke="#1D1915" stroke-width="2"/>${p}
      <rect x="38" y="118" width="16" height="20" fill="#5a3320"/><circle cx="46" cy="114" r="2.5" fill="#E6A934"/></svg>`;
  }

  function kabuk(icerik, saat, baslik, alt) {
    kok.innerHTML = "";
    const k = el(`<div class="d-kabuk">
      <div class="d-ust">${bina(durum.yanik)}<div class="d-saat">${saat}</div></div>
      ${baslik ? `<div class="d-baslik">${baslik}</div><div class="d-alt">${alt || ""}</div>` : ""}
      <div class="d-sure"><span></span></div>
      <div class="d-arena"></div>
      <button class="d-ses" type="button" aria-pressed="${sesAcik}">${T.ses}: ${sesAcik ? T.acik : T.kapali}</button>
    </div>`);
    k.querySelector(".d-arena").appendChild(icerik);
    k.querySelector(".d-ses").addEventListener("click", (e) => {
      sesAcik = !sesAcik; e.currentTarget.textContent = `${T.ses}: ${sesAcik ? T.acik : T.kapali}`;
      e.currentTarget.setAttribute("aria-pressed", sesAcik); sesler.dokun();
    });
    kok.appendChild(k); kok.appendChild(canli);
    return k;
  }

  function sureBaslat(k, sn, bitince) {
    const s = k.querySelector(".d-sure span");
    s.style.transition = "none"; s.style.transform = "scaleX(1)";
    requestAnimationFrame(() => requestAnimationFrame(() => { s.style.transition = `transform ${sn}s linear, background-color ${sn}s steps(1,end)`; s.style.transform = "scaleX(0)"; }));
    return sonra(sn * 1000, bitince);
  }

  /* ---------- akış ---------- */
  function giris() {
    temizle();
    Object.assign(durum, { yanik: 0, cozulen: 0, kriz: 0, delta: null });
    const ic = el(`<div class="d-giris">
      <div class="d-ust-yazi">${T.sira}</div>
      <div class="d-kapi" aria-hidden="true"><div class="d-kapi-no">1</div><div class="d-kapi-panel"></div><div class="d-kapi-panel"></div><div class="d-kapi-kol"></div></div>
      <div class="d-paspas" aria-hidden="true">${EN ? "WELCOME" : "HOŞ GELDİNİZ"}</div>
      <h3 class="d-giris-b">${T.baslik}</h3><p>${T.altBaslik}</p>
      <button class="btn ampul d-basla" type="button">${T.kapi}</button></div>`);
    const k = kabuk(ic, "22:00");
    k.classList.add("d-acilis");
    ic.querySelector(".d-basla").addEventListener("click", () => { sesler.dokun(); ic.querySelector(".d-kapi").classList.add("acik"); sonra(azHareket ? 0 : 420, sonrakiKriz); });
  }

  function saatYazi(i) { const dk = 22 * 60 + i * 30; return `${String(Math.floor(dk / 60)).padStart(2, "0")}:${String(dk % 60).padStart(2, "0")}`; }

  function sonrakiKriz() {
    temizle();
    if (durum.kriz >= SIRA.length) return final();
    const ad = SIRA[durum.kriz];
    ({ fistik, salter, ampul, cay })[ad]();
  }

  function bitir(k, ok, not) {
    if (k.dataset.bitti) return; k.dataset.bitti = "1";
    temizle();
    if (ok) { durum.cozulen++; durum.yanik = Math.min(8, durum.yanik + 2); sesler.iyi(); } else sesler.kotu();
    const d = el(`<div class="d-damga ${ok ? "iyi" : "kotu"}" role="status">${not || (ok ? T.tamam : T.olmadi)}</div>`);
    k.appendChild(d);
    if (!ok && !azHareket) k.classList.add("d-sars");
    k.querySelectorAll(".d-bina rect[width='26']").forEach((r, i) => { if (i < durum.yanik) r.setAttribute("fill", "#E6A934"); });
    sonra(1100, () => { durum.kriz++; sonrakiKriz(); });
  }

  /* 1 · Fıstıkları Kurtar */
  function fistik() {
    const ar = el('<div class="d-kase" role="group"></div>');
    const k = kabuk(ar, saatYazi(durum.kriz), T.fistikB, T.fistikA);
    canli.textContent = T.canli(T.fistikB);
    const tur = karistir(["f", "f", "f", "l", "l", "l", "l"]);
    const yuvalar = karistir([[30, 28], [52, 22], [72, 34], [26, 54], [48, 48], [70, 58], [38, 74], [60, 76], [50, 66]]).slice(0, tur.length);
    let kalan = 3;
    tur.forEach((t, i) => {
      const [x, y] = yuvalar[i];
      const b = el(`<button type="button" class="d-tane ${t === "f" ? "fistik" : "leblebi"}" style="left:${x}%;top:${y}%;--r:${Math.round(Math.random() * 70 - 35)}deg" aria-label="${t === "f" ? T.fistik : T.leblebi}"></button>`);
      b.addEventListener("click", () => {
        if (k.dataset.bitti) return;
        if (t === "f") { sesler.dokun(); b.classList.add("gitti"); b.disabled = true; if (--kalan === 0) bitir(k, true); }
        else { b.classList.add("yanlis"); bitir(k, false); }
      });
      ar.appendChild(b);
    });
    sureBaslat(k, 6.5, () => bitir(k, false, T.sure));
  }

  /* 2 · Şalter Atıyor */
  function salter() {
    const ar = el(`<div class="d-salter"><div class="d-priz"></div><button type="button" class="d-salter-kol" disabled aria-label="${T.salter}"><span></span></button><div class="d-salter-ad">${T.salter}</div></div>`);
    const k = kabuk(ar, saatYazi(durum.kriz), T.salterB, T.salterA);
    canli.textContent = T.canli(T.salterB);
    const kirmizi = karistir([0, 1, 2, 3]).slice(0, 2);
    let kalan = 2;
    const kol = ar.querySelector(".d-salter-kol");
    T.plugs.forEach((ad, i) => {
      const kz = kirmizi.includes(i);
      const f = el(`<button type="button" class="d-fis ${kz ? "kirmizi" : ""}" aria-label="${T.fis2} ${ad}, ${kz ? T.kirmizi : T.yesil}"><b>${ad}</b><span></span></button>`);
      f.addEventListener("click", () => {
        if (k.dataset.bitti || f.classList.contains("cekildi")) return;
        if (kz) { sesler.dokun(); f.classList.add("cekildi"); if (--kalan === 0) { kol.disabled = false; kol.classList.add("hazir"); } }
        else { f.classList.add("yanlis"); bitir(k, false); }
      });
      ar.querySelector(".d-priz").appendChild(f);
    });
    kol.addEventListener("click", () => { if (k.dataset.bitti) return; kol.classList.add("kalkti"); bitir(k, true); });
    sureBaslat(k, 7.5, () => bitir(k, false, T.sure));
  }

  /* 3 · Ampul Sırası */
  function ampul() {
    const ar = el(`<div class="d-ampuller"><svg class="d-kablo" viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true"><path d="M0 4 Q50 30 100 4" fill="none" stroke="#1D1915" stroke-width="1.6"/></svg><div class="d-ampul-sira"></div><div class="d-durum">${T.izle}</div></div>`);
    const k = kabuk(ar, saatYazi(durum.kriz), T.ampulB, T.ampulA);
    canli.textContent = T.canli(T.ampulB);
    const renk = ["#B8323A", "#2C5A47", "#E6A934", "#6E86C2"];
    const sira = []; while (sira.length < 4) { const n = Math.floor(Math.random() * 4); if (n !== sira[sira.length - 1]) sira.push(n); }
    let gosteriyor = true, adim = 0;
    const ampuller = renk.map((r, i) => {
      const b = el(`<button type="button" class="d-ampul" style="--c:${r}" aria-label="${T.ampul} ${i + 1}" disabled><span></span></button>`);
      b.addEventListener("click", () => {
        if (gosteriyor || k.dataset.bitti) return;
        yak(i);
        if (i === sira[adim]) { if (++adim === sira.length) bitir(k, true); else ar.querySelector(".d-durum").textContent = `${adim}/${sira.length}`; }
        else bitir(k, false);
      });
      ar.querySelector(".d-ampul-sira").appendChild(b); return b;
    });
    const sonme = []; function yak(i) { const b = ampuller[i]; clearTimeout(sonme[i]); b.classList.remove("yanik"); void b.offsetWidth; b.classList.add("yanik"); sesler.not(i); sonme[i] = setTimeout(() => b.classList.remove("yanik"), 300); }
    sira.forEach((n, j) => sonra(500 + j * 560, () => yak(n)));
    sonra(500 + sira.length * 560, () => {
      gosteriyor = false; ampuller.forEach((b) => (b.disabled = false));
      const d = ar.querySelector(".d-durum"); d.textContent = T.sende; d.classList.add("sende");
      sureBaslat(k, 5.5, () => bitir(k, false, T.sure));
    });
    k.querySelector(".d-sure span").style.transform = "scaleX(1)";
  }

  /* 4 · Çay Koy */
  function cay() {
    const ar = el(`<div class="d-cay">
      <div class="d-bardak" role="button" tabindex="0" aria-label="${T.cayA}">
        <div class="d-sivi"></div><div class="d-bant"><b>${EN ? "PERFECT" : "TAVŞAN KANI"}</b></div>
      </div><div class="d-tabak"><b>${T.tut}</b></div></div>`);
    const k = kabuk(ar, saatYazi(durum.kriz), T.cayB, T.cayA);
    canli.textContent = T.canli(T.cayB);
    const alt = 0.58 + Math.random() * 0.1, ust = alt + 0.16;
    const bant = ar.querySelector(".d-bant"); bant.style.bottom = alt * 100 + "%"; bant.style.height = (ust - alt) * 100 + "%";
    const sivi = ar.querySelector(".d-sivi"), bardak = ar.querySelector(".d-bardak");
    // Seviye geçen süreden hesaplanır: kare atlansa da sonuç doğru kalır.
    const HIZ = 0.42;
    let seviye = 0, dolduruyor = false, baslangic = 0, onceki = 0, raf = 0, tasma = 0;
    const simdiki = () => onceki + (dolduruyor ? (performance.now() - baslangic) / 1000 * HIZ : 0);
    function ciz() { if (!dolduruyor) return; sivi.style.transform = `scaleY(${Math.min(1, simdiki())})`; raf = requestAnimationFrame(ciz); }
    const bas = (e) => {
      if (k.dataset.bitti || dolduruyor) return; e.preventDefault();
      dolduruyor = true; baslangic = performance.now(); bardak.classList.add("dolar"); ar.querySelector(".d-tabak b").style.opacity = 0;
      raf = requestAnimationFrame(ciz);
      tasma = setTimeout(() => { if (!dolduruyor) return; dolduruyor = false; sivi.style.transform = "scaleY(1)"; bitir(k, false, EN ? "SPILLED!" : "TAŞTI!"); }, (1 - onceki) / HIZ * 1000);
      zamanlayicilar.push(tasma);
    };
    const birak = () => {
      if (!dolduruyor) return;
      seviye = simdiki(); onceki = seviye; dolduruyor = false; cancelAnimationFrame(raf); clearTimeout(tasma); bardak.classList.remove("dolar");
      sivi.style.transform = `scaleY(${Math.min(1, seviye)})`;
      if (seviye >= alt && seviye <= ust) bitir(k, true, EN ? "PERFECT" : "TAM KIVAM");
      else if (seviye > ust) bitir(k, false, EN ? "TOO MUCH" : "ÇOK DOLDU");
      else { const n = el(`<div class="d-yuzen">${T.azDaha}</div>`); ar.appendChild(n); setTimeout(() => n.remove(), 900); }
    };
    // Bardak, tabak ve "Basılı tut" yazısı tek bir basma alanı: nereye basılırsa bardak dolar.
    ar.addEventListener("pointerdown", (e) => { if (!e.isPrimary) return; try { ar.setPointerCapture(e.pointerId); } catch (_) {} bas(e); });
    ["pointerup", "pointercancel", "lostpointercapture"].forEach((ev) => ar.addEventListener(ev, birak));
    ar.addEventListener("contextmenu", (e) => e.preventDefault());
    bardak.addEventListener("keydown", (e) => { if ((e.key === " " || e.key === "Enter") && !e.repeat) bas(e); });
    bardak.addEventListener("keyup", (e) => { if (e.key === " " || e.key === "Enter") birak(); });
    sureBaslat(k, 7, () => { dolduruyor = false; bitir(k, false, T.sure); });
  }

  /* Final · gece yarısı narı */
  function final() {
    temizle();
    const ar = el(`<div class="d-final">
      <div class="d-amca" aria-hidden="true"><i></i><i></i><b></b></div><div class="d-balon">${T.amca}</div>
      <div class="d-sayac" aria-live="off">${ondalik(10)}</div>
      <button type="button" class="d-nar" aria-label="${T.patlat}"><span></span></button>
      <div class="d-ipucu">${T.patlat}</div></div>`);
    const k = kabuk(ar, "23:59", T.finalB, T.finalA);
    canli.textContent = T.finalA;
    const sayac = ar.querySelector(".d-sayac"), nar = ar.querySelector(".d-nar");
    const hedef = performance.now() + 10000; let bitti = false, son = -1;
    function ciz(t) {
      if (bitti) return;
      const kalan = (hedef - t) / 1000;
      if (kalan > 3) { sayac.textContent = ondalik(kalan); const s = Math.ceil(kalan); if (s !== son) { son = s; sesler.tik(); } }
      else { sayac.textContent = EN ? "?.??" : "?,??"; sayac.classList.add("gizli"); }
      if (kalan < -1.2) { bitti = true; durum.delta = null; sonuc(k, null); return; }
      requestAnimationFrame(ciz);
    }
    requestAnimationFrame(ciz);
    requestAnimationFrame(() => {
      const r = nar.getBoundingClientRect();
      if (r.top < 0 || r.bottom > innerHeight - 12) nar.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    });
    sonra(11200, () => { if (bitti) return; bitti = true; durum.delta = null; sonuc(k, null); });
    nar.addEventListener("click", () => {
      if (bitti) return; bitti = true;
      const d = (performance.now() - hedef) / 1000; durum.delta = d;
      nar.classList.add("patladi"); sesler.nar();
      sayac.classList.remove("gizli"); sayac.textContent = (d >= 0 ? "+" : "-") + ondalik(Math.abs(d));
      sonra(900, () => sonuc(k, d));
    });
  }

  function sonuc(k, d) {
    temizle();
    const a = d == null ? null : Math.abs(d);
    const narPuan = a == null ? 0 : Math.max(0, Math.round(1000 * (1 - a / 0.5))) + (a <= 0.03 ? 500 : 0);
    const puan = durum.cozulen * 250 + narPuan;
    const u = puan >= 1500 ? 0 : puan >= 900 ? 1 : puan >= 400 ? 2 : 3;
    const satir = (s, v) => `<div class="d-satir"><span>${s}</span><i></i><b>${v}</b></div>`;
    const sapma = d == null ? T.kacti : `${ondalik(a)} ${T.sn} ${d < 0 ? T.erken : T.gec}`;
    const fis = el(`<div class="d-fis-kagit" role="region" aria-label="${T.fis}">
      <div class="d-fis-ust">${T.fis}</div><div class="d-fis-tarih">31.12 · 00:00</div>
      ${bina(durum.yanik)}
      ${satir(T.pencere, durum.yanik + "/8")}${satir(T.sapma, sapma)}${satir(T.puan, puan.toLocaleString(EN ? "en-GB" : "tr-TR"))}
      <div class="d-unvan"><small>${T.unvan}</small>${T.unvanlar[u]}</div>
      <button type="button" class="btn ampul kucuk d-tekrar">${T.tekrar}</button>
      <p class="d-fis-not">${T.uygulamada}</p></div>`);
    kok.innerHTML = ""; kok.appendChild(fis); kok.appendChild(canli);
    canli.textContent = `${T.puan}: ${puan}. ${T.unvanlar[u]}`;
    fis.querySelector(".d-tekrar").addEventListener("click", () => { sesler.dokun(); giris(); kok.querySelector(".d-basla")?.focus(); });
  }

  giris();
})();
