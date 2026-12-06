// NOVA BUILD: поведение страницы. Четыре независимых блока ниже.
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // 1. Шапка: фон появляется после прокрутки; мобильное меню
  const top = $(".top"), btn = $(".menu-btn");
  const solid = () => top.classList.toggle("is-solid", scrollY > 40);
  addEventListener("scroll", solid, { passive: true }); solid();
  const setMenu = o => { top.classList.toggle("is-open", o); btn.setAttribute("aria-expanded", o); btn.textContent = o ? "Close" : "Menu"; document.body.classList.toggle("no-scroll", o); };
  btn.addEventListener("click", () => setMenu(!top.classList.contains("is-open")));
  $$(".top nav a").forEach(a => a.addEventListener("click", () => setMenu(false)));
  matchMedia("(min-width: 901px)").addEventListener("change", e => e.matches && setMenu(false));

  // 2. Lightbox: фото проектов на весь экран
  const lb = $(".lb"), img = $("img", lb), cap = $("figcaption", lb), items = $$(".card .ph");
  let i = 0, last = null;
  const show = n => { i = (n + items.length) % items.length; const b = items[i]; img.src = b.dataset.full; img.alt = b.dataset.alt; cap.textContent = b.dataset.name + " (" + (i + 1) + " / " + items.length + ")"; };
  const open = n => { last = document.activeElement; show(n); lb.classList.add("is-open"); lb.setAttribute("aria-hidden", "false"); document.body.classList.add("no-scroll"); $(".x", lb).focus(); };
  const close = () => { lb.classList.remove("is-open"); lb.setAttribute("aria-hidden", "true"); document.body.classList.remove("no-scroll"); if (last) last.focus(); };
  items.forEach((b, n) => b.addEventListener("click", () => open(n)));
  $(".x", lb).onclick = close; $(".prev", lb).onclick = () => show(i - 1); $(".next", lb).onclick = () => show(i + 1);
  lb.addEventListener("click", e => { if (e.target === lb) close(); });
  addEventListener("keydown", e => {
    if (e.key === "Escape") setMenu(false);
    if (!lb.classList.contains("is-open")) return;
    if (e.key === "Escape") close();
    if (e.key === "ArrowLeft") show(i - 1);
    if (e.key === "ArrowRight") show(i + 1);
    if (e.key === "Tab") { const f = $$("button", lb), k = f.indexOf(document.activeElement); e.preventDefault(); f[(k + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus(); }
  });
  let sx = null;
  lb.addEventListener("touchstart", e => { sx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener("touchend", e => { if (sx === null) return; const d = e.changedTouches[0].clientX - sx; if (Math.abs(d) > 50) show(i + (d < 0 ? 1 : -1)); sx = null; });

  // 3. Guarantees: волна начинается там, где курсор вошёл в блок. На телефоне вспыхивает при прокрутке
  $$(".row").forEach(r => r.addEventListener("pointerenter", e => r.style.setProperty("--x", (e.clientX - r.getBoundingClientRect().left) + "px")));
  if (matchMedia("(hover: none)").matches) {
    const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add("is-lit"); setTimeout(() => en.target.classList.remove("is-lit"), 1800); io.unobserve(en.target); } }), { threshold: 0.8 });
    $$(".row").forEach(r => io.observe(r));
  }

  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // 5. Заставка: один раз за сессию (sessionStorage), Skip и повтор в подвале
  const intro = $(".intro"), root = document.documentElement;
  let tm;
  const endIntro = () => {
    if (!root.classList.contains("intro-active") || root.classList.contains("intro-out")) return;
    clearTimeout(tm); root.classList.add("intro-out"); intro.classList.add("is-out");
    try { sessionStorage.nbIntro = 1; } catch (e) {}
    setTimeout(() => { root.classList.remove("intro-active", "intro-out"); document.body.classList.remove("no-scroll"); }, 700);
  };
  if (root.classList.contains("intro-active")) {
    const hi = $(".hero img"); $(".intro__img img").src = hi.currentSrc || hi.src;
    document.body.classList.add("no-scroll"); intro.classList.add("is-playing");
    tm = setTimeout(endIntro, 5800);
    $(".intro__skip").addEventListener("click", endIntro); $(".intro__skip").focus();
  }
  $(".replay").addEventListener("click", () => { try { sessionStorage.removeItem("nbIntro"); } catch (e) {} scrollTo(0, 0); location.reload(); });

  // 6. Волна в заголовках: только мышь и без reduced-motion. Буквы поднимаются и желтеют рядом с курсором
  if (!calm && matchMedia("(hover: hover) and (pointer: fine)").matches) {
    $$(".hero h1, .band h2").forEach(h => {
      const txt = h.textContent, L = []; h.setAttribute("aria-label", txt); h.textContent = "";
      txt.split(" ").forEach((w, n, a) => {
        const s = document.createElement("span"); s.className = "w"; s.setAttribute("aria-hidden", "true");
        [...w].forEach(ch => { const c = document.createElement("span"); c.className = "c"; c.textContent = ch; s.append(c); L.push(c); });
        h.append(s); if (n < a.length - 1) h.append(" ");
      });
      let R = [], raf = 0, ev;
      const cache = () => { R = L.map(c => { const r = c.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }); };
      const run = () => { raf = 0; L.forEach((c, n) => c.style.setProperty("--k", Math.max(0, 1 - Math.hypot(ev.clientX - R[n][0], ev.clientY - R[n][1]) / 150).toFixed(3))); };
      h.addEventListener("pointerenter", cache);
      h.addEventListener("pointermove", e => { ev = e; if (!raf) raf = requestAnimationFrame(run); });
      h.addEventListener("pointerleave", () => L.forEach(c => c.style.setProperty("--k", 0)));
    });
  }

  // 7. Появление элементов при прокрутке
  if (!calm) {
    const io2 = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add("is-in"); io2.unobserve(en.target); } }), { threshold: 0.12, rootMargin: "0px 0px -5% 0px" });
    $$(".band h2, .band .lead, .step, .card, .row, .split > *, .strip").forEach((el, n) => { el.classList.add("reveal"); el.style.setProperty("--i", n % 4); io2.observe(el); });
  }

  // 8. История строительства (sticky + scroll-driven) и небольшой параллакс в Hero
  if (!calm) {
    const story = $(".story"), stages = $$(".stage", story), pin = $(".story__pin"), lab = $(".story__label"), bar = $(".story__bar i"), heroImg = $(".hero img");
    const n = stages.length, cl = v => Math.min(1, Math.max(0, v)), ez = t => t * t * (3 - 2 * t);
    story.style.setProperty("--n", n);
    let busy = false;
    const frame = () => {
      busy = false;
      if (scrollY < innerHeight) heroImg.style.setProperty("--py", scrollY * 0.12 + "px");
      const r = story.getBoundingClientRect(), p = cl(-r.top / (r.height - innerHeight)), main = cl(p / 0.82);
      stages.forEach((s, i) => {
        const t = i ? ez(cl(main * (n - 1) - (i - 1))) : 0;
        if (i) s.style.clipPath = "inset(" + (1 - t) * 100 + "% 0 0 0)";
        s.firstElementChild.style.transform = "scale(" + (i ? 1.2 - 0.2 * t : 1 + 0.06 * main) + ")";
      });
      const cur = Math.min(n - 1, Math.round(main * (n - 1)));
      lab.innerHTML = "<b>" + (cur + 1) + " / " + n + "</b>" + stages[cur].dataset.label;
      bar.style.width = main * 100 + "%";
      pin.style.setProperty("--e", ez(cl((p - 0.82) / 0.18)).toFixed(3));
    };
    const tick = () => { if (!busy) { busy = true; requestAnimationFrame(frame); } };
    addEventListener("scroll", tick, { passive: true }); addEventListener("resize", tick); frame();
  }

    // 4. Форма: заявка уходит в Web3Forms, а он пересылает её на почту проекта
  const form = $("#request"), sent = $("#sent"), sendBtn = $("button[type=submit]", form);
  form.addEventListener("submit", async e => {
    e.preventDefault();
    if (!form.checkValidity()) { form.reportValidity(); return; }
    sendBtn.disabled = true; sent.hidden = false; sent.textContent = "Sending…";
    try {
      const r = await fetch("https://api.web3forms.com/submit", { method: "POST", headers: { Accept: "application/json" }, body: new FormData(form) });
      const d = await r.json();
      if (!d.success) throw new Error(d.message);
      form.reset(); sent.textContent = "Thank you. We’ve received your request and will reply within two working days.";
    } catch (err) { sent.textContent = "Something went wrong. Please try again in a moment."; }
    sendBtn.disabled = false;
  });
})();
