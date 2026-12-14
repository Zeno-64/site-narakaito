export type Foto = { sm: string; full: string }

/** Monta os caminhos das fotos geradas para cada pasta em public/fotos/. */
function fotos(pasta: string, total: number): Foto[] {
  return Array.from({ length: total }, (_, i) => {
    const base = `/fotos/${pasta}/${pasta}-${String(i + 1).padStart(2, '0')}`
    return { sm: `${base}-sm.webp`, full: `${base}.webp` }
  })
}

/**
 * Clima da obra de onde a peça vem. Serve só para sugerir peças parecidas no
 * fim da página, e por isso é grosso de propósito: cinco valores cobrem o
 * catálogo sem virar trabalho de catalogação a cada peça nova.
 */
export type Tom = 'acao' | 'terror' | 'fantasia' | 'scifi' | 'cotidiano'

/**
 * O que a `serie` não conta sobre o personagem.
 *
 * É obrigatório: peça nova sem `perfil` não compila, e é assim que a gente
 * garante que ninguém entre no catálogo sem entrar também nas sugestões.
 */
export type Perfil = {
  genero: 'feminino' | 'masculino' | 'criatura'
  /** Dois ou três, do mais forte para o mais fraco. */
  tom: Tom[]
}

/**
 * Tipo de obra de onde a peça vem. É o que separa o catálogo nos botões do
 * topo ("Anime e mangá", "Games"...). Obrigatório, como o `perfil`: peça nova
 * sem `midia` não compila, e assim ninguém fica de fora dos filtros.
 *
 * Animação ocidental (Avatar) entra em `anime`, que é onde o público procura.
 * `original` cobre as criações do estúdio e o folclore, que não têm obra.
 */
export type Midia = 'anime' | 'game' | 'filme' | 'original'

export type Categoria = {
  id: Midia
  rotulo: string
  /** Pedaço da URL: /catalogo/<caminho>. Mudar quebra link já compartilhado. */
  caminho: string
  blurb: string
  /** Peça cuja primeira foto ilustra a categoria na home. */
  capa: string
}

/**
 * As categorias do catálogo, na ordem do menu. Cada uma tem página própria em
 * /catalogo/<caminho>, que é o catálogo com o filtro já ligado.
 */
export const midias: Categoria[] = [
  {
    id: 'anime',
    rotulo: 'Anime e mangá',
    caminho: 'anime',
    blurb: 'One Piece, Berserk, Frieren, Jujutsu Kaisen e mais.',
    capa: 'luffy-gear-5',
  },
  {
    id: 'game',
    rotulo: 'Games',
    caminho: 'games',
    blurb: 'Zelda, Final Fantasy, Marvel Rivals, Resident Evil e mais.',
    capa: 'link-adulto',
  },
  {
    id: 'filme',
    rotulo: 'Filmes e quadrinhos',
    caminho: 'filmes-e-quadrinhos',
    blurb: 'Marvel, DC, Alien, Predador e mais.',
    capa: 'gwen-stacy',
  },
  {
    id: 'original',
    rotulo: 'Originais',
    caminho: 'originais',
    blurb: 'Figuras do folclore e criações próprias dos estúdios.',
    capa: 'jorogumo',
  },
]

export function acharCategoria(caminho: string | undefined) {
  return midias.find((m) => m.caminho === caminho)
}

export function categoriaDa(peca: Peca) {
  return midias.find((m) => m.id === peca.midia)!
}

export type Peca = {
  slug: string
  nome: string
  serie: string
  midia: Midia
  /**
   * Outros nomes do próprio personagem, para a busca achar a peça direto
   * (sem o aviso de "mesma obra"). Ex.: Malice é a Sue Storm.
   */
  apelidos?: string[]
  perfil: Perfil
  fotos: Foto[]
  escultor?: string
  /** Estúdio que assina a escultura, quando há um por trás do escultor. */
  estudio?: string
  chamada: string
  paragrafos: string[]
  ficha: { rotulo: string; valor: string }[]
  inclui: string[]
  badges?: string[]
  preco?: string
}

// Ficha que vale para tudo que sai daqui. Altura e escala ficam por peça,
// porque variam — as marcadas como "A confirmar" precisam ser medidas.
const fichaComum = [
  { rotulo: 'Material', valor: 'Resina JAYO' },
  { rotulo: 'Impressão', valor: 'Creality Halot Mage 8K' },
  { rotulo: 'Pintura', valor: 'Artesanal, com pincéis' },
  { rotulo: 'Prazo', valor: 'Definido no orçamento, conforme tamanho e complexidade' },
  { rotulo: 'Produção', valor: 'São Paulo, SP' },
]

const incluiComum = [
  'A peça pintada à mão e envernizada',
  'As partes separadas, para encaixe ou colagem quando for preciso',
  'Inspeção antes de embalar',
]

const alturaEscala = [
  { rotulo: 'Altura', valor: 'A confirmar' },
  { rotulo: 'Escala', valor: 'A confirmar' },
]

/**
 * Ficha da escultura como vem no readme do estúdio, sem nada inferido.
 *
 * As dimensões são do modelo inteiro, no padrão do arquivo (largura ×
 * profundidade × altura) -- não da base, como estava escrito antes aqui.
 *
 * A escala era fixa em 1/8 aqui dentro, o que valeu enquanto todo modelo do
 * estúdio era figura humana. O Titã Fêmea (1/60) e o Xenomorph (1/10) quebram
 * isso, então ela passou a vir do readme como o resto.
 */
function fichaOficial(escala: string, dimensoes: string, montagem: string, opcoes?: string) {
  return [
    { rotulo: 'Escala', valor: escala },
    { rotulo: 'Dimensões', valor: `${dimensoes} mm (L × P × A)` },
    { rotulo: 'Montagem', valor: montagem },
    ...(opcoes ? [{ rotulo: 'Opções', valor: opcoes }] : []),
    ...fichaComum,
  ]
}

/**
 * Ficha das peças que vieram sem o readme do estúdio, só com a arte de
 * medidas -- aquela render colorida com as cotas nas bordas.
 *
 * Dali sai a dimensão exata. A escala é calculada: altura do modelo contra a
 * altura do personagem, conferida com o padrão do estúdio, que traz 1/8 em
 * todo readme de figura humana. Sem readme não há contagem de peças, então
 * ela não aparece aqui.
 */
function fichaMedida(escala: string, dimensoes: string) {
  return [
    { rotulo: 'Escala', valor: escala },
    { rotulo: 'Dimensões', valor: `${dimensoes} mm (L × P × A)` },
    ...fichaComum,
  ]
}

/**
 * Ficha montada à mão a partir do que a página do modelo informa, para os
 * estúdios que não seguem o readme do Bulkamancer: uns dão só a altura,
 * outros as três medidas sem escala, outros a escala sem medida nenhuma.
 * Cada linha só entra se o dado existir.
 */
function fichaLivre(dados: {
  escala?: string
  altura?: string
  dimensoes?: string
  montagem?: string
  opcoes?: string
}) {
  return [
    ...(dados.escala ? [{ rotulo: 'Escala', valor: dados.escala }] : []),
    ...(dados.altura ? [{ rotulo: 'Altura', valor: dados.altura }] : []),
    ...(dados.dimensoes ? [{ rotulo: 'Dimensões', valor: `${dados.dimensoes} mm (L × P × A)` }] : []),
    ...(dados.montagem ? [{ rotulo: 'Montagem', valor: dados.montagem }] : []),
    ...(dados.opcoes ? [{ rotulo: 'Opções', valor: dados.opcoes }] : []),
    ...fichaComum,
  ]
}

/**
 * Ficha das peças cujo estúdio não publicou tamanho nenhum (ou só a escala).
 * A altura é estimada pelas fotos -- proporção do personagem contra a base e
 * a escala do selo na imagem -- e por isso aparece como aproximada. Quando a
 * peça for impressa, troque pela medida real.
 */
function fichaEstimada(altura: string, escala?: string) {
  return [
    ...(escala ? [{ rotulo: 'Escala', valor: escala }] : []),
    { rotulo: 'Altura', valor: `Cerca de ${altura}, confirmada no orçamento` },
    ...fichaComum,
  ]
}

