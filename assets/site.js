/* Yılbaşı Nöbeti · site davranışları. Çerez, ölçüm ya da dış bağlantı yoktur. */
(function () {
  "use strict";
  const az = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Kaydırınca beliren bölümler
  const gel = document.querySelectorAll(".gel");
  if (az || !("IntersectionObserver" in window)) gel.forEach((e) => e.classList.add("gorundu"));
  else {
    const io = new IntersectionObserver((girdiler) => girdiler.forEach((g) => {
      if (g.isIntersecting) { g.target.classList.add("gorundu"); io.unobserve(g.target); }
    }), { rootMargin: "0px 0px -8% 0px" });
    gel.forEach((e) => io.observe(e));
  }

  // Kartpostal: pencereler sırayla yanar, 00:00'da hepsi yanar, sonra baştan
  const pencereler = Array.from(document.querySelectorAll(".kartpostal .pencere"));
  if (pencereler.length) {
    const sira = pencereler.map((_, i) => i).sort(() => Math.random() - 0.5);
    let i = 0;
    const adim = () => {
      if (i < sira.length) { pencereler[sira[i]].classList.add("yanik"); i++; }
      else { pencereler.forEach((p) => p.classList.remove("yanik")); i = 0; }
    };
    if (az) pencereler.forEach((p) => p.classList.add("yanik"));
    else setInterval(adim, 900);
  }

  // Kar taneleri (SVG içinde, hafif)
  const kar = document.querySelector(".kartpostal .kar");
  if (kar && !az) {
    const ns = "http://www.w3.org/2000/svg";
    for (let k = 0; k < 34; k++) {
      const c = document.createElementNS(ns, "circle");
      c.setAttribute("cx", (Math.random() * 500).toFixed(1));
      c.setAttribute("cy", (Math.random() * -40).toFixed(1));
      c.setAttribute("r", (1 + Math.random() * 2.2).toFixed(1));
      c.setAttribute("fill", "#F1E8D6");
      c.style.animationDuration = (6 + Math.random() * 7).toFixed(1) + "s";
      c.style.animationDelay = (-Math.random() * 12).toFixed(1) + "s";
      c.style.opacity = (0.5 + Math.random() * 0.5).toFixed(2);
      kar.appendChild(c);
    }
  }

  // Önizleme videosu: ekrana gelince oynar, çıkınca durur
  document.querySelectorAll("video[data-otomatik]").forEach((v) => {
    if (az) { v.removeAttribute("autoplay"); v.controls = true; return; }
    const io = new IntersectionObserver((g) => g.forEach((x) => (x.isIntersecting ? v.play().catch(() => {}) : v.pause())), { threshold: 0.3 });
    io.observe(v);
  });

  // İlk açılışta perde (oturum başına bir kez)
  const perde = document.querySelector(".perde");
  if (perde) {
    let gordu = false;
    try { gordu = sessionStorage.getItem("perde") === "1"; sessionStorage.setItem("perde", "1"); } catch (e) { /* depolama kapalı */ }
    if (az || gordu) perde.remove();
    else setTimeout(() => perde.remove(), 1700);
  }

  // Yılbaşına geri sayım (Türkiye saati, UTC+3)
  const sayac = document.querySelector("[data-geri-sayim]");
  if (sayac) {
    const en = document.documentElement.lang === "en";
    const hedef = Date.parse("2027-01-01T00:00:00+03:00");
    const iki = (n) => String(n).padStart(2, "0");
    const ciz = () => {
      let k = Math.floor((hedef - Date.now()) / 1000);
      if (k <= 0) { sayac.innerHTML = en ? "Happy New Year!" : "Mutlu yıllar!"; return; }
      const g = Math.floor(k / 86400); k %= 86400;
      const s = Math.floor(k / 3600); k %= 3600;
      sayac.innerHTML = `${g}<span>${en ? "d" : "gün"}</span>${iki(s)}:${iki(Math.floor(k / 60))}:${iki(k % 60)}`;
    };
    ciz(); setInterval(ciz, 1000);
  }

  // Kartpostal paralaks (fare ve kaydırma)
  const kart = document.querySelector(".kartpostal");
  const giris = document.querySelector(".giris");
  if (kart && giris && !az && window.matchMedia("(pointer: fine)").matches) {
    giris.addEventListener("pointermove", (e) => {
      const r = giris.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      kart.style.setProperty("--px", (x * 14).toFixed(1) + "px");
      kart.style.setProperty("--py", (y * 10).toFixed(1) + "px");
      kart.style.setProperty("--ry", (x * 7).toFixed(2) + "deg");
      kart.style.setProperty("--rx", (-y * 6).toFixed(2) + "deg");
    });
    giris.addEventListener("pointerleave", () => ["--px", "--py", "--rx", "--ry"].forEach((v) => kart.style.removeProperty(v)));
  }

  // Sayfa ilerleme çizgisi
  const cizgi = document.querySelector(".ilerleme");
  if (cizgi) {
    let bekliyor = false;
    const guncelle = () => {
      const h = document.documentElement.scrollHeight - innerHeight;
      cizgi.style.transform = `scaleX(${h > 0 ? Math.min(1, scrollY / h) : 0})`;
      bekliyor = false;
    };
    addEventListener("scroll", () => { if (!bekliyor) { bekliyor = true; requestAnimationFrame(guncelle); } }, { passive: true });
    guncelle();
  }

  // Galeri: fareyle sürükleyerek kaydırma
  document.querySelectorAll(".galeri").forEach((g) => {
    let basX = 0, basKaydir = 0, basili = false, hareket = 0;
    g.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse") return; basili = true; hareket = 0; basX = e.clientX; basKaydir = g.scrollLeft; g.classList.add("surukle"); });
    addEventListener("pointermove", (e) => { if (!basili) return; hareket = Math.abs(e.clientX - basX); g.scrollLeft = basKaydir - (e.clientX - basX); });
    addEventListener("pointerup", () => { basili = false; g.classList.remove("surukle"); });
    g.addEventListener("click", (e) => { if (hareket > 6) e.preventDefault(); }, true);
    g.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") { g.scrollBy({ left: 260, behavior: az ? "auto" : "smooth" }); e.preventDefault(); }
      if (e.key === "ArrowLeft") { g.scrollBy({ left: -260, behavior: az ? "auto" : "smooth" }); e.preventDefault(); }
    });
  });
})();
