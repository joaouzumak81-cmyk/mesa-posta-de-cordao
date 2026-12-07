(() => {
  "use strict";

  /*
   * Funil de 9 ecrãs, um por ecrã:
   * 1 gancho (deslizar) · 2 mini-vídeo · 3 o que não precisas · 4 métodos antigos × método da Cida
   * 5 conversa com a Cida · 6 prova (resultado real + jogo da banca + áudio real) · 7 sem × com
   * 8 porquê este preço + revelar o acesso · 9 o que recebes + planos
   * Tudo o que aparece vem do config.js. Ecrãs sem conteúdo real (vídeo, áudio) são saltados.
   */

  const C = window.QUIZ_CONFIG;
  const F = C.funil || {};
  const A = C.abertura || {};
  const $app = document.getElementById("app");
  const $top = document.getElementById("topbar");
  const $bar = document.getElementById("progress");
  const $count = document.getElementById("stepCount");
  const $back = document.getElementById("back");
  const $promo = document.getElementById("promo");
  const params = new URLSearchParams(location.search);
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Peças com preço real preenchido (abertura.ganho.pecas). Alimentam o jogo da banca.
  const PECAS = ((A.ganho || {}).pecas || []).filter(
    (p) => typeof p.material === "number" && typeof p.venda === "number" && p.venda > p.material
  );
  const banca = { q: PECAS.map(() => 0) };
  const num = (s) => parseFloat(String(s || "").replace(/[^\d,.]/g, "").replace(",", ".")) || 0;
  const precoCurso = num(C.preco);
  const temCompleto = !!(C.planoCompleto && C.planoCompleto.checkoutUrl);

  const STEPS = [
    { id: "gancho", type: "hook" },
    ...(F.video ? [{ id: "video", type: "video" }] : []),
    { id: "crencas", type: "beliefs" },
    { id: "metodo", type: "method" },
    { id: "conversa", type: "chat" },
    { id: "prova", type: "proof" },
    { id: "contraste", type: "contrast" },
    { id: "acesso", type: "voucher" },
    { id: "oferta", type: "offer" },
  ];

  let current = 0;

  /* ---------- Utilitários ---------- */

  const esc = (s) =>
    String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

  // Imagem em falta: no site publicado a caixa some (ou fica a inicial, nas fotos da Cida); no computador local mostra o nome do ficheiro.
  if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) document.documentElement.classList.add("dev");

  const pic = (name, ratio, alt = "", eager = false) =>
    `<div class="pic" style="aspect-ratio:${ratio}">` +
    `<span class="pic__ph" data-ini="${esc((alt || "").trim().charAt(0))}">${esc(name)}</span>` +
    `<img src="img/${esc(name)}" alt="${esc(alt)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async" onerror="this.parentNode.classList.add('is-missing');this.remove()">` +
    `</div>`;

  // Vídeo sempre sem som: muted, sem controlos, em repetição. Só toca quando está no ecrã.
  const isVid = (n) => /.mp4$/i.test(n);
  const vidSrc = (n) => (/^https?:/.test(n) ? n : "img/" + n);
  // Capa de cada vídeo: img/<nome do vídeo>.webp (um frame do próprio vídeo), para não aparecer ecrã preto enquanto carrega
  const vidPoster = (n) => (/^https?:/.test(n) ? "" : ` poster="img/${esc(n.replace(/.mp4$/i, ".webp"))}"`);
  // inicio: segundos a saltar no começo (ex.: vídeo que abre com ecrã preto). Só carrega quando aparece no ecrã.
  const clip = (name, ratio, alt = "", inicio = 0) =>
    `<div class="pic pic--vid" style="aspect-ratio:${ratio}">` +
    `<video src="${esc(vidSrc(name))}#t=${inicio || 0.1}"${vidPoster(name)} data-inicio="${inicio || 0}" muted loop playsinline preload="none" aria-label="${esc(alt)}" disablepictureinpicture onerror="this.parentNode.remove()"></video>` +
    `</div>`;
  const startAt = (v) => {
    const t = +v.dataset.inicio || 0;
    if (t) v.addEventListener("timeupdate", () => { if (v.currentTime < t) v.currentTime = t; });
  };
  const autoplayClips = (root) => {
    const vids = root.querySelectorAll("video[muted], .pic--vid video, .bubble--foto video");
    vids.forEach((v) => { v.muted = true; v.defaultMuted = true; startAt(v); });
    if (!("IntersectionObserver" in window)) return vids.forEach((v) => v.play().catch(() => {}));
    const io = new IntersectionObserver((es) => es.forEach((e) => (e.isIntersecting ? e.target.play().catch(() => {}) : e.target.pause())), { threshold: 0.35 });
    vids.forEach((v) => io.observe(v));
  };

  // Galeria: setas, pontos e passagem automática (pára quando a pessoa toca ou passa o rato)
  const carousel = (root) => {
    if (!root) return;
    const sc = root.querySelector(".scroller");
    const items = [...sc.children];
    const dots = [...root.parentNode.querySelectorAll(".carousel__dots i")];
    const prev = root.querySelector(".carousel__btn--prev");
    const next = root.querySelector(".carousel__btn--next");
    // posição de cada peça dentro da galeria (o ponto onde ela encaixa)
    const pos = (i) => (i <= 0 ? 0 : items[i].offsetLeft - sc.offsetLeft);
    const idx = () => {
      let best = 0;
      items.forEach((_, i) => { if (Math.abs(pos(i) - sc.scrollLeft) < Math.abs(pos(best) - sc.scrollLeft)) best = i; });
      return best;
    };
    const atEnd = () => sc.scrollLeft + sc.clientWidth >= sc.scrollWidth - 4;
    const go = (i) => sc.scrollTo({ left: pos(Math.min(items.length - 1, Math.max(0, i))), behavior: reduceMotion ? "auto" : "smooth" });
    const sync = () => {
      const i = atEnd() ? items.length - 1 : idx();
      dots.forEach((d, k) => d.classList.toggle("on", k === i));
      prev.disabled = sc.scrollLeft < 4;
      next.disabled = atEnd();
    };
    prev.addEventListener("click", () => { pause(); go(idx() - 1); });
    next.addEventListener("click", () => { pause(); go(idx() + 1); });
    sc.addEventListener("scroll", sync, { passive: true });
    sc.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") { e.preventDefault(); pause(); go(idx() + 1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); pause(); go(idx() - 1); }
    });
    // Passagem automática: corre sempre que a galeria está à vista.
    // Quando a pessoa toca, arrasta ou usa as setas, pausa e volta a andar 6 s depois.
    // Com "reduzir movimento" ligado no sistema, continua a passar, mas salta sem animação.
    let timer = null, resume = null, visible = false;
    const stop = () => { clearInterval(timer); timer = null; };
    const play = () => {
      if (timer || !visible) return;
      timer = setInterval(() => (atEnd() ? go(0) : go(idx() + 1)), 3000);
    };
    const pause = () => { stop(); clearTimeout(resume); resume = setTimeout(play, 6000); };
    ["pointerdown", "wheel", "touchstart"].forEach((ev) => sc.addEventListener(ev, pause, { passive: true }));
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; visible ? play() : stop(); }, { threshold: 0.3 }).observe(sc);

    // Carrega já as fotos e os vídeos seguintes, para não aparecerem caixas vazias quando a galeria passa
    const warm = () => {
      const i = idx();
      items.slice(i, i + 3).forEach((it) => {
        const img = it.querySelector("img[loading=lazy]");
        if (img) img.loading = "eager";
        const v = it.querySelector("video");
        if (v && v.preload === "none") v.preload = "metadata";
      });
    };
    sc.addEventListener("scroll", warm, { passive: true });
    items.forEach((it) => { const img = it.querySelector("img[loading=lazy]"); if (img) img.loading = "eager"; });
    warm();
    sync();
  };

  // Dois vídeos lado a lado (ecrãs 6, 7 e 8)
  const reel = (key) => {
    const L = (F.videosEtapa && F.videosEtapa[key]) || [];
    if (!L.length) return "";
    return `<div class="reel reel--${Math.min(L.length, 2)}">${L.map((v) => {
      const it = typeof v === "string" ? { src: v } : v;
      return clip(it.src, "9/16", "Peças de mesa posta em cordão", it.inicio);
    }).join("")}</div>`;
  };

  // Os dois vídeos de um ecrã têm a mesma duração e recomeçam juntos.
  // T = duração comum: no máximo a do mais longo e no máximo 1,6× a do mais curto.
  // O mais longo é cortado em T; o mais curto abranda até durar T.
  const syncReels = (root) => {
    root.querySelectorAll(".reel").forEach((reel) => {
      const vids = [...reel.querySelectorAll("video")];
      if (vids.length < 2) return;
      const ready = vids.map((v) => (v.readyState >= 1 ? Promise.resolve() : new Promise((r) => v.addEventListener("loadedmetadata", r, { once: true }))));
      vids.forEach((v) => { v.loop = false; if (v.preload === "none") v.preload = "metadata"; });
      Promise.all(ready).then(() => {
        const seg = vids.map((v) => { const s0 = +v.dataset.inicio || 0; return { v, s0, len: Math.max(0.5, v.duration - s0) }; });
        const lens = seg.map((x) => x.len);
        const T = Math.min(Math.max(...lens), Math.min(...lens) * 1.6);
        seg.forEach((x) => { x.len = Math.min(x.len, T); x.v.playbackRate = x.len / T; x.v.defaultPlaybackRate = x.len / T; });
        const restart = () => seg.forEach((x) => { x.v.currentTime = x.s0; if (reel.dataset.on !== "0") x.v.play().catch(() => {}); });
        const lead = seg[0];
        const check = () => { if (lead.v.currentTime >= lead.s0 + lead.len - 0.05 || lead.v.ended) restart(); };
        lead.v.addEventListener("timeupdate", check);
        lead.v.addEventListener("ended", restart);
        seg.slice(1).forEach((x) => x.v.addEventListener("ended", () => { x.v.pause(); }));
        restart();
      });
    });
  };

  const checks = (items) => `<ul class="checklist">${items.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>`;
  const euro = (n) => n.toLocaleString("pt-PT", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }) + " €";
  const wait = (ms) => new Promise((r) => setTimeout(r, reduceMotion ? Math.min(ms, 150) : ms));

  const track = (event, data = {}) => {
    try {
      if (window.fbq) window.fbq("trackCustom", event, data);
      if (window.dataLayer) window.dataLayer.push({ event, ...data });
    } catch (_) {}
  };

  // Link do checkout (Hotmart) com os parâmetros do anúncio. A Hotmart guarda a origem da venda em "src" e "sck".
  const checkoutLink = (base) => {
    if (!base || base.startsWith("#")) return base || "#";
    const url = new URL(base, location.href);
    params.forEach((v, k) => {
      if (!url.searchParams.has(k)) url.searchParams.set(k, v);
    });
    const utm = (k) => params.get("utm_" + k) || "";
    if (!url.searchParams.has("src") && utm("source")) url.searchParams.set("src", utm("source"));
    if (!url.searchParams.has("sck")) {
      const sck = [utm("source"), utm("medium"), utm("campaign"), utm("content")].filter(Boolean).join("|");
      if (sck) url.searchParams.set("sck", sck.slice(0, 150));
    }
    return url.toString();
  };

  const payLine = () => (C.pagamentos ? `<p class="payline">🔒 ${esc(C.pagamentos)}</p>` : "");

  /* ---------- Prazo: só com uma data REAL em config.prazo ---------- */

  const prazo = C.prazo ? new Date(C.prazo) : null;
  const prazoValido = () => prazo && !isNaN(prazo) && prazo - Date.now() > 0;
  const fmtPrazo = () =>
    prazo.toLocaleDateString("pt-PT", { day: "2-digit", month: "2-digit", year: "numeric" }) +
    " às " +
    prazo.toLocaleTimeString("pt-PT", { hour: "2-digit", minute: "2-digit" });

  function tickPromo() {
    if (!prazoValido() || STEPS[current].type !== "offer") {
      $promo.hidden = true;
      return;
    }
    let s = Math.floor((prazo - Date.now()) / 1000);
    const d = Math.floor(s / 86400);
    s %= 86400;
    const pad = (n) => String(n).padStart(2, "0");
    $promo.innerHTML = `⏳ Este preço termina em <strong>${d > 0 ? d + "d " : ""}${pad(Math.floor(s / 3600))}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}</strong>`;
    $promo.hidden = false;
  }
  setInterval(tickPromo, 1000);

  /* ---------- Navegação ---------- */

  function go(i, { replace = false } = {}) {
    if (replace) history.replaceState({ i }, "");
    else history.pushState({ i }, "");
    render(i);
  }
  const next = () => go(current + 1);

  window.addEventListener("popstate", (e) => render(e.state && Number.isInteger(e.state.i) ? e.state.i : 0));
  $back.addEventListener("click", () => history.back());

  function render(i) {
    current = Math.max(0, Math.min(i, STEPS.length - 1));
    const step = STEPS[current];

    $top.hidden = current === 0;
    $bar.style.width = `${((current + 1) / STEPS.length) * 100}%`;
    $count.textContent = `Etapa ${current + 1} de ${STEPS.length}`;
    document.body.dataset.step = step.type;
    tickPromo();

    $app.innerHTML = `<section class="screen screen--${step.type}">${VIEWS[step.type](step)}</section>`;
    window.scrollTo(0, 0);
    autoplayClips($app);
    syncReels($app);
    if (AFTER[step.type]) AFTER[step.type](step);
    track("quiz_step", { step: step.id, n: current + 1 });
    aquecer(current);
  }

  // Descarrega em segundo plano as imagens (e capas dos vídeos) das 2 etapas seguintes,
  // para já estarem prontas quando a pessoa avança.
  const aquecidas = new Set();
  function aquecer(i) {
    const idle = window.requestIdleCallback || ((f) => setTimeout(f, 300));
    idle(() => {
      let html = "";
      for (let k = i + 1; k <= i + 2 && k < STEPS.length; k++) {
        try { html += VIEWS[STEPS[k].type](STEPS[k]); } catch (_) {}
      }
      if (STEPS.slice(i + 1, i + 3).some((s) => s.type === "chat")) html += JSON.stringify(C.chat || "").replace(/"([\w.-]+\.(?:webp|jpg|png))"/g, "img/$1 ");
      (html.match(/img\/[\w.-]+\.(?:webp|jpg|png)/g) || []).forEach((src) => {
        if (aquecidas.has(src)) return;
        aquecidas.add(src);
        const im = new Image();
        im.decoding = "async";
        im.src = src;
      });
    });
  }

  /* ---------- Jogo da banca ---------- */

  const METAS = [
    { v: precoCurso, t: "o curso pago 🎉" },
    { v: 100, t: "100 € para ti 💰" },
    { v: 300, t: "uma conta da luz e do supermercado 🛒" },
    { v: 1000, t: "1 000 € de lucro 🌟" },
    { v: 3000, t: "o Natal da Cida: 3 000 € 🎄" },
  ].filter((m) => m.v > 0);

  const bancaTotais = () => {
    let pecas = 0, fat = 0, mat = 0;
    PECAS.forEach((p, i) => {
      pecas += banca.q[i];
      fat += banca.q[i] * p.venda;
      mat += banca.q[i] * p.material;
    });
    return { pecas, fat, mat, lucro: fat - mat };
  };

  const gameHTML = () => `
    <div class="game">
      <h3 class="game__t">Simula a tua banca de Natal 🎄</h3>
      <p class="game__sub">Toca em <strong>+</strong> para fazer e vender peças.</p>
      <div class="game__goal">
        <p class="game__goaltxt" id="gGoal"></p>
        <div class="game__bar"><div class="game__fill" id="gFill"></div></div>
      </div>
      <dl class="game__sum">
        <div><dt>Peças vendidas</dt><dd id="gPecas">0</dd></div>
        <div><dt>Faturação</dt><dd id="gFat">0 €</dd></div>
        <div><dt>Material</dt><dd id="gMat">0 €</dd></div>
        <div class="game__lucro"><dt>Fica para ti</dt><dd id="gLucro">0 €</dd></div>
      </dl>
      <ul class="game__items">
        ${PECAS.map(
          (p, i) => `<li class="gitem">
            <span class="gitem__coil" aria-hidden="true"></span>
            <div class="gitem__txt"><strong>${esc(p.peca)}</strong><span>Vendes por ${euro(p.venda)}</span><span>Material ${euro(p.material)}</span></div>
            <div class="gitem__ctl">
              <button type="button" class="gbtn" data-g="-1" data-i="${i}" aria-label="Menos um ${esc(p.peca)}">−</button>
              <output class="gitem__n" id="gq${i}">0</output>
              <button type="button" class="gbtn gbtn--add" data-g="1" data-i="${i}" aria-label="Mais um ${esc(p.peca)}">+</button>
              <button type="button" class="gbtn gbtn--five" data-g="5" data-i="${i}" aria-label="Mais cinco ${esc(p.peca)}">+5</button>
            </div>
          </li>`
        ).join("")}
      </ul>
      <p class="game__badge" id="gBadge" role="status" aria-live="polite"></p>
      <p class="ganho__nota">Simulação com os preços a que a Cida vende as peças dela. O que tu ganhas depende de quantas peças fazes e vendes.</p>
    </div>`;

  function startGame() {
    const $ = (id) => document.getElementById(id);
    let reached = METAS.filter((m) => bancaTotais().lucro >= m.v).length;
    const paint = (pop) => {
      const t = bancaTotais();
      PECAS.forEach((_, i) => ($("gq" + i).textContent = banca.q[i]));
      $("gPecas").textContent = t.pecas;
      $("gFat").textContent = euro(t.fat);
      $("gMat").textContent = euro(t.mat);
      $("gLucro").textContent = euro(t.lucro);
      const nextMeta = METAS.find((m) => t.lucro < m.v);
      const prev = [...METAS].reverse().find((m) => t.lucro >= m.v);
      $("gGoal").innerHTML = nextMeta
        ? `Próxima meta: <strong>${esc(nextMeta.t)}</strong> · faltam ${euro(nextMeta.v - t.lucro)}`
        : "Chegaste a todas as metas! 🏆";
      const from = prev ? prev.v : 0;
      $("gFill").style.width = nextMeta ? `${Math.max(0, Math.min(100, ((t.lucro - from) / (nextMeta.v - from)) * 100))}%` : "100%";
      const now = METAS.filter((m) => t.lucro >= m.v).length;
      if (now > reached) {
        const b = $("gBadge");
        b.textContent = `Desbloqueaste: ${METAS[now - 1].t}`;
        b.classList.remove("is-pop");
        void b.offsetWidth;
        b.classList.add("is-pop");
        confetti(b, 18);
        track("game_meta", { meta: METAS[now - 1].v });
      }
      reached = now;
      if (pop) {
        const bubble = document.createElement("span");
        bubble.className = "game__float";
        bubble.textContent = pop.text;
        pop.el.closest(".gitem").appendChild(bubble);
        setTimeout(() => bubble.remove(), 900);
      }
    };
    $app.querySelector(".game").addEventListener("click", (ev) => {
      const b = ev.target.closest("[data-g]");
      if (!b) return;
      const i = +b.dataset.i;
      const before = banca.q[i];
      banca.q[i] = Math.max(0, Math.min(999, before + +b.dataset.g));
      const diff = banca.q[i] - before;
      if (!diff) return;
      paint(diff > 0 ? { el: b, text: "+" + euro(diff * (PECAS[i].venda - PECAS[i].material)) } : null);
    });
    paint();
  }

  /* ---------- Confetes (ecrã 8 e metas do jogo) ---------- */

  function confetti(anchor, n = 40) {
    if (reduceMotion) return;
    const r = anchor.getBoundingClientRect();
    const colors = ["#e0a93b", "#1e9e55", "#ffd877", "#1e7a45", "#ffffff", "#f08a5d"];
    for (let k = 0; k < n; k++) {
      const p = document.createElement("i");
      p.className = "confetti";
      p.style.left = r.left + r.width / 2 + "px";
      p.style.top = r.top + r.height / 2 + "px";
      p.style.background = colors[k % colors.length];
      const ang = Math.random() * Math.PI * 2;
      const dist = 80 + Math.random() * 140;
      p.style.setProperty("--dx", Math.cos(ang) * dist + "px");
      p.style.setProperty("--dy", Math.sin(ang) * dist - 60 + "px");
      p.style.setProperty("--rot", Math.random() * 720 - 360 + "deg");
      document.body.appendChild(p);
      setTimeout(() => p.remove(), 1100);
    }
  }

  /* ---------- Ecrãs ---------- */

  const btnNext = (t, extra = "") => `<button class="btn btn--big" data-next ${extra}>${esc(t)}</button>`;

  const VIEWS = {
    // 1. Gancho e microcompromisso
    hook() {
      return `
        <div class="hook">
          ${A.capa ? pic(A.capa.src, A.capa.ratio, A.capa.alt, true) : pic("capa-inicio.webp", "1024/1535", "Mesa Posta de Cordão: aprende a criar peças lindas e decorativas", true)}
          <div class="hook__body">
            <h1>${esc(A.titulo)}</h1>
            ${A.tituloNota ? `<p class="intro__nota">${esc(A.tituloNota)}</p>` : ""}
            ${F.sub ? `<p class="lead">${esc(F.sub)}</p>` : ""}
            <div class="swipe" id="swipe">
              <span class="swipe__label">${esc(F.deslizar || "Desliza para começar")}</span>
              <button type="button" class="swipe__knob" id="swipeKnob" aria-label="${esc(F.deslizar || "Começar")}">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>
              </button>
            </div>
          </div>
        </div>`;
    },

    // 2. Mini-vídeo (só com vídeo real em funil.video)
    video() {
      return `
        <h2 class="q">${esc(F.videoTitulo || "")}</h2>
        <div class="vsl">
          <video id="vsl" src="${esc(vidSrc(F.video))}#t=0.1"${vidPoster(F.video)} muted autoplay loop playsinline preload="auto" disablepictureinpicture></video>
        </div>
        ${F.videoNota ? `<p class="media-note">${esc(F.videoNota)}</p>` : ""}
        ${btnNext("Continuar", 'id="vslNext" hidden')}`;
    },

    // 3. Quebra de crenças
    beliefs() {
      const N = F.naoPrecisas || { itens: [] };
      return `
        <h2 class="q">${esc(N.titulo)}</h2>
        <ul class="nolist">${N.itens.map((t) => `<li><span class="nolist__x" aria-hidden="true">✕</span><span>${esc(t)}</span></li>`).join("")}</ul>
        <p class="nolist__yes">Só precisas de cordão, uma agulha de crochê ou cola quente, e vontade de aprender. ✨</p>
        ${btnNext("Ver como funciona")}`;
    },

    // 4. Métodos antigos × método da Cida
    method() {
      const M = F.metodo || {};
      return `
        <h2 class="q">Há três maneiras de ter peças assim na tua mesa</h2>
        <div class="vs">
          ${(F.inimigos || [])
            .map((e) => `<div class="vs__old"><strong><s>${esc(e.t)}</s></strong><span>${esc(e.d)}</span></div>`)
            .join("")}
          <div class="vs__new">
            <p class="vs__tag">A que te ensino</p>
            <strong>${esc(M.nome)}</strong>
            <span>${esc(M.d)}</span>
          </div>
        </div>
        ${btnNext("Ver na prática")}`;
    },

    // 5. Conversa com a Cida
    chat() {
      return `
        <div class="chat">
          <div class="chat__head">
            ${pic(C.criadora.foto, "1/1", C.criadora.nome)}
            <div><strong>${esc(C.criadora.nome)} <span class="chat__ok" aria-label="Conta verificada">✓</span></strong><span class="chat__st" id="chatSt">online</span></div>
          </div>
          <div class="chat__log" id="chatLog" aria-live="polite"></div>
          <div class="chat__replies" id="chatReplies"></div>
        </div>
        ${btnNext("Continuar", 'id="chatNext" hidden')}`;
    },

    // 6. Prova: resultado real da Cida + jogo (com preços reais) + áudio (só real)
    proof() {
      const D = F.audioDepoimento;
      return `
        <h2 class="q">O resultado da Cida, num só Natal</h2>
        <div class="result">
          <p class="result__n"><span id="countUp">0</span> €</p>
          <p class="result__l">faturados com peças de cordão feitas em casa</p>
          <div class="result__coils" aria-hidden="true">${Array.from({ length: 8 }, (_, k) => `<span style="--d:${0.15 + k * 0.12}s"></span>`).join("")}</div>
          ${A.tituloNota ? `<p class="ganho__nota">${esc(A.tituloNota)}</p>` : ""}
        </div>
        ${reel("proof")}
        ${PECAS.length ? gameHTML() : ""}
        ${
          D && D.audio
            ? `<div class="voice">
                <button type="button" class="voice__play" id="voicePlay" aria-label="Ouvir a mensagem de ${esc(D.nome)}">▶</button>
                <div class="voice__wave" aria-hidden="true">${Array.from({ length: 28 }, (_, k) => `<i style="--h:${20 + ((k * 37) % 70)}%"></i>`).join("")}</div>
                <audio id="voiceAudio" src="img/${esc(D.audio)}" preload="none"></audio>
              </div>
              <p class="voice__txt">"${esc(D.transcricao)}" <strong>${esc(D.nome)}</strong></p>`
            : ""
        }
        ${btnNext("Continuar")}`;
    },

    // 7. Sem × com
    contrast() {
      const K = F.contraste || { sem: [], com: [] };
      return `
        <h2 class="q">Daqui a uns meses, qual destas queres ser?</h2>
        <div class="duo">
          <div class="duo__sem"><h3>Se continuares como estás</h3><ul>${K.sem.map((t) => `<li>${esc(t)}</li>`).join("")}</ul></div>
          <div class="duo__com"><h3>Com o curso ${esc(C.curso.nome)}</h3><ul>${K.com.map((t) => `<li>${esc(t)}</li>`).join("")}</ul></div>
        </div>
        ${reel("contrast")}
        ${btnNext("Quero a segunda opção")}`;
    },

    // 8. Porquê este preço + revelar o acesso
    voucher() {
      const de = num(C.precoAntigo);
      const pct = de > precoCurso ? Math.round((1 - precoCurso / de) * 100) : 0;
      return `
        <h2 class="q">Porque é que o curso custa tão pouco?</h2>
        <div class="copy">${(F.justificativa || []).map((p) => `<p>${esc(p)}</p>`).join("")}</div>
        ${reel("voucher")}
        <div class="voucher" id="voucher">
          <div class="voucher__front">
            <p class="voucher__k">O teu acesso ao curso</p>
            <p class="voucher__hint">Curso completo${C.bonus && C.bonus.length ? ` + ${C.bonus.length} bónus` : ""}</p>
            <button type="button" class="btn btn--cta voucher__btn" id="voucherBtn">Revelar o meu preço</button>
          </div>
          <div class="voucher__back" hidden>
            <p class="voucher__k">${esc(C.curso.nome)}</p>
            ${pct ? `<p class="voucher__de">De <s>${esc(C.precoAntigo)}</s> · menos ${pct}%</p>` : ""}
            <p class="voucher__price">${esc(C.preco)}</p>
            <p class="voucher__inc">Acesso completo${C.bonus && C.bonus.length ? ` + ${C.bonus.length} bónus` : ""} · garantia de ${C.garantiaDias} dias</p>
          </div>
        </div>
        ${btnNext("Ver tudo o que recebo", 'id="voucherNext" hidden')}`;
    },

    // 9. Entregáveis + planos
    offer() {
      const t = bancaTotais();
      const plano = (o) => `
        <div class="plan ${o.destaque ? "plan--top" : ""}">
          ${o.destaque && temCompleto ? `<p class="plan__tag">Recomendado</p>` : ""}
          <h3>${esc(o.nome)}</h3>
          <p class="plan__inc">${esc(o.inclui)}</p>
          ${o.de ? `<p class="plan__de">De <s>${esc(o.de)}</s></p>` : ""}
          <p class="plan__price">${esc(o.preco)}</p>
          <a class="btn btn--big btn--cta js-cta" data-plano="${esc(o.id)}" href="${esc(checkoutLink(o.url))}">${esc(o.botao)}</a>
        </div>`;
      return `
        <div class="offer-top">
          <h1>Aprende a fazer e a vender as tuas peças de cordão</h1>
          <p class="offer-top__price">Tudo por <strong>${esc(C.preco)}</strong>, pagamento único.</p>
          <a class="btn btn--big btn--cta js-cta" data-plano="curso-topo" href="${esc(checkoutLink(C.checkoutUrl))}">Quero o curso</a>
          ${
            t.lucro > 0
              ? `<p class="offer--mini__sim">Na tua simulação, com ${t.pecas} ${t.pecas === 1 ? "peça" : "peças"}, ficavas com <strong>${euro(t.lucro)}</strong>.${
                  precoCurso && t.lucro >= precoCurso ? " Dava para pagar o curso." : ""
                }</p>`
              : ""
          }
        </div>

        <div class="block">
          <h2>O que vais aprender</h2>
          ${checks(C.aprender)}
          ${C.incluiCurso && C.incluiCurso.length ? `<h3 class="block__sub">Como é o curso</h3>${checks(C.incluiCurso)}` : ""}
          ${
            C.bonus && C.bonus.length
              ? `<ul class="bonus-list${C.bonus.some((b) => b.imagem) ? " bonus-list--capas" : ""}">${C.bonus
                  .map((b, k) => b.imagem
                    ? `<li class="bonus-card"><div class="pic" style="aspect-ratio:3/4" data-nota="Ilustração"><img src="img/${esc(b.imagem)}" alt="Capa do bónus ${k + 1}: ${esc(b.titulo)}" loading="lazy" width="600" height="800"></div><div><strong>Bónus ${k + 1}: ${esc(b.titulo)}</strong>${esc(b.descricao)}</div></li>`
                    : `<li><span>🎁</span><div><strong>Bónus ${k + 1}: ${esc(b.titulo)}</strong>${esc(b.descricao)}</div></li>`)
                  .join("")}</ul>`
              : ""
          }
          <p class="delivery">📩 ${esc(C.entrega)}</p>
        </div>

        ${
          C.galeria && C.galeria.length
            ? `<div class="block block--galeria">
                <h2>Peças como as que vais aprender a fazer</h2>
                <div class="carousel">
                <button type="button" class="carousel__btn carousel__btn--prev" aria-label="Anterior"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg></button>
                <div class="scroller" tabindex="0" aria-label="Galeria de peças">${C.galeria
                  .map((g) => {
                    const it = typeof g === "string" ? { src: g } : g;
                    const alt = "Peça de mesa posta em cordão";
                    const tile = isVid(it.src) ? clip(it.src, "4/5", alt, it.inicio) : pic(it.src, "4/5", alt);
                    return it.nota ? tile.replace('<div class="pic', `<div data-nota="${esc(it.nota)}" class="pic`) : tile;
                  })
                  .join("")}</div>
                <button type="button" class="carousel__btn carousel__btn--next" aria-label="Seguinte"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg></button>
                </div>
                <div class="carousel__dots" aria-hidden="true">${C.galeria.map(() => "<i></i>").join("")}</div>
                ${C.galeriaNota ? `<p class="media-note">${esc(C.galeriaNota)}</p>` : ""}
              </div>`
            : ""
        }

        <div class="plans" id="oferta">
          ${prazoValido() ? `<p class="deadline">Válido até ${esc(fmtPrazo())}</p>` : ""}
          ${plano({ id: "curso", nome: C.curso.nome, inclui: "O curso completo" + (C.bonus && C.bonus.length ? " e os bónus" : "") + ".", de: C.precoAntigo, preco: C.preco, url: C.checkoutUrl, botao: "Quero o curso", destaque: !temCompleto })}
          ${
            temCompleto
              ? plano({ id: "completo", nome: C.planoCompleto.nome, inclui: C.planoCompleto.inclui, preco: C.planoCompleto.preco, url: C.planoCompleto.checkoutUrl, botao: "Quero o pack completo", destaque: true })
              : ""
          }
          ${payLine()}
          ${
            C.garantiaDias
              ? `<div class="guarantee">
                  <div class="seal"><strong>${C.garantiaDias}</strong><span>dias</span></div>
                  <p><strong>Garantia incondicional de ${C.garantiaDias} dias.</strong> Se não gostares, pedes o reembolso pela Hotmart e devolvemos-te o dinheiro, sem perguntas.</p>
                </div>`
              : ""
          }
        </div>

        ${
          C.faq && C.faq.length
            ? `<div class="block">
                <h2>Perguntas frequentes</h2>
                <div class="faq">${C.faq
                  .map((f) => `<details><summary>${esc(f.p)}</summary><p>${esc(f.r.replace("{garantia}", C.garantiaDias))}</p></details>`)
                  .join("")}</div>
              </div>`
            : ""
        }

        <button class="link-btn" id="restart">Voltar ao início</button>

        <div class="sticky-cta" id="sticky" hidden>
          <a class="btn btn--cta" href="#oferta">Quero o curso · ${esc(C.preco)}</a>
        </div>`;
    },
  };

  /* ---------- Comportamento de cada ecrã ---------- */

  const AFTER = {
    hook() {
      const track_ = document.getElementById("swipe");
      const knob = document.getElementById("swipeKnob");
      let startX = 0, dx = 0, dragging = false, done = false;
      const max = () => track_.clientWidth - knob.offsetWidth - 8;
      const finish = () => {
        if (done) return;
        done = true;
        knob.style.transform = `translateX(${max()}px)`;
        track_.classList.add("is-done");
        track("swipe_start");
        setTimeout(next, 260);
      };
      knob.addEventListener("pointerdown", (e) => {
        dragging = true;
        startX = e.clientX;
        knob.setPointerCapture(e.pointerId);
        knob.style.transition = "none";
      });
      knob.addEventListener("pointermove", (e) => {
        if (!dragging) return;
        dx = Math.max(0, Math.min(max(), e.clientX - startX));
        knob.style.transform = `translateX(${dx}px)`;
        track_.style.setProperty("--p", dx / max());
      });
      const end = () => {
        if (!dragging) return;
        dragging = false;
        knob.style.transition = "";
        // Deslizar mais de metade, ou um toque simples (sem arrastar), avança.
        if (dx > max() * 0.5 || dx < 4) finish();
        else {
          knob.style.transform = "";
          track_.style.setProperty("--p", 0);
        }
        dx = 0;
      };
      knob.addEventListener("pointerup", end);
      knob.addEventListener("pointercancel", end);
      knob.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " " || e.key === "ArrowRight") {
          e.preventDefault();
          finish();
        }
      });
    },

    video() {
      const v = document.getElementById("vsl");
      const nx = document.getElementById("vslNext");
      v.muted = true;
      v.play().catch(() => {});
      v.addEventListener("playing", () => track("video_play"), { once: true });
      setTimeout(() => (nx.hidden = false), 5000);
    },

    async chat() {
      const log = document.getElementById("chatLog");
      const replies = document.getElementById("chatReplies");
      const st = document.getElementById("chatSt");
      const nx = document.getElementById("chatNext");
      const myStep = current;
      const add = (msg, who) => {
        const b = document.createElement(typeof msg === "object" ? "figure" : "p");
        b.className = `bubble bubble--${who}`;
        if (typeof msg === "object") {
          b.classList.add("bubble--foto");
          b.innerHTML =
            (msg.video
              ? `<video src="${esc(vidSrc(msg.video))}#t=${msg.inicio || 0.1}"${vidPoster(msg.video)} data-inicio="${msg.inicio || 0}" muted autoplay loop playsinline preload="auto" disablepictureinpicture aria-label="${esc(msg.legenda || "")}" onerror="this.closest('figure').remove()"></video>`
              : `<img src="img/${esc(msg.foto)}" alt="${esc(msg.legenda || "")}" onerror="this.closest('figure').remove()">`) +
            (msg.legenda ? `<figcaption>${esc(msg.legenda)}</figcaption>` : "");
          const media = b.querySelector("img, video");
          media.addEventListener(msg.video ? "loadeddata" : "load", () => log.scrollTop = log.scrollHeight);
          if (msg.video) { media.muted = true; startAt(media); media.play().catch(() => {}); }
        } else b.textContent = msg;
        log.appendChild(b);
        log.scrollTop = log.scrollHeight;
      };
      for (const bloco of F.chat || []) {
        for (const m of bloco.cida) {
          if (current !== myStep) return;
          st.textContent = typeof m === "object" ? (m.video ? "a enviar vídeo…" : "a enviar foto…") : "a escrever…";
          const typing = document.createElement("p");
          typing.className = "bubble bubble--cida bubble--typing";
          typing.innerHTML = "<i></i><i></i><i></i>";
          log.appendChild(typing);
          await wait(typeof m === "object" ? 1100 : 700 + Math.min(m.length * 18, 1400));
          typing.remove();
          st.textContent = "online";
          add(m, "cida");
          await wait(350);
        }
        if (current !== myStep) return;
        await new Promise((res) => {
          replies.innerHTML = `<button type="button" class="reply">${esc(bloco.resposta)}</button>`;
          replies.firstChild.addEventListener("click", () => {
            replies.innerHTML = "";
            add(bloco.resposta, "eu");
            track("chat_reply", { r: bloco.resposta });
            res();
          });
        });
        await wait(400);
      }
      nx.hidden = false;
      nx.scrollIntoView({ block: "nearest", behavior: reduceMotion ? "auto" : "smooth" });
    },

    proof() {
      const el = document.getElementById("countUp");
      const target = 3000;
      const t0 = performance.now();
      const dur = reduceMotion ? 1 : 1600;
      const tick = (now) => {
        const k = Math.min(1, (now - t0) / dur);
        el.textContent = String(Math.round(target * (1 - Math.pow(1 - k, 3)))).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
        if (k < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      requestAnimationFrame(() => document.querySelector(".result__coils").classList.add("is-on"));
      if (PECAS.length) startGame();
      const vp = document.getElementById("voicePlay");
      if (vp) {
        const au = document.getElementById("voiceAudio");
        vp.addEventListener("click", () => {
          if (au.paused) {
            au.play();
            vp.textContent = "❚❚";
          } else {
            au.pause();
            vp.textContent = "▶";
          }
        });
        au.addEventListener("ended", () => (vp.textContent = "▶"));
      }
    },

    voucher() {
      const btn = document.getElementById("voucherBtn");
      const card = document.getElementById("voucher");
      btn.addEventListener("click", () => {
        card.classList.add("is-open");
        card.querySelector(".voucher__front").hidden = true;
        card.querySelector(".voucher__back").hidden = false;
        confetti(card, 60);
        document.getElementById("voucherNext").hidden = false;
        track("voucher_open");
      });
    },

    offer() {
      carousel($app.querySelector(".carousel"));
      if (window.fbq) window.fbq("track", "ViewContent", { content_name: C.curso.nome });
      $app.querySelectorAll(".js-cta").forEach((a) =>
        a.addEventListener("click", () => {
          // InitiateCheckout e Purchase são enviados pela integração do Meta Pixel na Hotmart (evita duplicados).
          track("checkout_click", { plano: a.dataset.plano });
        })
      );
      document.getElementById("restart").addEventListener("click", () => {
        banca.q = PECAS.map(() => 0);
        go(0);
      });

      // Botão fixo no fundo: aparece quando os planos não estão à vista
      const sticky = document.getElementById("sticky");
      const plans = document.getElementById("oferta");
      window.addEventListener(
        "scroll",
        () => {
          if (STEPS[current].type !== "offer") return;
          const r = plans.getBoundingClientRect();
          sticky.hidden = window.scrollY < 300 || (r.top < innerHeight && r.bottom > 0);
        },
        { passive: true }
      );
    },
  };

  /* ---------- Cliques ---------- */

  $app.addEventListener("click", (ev) => {
    const el = ev.target.closest("[data-next]");
    if (el && !el.disabled && !el.hidden) next();
  });

  /* ---------- Meta Pixel (opcional) ---------- */

  if (C.metaPixelId) {
    /* eslint-disable */
    !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
    /* eslint-enable */
    window.fbq("init", C.metaPixelId);
    window.fbq("track", "PageView");
  }

  /* ---------- Início ---------- */

  history.replaceState({ i: 0 }, "");
  render(0);
})();