export const pecas: Peca[] = [
  {
    slug: 'madara-uchiha',
    nome: 'Madara Uchiha',
    serie: 'Naruto Shippuden',
    midia: 'anime',
    perfil: { genero: 'masculino', tom: ['acao', 'fantasia'] },
    escultor: 'Bionic 3D',
    fotos: fotos('madara', 14),
    badges: ['Sob encomenda'],
    chamada:
      'A pose é a de quem não precisa se mover para dominar o campo: o corpo solto, o olhar baixo e as lâminas de chakra já abertas atrás, como se o combate fosse detalhe.',
    paragrafos: [
      'A composição se organiza em torno da foice, que corta a peça na diagonal e liga o alto da lâmina à base de rocha. Atrás, as lâminas de chakra sobem em leque, e o gunbai fica preso às costas.',
      'A base é rocha com raiz e musgo, e é ela que dá peso à cena: o solo quebrado sugere que a luta já passou por ali.',
    ],
    ficha: [
      { rotulo: 'Escala', valor: '1/6' },
      { rotulo: 'Formato', valor: 'Diorama' },
      { rotulo: 'Dimensões', valor: '308 × 201 × 349 mm (L × P × A)' },
      { rotulo: 'Opções', valor: 'Três cabeças, dois cabelos e três braços' },
      ...fichaComum,
    ],
    inclui: incluiComum,
  },
  {
    slug: 'link-adulto',
    nome: 'Link',
    serie: 'The Legend of Zelda',
    midia: 'game',
    perfil: { genero: 'masculino', tom: ['fantasia', 'acao'] },
    escultor: 'Bionic 3D',
    fotos: fotos('link_adulto_zelda', 11),
    badges: ['Sob encomenda'],
    chamada:
      'A árvore retorcida, a espada sacada e a fada acesa ao lado: a cena é a do herói no meio da jornada, não a do começo dela.',
    paragrafos: [
      'A escultura arma um cenário inteiro em volta da figura — tronco com folhagem recortada, cogumelos, musgo, a ocarina pendurada e a máscara de pedra encostada na base de tijolo.',
      'O escudo hyliano nas costas e a Master Sword em punho fecham a silhueta, e a fada marca o ponto de luz da composição.',
    ],
    ficha: [...alturaEscala, ...fichaComum],
    inclui: incluiComum,
  },
  {
    slug: 'link-crianca',
    nome: 'Young Link',
    serie: 'The Legend of Zelda',
    midia: 'game',
    perfil: { genero: 'masculino', tom: ['fantasia', 'cotidiano'] },
    escultor: 'Bionic 3D',
    fotos: fotos('link_crianca_zelda', 12),
    badges: ['Sob encomenda'],
    chamada:
      'Sentado no toco, ocarina nas mãos e as notas subindo em espiral. É a única peça do catálogo em que nada está acontecendo — e é esse o ponto.',
    paragrafos: [
      'A cena é de pausa: o herói criança concentrado na música, com a fada rodeando as notas que saem do instrumento.',
      'A base combina toco de árvore, pedra e tijolo, com cogumelos ao redor e a lua ao fundo. É o cenário que faz o trabalho que a pose não precisa fazer.',
    ],
    ficha: [
      { rotulo: 'Escala', valor: '1/6' },
      { rotulo: 'Dimensões', valor: '164,91 × 149,22 × 184,25 mm (L × P × A)' },
      { rotulo: 'Montagem', valor: '31 peças na versão Ocarina of Time' },
      { rotulo: 'Opções', valor: "Versão Majora's Mask, com 6 peças" },
      ...fichaComum,
    ],
    inclui: incluiComum,
  },

  // Modelos disponíveis para encomenda. As imagens são as artes de divulgação
  // dos escultores, com a marca d'água deles — por isso o crédito na página.
  {
    slug: 'sukuna',
    nome: 'Sukuna',
    serie: 'Jujutsu Kaisen',
    midia: 'anime',
    perfil: { genero: 'masculino', tom: ['acao', 'terror'] },
    escultor: 'Michel Rodrigues',
    estudio: 'Bulkamancer Sculpts',
    fotos: fotos('sukuna', 8),
    badges: ['Sob encomenda'],
    chamada:
      'A base composta por um crânio com chifres, dentes monstruosos expostos e chamas ascendentes evoca a ideia do Santuário Malevolente (Fukuma Mizushi). O posicionamento de Sukuna no topo desta pilha de restos indica que o sofrimento alheio é literalmente o chão onde ele pisa. Ele é o senhor absoluto do seu próprio inferno.',
    paragrafos: [
      'A pilha de crânios não é só apoio: os chifres, as arcadas expostas e o fogo que sobe entre os ossos montam o cenário, e é dele que a pose tira a altura.',
      'No corpo, as quatro marcas do rosto, os dois pares de olhos e as bocas do tronco são o que identifica o personagem à primeira vista. A escultura tem duas expressões de rosto, e você escolhe qual quer na encomenda.',
    ],
    ficha: fichaOficial('1/8', '229 × 211 × 330', '40 peças', 'Duas expressões de rosto'),
    inclui: incluiComum,
  },
  {
    slug: 'roy-mustang',
    nome: 'Roy Mustang',
    serie: 'Fullmetal Alchemist',
    midia: 'anime',
    perfil: { genero: 'masculino', tom: ['acao', 'fantasia'] },
    escultor: 'KAI',
    estudio: 'Bulkamancer Sculpts',
    fotos: fotos('roy_mustang', 7),
    badges: ['Sob encomenda'],
    chamada:
      'O estalo dos dedos é a única coisa que ele precisa fazer. O resto da cena — o círculo aceso no chão, o casaco erguido pelo calor — é consequência.',
    paragrafos: [
      'A composição gira em torno do fogo: as chamas nascem na base, sobem em volta das pernas e levantam o casaco, que fica aberto e dá largura à silhueta.',
      'A luva de ignição na mão direita, com o círculo de transmutação bordado, é o detalhe que fecha a leitura do personagem.',
    ],
    ficha: fichaOficial('1/8', '209 × 164 × 233', '22 peças'),
    inclui: incluiComum,
  },
  {
    slug: 'roy-mustang-ferido',
    nome: 'Roy Mustang · Ferido',
    serie: 'Fullmetal Alchemist',
    midia: 'anime',
    perfil: { genero: 'masculino', tom: ['acao', 'fantasia'] },
    escultor: 'KAI',
    estudio: 'Bulkamancer Sculpts',
    fotos: fotos('mustang_dodoi', 7),
    badges: ['Sob encomenda'],
    chamada:
      'A mesma alquimia, depois do preço: o uniforme rasgado, o corpo marcado e a postura que insiste em ficar de pé.',
    paragrafos: [
      'Variante da escultura anterior, com o dano da batalha esculpido: o tecido rasga, o torso fica exposto e a pose perde a folga da versão íntegra.',
      'Funciona especialmente bem ao lado da outra, formando um par que conta a passagem da luta na estante.',
    ],
    ficha: fichaOficial('1/8', '161 × 132 × 237', '21 peças'),
    inclui: incluiComum,
  },
  {
    slug: 'qifrey',
    nome: 'Qifrey',
    serie: 'Witch Hat Atelier',
    midia: 'anime',
    perfil: { genero: 'masculino', tom: ['fantasia', 'cotidiano'] },
    escultor: 'Alex Gray',
    estudio: 'Bulkamancer Sculpts',
    fotos: fotos('qifrey', 10),
    badges: ['Sob encomenda'],
    chamada:
      'O mago em pleno gesto, com o manto girando e o aro da base suspendendo a água. A magia aqui é desenho, e a escultura trata disso.',
    paragrafos: [
      'O chapéu pontudo e o manto em movimento organizam a silhueta na diagonal, e o aro da base fecha a composição por baixo.',
      'É a peça de paleta mais variada do catálogo: verde-água, roxo, amarelo e rosa dividem a mesma escultura.',
    ],
    ficha: fichaOficial('1/8', '136 × 224 × 286', '37 peças'),
    inclui: incluiComum,
  },
  {
    slug: 'frieren',
    nome: 'Frieren',
    serie: 'Frieren e a Jornada para o Além',
    midia: 'anime',
    perfil: { genero: 'feminino', tom: ['fantasia', 'cotidiano'] },
    escultor: 'YoruNoAme',
    estudio: 'Bulkamancer Sculpts',
    fotos: fotos('frieren', 8),
    badges: ['Sob encomenda'],
    chamada:
      'A maga elfa que atravessou séculos, retratada num instante de calma: o manto aberto, o cajado em arco e nenhuma pressa.',
    paragrafos: [
      'A composição é vertical e limpa. O cajado desenha um arco atrás do corpo, e o manto e a saia ocupam quase toda a superfície da peça.',
      'Duas partes são opcionais: a coroa de flores e o círculo atrás da cabeça. Dá para pedir com as duas, com uma, ou sem nenhuma.',
    ],
    ficha: fichaOficial(
      '1/8',
      '145 × 167 × 276',
      '33 peças',
      'Coroa de flores e círculo atrás da cabeça, cada um opcional',
    ),
    inclui: incluiComum,
  },
  {
    slug: 'claire-redfield',
    nome: 'Claire Redfield',
    serie: 'Resident Evil',
    midia: 'game',
    perfil: { genero: 'feminino', tom: ['terror', 'acao'] },
    escultor: 'Szymon Szpaczek',
    estudio: 'Bulkamancer Sculpts',
    fotos: fotos('claire_redfield', 10),
    badges: ['Sob encomenda'],
    chamada:
      'Arma em punho no meio da delegacia em ruínas, com o "Let me live" nas costas — a frase que virou assinatura da personagem.',
    paragrafos: [
      'A base reproduz o piso de pedra da delegacia, com brasões em relevo, coluna quebrada e entulho. A cena situa a personagem sem precisar de mais nada.',
      'Nas costas da jaqueta vem o bordado com o anjo alado em relevo. A escultura tem duas expressões de rosto, e você escolhe qual quer na encomenda.',
    ],
    ficha: fichaOficial('1/8', '120 × 119 × 237', '18 peças', 'Duas expressões de rosto'),
    inclui: incluiComum,
  },
  {
    slug: 'gwen-stacy',
    nome: 'Gwen Stacy',
    serie: 'Marvel · Aranhaverso',
    midia: 'filme',
    perfil: { genero: 'feminino', tom: ['acao', 'scifi'] },
    escultor: 'Lukas Lima e Alex Gray',
    estudio: 'Bulkamancer Sculpts',
    fotos: fotos('gwen_stacy', 8),
    badges: ['Sob encomenda'],
    chamada:
      'Equilibrada num poste da Broadway, o V nos dedos e os pombos como única plateia. A cidade inteira embaixo e nenhuma pressa.',
    paragrafos: [
      'A pose se apoia em uma perna só, sobre o poste com semáforo e as placas de rua. É esse ponto único de contato que dá a sensação de leveza.',
      'A máscara é opcional: dá para receber a peça mascarada ou com o rosto à mostra.',
    ],
    ficha: fichaOficial('1/8', '164 × 104 × 234', '23 peças', 'Máscara opcional'),
    inclui: incluiComum,
  },
  {
    slug: 'ken-kaneki',
    nome: 'Ken Kaneki',
    serie: 'Tokyo Ghoul',
    midia: 'anime',
    perfil: { genero: 'masculino', tom: ['terror', 'acao'] },
    escultor: 'Samiho Studios',
    fotos: fotos('kaneki', 7),
    badges: ['Sob encomenda'],
    chamada:
      'O kagune sobe do ombro e fecha um arco em volta do corpo, enquanto as flores-aranha abrem na base. A peça encena a transformação, não a luta.',
    paragrafos: [
      'A espiral do kagune domina a composição e é o que dá volume à peça. O corpo, em contraste, fica quieto no centro.',
      'Na base, as flores-aranha cercam a rocha — na cultura japonesa, a flor associada à morte e à despedida.',
    ],
    ficha: [
      { rotulo: 'Escala', valor: '1/6' },
      { rotulo: 'Altura', valor: 'A confirmar' },
      ...fichaComum,
    ],
    inclui: incluiComum,
  },
  {
    slug: 'lady-maria',
    nome: 'Lady Maria',
    serie: 'Bloodborne',
    midia: 'game',
    perfil: { genero: 'feminino', tom: ['terror', 'fantasia'] },
    escultor: 'Lora Kolori',
    estudio: 'Bulkamancer Sculpts',
    fotos: fotos('lady_maria', 10),
    badges: ['Sob encomenda'],
    chamada:
      'De pé no alto da torre do relógio, lâmina em punho, guardando o que está atrás dela. A pose é de quem não vai sair do lugar.',
    paragrafos: [
      'A base é a sala hexagonal da torre, com arcos vazados que abrem a composição por baixo e dão profundidade à peça.',
      'O chapéu tricórnio, o casaco longo e a echarpe no pescoço montam a silhueta. O sangue na lâmina é o único detalhe narrativo que a escultura entrega.',
    ],
    ficha: fichaOficial('1/8', '204 × 132 × 305', '34 peças'),
    inclui: incluiComum,
  },
  {
    slug: 'toph',
    nome: 'Toph',
    serie: 'Avatar · A Lenda de Aang',
    midia: 'anime',
    perfil: { genero: 'feminino', tom: ['acao', 'fantasia'] },
    escultor: 'Alex Gray',
    estudio: 'Bulkamancer Sculpts',
    fotos: fotos('toph', 10),
    badges: ['Sob encomenda'],
    chamada:
      'Punho fechado, pé fincado e a rocha subindo do chão em leque. A escultura pega o instante exato entre o golpe e o impacto.',
    paragrafos: [
      'As lascas de pedra saem do solo atrás dela e abrem a composição para os lados, transformando a base em parte da ação.',
      'A máscara é opcional: dá para receber a peça com ou sem ela.',
    ],
    ficha: fichaOficial('1/8', '113 × 193 × 261', '16 peças', 'Máscara opcional'),
    inclui: incluiComum,
  },
  {
    slug: 'verso',
    nome: 'Verso',
    serie: 'Clair Obscur · Expedition 33',
    midia: 'game',
    perfil: { genero: 'masculino', tom: ['fantasia', 'acao'] },
    escultor: 'Vik3DFigures',
    fotos: fotos('verso', 7),
    badges: ['Sob encomenda'],
    chamada:
      'De pé, espada baixa, no fim da caminhada. Nenhuma pose de combate — a peça aposta na contenção.',
    paragrafos: [
      'A composição é vertical e fechada: o casaco longo, a faixa na cintura e os cordões no peito formam a silhueta inteira, sem nada saindo para os lados.',
      'A base é rocha baixa e discreta, feita para não competir com a figura.',
    ],
    ficha: [...alturaEscala, ...fichaComum],
    inclui: incluiComum,
  },

  // Lote de 15/09. Todas do Bulkamancer Sculpts, todas com a arte de
  // divulgação do escultor -- por isso o crédito na página.
  {
    slug: 'sam-porter-bridges',
    nome: 'Sam Porter Bridges',
    serie: 'Death Stranding',
    midia: 'game',
    perfil: { genero: 'masculino', tom: ['scifi', 'acao'] },
    escultor: 'Szymon Szpaczek',
    estudio: 'Bulkamancer Sculpts',
    fotos: fotos('sam', 8),
    badges: ['Novidade', 'Sob encomenda'],
    chamada:
      'A torre de carga presa às costas, a BB no colo e o piche subindo do chão. A peça é sobre o peso que ele carrega, e isso aparece antes de qualquer outra coisa.',
    paragrafos: [
      'A composição é vertical e desequilibrada de propósito: o volume todo fica atrás e acima, nas caixas empilhadas no exoesqueleto, e o corpo se inclina para frente para compensar. É o que faz a figura parecer em movimento mesmo parada.',
      'Na base, as mãos de piche saem do solo e os cristais quirais abrem em leque ao lado da bota. O odradek aberto sobre o ombro e a BB no cilindro fecham a leitura do personagem.',
    ],
    ficha: fichaMedida('1/8', '151 × 139 × 258'),
    inclui: incluiComum,
  },
  {
    slug: 'griffith',
    nome: 'Griffith',
    serie: 'Berserk',
    midia: 'anime',
    perfil: { genero: 'masculino', tom: ['fantasia', 'terror'] },
    escultor: 'YoruNoAme',
    estudio: 'Bulkamancer Sculpts',
    fotos: fotos('griffith', 7),
    badges: ['Novidade', 'Sob encomenda'],
    chamada:
      'A armadura branca do Bando do Falcão, o elmo debaixo do braço e a capa parada no vento. Nenhuma arma sacada: a pose é de quem comanda, não de quem luta.',
    paragrafos: [
      'A silhueta se arma na diagonal — a capa cai para um lado, o peso do corpo vai para o outro, e o elmo dourado no braço esquerdo trava a composição no meio.',
      'O personagem está todo na armadura: o falcão alado em relevo nas ombreiras, o florete na cintura e as escamas da perneira. A base é rocha baixa, para não disputar atenção.',
    ],
    ficha: fichaMedida('1/8', '116 × 164 × 243'),
    inclui: incluiComum,
  },
  {
    slug: 'aerith',
    nome: 'Aerith Gainsborough',
    serie: 'Final Fantasy VII',
    midia: 'game',
    perfil: { genero: 'feminino', tom: ['fantasia', 'cotidiano'] },
    escultor: 'Polina Shaman',
    estudio: 'Bulkamancer Sculpts',
    fotos: fotos('aerith', 6),
    badges: ['Novidade', 'Sob encomenda'],
    chamada:
      'Sentada no banquinho, com o vestido vermelho aberto no chão e uma flor amarela na mão. É a Aerith do Wall Market, não a do campo de batalha.',
    paragrafos: [
      'O vestido é o que dá volume à peça: as camadas de babado se espalham pela base inteira e ocupam mais superfície que a própria figura. A perna à mostra e o salto apoiado quebram a simetria.',
      'O cabelo vem trançado com as fitas e as florzinhas, e o lírio na mão é a referência direta à personagem. O banquinho dourado e o piso de tábua completam o cenário.',
    ],
    ficha: fichaMedida('1/8', '151 × 151 × 177'),
    inclui: incluiComum,
  },
  {
    slug: 'valerie',
    nome: 'Valerie',
    serie: 'Cyberpunk 2077',
    midia: 'game',
    perfil: { genero: 'feminino', tom: ['scifi', 'acao'] },
    escultor: 'Polina Shaman',
    estudio: 'Bulkamancer Sculpts',
    fotos: fotos('valerie', 8),
    badges: ['Novidade', 'Sob encomenda'],
    chamada:
      'Encostada no pilar de concreto, o rifle apoiado no ombro e Night City acesa atrás. A pose é de quem está esperando alguém aparecer.',
    paragrafos: [
      'A peça inteira se apoia no pilar: é ele que sustenta o corpo inclinado e dá a altura da composição. A perna dobrada e o braço sobre a cabeça fecham a diagonal.',
      'A jaqueta com os broches, as dog tags, o implante na têmpora e o presente embrulhado no pé do pilar são os detalhes que situam a personagem — a V feminina, no nome padrão do jogo.',
    ],
    ficha: fichaOficial('1/8', '122 × 98 × 252', '21 peças'),
    inclui: incluiComum,
  },
  {
    slug: 'alexstrasza',
    nome: 'Alexstrasza',
    serie: 'World of Warcraft',
    midia: 'game',
    perfil: { genero: 'feminino', tom: ['fantasia', 'acao'] },
    escultor: 'Katerina Likhacheva',
    estudio: 'Bulkamancer Sculpts',
    fotos: fotos('alexstrasza', 8),
    badges: ['Novidade', 'Sob encomenda'],
    chamada:
      'A Rainha Dragão em forma élfica, com a coroa de chifres, o manto vermelho aberto e um filhote de draco enrolado na pedra embaixo.',
    paragrafos: [
      'O manto sobe atrás do corpo e abre em duas pontas — é ele que dá toda a largura da composição, e é o que coloca a peça entre as mais altas do catálogo, com 336 mm.',
      'A armadura de escama vermelha com filete dourado é o que mais pede pincel aqui: o relevo é miúdo e cobre quase todo o corpo. Na base, o draco e as rosas fecham a cena.',
    ],
    ficha: fichaOficial('1/8', '161 × 141 × 336', '37 peças'),
    inclui: incluiComum,
  },
  {
    slug: 'tita-femea',
    nome: 'Titã Fêmea',
    serie: 'Attack on Titan',
    midia: 'anime',
    perfil: { genero: 'feminino', tom: ['terror', 'acao'] },
    escultor: 'Alex Gray',
    estudio: 'Bulkamancer Sculpts',
    fotos: fotos('tita_femea', 10),
    badges: ['Novidade', 'Sob encomenda'],
    chamada:
      'O punho recuado e o telhado já cedendo embaixo do pé. A escultura pega o instante anterior ao golpe, não o depois dele.',
    paragrafos: [
      'A base é uma casa de enxaimel partida ao meio, e é ela que dá a escala da cena: a figura passa por cima do telhado como se a construção fosse um móvel.',
      'A escala aqui é 1/60, e não 1/8 como no resto do catálogo — o titã tem cerca de 14 metros, e em 1/8 a peça passaria de um metro e meio. A musculatura exposta é o que dá mais trabalho na pintura: cada feixe é esculpido separado.',
    ],
    ficha: fichaOficial('1/60', '165 × 141 × 244', '17 peças'),
    inclui: incluiComum,
  },
  {
    slug: 'malice',
    nome: 'Malice · Mulher Invisível',
    serie: 'Marvel Rivals',
    midia: 'game',
    apelidos: ['Sue Storm', 'Susan Storm', 'Invisible Woman'],
    perfil: { genero: 'feminino', tom: ['terror', 'fantasia'] },
    escultor: 'KAI',
    estudio: 'Bulkamancer Sculpts',
    fotos: fotos('malice', 7),
    badges: ['Novidade', 'Sob encomenda'],
    chamada:
      'Máscara sobre os olhos, garras abertas e a lâmina vermelha desenhando um arco em volta do corpo inteiro.',
    paragrafos: [
      'O arco da lâmina é o que organiza a peça: sai da mão, contorna as costas e desce até a rocha, fechando a composição num círculo quase completo.',
      'O contraste é a proposta — cabelo branco e preto, pele clara, armadura escura, e o vermelho só na lâmina e no cachecol. A base é rocha cinza quebrada, neutra de propósito.',
    ],
    ficha: fichaMedida('1/8', '106 × 106 × 210'),
    inclui: incluiComum,
  },
  {
    slug: 'mayuri-shiina',
    nome: 'Mayuri Shiina',
    serie: 'Steins;Gate',
    midia: 'anime',
    perfil: { genero: 'feminino', tom: ['cotidiano', 'scifi'] },
    escultor: 'KAI',
    estudio: 'Bulkamancer Sculpts',
    fotos: fotos('mayuri', 8),
    badges: ['Novidade', 'Sob encomenda'],
    chamada:
      'De chapéu e vestido azul, com o fone do telefone-microondas na mão. É a peça mais quieta do lote, e é esse o ponto.',
    paragrafos: [
      'A pose é de quem acabou de se virar: o vestido ainda está girando e a mão esquerda ficou solta no ar. Nenhuma ação, nenhuma arma — a escultura aposta inteira na expressão.',
      'A base é o Laboratório de Gadgets do Futuro, com as caixas empilhadas, o Upa no chão e o tatame embaixo. O chapéu é opcional: dá para receber a peça com ele ou com o cabelo à mostra.',
    ],
    ficha: fichaOficial('1/8', '111 × 118 × 203', '38 peças', 'Com ou sem o chapéu'),
    inclui: incluiComum,
  },
  {
    slug: 'xenomorph',
    nome: 'Xenomorph',
    serie: 'Alien',
    midia: 'filme',
    perfil: { genero: 'criatura', tom: ['terror', 'scifi'] },
    escultor: 'Valentina Iudina',
    estudio: 'Bulkamancer Sculpts',
    fotos: fotos('xenomorph', 8),
    badges: ['Novidade', 'Sob encomenda'],
    chamada:
      'Agachado sobre o ninho, com a cauda desenhando um S no ar e a boca interna já para fora. A peça é o bicho esperando, não atacando.',
    paragrafos: [
      'A cauda é o que ocupa o espaço: sai do corpo, dá uma volta em torno da base e termina em lâmina do outro lado. Sem ela, a silhueta seria bem menor do que é.',
      'A escala é 1/10, não 1/8: a criatura passa dos dois metros, e a peça fica em 262 mm. A base reproduz a estrutura de resina do ninho, com as costelas saindo do chão.',
    ],
    ficha: fichaOficial('1/10', '178 × 159 × 262', '27 peças'),
    inclui: incluiComum,
  },
  {
    slug: 'lady',
    nome: 'Lady',
    serie: 'Devil May Cry',
    midia: 'game',
    perfil: { genero: 'feminino', tom: ['acao', 'terror'] },
    escultor: 'Alex Gray',
    estudio: 'Bulkamancer Sculpts',
    fotos: fotos('lady', 6),
    badges: ['Novidade', 'Sob encomenda'],
    chamada:
      'No ar, com a Kalina Ann atravessada nas costas e a pistola já apontada para baixo. Um pé só encosta na base.',
    paragrafos: [
      'O lançador é a peça dentro da peça: atravessa a composição na diagonal, do ombro esquerdo até passar da linha do corpo, com a baioneta na ponta.',
      'O apoio é um ponto só, na bota sobre o entulho, com os vergalhões saindo do concreto. É esse contato único que dá a sensação de salto.',
    ],
    ficha: fichaMedida('1/8', '87 × 140 × 230'),
    inclui: incluiComum,
  },
  {
    slug: 'rena-ryugu',
    nome: 'Rena Ryūgū',
    serie: 'Higurashi When They Cry',
    midia: 'anime',
    perfil: { genero: 'feminino', tom: ['terror', 'cotidiano'] },
    escultor: 'KAI',
    estudio: 'Bulkamancer Sculpts',
    fotos: fotos('rena', 7),
    badges: ['Novidade', 'Sob encomenda'],
    chamada:
      'O sorriso aberto, o facão na mão e o vestido branco respingado. A escultura escolhe o instante exato em que a personagem se vira.',
    paragrafos: [
      'A pose gira: o corpo já está de frente, mas a saia e a fita roxa ainda vêm atrás. É o que faz a peça funcionar de qualquer ângulo na estante.',
      'A base é o lixão onde a personagem cata os tesouros dela — sacos pretos, tambor, madeira quebrada e uma mão que aparece no meio do entulho. O contraste entre o uniforme branco e o cenário é a peça inteira.',
    ],
    ficha: fichaOficial('1/8', '154 × 121 × 219', '30 peças'),
    inclui: incluiComum,
  },

  // Lote de novembro/2026. Do Bulkamancer Sculpts, menos a Columbina (Eggma Studios).
  {
    slug: 'lust',
    nome: 'Lust',
    serie: 'Fullmetal Alchemist',
    midia: 'anime',
    perfil: { genero: 'feminino', tom: ['terror', 'fantasia'] },
    escultor: 'KAI',
    estudio: 'Bulkamancer Sculpts',
    fotos: fotos('lust', 8),
    badges: ['Novidade', 'Sob encomenda'],
    chamada:
      'O vestido preto se desfazendo em fumaça, as unhas já estendidas em lâmina. A homúncula da Luxúria no meio do avanço.',
    paragrafos: [
      'A figura sai da base em espiral: o vestido rasga embaixo e vira névoa sobre as pedras quebradas, e o corpo sobe na diagonal até a mão erguida.',
      'Os dedos alongados em garra são o que identifica a personagem, e o cabelo longo acompanha o giro. Faz par natural com o Roy Mustang na estante.',
    ],
    ficha: fichaOficial('1/8', '141 × 224 × 241', '11 peças'),
    inclui: incluiComum,
  },
  {
    slug: 'morrigan',
    nome: 'Morrigan',
    serie: 'Dragon Age: Origins',
    midia: 'game',
    perfil: { genero: 'feminino', tom: ['fantasia', 'terror'] },
    escultor: 'Vik',
    estudio: 'Bulkamancer Sculpts',
    fotos: fotos('morrigan', 10),
    badges: ['Novidade', 'Sob encomenda'],
    chamada:
      'A bruxa das terras selvagens com a magia roxa enrolada nos braços e os corvos levantando voo à volta dela.',
    paragrafos: [
      'A magia é o que dá forma à peça: as faixas roxas sobem da base, passam pelo corpo e terminam nos corvos, que abrem a silhueta para cima e para os lados.',
      'A blusa vermelha, o colar de pedras e as tiras de couro na saia são os detalhes da personagem. A base redonda tem raízes e um corvo pousado.',
    ],
    ficha: fichaOficial('1/8', '148 × 111 × 269', '22 peças'),
    inclui: incluiComum,
  },
  {
    slug: 'teresa',
    nome: 'Teresa',
    serie: 'Claymore',
    midia: 'anime',
    perfil: { genero: 'feminino', tom: ['fantasia', 'acao'] },
    escultor: 'Alex Gray',
    estudio: 'Bulkamancer Sculpts',
    fotos: fotos('teresa', 10),
    badges: ['Novidade', 'Sob encomenda'],
    chamada:
      'Teresa do Sorriso Tênue, com as asas abertas e a claymore baixa. A mais forte das guerreiras, sem precisar provar nada.',
    paragrafos: [
      'As asas ocupam toda a largura da peça e são o que a coloca entre as mais imponentes do catálogo. Embaixo, a armadura branca e a capa em movimento descem até o arco gótico da base.',
      'A paleta é quase toda branca e prata, com o dourado do cabelo e da guarda da espada. É o tipo de peça em que a pintura trabalha nos tons de luz, não nas cores.',
    ],
    ficha: fichaOficial('1/8', '218 × 107 × 274', '21 peças'),
    inclui: incluiComum,
  },
  {
    slug: 'boa-hancock',
    nome: 'Boa Hancock',
    serie: 'One Piece',
    midia: 'anime',
    perfil: { genero: 'feminino', tom: ['fantasia', 'cotidiano'] },
    escultor: 'Lora Kolori',
    estudio: 'Bulkamancer Sculpts',
    fotos: fotos('boa_hancock', 10),
    badges: ['Novidade', 'Sob encomenda'],
    chamada:
      'Reclinada no divã, o braço sobre a cabeça e o olhar de quem sabe que todo mundo está olhando. A Imperatriz Pirata em casa.',
    paragrafos: [
      'A peça é horizontal: o divã vermelho com talha dourada dá a largura, e o corpo se estende sobre ele do salto até o cabelo, que cai pelo encosto.',
      'Atrás do divã ficam presos os cartazes de procurado, e no chão o chapéu de palha — o detalhe que conta a história da personagem sem nenhuma palavra.',
    ],
    ficha: fichaOficial('1/8', '243 × 124 × 156', '30 peças'),
    inclui: incluiComum,
  },
  {
    slug: 'predador',
    nome: 'Predador',
    serie: 'Predador',
    midia: 'filme',
    perfil: { genero: 'criatura', tom: ['scifi', 'terror'] },
    escultor: 'Valentina Iudina',
    estudio: 'Bulkamancer Sculpts',
    fotos: fotos('predador', 9),
    badges: ['Novidade', 'Sob encomenda'],
    chamada:
      'Lança em uma mão, lâmina curva na outra e os troféus de caça espetados na base. O caçador parado, escolhendo o próximo.',
    paragrafos: [
      'A lança atravessa a peça na vertical e dá a altura; os dreadlocks, a malha e as placas da armadura cobrem o corpo inteiro de textura.',
      'A máscara é opcional: dá para receber a peça mascarada ou com as mandíbulas à mostra. Escala 1/10, como o Xenomorph — os dois foram feitos para ficar lado a lado.',
    ],
    ficha: fichaOficial('1/10', '131 × 168 × 245', '27 peças', 'Com ou sem máscara'),
    inclui: incluiComum,
  },
  {
    slug: 'mulher-maravilha-absolute',
    nome: 'Mulher-Maravilha Absolute',
    serie: 'DC Comics',
    midia: 'filme',
    perfil: { genero: 'feminino', tom: ['acao', 'fantasia'] },
    escultor: 'Polina Shaman',
    estudio: 'Bulkamancer Sculpts',
    fotos: fotos('aww', 7),
    badges: ['Novidade', 'Sob encomenda'],
    chamada:
      'A versão sombria da amazona: cota de malha, manto rasgado e um machado de lâmina dupla apoiado no chão como se fosse bengala.',
    paragrafos: [
      'A figura está parada de pé sobre uma coluna grega partida, com a cabeleira volumosa e o lenço vermelho correndo para o lado.',
      'A armadura de escamas prateadas sobre o vermelho e o preto é o que mais pede pincel aqui. É a peça mais alta do lote, com 299 mm.',
    ],
    ficha: fichaOficial('1/8', '179 × 132 × 299', '22 peças'),
    inclui: incluiComum,
  },
  {
    slug: 'coen',
    nome: 'Coen',
    serie: 'The Blood of Dawnwalker',
    midia: 'game',
    perfil: { genero: 'masculino', tom: ['acao', 'fantasia'] },
    escultor: 'Szymon Szpaczek',
    estudio: 'Bulkamancer Sculpts',
    fotos: fotos('sun_strider', 7),
    badges: ['Novidade', 'Sob encomenda'],
    chamada:
      'Espadachim em guarda baixa, a lâmina sacada na horizontal e um anel de fogo aceso atrás dele.',
    paragrafos: [
      'A pose é larga e baixa, com o peso todo na perna da frente. A espada corta a peça de lado a lado e é o que dá a tensão da cena.',
      'Os braços tatuados e a armadura de placas sobre o tecido escuro fecham a figura. A base é entulho de madeira e metal sobre um disco gravado.',
    ],
    ficha: fichaOficial('1/8', '165 × 164 × 229', '20 peças'),
    inclui: incluiComum,
  },
  {
    slug: 'miyamoto-musashi',
    nome: 'Miyamoto Musashi',
    serie: 'Onimusha: Way of the Sword',
    midia: 'game',
    perfil: { genero: 'masculino', tom: ['acao', 'fantasia'] },
    escultor: 'Michel Rodrigues',
    estudio: 'Bulkamancer Sculpts',
    fotos: fotos('musashi', 7),
    badges: ['Novidade', 'Sob encomenda'],
    chamada:
      'A katana erguida, a manopla oni brilhando no braço e o torii caído aos pés. O samurai no meio do combate, não depois dele.',
    paragrafos: [
      'A espada longa abre a peça para cima e a capa esvoaça atrás; o corpo se apoia numa base de pedra tomada por raízes, com o portal vermelho partido.',
      'A manopla dourada com o olho azul é o detalhe que identifica o personagem, e o ponto de cor mais forte da escultura.',
    ],
    ficha: fichaOficial('1/8', '182 × 203 × 249', '24 peças'),
    inclui: incluiComum,
  },
  {
    slug: 'dva',
    nome: 'D.Va',
    serie: 'Overwatch',
    midia: 'game',
    perfil: { genero: 'feminino', tom: ['scifi', 'acao'] },
    escultor: 'Polina Shaman',
    estudio: 'Bulkamancer Sculpts',
    fotos: fotos('dva', 10),
    badges: ['Novidade', 'Sob encomenda'],
    chamada:
      'Em pé sobre o próprio mecha, pistola no ombro e mão na cintura. A pose de quem acabou de ganhar a partida.',
    paragrafos: [
      'A base é o MEKA rosa caído, e a figura se apoia nele com um pé só — o outro dobrado para trás. É esse ponto único que dá leveza à peça.',
      'O traje azul com filetes rosa e brancos é pintura de precisão. Os logos de patrocinador no traje são opcionais.',
    ],
    ficha: fichaOficial('1/8', '138 × 81 × 229', '25 peças', 'Com ou sem os logos de patrocinador'),
    inclui: incluiComum,
  },
  {
    slug: 'malfona',
    nome: 'Malfona',
    serie: 'Inspirada em Harry Potter',
    midia: 'filme',
    perfil: { genero: 'feminino', tom: ['fantasia', 'cotidiano'] },
    escultor: 'Alex Gray',
    estudio: 'Bulkamancer Sculpts',
    fotos: fotos('malfona', 10),
    badges: ['Novidade', 'Sob encomenda'],
    chamada:
      'Uniforme da Sonserina, varinha na mão e a mão na cintura. A versão feminina do herdeiro mais arrogante de Hogwarts.',
    paragrafos: [
      'A pose é toda atitude: o quadril jogado, o manto aberto com o forro verde e o cabelo loiro caindo até a cintura.',
      'O rosto vem em duas versões — estilizado ou anime —, e você escolhe qual quer na encomenda.',
    ],
    ficha: fichaOficial('1/8', '130 × 94 × 226', '17 peças', 'Rosto estilizado ou anime'),
    inclui: incluiComum,
  },
  {
    slug: 'talia-yang',
    nome: 'Talia Yang',
    serie: 'Cyberpunk: Edgerunners 2',
    midia: 'anime',
    perfil: { genero: 'feminino', tom: ['scifi', 'acao'] },
    escultor: 'KAI',
    estudio: 'Bulkamancer Sculpts',
    fotos: fotos('steel_grasshopper', 14),
    badges: ['Novidade', 'Sob encomenda'],
    chamada:
      'Tranças rosa chicoteando no ar, braços abertos e o corpo equilibrado sobre um prédio em ruína. Pura velocidade parada.',
    paragrafos: [
      'A figura se apoia na ponta de uma estrutura inclinada, e as tranças longas desenham curvas em volta dela — é delas que vem a sensação de movimento.',
      'A máscara tem três opções: fechada, com boca holográfica ou com mandíbulas. A base hexagonal tem iluminação em néon esculpida.',
    ],
    ficha: fichaOficial('1/8', '146 × 130 × 244', '25 peças', 'Máscara fechada, boca holográfica ou mandíbulas'),
    inclui: incluiComum,
  },
  {
    slug: 'songbird',
    nome: 'Songbird',
    serie: 'Cyberpunk 2077 · Phantom Liberty',
    midia: 'game',
    perfil: { genero: 'feminino', tom: ['scifi', 'terror'] },
    escultor: 'Szymon Szpaczek',
    estudio: 'Bulkamancer Sculpts',
    fotos: fotos('bird_uncaged', 9),
    badges: ['Novidade', 'Sob encomenda'],
    chamada:
      'Sentada na cadeira de netrunner, os cabos vermelhos saindo da nuca. A peça mostra o preço do talento dela.',
    paragrafos: [
      'A cadeira é metade da escultura: a estrutura mecânica com luzes vermelhas sustenta a figura e dá à peça o formato de cena.',
      'Os cabos que descem do implante e se enrolam pelo corpo são o que conta a história. Faz par com a Valerie, do mesmo jogo.',
    ],
    ficha: fichaOficial('1/8', '200 × 120 × 198', '30 peças'),
    inclui: incluiComum,
  },
  {
    slug: 'nova',
    nome: 'Nova',
    serie: 'StarCraft',
    midia: 'game',
    perfil: { genero: 'feminino', tom: ['scifi', 'acao'] },
    escultor: 'Szymon Szpaczek',
    estudio: 'Bulkamancer Sculpts',
    fotos: fotos('nova', 10),
    badges: ['Novidade', 'Sob encomenda'],
    chamada:
      'A fantasma Terran com o rifle apoiado no ombro e o rabo de cavalo caindo pelas costas. Elegante, alta e pronta.',
    paragrafos: [
      'A composição é estreita e vertical: com 314 mm, é a peça mais alta do lote, e cabe em qualquer prateleira por ocupar tão pouca base.',
      'O traje de infiltração azul e branco tem placas e brilhos esculpidos, e o cabelo loiro volumoso faz o contraste.',
    ],
    ficha: fichaOficial('1/8', '99 × 111 × 314', '21 peças'),
    inclui: incluiComum,
  },
  {
    slug: 'jorogumo',
    nome: 'Jorōgumo',
    serie: 'Folclore japonês',
    midia: 'original',
    perfil: { genero: 'feminino', tom: ['terror', 'fantasia'] },
    escultor: 'Valentina Iudina',
    estudio: 'Bulkamancer Sculpts',
    fotos: fotos('jorogumo', 10),
    badges: ['Novidade', 'Sob encomenda'],
    chamada:
      'A mulher-aranha das lendas japonesas, tocando shamisen enquanto as patas se abrem atrás dela.',
    paragrafos: [
      'As oito patas fecham a peça numa gaiola em volta da figura, e o abdômen da aranha aparece por trás do quimono. É a maior escultura do lote, com 255 mm de largura.',
      'O quimono estampado, os grampos no cabelo e os crânios na base de pedra completam a cena: a beleza como armadilha.',
    ],
    ficha: fichaOficial('1/8', '255 × 214 × 261', '38 peças'),
    inclui: incluiComum,
  },
  {
    slug: 'elcadia',
    nome: 'Elcadia',
    serie: 'Lineage II',
    midia: 'game',
    perfil: { genero: 'feminino', tom: ['fantasia', 'terror'] },
    escultor: 'Polina Shaman',
    estudio: 'Bulkamancer Sculpts',
    fotos: fotos('elcadia', 7),
    badges: ['Novidade', 'Sob encomenda'],
    chamada:
      'Olhos vendados, mangas largas abertas e um adorno de franjas sobre a cabeça. A figura parece estar no meio de um ritual.',
    paragrafos: [
      'A pose é aberta e simétrica: os braços sobem dos lados e as faixas da saia se espalham como raios, sobre a base de pedra quebrada.',
      'A arte de divulgação é quase monocromática, o que deixa a paleta livre para a encomenda.',
    ],
    ficha: fichaOficial('1/8', '154 × 114 × 254', '17 peças'),
    inclui: incluiComum,
  },
  {
    slug: 'ace',
    nome: 'Ace',
    serie: 'Unbreadable · Webcomic',
    midia: 'filme',
    perfil: { genero: 'masculino', tom: ['cotidiano', 'acao'] },
    escultor: 'Vik',
    estudio: 'Bulkamancer Sculpts',
    fotos: fotos('ace', 10),
    badges: ['Novidade', 'Sob encomenda'],
    chamada:
      'Esparramado numa poltrona de oncinha, casaco de pele e calça de estrelas, sobre um caça-níquel que acabou de dar WINNER.',
    paragrafos: [
      'A peça é a mais extravagante do catálogo: poltrona com talha dourada, notas de dinheiro voando, folhagem tropical e piso quadriculado na base.',
      'O vermelho, o branco e o estampado de onça disputam atenção, e é isso que faz a peça funcionar.',
    ],
    ficha: fichaOficial('1/8', '223 × 185 × 205', '38 peças'),
    inclui: incluiComum,
  },
  {
    slug: 'columbina',
    nome: 'Columbina',
    serie: 'Genshin Impact',
    midia: 'game',
    perfil: { genero: 'feminino', tom: ['fantasia', 'cotidiano'] },
    escultor: 'Eggma Studios',
    fotos: fotos('columbina', 7),
    badges: ['Novidade', 'Sob encomenda'],
    chamada:
      'Em vestido de noiva, com um buquê de hortênsias azuis e as asas de luz atrás. A Harbinger em sua versão mais delicada.',
    paragrafos: [
      'O vestido se abre em cauda pela base inteira, e as asas translúcidas sobem atrás da figura dando altura à composição.',
      'A escultura vem com quatro rostos, com e sem a máscara, para escolher na encomenda.',
    ],
    ficha: [
      { rotulo: 'Escala', valor: '1/7' },
      { rotulo: 'Dimensões', valor: '250 × 250 × 260 mm (L × P × A)' },
      { rotulo: 'Opções', valor: 'Quatro rostos, com e sem máscara' },
      ...fichaComum,
    ],
    inclui: incluiComum,
  },

  // Lote de dezembro/2026: Jinshi e o bando do Chapéu de Palha. Só entrou
  // modelo com pelo menos três fotos pintadas. Os que vieram sem tamanho usam
  // fichaEstimada, com a altura tirada das fotos.
  {
    slug: 'jinshi',
    nome: 'Jinshi',
    serie: 'Os Diários do Boticário',
    midia: 'anime',
    perfil: { genero: 'masculino', tom: ['cotidiano', 'fantasia'] },
    escultor: 'YoruNoAme',
    estudio: 'Bulkamancer Sculpts',
    fotos: fotos('jinshi', 3),
    badges: ['Novidade', 'Sob encomenda'],
    chamada:
      'As vestes brancas da corte abertas em leque, a mão no queixo e a lua cheia atrás. O eunuco mais bonito do palácio interior.',
    paragrafos: [
      'A escultura é quase toda tecido: as mangas largas e a saia se abrem em ondas que dão movimento a uma pose parada.',
      'O azul dos bordados e a faixa verde na cintura quebram o branco, e o cabelo longo preso cai pelas costas até a base.',
    ],
    ficha: fichaOficial('1/8', '258 × 157 × 242', '22 peças'),
    inclui: incluiComum,
  },
  {
    slug: 'luffy-chapeu-de-palha',
    nome: 'Luffy',
    serie: 'One Piece',
    midia: 'anime',
    perfil: { genero: 'masculino', tom: ['acao', 'fantasia'] },
    escultor: 'Tanuki Figures',
    fotos: fotos('luffy_chapeu', 4),
    badges: ['Novidade', 'Sob encomenda'],
    chamada:
      'De pé, a mão segurando o chapéu de palha e o sorriso aberto. O Luffy clássico, do jeito que ele aparece na capa do mangá.',
    paragrafos: [
      'A camisa vermelha aberta, a faixa amarela e o short jeans dobrado: a roupa que todo fã reconhece de longe.',
      'A base é uma rocha com a poeira subindo, e a cicatriz em X no peito aparece em detalhe na foto de perto.',
    ],
    ficha: fichaLivre({ dimensoes: '225 × 187 × 313' }),
    inclui: incluiComum,
  },
  {
    slug: 'luffy-quinto-imperador',
    nome: 'Luffy · Quinto Imperador',
    serie: 'One Piece',
    midia: 'anime',
    perfil: { genero: 'masculino', tom: ['acao', 'fantasia'] },
    escultor: 'Samiho Studios',
    fotos: fotos('luffy_yonko', 8),
    badges: ['Novidade', 'Sob encomenda'],
    chamada:
      'Com o casaco de capitão nos ombros e o punho em brasa, o Luffy que virou Imperador do Mar depois de Wano.',
    paragrafos: [
      'A pose é contida, quase solene: a mão no chapéu cobrindo os olhos e o casaco escuro caindo até a base.',
      'A base é o crânio de Onigashima. O braço esquerdo pode sair com ou sem o fogo, e o casaco é opcional.',
    ],
    ficha: fichaLivre({
      dimensoes: '155 × 130 × 240',
      montagem: '38 peças',
      opcoes: 'Com ou sem o casaco; braço com ou sem fogo',
    }),
    inclui: incluiComum,
  },
  {
    slug: 'luffy-gear-5',
    nome: 'Luffy · Gear 5',
    serie: 'One Piece',
    midia: 'anime',
    perfil: { genero: 'masculino', tom: ['acao', 'fantasia'] },
    escultor: 'Kaidan3D',
    fotos: fotos('luffy_gear5', 4),
    badges: ['Novidade', 'Sob encomenda'],
    chamada:
      'Rindo no ar, cercado de punhos esticados por todos os lados. O despertar do Nika em toda a sua bagunça.',
    paragrafos: [
      'Os braços de borracha saem do corpo em todas as direções, e cada um termina num punho rosado. É uma peça para ver de vários ângulos.',
      'Por baixo, as nuvens roxas sobem de uma base redonda com o Jolly Roger do bando na frente.',
    ],
    ficha: fichaEstimada('35 cm', '1/6'),
    inclui: incluiComum,
  },
  {
    slug: 'luffy-gear-5-punho-gigante',
    nome: 'Luffy · Gear 5 Punho Gigante',
    serie: 'One Piece',
    midia: 'anime',
    perfil: { genero: 'masculino', tom: ['acao', 'fantasia'] },
    escultor: 'Kaidan3D',
    fotos: fotos('luffy_gear5_punho', 7),
    badges: ['Novidade', 'Sob encomenda'],
    chamada:
      'Um punho do tamanho do próprio corpo, raios descendo pelo braço e o Luffy rindo atrás dele. O golpe mais pesado do Gear 5.',
    paragrafos: [
      'A composição é toda diagonal: o punho gigante no alto, o corpo branco em fumaça no meio e um crânio de pedra na base.',
      'Os raios azuis e vermelhos atravessam a peça e dão o brilho que contrasta com o branco do Nika.',
    ],
    ficha: fichaLivre({ dimensoes: '300 × 200 × 380', opcoes: 'Punho na cor da pele ou azul, com Haki' }),
    inclui: incluiComum,
  },
  {
    slug: 'luffy-gear-second',
    nome: 'Luffy · Gear Second',
    serie: 'One Piece',
    midia: 'anime',
    perfil: { genero: 'masculino', tom: ['acao', 'fantasia'] },
    escultor: 'Lucas Perez Studio',
    fotos: fotos('luffy_gear_second', 10),
    badges: ['Novidade', 'Sob encomenda'],
    chamada:
      'Agachado, os dentes cerrados e o vapor rosado saindo da pele. O Luffy acelerando o sangue antes de partir para cima.',
    paragrafos: [
      'A pose baixa concentra a força na postura: o corpo inclinado para a frente e o chapéu de palha caído nas costas.',
      'O vapor é feito em peças translúcidas que sobem pelo corpo e dão a sensação de calor que o Gear Second tem no anime.',
    ],
    ficha: fichaEstimada('22 cm', '1/6'),
    inclui: incluiComum,
  },
  {
    slug: 'nami-elbaph',
    nome: 'Nami · Elbaph',
    serie: 'One Piece',
    midia: 'anime',
    perfil: { genero: 'feminino', tom: ['fantasia', 'acao'] },
    escultor: 'Alex Gray',
    estudio: 'Bulkamancer Sculpts',
    fotos: fotos('nami_elbaph', 4),
    badges: ['Novidade', 'Sob encomenda'],
    chamada:
      'Com a pele de animal nos ombros, escudo e espada vikings, a Nami pronta para a terra dos gigantes.',
    paragrafos: [
      'A figura posa com o braço erguido segurando o cabelo, e o casaco de pele marrom faz volume dos dois lados do corpo.',
      'Na base, o escudo redondo, a espada fincada e a nuvem Zeus com os olhos brilhando, escondida na grama.',
    ],
    ficha: fichaOficial('1/8', '130 × 165 × 276', '24 peças'),
    inclui: incluiComum,
  },
  {
    slug: 'nami-wano',
    nome: 'Nami · Wano',
    serie: 'One Piece',
    midia: 'anime',
    perfil: { genero: 'feminino', tom: ['fantasia', 'acao'] },
    escultor: 'Lucas Perez Studio',
    fotos: fotos('nami_wano', 4),
    badges: ['Novidade', 'Sob encomenda'],
    chamada:
      'De quimono azul florido, piscando e equilibrada sobre a nuvem Zeus. A Nami do arco de Wano.',
    paragrafos: [
      'A perna erguida e o bastão Clima-Tact atravessado dão a diagonal da peça, e o cabelo laranja voa para trás.',
      'O Zeus faz a base, roxo e sorridente, com os raios amarelos saindo dele.',
    ],
    ficha: fichaEstimada('32 cm', '1/6'),
    inclui: incluiComum,
  },
  {
    slug: 'nami-tesouro',
    nome: 'Nami · Tesouro',
    serie: 'One Piece',
    midia: 'anime',
    perfil: { genero: 'feminino', tom: ['fantasia', 'cotidiano'] },
    escultor: 'myAnimate',
    fotos: fotos('nami_tesouro', 4),
    badges: ['Novidade', 'Sob encomenda'],
    chamada:
      'De biquíni e calça jeans, o bastão no ombro e um baú de ouro aos pés. A navegadora em pose de capa.',
    paragrafos: [
      'A pose é alongada e de corpo inteiro, com o braço atrás da cabeça e o cabelo longo caindo pelas costas.',
      'O baú aberto, as moedas espalhadas e o mapa no chão da base contam o que a Nami mais gosta no mundo.',
    ],
    ficha: fichaLivre({ escala: '1/8', altura: '243 mm' }),
    inclui: incluiComum,
  },
  {
    slug: 'sanji-vinsmoke',
    nome: 'Sanji · Vinsmoke',
    serie: 'One Piece',
    midia: 'anime',
    perfil: { genero: 'masculino', tom: ['acao', 'fantasia'] },
    escultor: 'Samiho Studios',
    fotos: fotos('sanji_vinsmoke', 4),
    badges: ['Novidade', 'Sob encomenda'],
    chamada:
      'Terno vinho, cigarro aceso e o pé apoiado num crânio de carneiro. O cozinheiro do bando em pose de elegância.',
    paragrafos: [
      'A figura está em pé, uma mão no bolso e a outra no cigarro, com a fumaça rosa subindo pelo rosto.',
      'A base é de pedra com o crânio de chifres enrolados. O fogo na perna é opcional, para quem quer a peça mais calma ou em ação.',
    ],
    ficha: fichaLivre({
      dimensoes: '157 × 123 × 250',
      montagem: '29 peças',
      opcoes: 'Fogo na perna opcional',
    }),
    inclui: incluiComum,
  },
  {
    slug: 'sanji-ifrit-jambe',
    nome: 'Sanji · Ifrit Jambe',
    serie: 'One Piece',
    midia: 'anime',
    perfil: { genero: 'masculino', tom: ['acao', 'fantasia'] },
    escultor: 'myAnimate',
    fotos: fotos('sanji_ifrit', 7),
    badges: ['Novidade', 'Sob encomenda'],
    chamada:
      'A perna envolta em chamas azuis e o cigarro na boca. O Sanji no golpe que ele revelou em Wano.',
    paragrafos: [
      'O terno vinho e as luvas pretas dão a sobriedade, e o fogo azul na perna é a única cor fria da peça.',
      'A base é uma rocha rachada, e a fumaça do cigarro sobe em espiral ao lado do rosto.',
    ],
    ficha: fichaLivre({ altura: '250 mm' }),
    inclui: incluiComum,
  },
  {
    slug: 'sanji-casaco-de-couro',
    nome: 'Sanji · Casaco de Couro',
    serie: 'One Piece',
    midia: 'anime',
    perfil: { genero: 'masculino', tom: ['acao', 'fantasia'] },
    escultor: 'Lucas Perez Studio',
    fotos: fotos('sanji_couro', 4),
    badges: ['Novidade', 'Sob encomenda'],
    chamada:
      'Jaqueta de couro, cachecol vermelho ao vento e o cigarro entre os dedos. Um Sanji mais durão que o de terno.',
    paragrafos: [
      'O couro brilhante da jaqueta é o destaque da pintura, com reflexos que mudam conforme o ângulo.',
      'O cachecol vermelho sobe atrás dos ombros e dá movimento à figura.',
    ],
    ficha: fichaEstimada('30 cm', '1/6'),
    inclui: incluiComum,
  },
  {
    slug: 'sanji-chute-aereo',
    nome: 'Sanji · Chute Aéreo',
    serie: 'One Piece',
    midia: 'anime',
    perfil: { genero: 'masculino', tom: ['acao', 'fantasia'] },
    escultor: 'Nomnom Figures',
    fotos: fotos('sanji_chute', 4),
    badges: ['Novidade', 'Sob encomenda'],
    chamada:
      'De cabeça para baixo, girando no ar no meio de um chute. O Sanji em pleno combate, cercado de rajadas.',
    paragrafos: [
      'A peça é vertical e toda em movimento: as pernas no alto, o corpo invertido e os efeitos brancos e azuis envolvendo a figura.',
      'O terno listrado e o cabelo loiro caindo para baixo mostram a acrobacia.',
    ],
    ficha: fichaEstimada('20 cm', '1/10'),
    inclui: incluiComum,
  },
  {
    slug: 'zoro-ashura',
    nome: 'Zoro · Ashura',
    serie: 'One Piece',
    midia: 'anime',
    perfil: { genero: 'masculino', tom: ['acao', 'fantasia'] },
    escultor: 'Samiho Studios',
    fotos: fotos('zoro_ashura', 4),
    badges: ['Novidade', 'Sob encomenda'],
    chamada:
      'Três cabeças, seis braços e nove espadas. O Zoro na técnica Ashura, a maior peça do lote.',
    paragrafos: [
      'As lâminas se abrem em leque ao redor do corpo, e atrás dele o leme de navio dourado fecha a composição.',
      'A peça vem em quatro versões: simples, com sete espadas, com sete espadas transparentes ou com nove.',
    ],
    ficha: fichaLivre({
      escala: '1/6',
      dimensoes: '364 × 230 × 386',
      montagem: '46 peças',
      opcoes: 'Quatro versões: simples, 7 espadas, 7 espadas transparentes ou 9 espadas',
    }),
    inclui: incluiComum,
  },
  {
    slug: 'zoro-enma',
    nome: 'Zoro · Enma',
    serie: 'One Piece',
    midia: 'anime',
    perfil: { genero: 'masculino', tom: ['acao', 'fantasia'] },
    escultor: 'Tanuki Figures',
    fotos: fotos('zoro_enma', 4),
    badges: ['Novidade', 'Sob encomenda'],
    chamada:
      'Sem camisa, a espada no ombro e o fogo roxo da Enma subindo da base. O Zoro de Wano em pé, encarando quem olha.',
    paragrafos: [
      'O haramaki verde e o manto aberto pendem da cintura, e as três espadas estão presas ao corpo.',
      'As chamas roxas translúcidas envolvem os pés e sobem pela lâmina, que é a assinatura da Enma.',
    ],
    ficha: fichaLivre({ dimensoes: '345 × 212 × 355' }),
    inclui: incluiComum,
  },
  {
    slug: 'zoro-rei-do-inferno',
    nome: 'Zoro · Rei do Inferno',
    serie: 'One Piece',
    midia: 'anime',
    perfil: { genero: 'masculino', tom: ['acao', 'fantasia'] },
    escultor: 'Lucas Perez Studio',
    fotos: fotos('zoro_rei_inferno', 5),
    badges: ['Novidade', 'Sob encomenda'],
    chamada:
      'Uma espada na boca, duas nas mãos e chamas verdes por toda parte. O Zoro no golpe que derrubou o Kaido.',
    paragrafos: [
      'A pose é baixa e avançando, com o corpo girado e as lâminas cruzadas, sobre uma rocha escura.',
      'O fogo verde translúcido toma boa parte da peça e envolve o corpo e as lâminas.',
    ],
    ficha: fichaEstimada('30 cm', '1/6'),
    inclui: incluiComum,
  },
  {
    slug: 'zoro-santoryu',
    nome: 'Zoro · Santoryu',
    serie: 'One Piece',
    midia: 'anime',
    perfil: { genero: 'masculino', tom: ['acao', 'fantasia'] },
    escultor: 'Kaidan3D',
    fotos: fotos('zoro_santoryu', 4),
    badges: ['Novidade', 'Sob encomenda'],
    chamada:
      'De bandana preta e espada entre os dentes, avançando com as outras duas abertas. O estilo de três espadas no ataque.',
    paragrafos: [
      'O casaco preto e a faixa vermelha voam para trás, e o corpo musculoso aparece pela abertura do quimono.',
      'Os efeitos verdes acompanham o corte das lâminas. Vem com cabeças e braço extras para variar a pose.',
    ],
    ficha: fichaEstimada('32 cm', '1/6 (padrão do estúdio)'),
    inclui: incluiComum,
  },

  // Segundo lote de dezembro/2026: Shanks e Law, Bleach, Naruto, Demon
  // Slayer, Jujutsu Kaisen e outros. Mesmas regras do primeiro lote: pelo
  // menos três fotos pintadas, nada de chibi, busto ou daruma.
  {
    slug: 'shanks-imperador',
    nome: 'Shanks · Imperador',
    serie: 'One Piece',
    midia: 'anime',
    perfil: { genero: 'masculino', tom: ['acao', 'fantasia'] },
    escultor: 'Kaidan3D',
    fotos: fotos('shanks_kaidan', 4),
    badges: ['Novidade', 'Sob encomenda'],
    chamada:
      'O Ruivo de pé no convés, a espada na mão e uma ave vermelha gigante de asas abertas atrás dele. O Imperador em toda a sua presença.',
    paragrafos: [
      'A ave de penas vermelhas e garras pretas ocupa o fundo inteiro e dá à peça a altura de uma estátua de vitrine.',
      'Na base, o deck de madeira com balas de canhão e as ondas quebrando. A capa preta e a calça estampada fecham a figura.',
    ],
    ficha: fichaEstimada('40 cm', '1/6 (padrão do estúdio)'),
    inclui: incluiComum,
  },
  {
    slug: 'shanks-ruivo',
    nome: 'Shanks · O Ruivo',
    serie: 'One Piece',
    midia: 'anime',
    perfil: { genero: 'masculino', tom: ['acao', 'fantasia'] },
    escultor: 'Samiho Studios',
    fotos: fotos('shanks_samiho', 10),
    badges: ['Novidade', 'Sob encomenda'],
    chamada:
      'Avançando com a capa aberta ao vento e a espada desembainhada. O Shanks no meio do golpe, cercado de energia azul.',
    paragrafos: [
      'A capa preta se abre como uma asa e domina a silhueta, e o cabelo vermelho aparece logo abaixo.',
      'A base retangular traz o nome dele gravado, e os efeitos na capa são opcionais.',
    ],
    ficha: fichaLivre({
      dimensoes: '310 × 240 × 295',
      montagem: '35 peças',
      opcoes: 'Capa e efeitos opcionais',
    }),
    inclui: incluiComum,
  },
  {
    slug: 'trafalgar-law',
    nome: 'Trafalgar Law',
    serie: 'One Piece',
    midia: 'anime',
    perfil: { genero: 'masculino', tom: ['acao', 'fantasia'] },
    escultor: 'Samiho Studios',
    fotos: fotos('law_samiho', 4),
    badges: ['Novidade', 'Sob encomenda'],
    chamada:
      'Sentado na rocha, o casaco de pele no ombro e a nodachi atravessada nas costas. O Cirurgião da Morte esperando o momento certo.',
    paragrafos: [
      'A pose relaxada contrasta com o olhar sério, e o chapéu de pele manchado é o detalhe que identifica o personagem de longe.',
      'A base foi feita para encaixar com o Luffy Quinto Imperador do mesmo estúdio, formando uma cena. Há versão das peças sem as tatuagens.',
    ],
    ficha: fichaLivre({
      dimensoes: '180 × 220 × 305',
      montagem: '35 peças',
      opcoes: 'Com ou sem tatuagens',
    }),
    inclui: incluiComum,
  },
  {
    slug: 'law-e-chopper',
    nome: 'Law e Chopper',
    serie: 'One Piece',
    midia: 'anime',
    perfil: { genero: 'masculino', tom: ['acao', 'cotidiano'] },
    escultor: 'Kaidan3D',
    fotos: fotos('law_chopper', 6),
    badges: ['Novidade', 'Sob encomenda'],
    chamada:
      'O Law de casaco preto com a espada nos ombros, e o Chopper pendurado nela num saco. Os dois médicos do bando juntos.',
    paragrafos: [
      'O casaco longo com o símbolo dos Piratas Heart desce até a base de neve, onde fica um coração vermelho.',
      'O Chopper balançando na ponta da nodachi é o toque de humor da peça.',
    ],
    ficha: fichaLivre({ escala: '1/6', dimensoes: '310 × 200 × 360' }),
    inclui: incluiComum,
  },
  {
    slug: 'ichigo-zenith',
    nome: 'Ichigo Kurosaki',
    serie: 'Bleach',
    midia: 'anime',
    perfil: { genero: 'masculino', tom: ['acao', 'fantasia'] },
    escultor: 'Zenith Studios',
    fotos: fotos('ichigo_zenith', 8),
    badges: ['Novidade', 'Sob encomenda'],
    chamada:
      'De quimono preto, com a Zangetsu gigante apoiada no ombro. O shinigami substituto em pé, pronto para a luta.',
    paragrafos: [
      'A espada é maior que o próprio Ichigo e faz a diagonal da peça, com a faixa de pano solta subindo no alto.',
      'As fotos mostram a cabeça com e sem a máscara de Hollow. A base é de pedra quebrada em tons de cinza.',
    ],
    ficha: fichaLivre({ dimensoes: '219 × 176 × 428', opcoes: 'Rosto com ou sem a máscara de Hollow' }),
    inclui: incluiComum,
  },
  {
    slug: 'ichigo-bankai',
    nome: 'Ichigo · Bankai',
    serie: 'Bleach',
    midia: 'anime',
    perfil: { genero: 'masculino', tom: ['acao', 'fantasia'] },
    escultor: 'Tanuki Figures',
    fotos: fotos('ichigo_tanuki', 5),
    badges: ['Novidade', 'Sob encomenda'],
    chamada:
      'O casaco do Bankai esvoaçando e a energia azul girando em volta da espada. O Ichigo no auge da batalha.',
    paragrafos: [
      'Os anéis de energia azul envolvem a figura e criam um efeito de movimento que dá vida à pose.',
      'A base é uma rocha rachada com cristais de gelo, e a peça é mais funda do que larga, para ver de vários ângulos.',
    ],
    ficha: fichaLivre({ dimensoes: '258 × 465 × 331' }),
    inclui: incluiComum,
  },
  {
    slug: 'kurosaki-ichigo',
    nome: 'Ichigo · Shinigami',
    serie: 'Bleach',
    midia: 'anime',
    perfil: { genero: 'masculino', tom: ['acao', 'fantasia'] },
    escultor: 'Samiho Studios',
    fotos: fotos('ichigo_samiho', 8),
    badges: ['Novidade', 'Sob encomenda'],
    chamada:
      'De pé, sério, com o shihakusho preto rasgado na barra e a espada na mão. O Ichigo em pose calma, sem efeito nenhum.',
    paragrafos: [
      'A peça aposta no detalhe: o tecido rasgado, as sandálias e o rosto com o cabelo laranja espetado.',
      'A base é uma plataforma escura com recortes. Faz par com o Ichigo e Zangetsu do mesmo estúdio.',
    ],
    ficha: fichaLivre({ dimensoes: '240 × 160 × 310' }),
    inclui: incluiComum,
  },
  {
    slug: 'ichigo-e-zangetsu',
    nome: 'Ichigo e Zangetsu',
    serie: 'Bleach',
    midia: 'anime',
    perfil: { genero: 'masculino', tom: ['acao', 'fantasia'] },
    escultor: 'Samiho Studios',
    fotos: fotos('ichigo_zangetsu', 10),
    badges: ['Novidade', 'Sob encomenda'],
    chamada:
      'O Ichigo de preto e o Hollow de branco, de costas um para o outro. Os dois lados do mesmo personagem.',
    paragrafos: [
      'A peça é um jogo de contraste: quimono preto e cabelo laranja de um lado, quimono branco e cabelo branco do outro.',
      'As barras rasgadas dos dois casacos se encontram no meio, sobre a base com o logo de Bleach.',
    ],
    ficha: fichaLivre({ dimensoes: '240 × 160 × 310' }),
    inclui: incluiComum,
  },
  {
    slug: 'ichigo-full-hollow',
    nome: 'Ichigo · Full Hollow',
    serie: 'Bleach',
    midia: 'anime',
    perfil: { genero: 'masculino', tom: ['terror', 'acao'] },
    escultor: 'myAnimate',
    fotos: fotos('ichigo_hollow', 5),
    badges: ['Novidade', 'Sob encomenda'],
    chamada:
      'Chifres longos, máscara branca e o cabelo laranja até a cintura. O Ichigo na forma Hollow completa, a mais assustadora dele.',
    paragrafos: [
      'O corpo branco com as marcas pretas e o buraco no peito é o centro da peça, e o cabelo cai em ondas pelas costas.',
      'Embaixo, uma energia vermelha e preta sobe da base, como se ele tivesse acabado de se transformar.',
    ],
    ficha: fichaLivre({ altura: '250 mm' }),
    inclui: incluiComum,
  },
  {
    slug: 'ichigo-correntes-de-sangue',
    nome: 'Ichigo · Correntes de Sangue',
    serie: 'Bleach',
    midia: 'anime',
    perfil: { genero: 'masculino', tom: ['acao', 'fantasia'] },
    escultor: 'Kaidan3D',
    fotos: fotos('ichigo_correntes', 8),
    badges: ['Novidade', 'Sob encomenda'],
    chamada:
      'Um arco negro gigante riscado de vermelho, e o Ichigo no meio dele. A forma da Guerra Sangrenta de Mil Anos.',
    paragrafos: [
      'A lâmina curva preta com veios vermelhos brilhantes forma um círculo em volta da figura e é a maior parte da peça.',
      'É uma das maiores do catálogo, com quase meio metro. As fotos mostram duas expressões de rosto.',
    ],
    ficha: fichaLivre({ dimensoes: '490 × 320 × 460' }),
    inclui: incluiComum,
  },
  {
    slug: 'ichigo-vs-ulquiorra',
    nome: 'Ichigo vs Ulquiorra',
    serie: 'Bleach',
    midia: 'anime',
    perfil: { genero: 'masculino', tom: ['terror', 'acao'] },
    escultor: 'Kaidan3D',
    fotos: fotos('ichigo_ulquiorra', 4),
    badges: ['Novidade', 'Sob encomenda'],
    chamada:
      'O Ichigo Vasto Lorde contra o Ulquiorra de asas abertas. A luta no teto de Las Noches, numa peça só.',
    paragrafos: [
      'O Ulquiorra fica no alto, com as asas negras e a lança de energia verde, e o Ichigo avança por baixo, envolto em fogo vermelho.',
      'A base redonda traz o nome em japonês na frente, e a lua aparece atrás nas fotos de divulgação.',
    ],
    ficha: fichaLivre({ escala: '1/6', altura: '36 cm' }),
    inclui: incluiComum,
  },
  {
    slug: 'aizen-vs-ichigo',
    nome: 'Aizen vs Ichigo',
    serie: 'Bleach',
    midia: 'anime',
    perfil: { genero: 'masculino', tom: ['acao', 'fantasia'] },
    escultor: 'Kaidan3D',
    fotos: fotos('aizen_ichigo', 4),
    badges: ['Novidade', 'Sob encomenda'],
    chamada:
      'O Aizen transformado pelo Hōgyoku, branco e cheio de asas, contra o Ichigo do Mugetsu, de cabelo longo e preto.',
    paragrafos: [
      'A peça é um diorama largo: de um lado o Aizen claro e monstruoso, do outro o Ichigo escuro, com o golpe roxo cruzando entre eles.',
      'A base de pedras alaranjadas e fumaça tem o logo de Bleach na frente.',
    ],
    ficha: fichaEstimada('35 cm', '1/6'),
    inclui: incluiComum,
  },
  {
    slug: 'jiraiya-e-naruto',
    nome: 'Jiraiya e Naruto',
    serie: 'Naruto Shippuden',
    midia: 'anime',
    perfil: { genero: 'masculino', tom: ['cotidiano', 'fantasia'] },
    escultor: 'Kaidan3D',
    fotos: fotos('jiraiya_naruto', 7),
    badges: ['Novidade', 'Sob encomenda'],
    chamada:
      'O Naruto criança nos ombros do Jiraiya, apontando para a frente. Mestre e aluno caminhando juntos.',
    paragrafos: [
      'É uma peça de afeto, não de batalha: os dois sorrindo, o Jiraiya com o pergaminho nas costas e as sandálias de madeira.',
      'A base é um pedaço de trilha com grama e sapinhos, o detalhe que lembra o Sábio dos Sapos.',
    ],
    ficha: fichaLivre({ dimensoes: '180 × 190 × 400' }),
    inclui: incluiComum,
  },
  {
    slug: 'naruto-modo-baryon',
    nome: 'Naruto · Modo Baryon',
    serie: 'Boruto: Naruto Next Generations',
    midia: 'anime',
    perfil: { genero: 'masculino', tom: ['acao', 'fantasia'] },
    escultor: 'Kaidan3D',
    fotos: fotos('naruto_baryon', 3),
    badges: ['Novidade', 'Sob encomenda'],
    chamada:
      'O Naruto adulto no Modo Baryon, com a energia vermelha da Kurama em chamas e um Rasengan gigante na mão.',
    paragrafos: [
      'A espiral azul do Rasengan sobe por um lado e as chamas vermelhas pelo outro, e o Naruto fica no meio, avançando.',
      'A Kurama aparece na base, enrolada sob os pés dele, junto com as nuvens.',
    ],
    ficha: fichaLivre({ escala: '1/6', altura: '30 cm' }),
    inclui: incluiComum,
  },
  {
    slug: 'tanjiro-danca-do-fogo',
    nome: 'Tanjiro · Dança do Fogo',
    serie: 'Demon Slayer',
    midia: 'anime',
    perfil: { genero: 'masculino', tom: ['acao', 'fantasia'] },
    escultor: 'Tanuki Figures',
    fotos: fotos('tanjiro_tanuki', 5),
    badges: ['Novidade', 'Sob encomenda'],
    chamada:
      'Uma onda azul de um lado e chamas laranja do outro, e o Tanjiro no meio com a espada erguida. A Respiração da Água e a do Sol juntas.',
    paragrafos: [
      'Os dois efeitos sobem em espiral até acima da cabeça, e o haori xadrez verde e preto aparece entre eles.',
      'A base é um piso de madeira sobre um pedestal octogonal de pedra com acabamento dourado.',
    ],
    ficha: fichaLivre({ dimensoes: '230 × 220 × 401' }),
    inclui: incluiComum,
  },
  {
    slug: 'tanjiro-kamado',
    nome: 'Tanjiro Kamado',
    serie: 'Demon Slayer',
    midia: 'anime',
    perfil: { genero: 'masculino', tom: ['acao', 'fantasia'] },
    escultor: 'Kaidan3D',
    fotos: fotos('tanjiro_kaidan', 6),
    badges: ['Novidade', 'Sob encomenda'],
    chamada:
      'Saltando com a espada no alto, envolto num dragão de fogo. O Tanjiro na Respiração do Deus do Fogo.',
    paragrafos: [
      'As chamas vermelhas formam um arco completo em volta da figura e terminam na cabeça de um dragão.',
      'A base tem madeira quebrada e fumaça branca, e o rosto do Tanjiro aparece em detalhe, com a cicatriz na testa.',
    ],
    ficha: fichaLivre({ dimensoes: '260 × 240 × 350' }),
    inclui: incluiComum,
  },
  {
    slug: 'tanjiro-nezuko-inosuke-zenitsu',
    nome: 'Tanjiro, Nezuko, Inosuke e Zenitsu',
    serie: 'Demon Slayer',
    midia: 'anime',
    perfil: { genero: 'masculino', tom: ['acao', 'fantasia'] },
    escultor: 'Kaidan3D',
    fotos: fotos('demon_slayer_quarteto', 5),
    badges: ['Novidade', 'Sob encomenda'],
    chamada:
      'Os quatro caçadores de onis no mesmo golpe: água, raio, javali e sangue. O grupo inteiro numa peça só.',
    paragrafos: [
      'Cada personagem traz o próprio efeito: a onda azul do Tanjiro, os raios amarelos do Zenitsu, as lâminas do Inosuke e o fogo da Nezuko.',
      'A composição é em camadas, com os quatro em alturas diferentes, sobre uma base redonda.',
    ],
    ficha: fichaEstimada('35 cm', '1/6'),
    inclui: incluiComum,
  },
  {
    slug: 'itadori-e-sukuna',
    nome: 'Itadori ou Sukuna',
    serie: 'Jujutsu Kaisen',
    midia: 'anime',
    perfil: { genero: 'masculino', tom: ['acao', 'terror'] },
    escultor: 'Tanuki Figures',
    fotos: fotos('itadori_sukuna', 8),
    badges: ['Novidade', 'Sob encomenda'],
    chamada:
      'A mesma pose em duas versões: o Yuji de uniforme com a energia azul no punho, ou o Sukuna sem camisa, com as marcas no corpo.',
    paragrafos: [
      'Na versão Itadori, o uniforme escuro e o capuz vermelho; na versão Sukuna, o torso tatuado e o sorriso de quem tomou o controle.',
      'A base é uma rocha com fumaça lilás. Escolha a versão na encomenda.',
    ],
    ficha: fichaLivre({ dimensoes: '169 × 216 × 305', opcoes: 'Duas versões: Itadori ou Sukuna' }),
    inclui: incluiComum,
  },
  {
    slug: 'yuji-e-todo-vs-mahito',
    nome: 'Yuji e Todo vs Mahito',
    serie: 'Jujutsu Kaisen',
    midia: 'anime',
    perfil: { genero: 'masculino', tom: ['acao', 'terror'] },
    escultor: 'Kaidan3D',
    fotos: fotos('yuji_todo_mahito', 8),
    badges: ['Novidade', 'Sob encomenda'],
    chamada:
      'O Mahito cercado de mãos gigantes, com o Yuji e o Todo avançando dos dois lados. A luta de Shibuya em diorama.',
    paragrafos: [
      'As mãos brancas se abrem atrás do Mahito como uma flor, e a energia roxa sobe da base de pedras.',
      'O Yuji com o rastro vermelho e o Todo de punhos juntos completam a cena, cada um com o próprio efeito.',
    ],
    ficha: fichaEstimada('40 cm', '1/6'),
    inclui: incluiComum,
  },
  {
    slug: 'inuyasha-bicicleta',
    nome: 'Inuyasha · Bicicleta',
    serie: 'Inuyasha',
    midia: 'anime',
    perfil: { genero: 'masculino', tom: ['cotidiano', 'fantasia'] },
    escultor: 'Kaidan3D',
    fotos: fotos('inuyasha_bicicleta', 4),
    badges: ['Novidade', 'Sob encomenda'],
    chamada:
      'O Inuyasha carregando a bicicleta rosa da Kagome nas costas, com a mochila amarela pendurada. Uma cena do dia a dia do anime.',
    paragrafos: [
      'A peça brinca com o contraste: o meio-yokai de roupa vermelha e cabelo branco segurando uma bicicleta de cesta.',
      'As orelhas de cachorro e o colar de contas aparecem em detalhe na foto de perto. A base é de terra com grama.',
    ],
    ficha: fichaLivre({ dimensoes: '180 × 190 × 300' }),
    inclui: incluiComum,
  },
  {
    slug: 'inuyasha-tessaiga',
    nome: 'Inuyasha · Tessaiga',
    serie: 'Inuyasha',
    midia: 'anime',
    perfil: { genero: 'masculino', tom: ['acao', 'fantasia'] },
    escultor: 'Nomnom Figures',
    fotos: fotos('inuyasha_nomnom', 6),
    badges: ['Novidade', 'Sob encomenda'],
    chamada:
      'Agachado na pedra, com a Tessaiga transformada na mão e um torii vermelho atrás. O Inuyasha pronto para atacar.',
    paragrafos: [
      'A espada larga cruza a peça na diagonal, e a fumaça branca sobe em espirais pelo lado do torii.',
      'A base tem uma lanterna de pedra, que dá o clima de templo japonês.',
    ],
    ficha: fichaLivre({ escala: '1/10', dimensoes: '198 × 172 × 218' }),
    inclui: incluiComum,
  },
  {
    slug: 'seiya-de-pegaso',
    nome: 'Seiya de Pégaso',
    serie: 'Os Cavaleiros do Zodíaco',
    midia: 'anime',
    perfil: { genero: 'masculino', tom: ['acao', 'fantasia'] },
    escultor: 'Kaidan3D',
    fotos: fotos('seiya_kaidan', 4),
    badges: ['Novidade', 'Sob encomenda'],
    chamada:
      'Com a armadura de Pégaso e o cavalo alado de energia azul atrás dele. O Seiya lançando os Meteoros.',
    paragrafos: [
      'O Pégaso translúcido abre as asas por trás e ocupa quase toda a altura da peça, que passa de 40 cm.',
      'O Seiya vem à frente, de punho estendido, sobre uma base de pedras e colunas gregas quebradas.',
    ],
    ficha: fichaLivre({ dimensoes: '370 × 320 × 450' }),
    inclui: incluiComum,
  },
  {
    slug: 'seiya-urna',
    nome: 'Seiya · Urna de Pégaso',
    serie: 'Os Cavaleiros do Zodíaco',
    midia: 'anime',
    perfil: { genero: 'masculino', tom: ['acao', 'fantasia'] },
    escultor: 'LA Figures',
    fotos: fotos('seiya_urna', 7),
    badges: ['Novidade', 'Sob encomenda'],
    chamada:
      'O Seiya ainda sem armadura, de roupa de treino, golpeando ao lado da urna de prata da armadura de Pégaso.',
    paragrafos: [
      'É o Seiya do começo da série, com as ombreiras de treino e o cosmo azul saindo dos pés.',
      'A urna vem como peça separada, com a cabeça de cavalo em relevo, e pode ficar ao lado da figura ou sozinha.',
    ],
    ficha: fichaEstimada('25 cm'),
    inclui: incluiComum,
  },
  {
    slug: 'yusuke-urameshi',
    nome: 'Yusuke Urameshi',
    serie: 'Yu Yu Hakusho',
    midia: 'anime',
    perfil: { genero: 'masculino', tom: ['acao', 'fantasia'] },
    escultor: 'Tanuki Figures',
    fotos: fotos('yusuke', 7),
    badges: ['Novidade', 'Sob encomenda'],
    chamada:
      'O dedo apontado e a luz azul se formando na ponta. O Yusuke prestes a disparar o Leigan.',
    paragrafos: [
      'O uniforme verde aberto, sem camisa, e o topete preto são o visual clássico do personagem.',
      'Atrás dele, um muro de pedra em ruínas completa a cena e dá apoio à pose.',
    ],
    ficha: fichaLivre({ dimensoes: '189 × 225 × 310' }),
    inclui: incluiComum,
  },
  {
    slug: 'makoto-yuki',
    nome: 'Makoto Yuki',
    serie: 'Persona 3 Reload',
    midia: 'game',
    apelidos: ['Protagonista', 'P3 Hero'],
    perfil: { genero: 'masculino', tom: ['fantasia', 'cotidiano'] },
    escultor: 'Neko Figurines',
    fotos: fotos('makoto_yuki', 4),
    badges: ['Novidade', 'Sob encomenda'],
    chamada:
      'O Evoker apontado para a própria cabeça e as chamas azuis aos pés. O protagonista de Persona 3 invocando a Persona.',
    paragrafos: [
      'O uniforme escolar com o casaco aberto é o visual do personagem no Reload.',
      'As chamas azuis sobem da base, e há uma variante de cabeça no estilo garage kit.',
    ],
    ficha: fichaLivre({
      escala: '1/10',
      dimensoes: '123 × 121 × 173',
      montagem: '16 peças',
      opcoes: 'Cabeça alternativa estilo garage kit',
    }),
    inclui: incluiComum,
  },

  // Terceiro lote de dezembro/2026. A partir daqui o mínimo é de cinco fotos
  // pintadas por modelo.
  {
    slug: 'aigis',
    nome: 'Aigis',
    serie: 'Persona 3 Reload',
    midia: 'game',
    perfil: { genero: 'feminino', tom: ['scifi', 'acao'] },
    escultor: 'KAI',
    estudio: 'Bulkamancer Sculpts',
    fotos: fotos('aigis', 5),
    badges: ['Novidade', 'Sob encomenda'],
    chamada:
      'A androide de Persona 3 com as asas de energia abertas, saltando sobre os destroços. A guardiã do protagonista em pleno combate.',
    paragrafos: [
      'As asas são feitas de lâminas translúcidas em azul e roxo, que saem das costas em leque e dão o brilho da peça.',
      'O corpo branco com as juntas douradas e o laço vermelho no pescoço contrastam com a base escura de pedra e metal retorcido.',
    ],
    ficha: fichaOficial('1/8', '206 × 197 × 218', '14 peças'),
    inclui: incluiComum,
  },
  {
    slug: 'megumi-fushiguro',
    nome: 'Megumi Fushiguro',
    serie: 'Jujutsu Kaisen',
    midia: 'anime',
    perfil: { genero: 'masculino', tom: ['acao', 'fantasia'] },
    escultor: 'Samiho Studios',
    fotos: fotos('megumi_samiho', 10),
    badges: ['Novidade', 'Sob encomenda'],
    chamada:
      'De uniforme, com uma coruja shikigami de asas abertas pousada no braço e um sapo aos pés. O Megumi invocando as Dez Sombras.',
    paragrafos: [
      'A coruja grande, em tons de marrom e rosa, abre as asas acima da cabeça e é o que dá a altura da peça.',
      'A base é um degrau de madeira, com o sapo verde de asas e um brilho azul de energia saindo do chão.',
    ],
    ficha: fichaLivre({ dimensoes: '190 × 185 × 368' }),
    inclui: incluiComum,
  },
  {
    slug: 'sasuke-selo-amaldicoado',
    nome: 'Sasuke · Selo Amaldiçoado',
    serie: 'Naruto Shippuden',
    midia: 'anime',
    perfil: { genero: 'masculino', tom: ['acao', 'terror'] },
    escultor: 'Kaidan3D',
    fotos: fotos('sasuke_selo', 5),
    badges: ['Novidade', 'Sob encomenda'],
    chamada:
      'Pele escura, cabelo azul longo e as mãos-asas abertas atrás. O Sasuke no segundo nível do Selo Amaldiçoado, com o Chidori na mão.',
    paragrafos: [
      'As asas em forma de mão se abrem por trás e dominam a silhueta, e os raios azuis do Chidori descem pelo braço.',
      'A corda roxa na cintura e o símbolo Uchiha na base completam o visual do arco do Vale do Fim.',
    ],
    ficha: fichaLivre({ escala: '1/6', dimensoes: '260 × 150 × 340' }),
    inclui: incluiComum,
  },
  {
    slug: 'sasuke-uchiha',
    nome: 'Sasuke Uchiha',
    serie: 'Naruto Shippuden',
    midia: 'anime',
    perfil: { genero: 'masculino', tom: ['acao', 'fantasia'] },
    escultor: 'myAnimate',
    fotos: fotos('sasuke_myanimate', 8),
    badges: ['Novidade', 'Sob encomenda'],
    chamada:
      'O Sasuke genin de bandana, fazendo o selo com os dedos, com a fumaça roxa do Selo Amaldiçoado subindo pelo corpo.',
    paragrafos: [
      'A roupa azul de gola alta, a bermuda clara e a bolsa de ferramentas na cintura são o visual da primeira fase do anime.',
      'As marcas pretas começam a se espalhar pela pele, e a energia roxa se enrola em volta dele até a base de pedra.',
    ],
    ficha: fichaLivre({ escala: '1/8', altura: '230 mm' }),
    inclui: incluiComum,
  },
  {
    slug: 'sesshomaru',
    nome: 'Sesshomaru',
    serie: 'Inuyasha',
    midia: 'anime',
    perfil: { genero: 'masculino', tom: ['fantasia', 'acao'] },
    escultor: 'Tanuki Figures',
    fotos: fotos('sesshomaru', 6),
    badges: ['Novidade', 'Sob encomenda'],
    chamada:
      'O irmão de Inuyasha com a estola de pelo branco nos ombros e a espada desembainhada. O senhor das terras do oeste.',
    paragrafos: [
      'O cabelo prateado e o pelo branco ocupam boa parte da peça, e o quimono com detalhes vermelhos aparece por baixo.',
      'A base é um pequeno jardim japonês, com lanterna de pedra, bambu e uma cachoeira caindo na frente.',
    ],
    ficha: fichaLivre({ dimensoes: '299 × 220 × 351' }),
    inclui: incluiComum,
  },
  {
    slug: 'shiryu-de-dragao',
    nome: 'Shiryu de Dragão',
    serie: 'Os Cavaleiros do Zodíaco',
    midia: 'anime',
    perfil: { genero: 'masculino', tom: ['acao', 'fantasia'] },
    escultor: 'Tanuki Figures',
    fotos: fotos('shiryu_tanuki', 6),
    badges: ['Novidade', 'Sob encomenda'],
    chamada:
      'Com a armadura verde de Dragão e o escudo no braço, em posição de ataque. O Shiryu prestes a soltar o Cólera do Dragão.',
    paragrafos: [
      'A armadura metálica brilha em verde e o cabelo preto longo cai pelas costas até a base.',
      'A energia verde translúcida sobe em espiral em volta das pernas, sobre uma base de pedra.',
    ],
    ficha: fichaLivre({ dimensoes: '250 × 175 × 350' }),
    inclui: incluiComum,
  },
  {
    slug: 'shiryu-colera-do-dragao',
    nome: 'Shiryu · Cólera do Dragão',
    serie: 'Os Cavaleiros do Zodíaco',
    midia: 'anime',
    perfil: { genero: 'masculino', tom: ['acao', 'fantasia'] },
    escultor: 'Kaidan3D',
    fotos: fotos('shiryu_dragao', 5),
    badges: ['Novidade', 'Sob encomenda'],
    chamada:
      'O punho erguido e um dragão verde gigante subindo atrás dele. O golpe mais famoso do Shiryu, em escala de vitrine.',
    paragrafos: [
      'O dragão de escamas verdes se enrola por trás da figura e ocupa quase toda a altura, com chifres dourados em volta.',
      'O Shiryu grita de punho fechado, com o cabelo voando, sobre uma base de rochas.',
    ],
    ficha: fichaLivre({ dimensoes: '390 × 340 × 410' }),
    inclui: incluiComum,
  },
  {
    slug: 'shiryu-armadura',
    nome: 'Shiryu · Armadura de Dragão',
    serie: 'Os Cavaleiros do Zodíaco',
    midia: 'anime',
    perfil: { genero: 'masculino', tom: ['acao', 'fantasia'] },
    escultor: 'Lucas Perez Studio',
    fotos: fotos('shiryu_lucas', 10),
    badges: ['Novidade', 'Sob encomenda'],
    chamada:
      'De armadura azul-esverdeada e escudo no braço, o Shiryu em pose firme, com o olhar sério de quem não recua.',
    paragrafos: [
      'A pintura metálica da armadura é o destaque, com reflexos que mudam conforme a luz.',
      'O cabelo preto longo cai pelas costas, e o escudo redondo fica preso ao braço esquerdo.',
    ],
    ficha: fichaEstimada('32 cm', '1/6'),
    inclui: incluiComum,
  },
  {
    slug: 'hyoga-de-cisne',
    nome: 'Hyoga de Cisne',
    serie: 'Os Cavaleiros do Zodíaco',
    midia: 'anime',
    perfil: { genero: 'masculino', tom: ['acao', 'fantasia'] },
    escultor: 'Lucas Perez Studio',
    fotos: fotos('hyoga', 10),
    badges: ['Novidade', 'Sob encomenda'],
    chamada:
      'Sentado numa rocha de gelo, com a armadura de Cisne e o rosário da mãe na mão. O Hyoga num momento de pausa.',
    paragrafos: [
      'A pose sentada é rara entre as figuras de cavaleiros e mostra o lado mais calmo do personagem.',
      'A armadura azul metálica e o cabelo loiro ao vento são o destaque da pintura.',
    ],
    ficha: fichaEstimada('22 cm', '1/6'),
    inclui: incluiComum,
  },
  {
    slug: 'zenitsu-agatsuma',
    nome: 'Zenitsu Agatsuma',
    serie: 'Demon Slayer',
    midia: 'anime',
    perfil: { genero: 'masculino', tom: ['acao', 'fantasia'] },
    escultor: 'Tanuki Figures',
    fotos: fotos('zenitsu_tanuki', 8),
    badges: ['Novidade', 'Sob encomenda'],
    chamada:
      'De olhos fechados, a mão na espada e o raio dourado subindo atrás. O Zenitsu dormindo, que é quando ele luta de verdade.',
    paragrafos: [
      'O haori amarelo e laranja com o padrão de triângulos é o centro da pintura, e o raio translúcido sobe em curva até o alto.',
      'A base é um pedestal octogonal com acabamento dourado, e o rosto aparece em detalhe na foto de perto.',
    ],
    ficha: fichaLivre({ dimensoes: '200 × 203 × 373' }),
    inclui: incluiComum,
  },
  {
    slug: 'zenitsu-deus-do-trovao',
    nome: 'Zenitsu · Deus do Trovão',
    serie: 'Demon Slayer',
    midia: 'anime',
    perfil: { genero: 'masculino', tom: ['acao', 'fantasia'] },
    escultor: 'Kaidan3D',
    fotos: fotos('zenitsu_trovao', 5),
    badges: ['Novidade', 'Sob encomenda'],
    chamada:
      'Um dragão de fogo dourado e raios azuis por todos os lados. O Zenitsu na Sétima Forma, a técnica que ele criou sozinho.',
    paragrafos: [
      'O dragão laranja e dourado se enrola atrás da figura, cortado pelos raios azuis que saem em todas as direções.',
      'O Zenitsu fica agachado no centro, com a mão na espada, pronto para o golpe.',
    ],
    ficha: fichaLivre({ dimensoes: '330 × 360 × 360' }),
    inclui: incluiComum,
  },
  {
    slug: 'zenitsu-primeira-forma',
    nome: 'Zenitsu · Primeira Forma',
    serie: 'Demon Slayer',
    midia: 'anime',
    perfil: { genero: 'masculino', tom: ['acao', 'fantasia'] },
    escultor: 'Samiho Studios',
    fotos: fotos('zenitsu_samiho', 10),
    badges: ['Novidade', 'Sob encomenda'],
    chamada:
      'Agachado no ar sobre uma coluna de raio amarelo, o haori esvoaçando. O Zenitsu disparando o Relâmpago.',
    paragrafos: [
      'O raio translúcido sobe da base e sustenta a figura, que parece flutuar no meio do salto.',
      'Os raios na roupa são opcionais, e a base e as mãos podem ser montadas de jeitos diferentes.',
    ],
    ficha: fichaEstimada('30 cm'),
    inclui: incluiComum,
  },
  {
    slug: 'shanks-haki-do-rei',
    nome: 'Shanks · Haki do Rei',
    serie: 'One Piece',
    midia: 'anime',
    perfil: { genero: 'masculino', tom: ['acao', 'fantasia'] },
    escultor: 'Kaidan3D',
    fotos: fotos('shanks_haki', 6),
    badges: ['Novidade', 'Sob encomenda'],
    chamada:
      'De pé sobre o convés, a espada erguida e os raios vermelhos do Haki do Rei se espalhando em volta. O Ruivo soltando toda a pressão de um Imperador.',
    paragrafos: [
      'Os raios vermelhos e as nuvens de fumaça formam um anel largo ao redor da figura e tomam quase toda a peça.',
      'Na base, as tábuas do navio, as ondas azuis e as correntes completam o cenário.',
    ],
    ficha: fichaEstimada('40 cm', '1/6'),
    inclui: incluiComum,
  },
  {
    slug: 'giyu-respiracao-da-agua',
    nome: 'Giyu · Respiração da Água',
    serie: 'Demon Slayer',
    midia: 'anime',
    perfil: { genero: 'masculino', tom: ['acao', 'fantasia'] },
    escultor: 'Kaidan3D',
    fotos: fotos('giyu_kaidan', 5),
    badges: ['Novidade', 'Sob encomenda'],
    chamada:
      'Agachado no meio de uma onda que gira em volta dele, a espada pronta para o corte. O Hashira da Água em plena técnica.',
    paragrafos: [
      'A água translúcida em azul e branco forma um círculo completo e termina numa cabeça de dragão na base.',
      'O haori metade vermelho, metade estampado, e a máscara de raposa no chão de madeira são os detalhes da pintura.',
    ],
    ficha: fichaLivre({ dimensoes: '360 × 300 × 370' }),
    inclui: incluiComum,
  },
  {
    slug: 'giyu-tomioka',
    nome: 'Giyu Tomioka',
    serie: 'Demon Slayer',
    midia: 'anime',
    perfil: { genero: 'masculino', tom: ['acao', 'fantasia'] },
    escultor: 'myAnimate',
    fotos: fotos('giyu_myanimate', 5),
    badges: ['Novidade', 'Sob encomenda'],
    chamada:
      'De pé, sereno, segurando a espada na vertical enquanto a água sobe em espiral pela lâmina. O Giyu calmo antes do golpe.',
    paragrafos: [
      'O haori de duas metades, vermelho liso e o padrão geométrico verde e amarelo, é o destaque da pintura.',
      'A base é um bloco de pedra escura, com a água translúcida contornando as pernas.',
    ],
    ficha: fichaLivre({ escala: '1/8', altura: '250 mm' }),
    inclui: incluiComum,
  },
  {
    slug: 'ikki-de-fenix',
    nome: 'Ikki de Fênix',
    serie: 'Os Cavaleiros do Zodíaco',
    midia: 'anime',
    perfil: { genero: 'masculino', tom: ['acao', 'fantasia'] },
    escultor: 'Lucas Perez Studio',
    fotos: fotos('ikki_lucas', 10),
    badges: ['Novidade', 'Sob encomenda'],
    chamada:
      'Sentado numa rocha, com a armadura de Fênix e o olhar duro de sempre. O Ikki num momento de pausa, da mesma série do Hyoga sentado.',
    paragrafos: [
      'A armadura metálica em azul e prata e o elmo com as asas laranja são o destaque da pintura.',
      'As correntes e a cauda da armadura caem pelas costas até a rocha.',
    ],
    ficha: fichaEstimada('22 cm', '1/6'),
    inclui: incluiComum,
  },
  {
    slug: 'ikki-ave-fenix',
    nome: 'Ikki · Ave Fênix',
    serie: 'Os Cavaleiros do Zodíaco',
    midia: 'anime',
    perfil: { genero: 'masculino', tom: ['acao', 'fantasia'] },
    escultor: 'Tanuki Figures',
    fotos: fotos('ikki_tanuki', 5),
    badges: ['Novidade', 'Sob encomenda'],
    chamada:
      'De pé sobre a base em brasa, com a fênix de fogo abrindo as asas atrás dele. O golpe Ave Fênix tomando forma.',
    paragrafos: [
      'As chamas sobem da base e viram o pássaro, em laranja e amarelo, que dá a altura e o brilho da peça.',
      'A armadura clássica, em prata, dourado e vermelho, aparece por inteiro na frente do fogo.',
    ],
    ficha: fichaLivre({ dimensoes: '272 × 271 × 422' }),
    inclui: incluiComum,
  },
  {
    slug: 'inosuke-hashibira',
    nome: 'Inosuke Hashibira',
    serie: 'Demon Slayer',
    midia: 'anime',
    perfil: { genero: 'masculino', tom: ['acao', 'fantasia'] },
    escultor: 'Tanuki Figures',
    fotos: fotos('inosuke_tanuki', 10),
    badges: ['Novidade', 'Sob encomenda'],
    chamada:
      'De pé, com as duas espadas serrilhadas e o vento azul girando em volta. O Inosuke da Respiração da Fera.',
    paragrafos: [
      'A cabeça é intercambiável: com a máscara de javali ou com o rosto descoberto.',
      'A base é um pedestal octogonal de mármore escuro, com as nuvens brancas e o vento translúcido em volta das pernas.',
    ],
    ficha: fichaLivre({ dimensoes: '243 × 253 × 355', opcoes: 'Com a máscara de javali ou o rosto descoberto' }),
    inclui: incluiComum,
  },
  {
    slug: 'inosuke-santuario',
    nome: 'Inosuke · Santuário',
    serie: 'Demon Slayer',
    midia: 'anime',
    perfil: { genero: 'masculino', tom: ['acao', 'fantasia'] },
    escultor: 'Samiho Studios',
    fotos: fotos('inosuke_samiho', 9),
    badges: ['Novidade', 'Sob encomenda'],
    chamada:
      'Com um pé sobre a pedra e a espada no ombro, provocando quem estiver na frente. O Inosuke no alto de um pequeno santuário na montanha.',
    paragrafos: [
      'A base é uma pedra com musgo, raízes e um santuário de madeira, com um lago azul no pé.',
      'A máscara tem duas versões de olhos, e a pintura do corpo musculoso contrasta com a calça roxa.',
    ],
    ficha: fichaLivre({ escala: '1/6', dimensoes: '220 × 185 × 310' }),
    inclui: incluiComum,
  },
  {
    slug: 'itachi-corvos',
    nome: 'Itachi · Corvos',
    serie: 'Naruto Shippuden',
    midia: 'anime',
    perfil: { genero: 'masculino', tom: ['acao', 'terror'] },
    escultor: 'Tanuki Figures',
    fotos: fotos('itachi_tanuki', 7),
    badges: ['Novidade', 'Sob encomenda'],
    chamada:
      'De capa da Akatsuki, com o braço estendido e um bando de corvos saindo da mão. O Itachi no meio de um genjutsu.',
    paragrafos: [
      'Os corvos sobem pela lateral e se espalham acima da cabeça, dando movimento à peça.',
      'A base são ruínas de pedra quebrada, com uma marca vermelha no chão.',
    ],
    ficha: fichaLivre({ dimensoes: '232 × 186 × 352' }),
    inclui: incluiComum,
  },
  {
    slug: 'itachi-uchiha',
    nome: 'Itachi Uchiha',
    serie: 'Naruto Shippuden',
    midia: 'anime',
    perfil: { genero: 'masculino', tom: ['acao', 'terror'] },
    escultor: 'myAnimate',
    fotos: fotos('itachi_myanimate', 7),
    badges: ['Novidade', 'Sob encomenda'],
    chamada:
      'Capa da Akatsuki, Sharingan ativo e um corvo pousado na mão. O Itachi sobre os destroços, com a máscara da ANBU no chão.',
    paragrafos: [
      'A base de pedra traz a máscara de raposa da ANBU, uma placa com o kanji de raposa e uma porta de madeira quebrada.',
      'Vem com a cabeça alternativa de chapéu de palha da Akatsuki.',
    ],
    ficha: fichaLivre({ escala: '1/8', altura: '235 mm', opcoes: 'Cabeça com ou sem o chapéu de palha' }),
    inclui: incluiComum,
  },
  {
    slug: 'itachi-amaterasu',
    nome: 'Itachi · Amaterasu',
    serie: 'Naruto Shippuden',
    midia: 'anime',
    perfil: { genero: 'masculino', tom: ['acao', 'terror'] },
    escultor: 'Samiho Studios',
    fotos: fotos('itachi_samiho', 10),
    badges: ['Novidade', 'Sob encomenda'],
    chamada:
      'De pé sobre uma mão gigante, com a capa da Akatsuki e as chamas da Amaterasu em volta. O Itachi estendendo a mão para quem está à frente.',
    paragrafos: [
      'A mão aberta serve de base, com as chamas laranja translúcidas e um corvo pousado entre os dedos.',
      'Os detalhes da capa, das nuvens vermelhas e da tela no peito aparecem bem nas fotos de perto.',
    ],
    ficha: fichaLivre({ escala: '1/6', dimensoes: '220 × 200 × 295' }),
    inclui: incluiComum,
  },
  {
    slug: 'kakashi-hatake',
    nome: 'Kakashi Hatake',
    serie: 'Naruto Shippuden',
    midia: 'anime',
    perfil: { genero: 'masculino', tom: ['cotidiano', 'acao'] },
    escultor: 'myAnimate',
    fotos: fotos('kakashi_myanimate', 8),
    badges: ['Novidade', 'Sob encomenda'],
    chamada:
      'Sentado num tronco de treino, lendo o Icha Icha, com o Pakkun dormindo no chão. O Kakashi no seu momento favorito.',
    paragrafos: [
      'A base de grama traz o tronco amarrado do campo de treino, um despertador e a fumaça subindo ao lado.',
      'Vem com a mão alternativa apoiada no rosto.',
    ],
    ficha: fichaLivre({ escala: '1/8', altura: '190 mm', opcoes: 'Mão no livro ou apoiada no rosto' }),
    inclui: incluiComum,
  },
  {
    slug: 'kakashi-vs-zabuza',
    nome: 'Kakashi vs Zabuza',
    serie: 'Naruto Shippuden',
    midia: 'anime',
    perfil: { genero: 'masculino', tom: ['acao', 'fantasia'] },
    escultor: 'Samiho Studios',
    fotos: fotos('kakashi_zabuza', 8),
    badges: ['Novidade', 'Sob encomenda'],
    chamada:
      'Os dois de costas um para o outro, fazendo o mesmo selo, enquanto o dragão de água sobe entre eles. A luta da ponte, no primeiro arco do anime.',
    paragrafos: [
      'O dragão de água translúcido é a peça central e dá a altura do diorama.',
      'A base redonda dourada traz o nome dos dois, e a espada do Zabuza fica cravada ao lado.',
    ],
    ficha: fichaLivre({ dimensoes: '242 × 225 × 390' }),
    inclui: incluiComum,
  },
  {
    slug: 'kakashi-susanoo',
    nome: 'Kakashi · Susanoo',
    serie: 'Naruto Shippuden',
    midia: 'anime',
    perfil: { genero: 'masculino', tom: ['acao', 'fantasia'] },
    escultor: 'Samiho Studios',
    fotos: fotos('kakashi_susanoo', 8),
    badges: ['Novidade', 'Sob encomenda'],
    chamada:
      'Saltando com o Raikiri na mão, o Kakashi do Mangekyo Sharingan e o Susanoo azul se erguendo atrás. Da luta contra o Kaguya.',
    paragrafos: [
      'O raio sai da mão em fios prateados, e o Susanoo translúcido ocupa o lado de baixo da peça.',
      'A base é um terreno de pedra laranja, com destroços e detalhes da batalha.',
    ],
    ficha: fichaLivre({ escala: '1/8' }),
    inclui: incluiComum,
  },
  {
    slug: 'luffy-nika',
    nome: 'Luffy · Nika',
    serie: 'One Piece',
    midia: 'anime',
    perfil: { genero: 'masculino', tom: ['acao', 'fantasia'] },
    escultor: 'Samiho Studios',
    fotos: fotos('luffy_nika', 9),
    badges: ['Novidade', 'Sob encomenda'],
    chamada:
      'Rindo no meio do salto, com as roupas brancas virando nuvem e um raio azul atrás. O Luffy no Gear 5, como o deus Nika.',
    paragrafos: [
      'A figura parece solta no ar: a fumaça branca e lilás sobe da base e sustenta tudo.',
      'O punho vermelho de Haki, o chapéu de palha nas costas e o sorriso largo são os destaques de perto.',
    ],
    ficha: fichaLivre({ dimensoes: '183 × 174 × 290' }),
    inclui: incluiComum,
  },
  {
    slug: 'sukuna-corpo-do-megumi',
    nome: 'Sukuna · Corpo do Megumi',
    serie: 'Jujutsu Kaisen',
    midia: 'anime',
    perfil: { genero: 'masculino', tom: ['acao', 'terror'] },
    escultor: 'Kaidan3D',
    fotos: fotos('sukuna_megumi', 6),
    badges: ['Novidade', 'Sob encomenda'],
    chamada:
      'O Sukuna no corpo do Megumi, de quimono branco, com as chamas vermelhas nas mãos e os cortes no ar em volta. Da luta de Shinjuku.',
    paragrafos: [
      'É o par do Gojo da mesma luta: as duas peças são vendidas separadas e, lado a lado, formam a cena (duas das fotos mostram as duas juntas).',
      'Os cortes vermelhos translúcidos e os destroços em volta dão o movimento da peça.',
    ],
    ficha: fichaLivre({ escala: '1/7', dimensoes: '250 × 320 × 320' }),
    inclui: incluiComum,
  },
  {
    slug: 'gojo-roupa-do-toji',
    nome: 'Gojo · Roupa do Toji',
    serie: 'Jujutsu Kaisen',
    midia: 'anime',
    perfil: { genero: 'masculino', tom: ['acao', 'fantasia'] },
    escultor: 'Kaidan3D',
    fotos: fotos('gojo_toji', 6),
    badges: ['Novidade', 'Sob encomenda'],
    chamada:
      'Sem venda nos olhos, com a camisa preta e a calça branca, o Gojo carregando o azul nas duas mãos. Da luta de Shinjuku contra o Sukuna.',
    paragrafos: [
      'É o par do Sukuna no corpo do Megumi: as duas peças são vendidas separadas e, lado a lado, formam a cena (duas das fotos mostram as duas juntas).',
      'As fotos mostram duas versões: com o azul nas mãos ou ferido, cercado pelos cortes vermelhos.',
    ],
    ficha: fichaEstimada('32 cm', '1/7'),
    inclui: incluiComum,
  },
  {
    slug: 'satoru-gojo',
    nome: 'Satoru Gojo',
    serie: 'Jujutsu Kaisen',
    midia: 'anime',
    perfil: { genero: 'masculino', tom: ['acao', 'fantasia'] },
    escultor: 'Tanuki Figures',
    fotos: fotos('gojo_tanuki', 6),
    badges: ['Novidade', 'Sob encomenda'],
    chamada:
      'De uniforme, fazendo o selo com os dedos sobre uma onda de energia roxa. O Gojo abrindo a Expansão de Domínio.',
    paragrafos: [
      'A cabeça é intercambiável: com a venda nos olhos ou com os óculos redondos escuros.',
      'A energia roxa e azul sobe da base de pedra em espiral e envolve as pernas.',
    ],
    ficha: fichaLivre({ dimensoes: '231 × 245 × 393', opcoes: 'Com a venda ou com os óculos' }),
    inclui: incluiComum,
  },
  {
    slug: 'gojo-vazio-roxo',
    nome: 'Gojo · Vazio Roxo',
    serie: 'Jujutsu Kaisen',
    midia: 'anime',
    perfil: { genero: 'masculino', tom: ['acao', 'fantasia'] },
    escultor: 'Samiho Studios',
    fotos: fotos('gojo_samiho', 7),
    badges: ['Novidade', 'Sob encomenda'],
    chamada:
      'Com a roupa clara de batalha esvoaçando e as mãos preparando a técnica roxa. O Gojo sem a venda, de olhos azuis abertos.',
    paragrafos: [
      'A base é um bloco de pedra flutuante com um olho gigante e crânios na frente.',
      'A energia roxa translúcida sobe pelas costas e envolve a figura.',
    ],
    ficha: fichaLivre({ escala: '1/6', dimensoes: '240 × 235 × 420' }),
    inclui: incluiComum,
  },
  {
    slug: 'shun-de-andromeda',
    nome: 'Shun de Andrômeda',
    serie: 'Os Cavaleiros do Zodíaco',
    midia: 'anime',
    perfil: { genero: 'masculino', tom: ['acao', 'fantasia'] },
    escultor: 'Lucas Perez Studio',
    fotos: fotos('shun_lucas', 9),
    badges: ['Novidade', 'Sob encomenda'],
    chamada:
      'Sentado numa rocha, com a armadura de Andrômeda e as correntes caídas no colo. O Shun num momento de pausa, da mesma série do Hyoga e do Ikki sentados.',
    paragrafos: [
      'A armadura rosa metálica e o cabelo verde são o destaque da pintura.',
      'As correntes descem dos braços e se enrolam na rocha.',
    ],
    ficha: fichaEstimada('22 cm', '1/6'),
    inclui: incluiComum,
  },
  {
    slug: 'uryu-ishida',
    nome: 'Uryu Ishida · Vollständig',
    serie: 'Bleach',
    midia: 'anime',
    perfil: { genero: 'masculino', tom: ['acao', 'fantasia'] },
    escultor: 'Kaidan3D',
    fotos: fotos('uryu_kaidan', 6),
    badges: ['Novidade', 'Sob encomenda'],
    chamada:
      'De uniforme Quincy branco, puxando a corda do arco de energia azul, com as asas do Vollständig abertas. O Uryu da Guerra Sangrenta de Mil Anos.',
    paragrafos: [
      'O arco e as asas translúcidas em azul claro ocupam o alto da peça e dão a altura.',
      'Na base, as lâminas brancas giram em volta dos pés sobre a pedra.',
    ],
    ficha: fichaLivre({ escala: '1/6', dimensoes: '370 × 290 × 430' }),
    inclui: incluiComum,
  },
]


