/*
 * CONFIGURAÇÃO DO QUIZ — edita só este ficheiro.
 *
 * Tudo o que está marcado com TODO tem de ser confirmado ou trocado antes de publicar.
 * Não ponhas aqui nada que o curso não tenha de facto: cada linha aparece na página como promessa.
 */
window.QUIZ_CONFIG = {
  curso: {
    nome: "Mesa Posta de Cordão",
  },

  // ---------- Preço e pagamento ----------
  preco: "17,90 €",
  // Preço "De": só um preço que já praticaste (o mais baixo dos últimos 30 dias). Vazio = não aparece.
  precoAntigo: "",   // TODO (opcional)
  parcelas: "",      // TODO (opcional), ex.: "ou 3x de 5,97 €"

  // Link do checkout da Hotmart, ex.: "https://pay.hotmart.com/A12345678B?checkoutMode=10".
  // Os utm_* do anúncio passam para ele e viram "src"/"sck" (origem da venda nos relatórios da Hotmart).
  // Passos: ../CHECKOUT-HOTMART.md
  checkoutUrl: "https://pay.hotmart.com/H108836591P", // Hotmart, produto 9176660

  // Order bump: com a Hotmart, configura-o no próprio checkout da Hotmart (aparece lá) e deixa ativo: false.
  // ativo: true mostra também a caixa no quiz; nesse caso, checkoutUrl abaixo tem de ser um checkout com o pack incluído.
  orderBump: {
    ativo: false,
    titulo: "Pack Ano Novo",
    descricao: "Moldes e aulas para marcadores de prato em cordão dourado e prateado, para a passagem de ano.", // TODO
    preco: "7,90 €",                   // TODO
    imagem: "mockup-pack-ano-novo.webp",
    checkoutUrl: "#checkout-com-pack",
  },

  garantiaDias: 15, // 0 esconde a garantia. Usa o mesmo prazo de garantia definido no produto da Hotmart.

  // Prazo REAL da oferta, ex.: "2026-12-24T23:59:00". Vazio = sem contagem regressiva e sem aviso de prazo.
  prazo: "", // TODO (opcional)

  // ---------- Etapa 1: abertura ----------
  abertura: {
    // Resultado real da Cida (faturação no Natal). Guarda a prova (prints das vendas) caso a Hotmart ou a Meta a peçam.
    // Foto do topo do ecrã 1 (ratio = largura/altura da imagem)
    capa: { src: "cida.webp", ratio: "1100/1005", alt: "A Cida com peças de mesa posta em cordão" },
    titulo: "Num só Natal, vendi 3 000 € em peças de cordão feitas em casa. Agora ensino-te a fazer as tuas, passo a passo 🤎",
    // Contexto obrigatório do número acima: diz de quem é e que depende de cada uma.
    tituloNota: "Resultado da Cida nas vendas de Natal. Faturação, antes dos custos de material. O que tu ganhas depende de quantas peças fazes e vendes.",
    texto: [
      "Sousplats, individuais e caminhos de mesa feitos à mão gastam poucos euros de material e vendem-se como peças de decoração, para casas, restaurantes e presentes.",
      "No curso, mostro-te como fazê-las com acabamento de loja e como as vender: que preço pôr, onde encontrar clientes e como mostrar as tuas peças nas redes. ✨",
    ],

    // Conta por peça, mostrada logo a seguir ao texto, e preços do jogo "banca de Natal" (etapa depois do custo).
    // Caixa e jogo só aparecem com pelo menos uma linha preenchida.
    // TODO: põe os valores REAIS (em euros): quanto gastas de material e por quanto vendes cada peça.
    ganho: {
      titulo: "Quanto fica para ti em cada peça",
      pecas: [
        { peca: "Sousplat", material: null, venda: null },          // TODO, ex.: material: 2.5, venda: 12
        { peca: "Individual", material: null, venda: null },        // TODO
        { peca: "Caminho de mesa", material: null, venda: null },   // TODO
      ],
      nota: "Preços a que eu vendo as minhas peças. O que ganhas depende de quantas vendes e do preço que puseres.",
    },
    // TODO: conta a tua história real (há quanto tempo fazes, como começaste a vender…)
    apresentacao:
      "Olá, sou a Cida 🌸 Tenho 45 anos e sou apaixonada por mesas postas. Faço as minhas peças em cordão à mão e quero mostrar-te, passo a passo, como fazer as tuas, para a tua casa ou para vender.",
    // TODO: confirma cada linha e põe o número de moldes
    lista: [
      "Moldes prontos a imprimir",
      "Sousplats (marcadores de prato)",
      "Individuais (jogos americanos)",
      "Caminhos de mesa",
      "Argolas de guardanapo",
      "Peças com flores",
      "Modelos para datas especiais, como o Natal",
    ],
    cta: "Carrega no botão e começa hoje, com acesso vitalício.", // TODO: só se o acesso for vitalício
    botao: "Quero aprender",
  },

  // ---------- Funil de 9 ecrãs (gancho → oferta) ----------
  // O título e a nota do ecrã 1 são abertura.titulo e abertura.tituloNota, acima.
  funil: {
    // Ecrã 1
    sub: "Começas com um rolo de cordão e uma agulha de crochê ou uma pistola de cola quente. Não precisas de experiência nem de máquinas.",
    deslizar: "Desliza para começar",

    // Ecrã 2: mini-vídeo. Vazio = o ecrã é saltado. Ficheiro em public/img/ ou link direto para um .mp4.
    // Toca sempre sem som e em repetição.
    video: "video-cordao-juta.mp4",
    videoTitulo: "Vê como um rolo de cordão se transforma num sousplat 🎥",

    // Ecrã 3. TODO: confirma que cada linha é verdade para o curso.
    naoPrecisas: {
      titulo: "Para fazeres as tuas primeiras peças, não vais precisar de:",
      itens: [
        "Ter experiência em artesanato",
        "Comprar máquinas ou ferramentas caras",
        "Saber desenhar ou criar moldes",
        "Ter uma loja ou um ateliê",
      ],
    },

    // Ecrã 4: o que ela já conhece e não resultou × o método do curso. TODO: dá o nome que a Cida usa.
    inimigos: [
      { t: "Comprar sousplats feitos", d: "Pagas caro por peças que podias fazer tu, à tua medida." },
      { t: "Revender produtos de catálogo", d: "Margem pequena e peças iguais às de toda a gente." },
    ],
    metodo: {
      nome: "Fazer as tuas, com a Cida", // TODO: se o curso tiver um nome para o método, põe-o aqui
      d: "Duas técnicas, passo a passo: crochê com cordão e cordão enrolado em espiral com cola quente. Cada peça gasta poucos euros de material e fica com ar de loja.",
    },

    // Ecrã 5: conversa com a Cida. Cada bloco: mensagens dela e a resposta rápida que a cliente toca.
    // Uma mensagem pode ser uma foto { foto: "x.webp", legenda: "…" } ou um vídeo sem som { video: "x.mp4", legenda: "…", inicio: 0 } (em public/img/).
    // inicio: segundos a saltar no começo do vídeo (ex.: abre com ecrã preto).
    chat: [
      { cida: ["Olá! Sou a Cida 🌸", { foto: "cida.webp" }, "Posso mostrar-te como faço as minhas peças de cordão?"], resposta: "Sim, quero ver!" },
      {
        cida: [
          "Olha peças como estas, que vais aprender a fazer 👇",
          { foto: "peca-branco-dourado.webp", legenda: "Sousplat em crochê, branco e dourado" },
          { foto: "caminho-natal.webp", legenda: "Caminho de mesa de Natal em crochê" },
          "Ensino-te duas técnicas: crochê com cordão, ponto a ponto, e cordão enrolado em espiral e fixado com cola quente.",
          "No fim, um acabamento bem feito e tens uma peça com ar de loja.",
        ],
        resposta: "E dá para vender?",
      },
      {
        cida: [
          "Dá! No Natal faturei 3 000 € com as minhas peças. 🎄",
          "E não são só peças clássicas. Também há modelos coloridos, como este:",
          { video: "video-verde-azulado.mp4", legenda: "Sousplat bicolor em crochê" },
          "No curso ensino-te também a pôr preço e a encontrar clientes.",
        ],
        resposta: "Quero saber mais",
      },
    ],

    // Vídeos sem som na segunda parte do funil (ecrãs 6, 7 e 8). Ficheiros em public/img/. Lista vazia = sem vídeos nesse ecrã.
    // Os dois vídeos de cada ecrã recomeçam juntos: o mais longo é cortado e o mais curto passa um pouco mais devagar.
    videosEtapa: {
      proof: ["video-mesa-natal.mp4", "video-caminho-natal.mp4"],
      contrast: [{ src: "video-mesa-verde.mp4", inicio: 2.5 }, "video-cordao-juta.mp4"],
      voucher: ["video-azul-dourado.mp4", "video-verde-azulado.mp4"],
    },

    // Ecrã 6: depoimento em áudio. Só um REAL, com autorização. Vazio = não aparece.
    // Ex.: { audio: "depo-ana.mp3", nome: "Ana, Braga", transcricao: "Vendi os meus primeiros…" }
    audioDepoimento: null, // TODO (opcional)

    // Ecrã 7
    contraste: {
      sem: [
        "Ver peças lindas no Instagram e achar que não és capaz",
        "Gastar em materiais sem saber por onde começar",
        "Continuar sem um rendimento só teu",
      ],
      com: [
        "Fazer peças com acabamento de loja, ao teu ritmo",
        "Saber exatamente que materiais comprar",
        "Pôr preço e vender para amigas, feiras e redes",
      ],
    },

    // Ecrã 8
    justificativa: [
      "Gravei o curso uma vez e a Hotmart entrega-o a todas as alunas. Por isso consigo pôr um preço baixo.",
      "Quero que o preço não seja a razão para não começares.",
    ],
  },

  // Ecrã 9: segundo plano (curso + Pack Ano Novo). Só aparece com um link de checkout que inclua o Pack.
  planoCompleto: {
    nome: "Curso + Pack Ano Novo",
    preco: "25,80 €",
    inclui: "Tudo do curso, mais moldes e aulas de marcadores de prato em cordão dourado e prateado para a passagem de ano.",
    checkoutUrl: "", // TODO: link Hotmart com o Pack (depois de o Pack ser aprovado)
  },

  // ---------- Custo dos materiais (estimativas: confirma os preços) ----------
  custos: [
    { item: "Pistola de cola quente, barras de cola e tesoura", valor: "cerca de 10 a 15 €" },
    { item: "Cordão (juta ou algodão) e cores para personalizar", valor: "cerca de 5 a 10 € por rolo" },
    { item: "Agulha de crochê (para as peças em crochê)", valor: "cerca de 3 a 6 €" },
  ],
  custoMinimo: "25 €",

  // ---------- Etapa 9: oferta ----------
  // TODO: deixa só o que o curso tem de facto
  // Primeiro o que ela vai conseguir fazer; no fim, as condições do curso.
  aprender: [
    "Sousplats, individuais, caminhos de mesa, argolas e peças com flores",
    "Crochê com cordão e cordão colado com cola quente, do primeiro ponto ao acabamento",
    "Cores e combinações para cada estilo de mesa",
    "Que cordão e que cola usar para as peças durarem",
    "Que preço pôr e onde vender: amigas, feiras e redes sociais",
    "Ideias de posts e reels para mostrar as tuas peças",
  ],
  // Como é o curso. TODO: confirma cada linha (acesso vitalício, certificado e grupo VIP só se existirem).
  incluiCurso: [
    "Videoaulas passo a passo",
    "Acesso vitalício",
    "Certificado de conclusão",
    "Grupo VIP de alunas",
  ],

  // TODO: só bónus que existem
  bonus: [
    { titulo: "Coleção de Natal", imagem: "bonus-natal.webp", descricao: "Moldes de estrela, pinheiro e folha de azevinho." },
    { titulo: "Guia de embrulho", imagem: "bonus-embrulho.webp", descricao: "Como embrulhar as tuas peças para oferecer." },
  ],

  entrega: "Recebes o acesso à área de membros (Hotmart) no teu email assim que o pagamento for confirmado.",

  // Formas de pagamento mostradas junto aos botões. Põe só as que aparecem no checkout para Portugal.
  // (MB WAY: acrescenta quando confirmares que aparece no checkout.)
  pagamentos: "Paga com cartão, Multibanco ou PayPal · pagamento seguro Hotmart",

  // Perguntas frequentes, antes do último botão. Só respostas verdadeiras.
  faq: [
    { p: "Quanto gasto em material para começar?", r: "Cerca de 25 € para as primeiras peças: cordão, pistola de cola quente e uma agulha de crochê. São estimativas, os preços variam de loja para loja." },
    { p: "Nunca fiz crochê. Consigo acompanhar?", r: "Sim. As aulas mostram cada peça passo a passo, desde o primeiro ponto. E a técnica do cordão colado nem usa agulha." }, // TODO: confirma que as aulas começam do zero
    { p: "Como recebo o acesso?", r: "Logo após o pagamento ser confirmado, recebes um email da Hotmart com o acesso à área de membros." },
    { p: "Consigo ver as aulas no telemóvel?", r: "Sim. Vês no telemóvel, no tablet ou no computador, pelo navegador ou pela app da Hotmart." },
    { p: "Posso pagar por Multibanco?", r: "Sim. Recebes uma referência por email e, assim que a pagares, o acesso chega ao teu email." },
    { p: "E se eu não gostar?", r: "Tens {garantia} dias de garantia: pedes o reembolso pela Hotmart e devolvemos-te o dinheiro." },
    // TODO: só se for verdade, ex.: { p: "Por quanto tempo tenho acesso?", r: "Para sempre: o acesso é vitalício." },
  ],

  // Fotos (.webp) e vídeos sem som (.mp4) em public/img/. Um item pode ser { src, nota } para pôr uma etiqueta na peça, ou { src, inicio: 2 } para saltar os primeiros segundos de um vídeo.
  // As imagens de IA levam a etiqueta "Ilustração" (e galeriaNota explica-o).
  galeria: [
    "video-azul-dourado.mp4", "peca-branco-dourado.webp", "video-mesa-natal.mp4", "peca-flor.webp",
    "video-caminho-natal.mp4", "peca-bege.webp", "video-bengala-natal.mp4", "peca-branca-pilha.webp",
    "video-verde-azulado.mp4", "peca-coracoes.webp", "base-copo.webp", "peca-dourada.webp",
    { src: "ano-novo-2.webp", nota: "Ilustração" }, { src: "ano-novo-1.webp", nota: "Ilustração" },
  ],
  galeriaNota: "As imagens marcadas como ilustração foram geradas por computador.",

  criadora: {
    nome: "Cida",
    foto: "criadora.webp", // foto da Cida (recorte do rosto de cida.webp), usada na conversa
    // TODO: completa com a tua história verdadeira
    historia: [
      "Sempre fiquei encantada com mesas bem postas: aquele cuidado que faz qualquer refeição parecer especial.",
      "Aprendi a fazer as minhas peças em cordão e apaixonei-me pelo resultado.",
      "Agora quero ensinar-te tudo o que aprendi, para fazeres peças lindas para a tua casa ou para vender.",
    ],
  },

  // ---------- Depoimentos REAIS, com autorização ----------
  // Lista vazia = a Etapa 7 é saltada e não aparecem depoimentos na oferta.
  // Exemplo:
  // { nome: "Ana", instagram: "@ana.artes", texto: "Fiz o meu primeiro sousplat…", print: "aluna-ana-print.webp", foto: "aluna-ana-peca.webp" }
  depoimentos: [],

  // Opcional: ID do Meta Pixel (PageView e eventos do quiz). Purchase e InitiateCheckout vêm da integração do Pixel na Hotmart.
  metaPixelId: "4753610931626950",
};
