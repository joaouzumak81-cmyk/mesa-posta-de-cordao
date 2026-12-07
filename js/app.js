(() => {
  "use strict";

  const C = window.QUIZ_CONFIG;
  const $app = document.getElementById("app");
  const $top = document.getElementById("topbar");
  const $bar = document.getElementById("progress");
  const $count = document.getElementById("stepCount");
  const $back = document.getElementById("back");
  const $promo = document.getElementById("promo");
  const params = new URLSearchParams(location.search);

  /* ---------- Conteúdo das perguntas ---------- */

  const ESTILOS = {
    minimalista: { nome: "Minimalista e delicada", plural: "minimalistas e delicadas", img: "estilo-moderno.webp" },
    colorida: { nome: "Colorida e moderna", plural: "coloridas e modernas", img: "pecas-8.webp" },
    flores: { nome: "Com flores", plural: "com flores", img: "pecas-1.webp" },
  };

  const temDepoimentos = Array.isArray(C.depoimentos) && C.depoimentos.length > 0;

  // Peças com preço real preenchido (abertura.ganho.pecas). Alimentam a caixa de lucro e o jogo da banca.
  const PECAS = (((C.abertura || {}).ganho || {}).pecas || []).filter(
    (p) => typeof p.material === "number" && typeof p.venda === "number" && p.venda > p.material
  );
  const banca = { q: PECAS.map(() => 0) };
  const precoCurso = parseFloat(String(C.preco).replace(/[^\d,.]/g, "").replace(",", ".")) || 0;

  const STEPS = [
    { id: "abertura", type: "intro" },
    {
      id: "tempo",
      type: "single",
      q: "Quanto tempo tens para te dedicares às tuas peças? ⏳",
      options: [
        { v: "muito", t: "Tenho bastante tempo livre" },
        { v: "3h", t: "Cerca de 3 horas por dia" },
        { v: "pouco", t: "Pouco tempo, porque trabalho" },
      ],
    },
    {
      id: "orcamento",
      type: "single",
      q: "Quanto podias investir em materiais para começar?",
      options: [
        { v: "10", t: "Menos de 10 €" },
        { v: "25", t: "Entre 10 € e 25 €" },
        { v: "50", t: "Entre 25 € e 50 €" },
        { v: "50+", t: "Mais de 50 €" },
      ],
    },
    {
      id: "estilo",
      type: "image",
      q: "Que estilo de peça tem mais a ver contigo? 💕",
      options: Object.keys(ESTILOS).map((k) => ({ v: k, t: ESTILOS[k].nome, img: ESTILOS[k].img })),
    },
    { id: "experiencia", type: "objection1" },
    { id: "custo", type: "objection2" },
    ...(PECAS.length ? [{ id: "banca", type: "game" }] : []),
    ...(temDepoimentos ? [{ id: "prova", type: "proof" }] : []),
    { id: "loading", type: "loading" },
    { id: "oferta", type: "offer" },
  ];

  const PROGRESS_STEPS = STEPS.filter((s) => !["intro", "loading", "offer"].includes(s.type));

  /* ---------- Estado ---------- */

  const answers = {};
  let current = 0;

  /* ---------- Utilitários ---------- */

  const esc = (s) =>
    String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

  // Imagem com marcador visível enquanto o ficheiro não existir em public/img/
  if (/^(localhost|127.0.0.1)$/.test(location.hostname)) document.documentElement.classList.add("dev");

  const pic = (name, ratio, alt = "", eager = false) =>
    `<div class="pic" style="aspect-ratio:${ratio}">` +
    `<span class="pic__ph" data-ini="${esc((alt || "").trim().charAt(0))}">${esc(name)}</span>` +
    // Imagem em falta: no site publicado a caixa some (ou fica a inicial, nas fotos da Cida); no computador local mostra o nome do ficheiro.
    `<img src="img/${esc(name)}" alt="${esc(alt)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} onerror="this.parentNode.classList.add('is-missing');this.remove()">` +
    `</div>`;

  const checks = (items) => `<ul class="checklist">${items.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>`;

  const track = (event, data = {}) => {
    try {
      if (window.fbq) window.fbq("trackCustom", event, data);
      if (window.dataLayer) window.dataLayer.push({ event, ...data });
    } catch (_) {}
  };

  // Link do checkout (Hotmart) com os parâmetros do anúncio.
  // A Hotmart guarda a origem da venda em "src" e "sck": se não vierem no URL, são feitos a partir dos utm_*.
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

  /* ---------- Contagem regressiva (só com prazo real em config.prazo) ---------- */

  const prazo = C.prazo ? new Date(C.prazo) : null;
  const prazoValido = () => prazo && !isNaN(prazo) && prazo - Date.now() > 0;
  const fmtPrazo = () =>
    prazo.toLocaleDateString("pt-PT", { day: "numeric", month: "long" }) +
    " às " +
    prazo.toLocaleTimeString("pt-PT", { hour: "2-digit", minute: "2-digit" });

  function tickPromo() {
    const showOn = ["intro", "offer"].includes(STEPS[current].type);
    if (!prazoValido() || !showOn) {
      $promo.hidden = true;
      return;
    }
    let s = Math.floor((prazo - Date.now()) / 1000);
    const d = Math.floor(s / 86400);
    s %= 86400;
    const pad = (n) => String(n).padStart(2, "0");
    const t = `${d > 0 ? d + "d " : ""}${pad(Math.floor(s / 3600))}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}`;
    $promo.innerHTML = `⏳ Oferta especial termina em <strong>${t}</strong>`;
    $promo.hidden = false;
  }
  setInterval(tickPromo, 1000);

  /* ---------- Navegação ---------- */

  function go(i, { replace = false } = {}) {
    const state = { i };
    if (replace) history.replaceState(state, "");
    else history.pushState(state, "");
    render(i);
  }

  const next = () => go(current + 1);

  window.addEventListener("popstate", (e) => {
    const i = e.state && Number.isInteger(e.state.i) ? e.state.i : 0;
    render(STEPS[i].type === "loading" ? i - 1 : i);
  });

  $back.addEventListener("click", () => history.back());

  /* ---------- Render ---------- */

  function render(i) {
    const estiloIdx = STEPS.findIndex((s) => s.id === "estilo");
    if (i > estiloIdx && !answers.estilo) i = 0;
    current = i;
    const step = STEPS[i];

    const pIdx = PROGRESS_STEPS.indexOf(step);
    $top.hidden = pIdx < 0;
    if (pIdx >= 0) {
      $bar.style.width = `${((pIdx + 1) / PROGRESS_STEPS.length) * 100}%`;
      $count.textContent = `${pIdx + 1}/${PROGRESS_STEPS.length}`;
    }
    document.body.dataset.step = step.type;
    tickPromo();

    $app.innerHTML = `<section class="screen screen--${step.type}">${VIEWS[step.type](step)}</section>`;
    window.scrollTo(0, 0);
    if (AFTER[step.type]) AFTER[step.type](step);
    track("quiz_step", { step: step.id });
  }

  const header = (step) =>
    `<h2 class="q">${esc(step.q)}</h2>${step.sub ? `<p class="q-sub">${esc(step.sub)}</p>` : ""}`;

  const priceBox = (id) => `
    <div class="price">
      ${C.precoAntigo ? `<span class="price__de">De <s>${esc(C.precoAntigo)}</s> por apenas</span>` : ""}
      <strong>${esc(C.preco)}</strong>
      ${C.parcelas ? `<span>${esc(C.parcelas)}</span>` : ""}
    </div>`;

  const payLine = () => (C.pagamentos ? `<p class="payline">🔒 ${esc(C.pagamentos)}</p>` : "");

  // Conta material → venda → lucro por peça (só linhas com os dois valores preenchidos).
  const euro = (n) => n.toLocaleString("pt-PT", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }) + " €";
  const ganhoBox = (g) => {
    const rows = PECAS;
    if (!g || !rows.length) return "";
    return `<div class="ganho">
        <h2 class="ganho__t">${esc(g.titulo)}</h2>
        <table>
          <thead><tr><th scope="col">Peça</th><th scope="col">Material</th><th scope="col">Venda</th><th scope="col">Lucro</th></tr></thead>
          <tbody>${rows
            .map((p) => `<tr><th scope="row">${esc(p.peca)}</th><td>${euro(p.material)}</td><td>${euro(p.venda)}</td><td><strong>${euro(p.venda - p.material)}</strong></td></tr>`)
            .join("")}</tbody>
        </table>
        ${g.nota ? `<p class="ganho__nota">${esc(g.nota)}</p>` : ""}
      </div>`;
  };

  const VIEWS = {
    intro() {
      const A = C.abertura;
      return `
        <div class="intro">
          <h1>${esc(A.titulo)}</h1>
          ${A.tituloNota ? `<p class="intro__nota">${esc(A.tituloNota)}</p>` : ""}
          ${A.texto.map((p) => `<p>${esc(p)}</p>`).join("")}
          ${ganhoBox(A.ganho)}
          ${pic("capa-inicio.webp", "1024/1535", "Mesa Posta de Cordão: aprende a criar peças lindas e decorativas", true)}
          <button class="btn btn--big" data-next>${esc(A.botao)}</button>
          <div class="hello">
            ${pic(C.criadora.foto, "1/1", C.criadora.nome)}
            <p>${esc(A.apresentacao)}</p>
          </div>
          <h2 class="intro__h">O que vais encontrar lá dentro</h2>
          ${checks(A.lista)}
          ${pic("beneficios.webp", "1/1", "Peças de mesa posta de cordão: fáceis de fazer e perfeitas para oferecer")}
          <p class="intro__cta">${esc(A.cta)}</p>
          <button class="btn btn--big" data-next>${esc(A.botao)}</button>
        </div>`;
    },

    single(step) {
      return `${header(step)}
        <div class="options">
          ${step.options
            .map(
              (o) => `<button class="option ${answers[step.id] === o.v ? "is-selected" : ""}" data-value="${esc(o.v)}">
                <span class="option__dot"></span><span>${esc(o.t)}</span></button>`
            )
            .join("")}
        </div>`;
    },

    image(step) {
      return `${header(step)}
        <div class="stack">
          ${step.options
            .map(
              (o) => `<button class="card-opt card-opt--row ${answers[step.id] === o.v ? "is-selected" : ""}" data-value="${esc(o.v)}">
                ${pic(o.img, "1/1", o.t)}
                <span class="card-opt__label">${esc(o.t)}</span></button>`
            )
            .join("")}
        </div>`;
    },

    objection1() {
      return `
        <h2 class="q">Cida, preciso de ter experiência para conseguir?</h2>
        <p class="big-no">NÃO! 🙌</p>
        ${pic("passo-a-passo.webp", "4/3", "Mãos a enrolar cordão em espiral")}
        <div class="copy">
          <p>Mesmo que nunca tenhas feito artesanato, vais conseguir.</p>
          <p>Eu mostro-te cada detalhe: que materiais escolher, como preparar o cordão e como montar e acabar cada peça.</p>
          <p>São técnicas simples, explicadas devagar, para fazeres ao teu ritmo. 🤎</p>
        </div>
        <button class="btn btn--big" data-next>Quero aprender o passo a passo</button>`;
    },

    objection2() {
      return `
        <h2 class="q">E o custo para começar, é alto? 😬</h2>
        <p class="big-no">A resposta também é NÃO!</p>
        ${pic("materiais.webp", "1/1", "Materiais necessários para fazer peças de mesa posta de cordão")}
        <div class="copy">
          <p>Para começar, precisas de pouco:</p>
          <ul class="costs">
            ${C.custos.map((c) => `<li><span>${esc(c.item)}</span><strong>${esc(c.valor)}</strong></li>`).join("")}
          </ul>
          <p>Ou seja, com menos de <strong>${esc(C.custoMinimo)}</strong> já consegues fazer as primeiras peças e começar a aceitar encomendas.</p>
          <p>Tudo feito em casa, na mesa da cozinha, com ferramentas simples. ✨</p>
        </div>
        <button class="btn btn--big" data-next>Quero começar</button>`;
    },

    // Jogo: a cliente "faz e vende" peças e vê faturação, material e lucro a crescer, com metas para desbloquear.
    game() {
      return `
        <h2 class="q">Vamos simular a tua banca de Natal 🎄</h2>
        <p class="q-sub">Toca em <strong>+</strong> para fazer e vender peças, e vê quanto fica para ti.</p>
        <div class="game">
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
        </div>
        <p class="ganho__nota">Simulação com os preços a que a Cida vende as peças dela. O que tu ganhas depende de quantas peças fazes e vendes.</p>
        <button class="btn btn--big" data-next>Quero aprender a fazer isto</button>`;
    },

    proof() {
      return `
        <h2 class="q">Vê o que as alunas estão a dizer 🌸</h2>
        <div class="testis">
          ${C.depoimentos
            .map(
              (d) => `<figure class="testi">
                ${d.print ? pic(d.print, "9/16", `Mensagem de ${d.nome}`) : ""}
                ${d.foto ? pic(d.foto, "1/1", `Peça feita por ${d.nome}`) : ""}
                ${d.texto ? `<blockquote>${esc(d.texto)}</blockquote>` : ""}
                <figcaption>${esc(d.nome)}${d.instagram ? ` · ${esc(d.instagram)}` : ""}</figcaption>
              </figure>`
            )
            .join("")}
        </div>
        <div class="copy">
          <p>Se chegaste até aqui, já tens o mais importante: vontade de aprender. 💕</p>
          <p>Vem fazer parte também.</p>
        </div>
        <button class="btn btn--big" data-next>Quero aprender o passo a passo</button>`;
    },

    loading() {
      return `
        <div class="loading">
          <h2 class="q">Estás a poucos instantes de começar a criar as tuas próprias peças ✨</h2>
          <div class="loadbar"><div class="loadbar__fill" id="loadfill"></div></div>
          <p class="muted">A montar um pacote personalizado para ti…</p>
        </div>`;
    },

    offer() {
      const E = ESTILOS[answers.estilo];
      const bump = C.orderBump && C.orderBump.ativo;
      const depo = temDepoimentos ? C.depoimentos.filter((d) => d.texto).slice(0, 2) : [];

      return `
        <div class="offer-hero">
          <p class="eyebrow">Parabéns! 🎉</p>
          <h1>Estás qualificada para participar no curso ${esc(C.curso.nome)}</h1>
          <p class="lead">E já preparei tudo para começares pelas peças <strong>${esc(E.plural)}</strong>, com materiais dentro do teu orçamento.</p>
          ${pic(E.img, "1/1", `Peças ${E.plural}`, true)}
        </div>

        <div class="offer offer--mini">
          ${(() => {
            const t = bancaTotais();
            return t.lucro > 0
              ? `<p class="offer--mini__sim">Na tua simulação, com ${t.pecas} ${t.pecas === 1 ? "peça" : "peças"}, ficavas com <strong>${euro(t.lucro)}</strong>.${
                  precoCurso && t.lucro >= precoCurso ? " Dava para pagar o curso." : ""
                }</p>`
              : "";
          })()}
          <p class="offer--mini__name">${esc(C.curso.nome)} · <strong>${esc(C.preco)}</strong></p>
          <a class="btn btn--big btn--cta js-cta" href="${esc(checkoutLink(C.checkoutUrl))}">Quero começar a fazer as minhas peças!</a>
          ${payLine()}
        </div>

        <div class="block">
          <h2>O que vais aprender</h2>
          ${checks(C.aprender)}
        </div>

        ${
          C.bonus && C.bonus.length
            ? `<div class="block">
                <h2>E ainda recebes</h2>
                <ul class="bonus-list">
                  ${C.bonus
                    .map((b, k) => `<li><span>🎁</span><div><strong>Bónus ${k + 1}: ${esc(b.titulo)}</strong>${esc(b.descricao)}</div></li>`)
                    .join("")}
                </ul>
              </div>`
            : ""
        }

        <p class="delivery">📩 ${esc(C.entrega)}</p>

        <div class="offer" id="oferta">
          <h2>${esc(C.curso.nome)}</h2>
          ${priceBox()}
          ${
            bump
              ? `<label class="bump">
                  <input type="checkbox" id="bump">
                  ${pic(C.orderBump.imagem, "1/1", C.orderBump.titulo)}
                  <span><strong>Sim, quero juntar o ${esc(C.orderBump.titulo)} por ${esc(C.orderBump.preco)}</strong>
                  ${esc(C.orderBump.descricao)}</span>
                </label>`
              : ""
          }
          <a class="btn btn--big btn--cta js-cta" href="${esc(checkoutLink(C.checkoutUrl))}">Quero começar a fazer as minhas peças!</a>
          ${payLine()}
          ${prazoValido() ? `<p class="deadline">Este preço é válido até ${esc(fmtPrazo())}.</p>` : ""}
          ${
            C.garantiaDias
              ? `<div class="guarantee">
                  <div class="seal"><strong>${C.garantiaDias}</strong><span>dias</span></div>
                  <p><strong>Garantia de ${C.garantiaDias} dias.</strong> Se não gostares, devolvemos-te o dinheiro. Sem perguntas.</p>
                </div>`
              : ""
          }
        </div>

        ${
          depo.length
            ? `<div class="block">
                ${depo
                  .map(
                    (d) => `<figure class="quote"><blockquote>"${esc(d.texto)}"</blockquote>
                      <figcaption>${esc(d.instagram || d.nome)}</figcaption></figure>`
                  )
                  .join("")}
              </div>`
            : ""
        }

        ${
          C.galeria && C.galeria.length
            ? `<div class="block">
                <h2>Olha o estilo de peças que vais aprender 🍽️</h2>
                <div class="gallery">${C.galeria.map((g) => pic(g, "1/1", "Peça de mesa posta em cordão")).join("")}</div>
              </div>`
            : ""
        }

        ${
          C.criadora && C.criadora.nome
            ? `<div class="block creator">
                ${pic(C.criadora.foto, "1/1", C.criadora.nome)}
                <div>
                  <p class="eyebrow">Quem sou eu</p>
                  <h3>Sou a ${esc(C.criadora.nome)} 🤎</h3>
                </div>
              </div>
              <div class="copy">${C.criadora.historia.map((p) => `<p>${esc(p)}</p>`).join("")}</div>`
            : ""
        }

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

                <div class="offer offer--end">
          <h2>${esc(C.curso.nome)}</h2>
          ${priceBox()}
          <a class="btn btn--big btn--cta js-cta" href="${esc(checkoutLink(C.checkoutUrl))}">Quero aprender agora</a>
          ${payLine()}
          ${C.garantiaDias ? `<p class="small muted">Garantia de ${C.garantiaDias} dias</p>` : ""}
        </div>

        <button class="link-btn" id="restart">Refazer o quiz</button>

        <div class="sticky-cta" id="sticky" hidden>
          <a class="btn btn--cta" href="#oferta">Quero o curso · ${esc(C.preco)}</a>
        </div>`;
    },
  };

  /* ---------- Comportamento depois de desenhar ---------- */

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

  const AFTER = {
    game() {
      const $ = (id) => document.getElementById(id);
      let reached = METAS.filter((m) => bancaTotais().lucro >= m.v).length;
      const paint = (popFrom) => {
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
          const m = METAS[now - 1];
          const b = $("gBadge");
          b.textContent = `Desbloqueaste: ${m.t}`;
          b.classList.remove("is-pop");
          void b.offsetWidth;
          b.classList.add("is-pop");
          track("game_meta", { meta: m.v });
        }
        reached = now;
        if (popFrom) {
          const bubble = document.createElement("span");
          bubble.className = "game__float";
          bubble.textContent = popFrom.text;
          popFrom.el.closest(".gitem").appendChild(bubble);
          setTimeout(() => bubble.remove(), 900);
        }
      };
      $app.querySelector(".game").addEventListener("click", (ev) => {
        const b = ev.target.closest("[data-g]");
        if (!b) return;
        const i = +b.dataset.i, d = +b.dataset.g;
        const before = banca.q[i];
        banca.q[i] = Math.max(0, Math.min(999, before + d));
        const diff = banca.q[i] - before;
        if (!diff) return;
        const lucroPeca = PECAS[i].venda - PECAS[i].material;
        paint(diff > 0 ? { el: b, text: "+" + euro(diff * lucroPeca) } : null);
      });
      paint();
    },


    loading() {
      const fill = document.getElementById("loadfill");
      requestAnimationFrame(() => (fill.style.width = "100%"));
      const myStep = current;
      setTimeout(() => {
        if (current === myStep) go(myStep + 1, { replace: true });
      }, 3600);
    },

    offer() {
      track("quiz_result", { estilo: answers.estilo, tempo: answers.tempo, orcamento: answers.orcamento });
      if (window.fbq) window.fbq("track", "ViewContent", { content_name: C.curso.nome });

      const ctas = $app.querySelectorAll(".js-cta");
      const bump = document.getElementById("bump");
      if (bump) {
        bump.addEventListener("change", () => {
          const href = checkoutLink(bump.checked ? C.orderBump.checkoutUrl : C.checkoutUrl);
          ctas.forEach((a) => (a.href = href));
          track("order_bump", { ativo: bump.checked });
        });
      }
      ctas.forEach((a) =>
        a.addEventListener("click", () => {
          // InitiateCheckout e Purchase são enviados pela integração do Meta Pixel na Hotmart (evita duplicados).
          track("checkout_click", { estilo: answers.estilo, bump: !!(bump && bump.checked) });
        })
      );

      document.getElementById("restart").addEventListener("click", () => {
        Object.keys(answers).forEach((k) => delete answers[k]);
      banca.q = PECAS.map(() => 0);
        go(0);
      });

      // Botão fixo no fundo: aparece depois do topo e some quando há um preço à vista
      const sticky = document.getElementById("sticky");
      const hero = $app.querySelector(".offer-hero");
      const offers = $app.querySelectorAll(".offer");
      let heroOut = false;
      const visible = new Set();
      const update = () => (sticky.hidden = !(heroOut && visible.size === 0));
      new IntersectionObserver(([en]) => {
        heroOut = !en.isIntersecting && en.boundingClientRect.top < 0;
        update();
      }).observe(hero);
      const io = new IntersectionObserver((entries) => {
        entries.forEach((en) => (en.isIntersecting ? visible.add(en.target) : visible.delete(en.target)));
        update();
      });
      offers.forEach((o) => io.observe(o));
    },
  };

  /* ---------- Cliques ---------- */

  $app.addEventListener("click", (ev) => {
    const step = STEPS[current];
    const el = ev.target.closest("button, a");
    if (!el) return;

    if (el.hasAttribute("data-next") && !el.disabled) return next();

    if (el.dataset.value !== undefined) {
      answers[step.id] = el.dataset.value;
      $app.querySelectorAll("[data-value]").forEach((b) => b.classList.toggle("is-selected", b === el));
      track("quiz_answer", { step: step.id, value: el.dataset.value });
      setTimeout(next, 260);
    }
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