export function acharPeca(slug: string | undefined) {
  return pecas.find((p) => p.slug === slug)
}

/**
 * Ordena o catálogo por afinidade com a peça aberta, para o "Outras peças" no
 * fim da página dela.
 *
 * Antes isto era `pecas.filter(...).slice(0, 3)`, ou seja, os três primeiros
 * do array menos a peça atual -- e como Madara, Link e Young Link ocupam as
 * três primeiras posições, eram eles em todas as páginas do site.
 *
 * Os pesos dizem no que a gente acredita, nesta ordem:
 *
 * - A **série** ganha de tudo. Quem abriu o Link quer o Young Link, e quem
 *   abriu o Roy quer o Roy Ferido. É o único sinal que o cliente enxerga
 *   sozinho, então nenhum outro pode passar na frente dele.
 * - O **gênero do personagem** vem depois, e é o que faltava: quem abriu uma
 *   personagem feminina vê outras femininas.
 * - O **tom** existe para o gênero não bastar. Só com gênero, a Aerith
 *   sugeriria o Titã Fêmea -- ambas femininas, mas uma é flor e a outra é
 *   horror corporal.
 * - O **escultor** é o desempate de quem coleciona por artista, não por obra.
 *
 * Nada é filtro: a lista inteira é ordenada e cortada no fim, então sempre
 * saem três, mesmo numa peça sem nenhuma parecida.
 */
