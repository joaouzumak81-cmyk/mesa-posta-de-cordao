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
    titulo: "No Natal, faturei 3 000 € com peças de cordão feitas em casa. Eu ensino-te a fazer as tuas 🤎",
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

  // ---------- Etapa 6: custo dos materiais (estimativas: confirma os preços) ----------
  custos: [
    { item: "Pistola de cola quente, barras de cola e tesoura", valor: "cerca de 10 a 15 €" },
    { item: "Cordão (juta ou algodão) e cores para personalizar", valor: "cerca de 5 a 10 € por rolo" },
  ],
  custoMinimo: "25 €",

  // ---------- Etapa 9: oferta ----------
  // TODO: deixa só o que o curso tem de facto
  // Primeiro o que ela vai conseguir fazer; no fim, as condições do curso.
  aprender: [
    "Sousplats, individuais, caminhos de mesa, argolas e peças com flores",
    "Montagem e acabamento perfeito",
    "Cores e personalização",
    "Como fazer peças que duram anos",
    "Como vender as tuas peças",
    "Ideias de posts e reels para atrair clientes",
    "Videoaulas passo a passo",
    "Acesso vitalício",
    "Certificado de conclusão",
    "Grupo VIP de alunas",
  ],

  // TODO: só bónus que existem
  bonus: [
    { titulo: "Coleção de Natal", descricao: "Moldes de estrela, pinheiro e folha de azevinho." },
    { titulo: "Guia de embrulho", descricao: "Como embrulhar as tuas peças para oferecer." },
  ],

  entrega: "Recebes o acesso à área de membros (Hotmart) no teu email assim que o pagamento for confirmado.",

  // Formas de pagamento mostradas junto aos botões. Põe só as que aparecem no checkout para Portugal.
  // (MB WAY: acrescenta quando confirmares que aparece no checkout.)
  pagamentos: "Paga com cartão, Multibanco ou PayPal · pagamento seguro Hotmart",

  // Perguntas frequentes, antes do último botão. Só respostas verdadeiras.
  faq: [
    { p: "Como recebo o acesso?", r: "Logo após o pagamento ser confirmado, recebes um email da Hotmart com o acesso à área de membros." },
    { p: "Consigo ver as aulas no telemóvel?", r: "Sim. Vês no telemóvel, no tablet ou no computador, pelo navegador ou pela app da Hotmart." },
    { p: "Posso pagar por Multibanco?", r: "Sim. Recebes uma referência por email e, assim que a pagares, o acesso chega ao teu email." },
    { p: "E se eu não gostar?", r: "Tens {garantia} dias de garantia: pedes o reembolso pela Hotmart e devolvemos-te o dinheiro." },
    // TODO: só se for verdade, ex.: { p: "Por quanto tempo tenho acesso?", r: "Para sempre: o acesso é vitalício." },
  ],

  galeria: [
    "pecas-1.webp", "pecas-2.webp", "pecas-3.webp",
    "pecas-4.webp", "pecas-5.webp", "pecas-6.webp",
    "pecas-7.webp", "pecas-8.webp", "pecas-9.webp",
  ],

  criadora: {
    nome: "Cida",
    foto: "criadora.webp", // foto real da Cida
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