export function relacionadas(peca: Peca, quantas = 3): Peca[] {
  const ponto = (c: Peca) => {
    let n = 0
    if (c.serie === peca.serie) n += 100
    if (c.perfil.genero === peca.perfil.genero) n += 40
    // A ordem do `tom` conta: bater no tom principal das duas vale mais que
    // bater no secundário. Sem isso o Xenomorph (terror, scifi) empatava com
    // dez peças de uma vez e o desempate cego trazia a Gwen Stacy para a
    // página do Alien.
    for (const t of c.perfil.tom) {
      const i = peca.perfil.tom.indexOf(t)
      if (i >= 0) n += 20 - 5 * (i + c.perfil.tom.indexOf(t))
    }
    if (c.escultor && c.escultor === peca.escultor) n += 10
    return n
  }

  // Desempate estável, mas que varia de página para página: depende do par de
  // slugs, não da posição no array. Sem isto as peças empatadas sairiam de
  // novo na ordem do catálogo, que é o bug de hoje um degrau abaixo. Ser
  // determinístico importa porque a mesma página tem de render igual duas
  // vezes seguidas -- nada de sugestão trocando sozinha na tela.
  const mistura = (c: Peca) =>
    [...(peca.slug + c.slug)].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) % 9973, 7)

  return pecas
    .filter((c) => c.slug !== peca.slug)
    .sort((a, b) => ponto(b) - ponto(a) || mistura(a) - mistura(b))
    .slice(0, quantas)
}

export type Destaque = {
  eyebrow: string
  titulo: string
  /** Segunda linha do nome. Personagem de nome único fica só com a primeira. */
  subtitulo?: string
  texto: string
  foto: Foto
  slug: string
}

/**
 * Monta o destaque a partir da peça, para nome de série e foto de capa não
 * viverem duplicados aqui e na lista.
 */
function destaque(slug: string, titulo: string, subtitulo: string | undefined, texto: string): Destaque {
  const peca = acharPeca(slug)
  if (!peca) throw new Error(`destaque: não existe peça com slug ${slug}`)
  return {
    eyebrow: `${peca.serie} · Peça em destaque`,
    titulo,
    subtitulo,
    texto,
    foto: peca.fotos[0],
    slug,
  }
}

export const destaques: Destaque[] = [
  destaque(
    'sukuna',
    'Ryomen',
    'Sukuna',
    'O Rei das Maldições no alto de uma pilha de crânios, com as chamas subindo entre os ossos. São 330 mm em escala 1/8, com 40 peças de montagem.',
  ),
  destaque(
    'frieren',
    'Frieren',
    undefined,
    'A maga elfa em manto claro, com o cajado desenhando um arco atrás do corpo. Coroa de flores e círculo atrás da cabeça são opcionais.',
  ),
  destaque(
    'madara-uchiha',
    'Madara',
    'Uchiha',
    'De pé sobre a rocha, gunbai às costas e a foice traçando um arco largo, com as lâminas de chakra abertas atrás dele.',
  ),
  destaque(
    'roy-mustang',
    'Roy',
    'Mustang',
    'O Alquimista de Chamas no instante do estalo: o círculo aceso no chão e o fogo levantando o casaco.',
  ),
]
export const duracaoDestaque = 7000
/** Foto que ilustra a seção "Sobre". */
export const fotoSobre = pecas[0].fotos[1]

export const comparador = {
  cru: '/fotos/comparador/sukuna-resina.webp',
  pintado: '/fotos/comparador/sukuna-pintado.webp',
}

export const collections = [
  { title: 'Anime & Mangá', caption: 'Coleção', blurb: 'Os personagens que você acompanhou capítulo a capítulo.' },
  { title: 'Games & RPG', caption: 'Coleção', blurb: 'Heróis de console e mesa, do pixel à resina.' },
  { title: 'Sob Medida', caption: 'Coleção', blurb: 'Seu personagem, sua pose, sua paleta. A gente esculpe junto.' },
]

export const differentials = [
  { title: 'Impressão em Resina', text: 'Creality Halot Mage 8K com resina JAYO: é o que reproduz o corte do escultor, detalhe por detalhe.' },
  { title: 'Pintura à Mão', text: 'Pincel, camada por camada. Cor, sombra, luz e detalhe entram um a um — nenhuma peça sai igual à outra.' },
  { title: 'Peça por Peça', text: 'Cada figure é produzida individualmente, do fatiamento do modelo até a embalagem.' },
  { title: 'Direto com Quem Faz', text: 'Operação independente em São Paulo, conduzida pelo próprio criador.' },
]

export const equipment = [
  { brand: 'impressora', model: 'Halot Mage 8K', text: 'A impressora de resina onde a peça nasce. É ela que reproduz o corte do escultor.' },
  { brand: 'resina', model: 'jayo', text: 'A resina usada em tudo que sai daqui.' },
  { brand: 'lavagem e cura', model: 'anycubic', text: 'Lava e cura a peça logo depois da impressão, antes de qualquer preparação de superfície.' },
  { brand: 'pintura', model: '100% artesanal a mão', text: 'Não existe pintura automatizada aqui. Cor, sombra, luz e detalhe entram à mão, um de cada vez.' },
]

export const faq = [
  {
    q: 'Quanto tempo leva para ficar pronta?',
    a: 'Depende do tamanho e da complexidade. Cada peça passa por impressão, lavagem, cura, remoção de suportes, preparação de superfície, primer, pintura à mão, verniz e montagem — e a pintura é a etapa que mais varia. O prazo sai junto do orçamento.',
  },
  {
    q: 'Dá para pedir um personagem que não está no site?',
    a: 'Dá. Manda o personagem no WhatsApp e a gente verifica se existe modelo disponível. Também aceitamos referência de pose e paleta.',
  },
  {
    q: 'A pintura é feita à mão mesmo?',
    a: 'É. Não existe processo automatizado de pintura aqui: cada peça é trabalhada individualmente, com pincel, aplicando cor, sombra, luz e detalhe. É por isso que nenhuma sai idêntica à outra.',
  },
  {
    q: 'O que eu recebo, exatamente?',
    a: 'Uma peça física pintada à mão e envernizada, pronta para exposição e coleção — e não uma impressão 3D recém-tirada da máquina.',
  },
  {
    q: 'A peça chega montada?',
    a: 'Não. Ela vai em partes, para encaixe ou colagem quando for preciso. As esculturas são divididas em muitas peças justamente para caber na impressora, e algumas passam de trinta.',
  },
  {
    q: 'As fotos são da peça que eu vou receber?',
    a: 'Não. As imagens do site são a arte de divulgação de quem esculpiu cada modelo. A sua é impressa e pintada aqui, uma de cada vez — então existe variação natural entre uma peça e outra.',
  },
  {
    q: 'Posso pedir uma pintura diferente da foto?',
    a: 'Pode. Manda a referência no WhatsApp junto do pedido: como a pintura é feita à mão, peça por peça, dá para ajustar paleta e acabamento.',
  },
  {
    q: 'Qual é o tamanho das peças?',
    a: 'Varia. A ficha de cada peça traz escala e dimensões: a maior parte é escala 1/8, entre 18 e 35 cm de altura. Fora da régua ficam o Xenomorph, em 1/10, e o Titã Fêmea, em 1/60 — em escala de figura humana ele não caberia numa estante.',
  },
  {
    q: 'Como funcionam pagamento e envio?',
    a: 'Combinamos por mensagem, junto do orçamento. A produção fica em São Paulo.',
  },
]

export const whatsappUrl = 'https://wa.me/5511978391110'
export const instagramUrl = 'https://www.instagram.com/narakaitolab/'

/** Link de WhatsApp já com a peça escrita na mensagem. */
export function whatsappPeca(nome: string) {
  const texto = `Olá! Tenho interesse na peça ${nome}. Pode me passar o orçamento?`
  return `${whatsappUrl}?text=${encodeURIComponent(texto)}`
}
