/**
 * Palavras que levam às peças de uma série mesmo sem estar no nome dela:
 * outros personagens, nomes alternativos da obra, lugares e termos marcantes.
 *
 * É o que faz buscar "sasuke" mostrar o Madara: o Sasuke não está no site,
 * mas é de Naruto, e quem procura por ele provavelmente gosta da obra. A
 * página avisa quando o resultado veio daqui e não do nome da peça.
 *
 * A chave é a `serie` exatamente como está na peça. Série nova no catálogo?
 * Acrescente uma linha aqui com os personagens mais conhecidos dela. Sem
 * acento não faz diferença: a busca ignora acento e maiúscula.
 */
export const palavrasRelacionadas: Record<string, string[]> = {
  'Naruto Shippuden': [
    'naruto', 'sasuke', 'sakura', 'kakashi', 'itachi', 'obito', 'hashirama', 'tobirama', 'minato',
    'jiraiya', 'tsunade', 'orochimaru', 'gaara', 'hinata', 'pain', 'nagato', 'akatsuki', 'uchiha',
    'boruto', 'kurama', 'sharingan', 'hokage', 'konoha', 'shinobi', 'ninja',
    'zabuza', 'haku', 'kisame', 'pakkun', 'anbu', 'susanoo', 'amaterasu', 'raikiri', 'chidori',
  ],
  'One Piece': [
    'luffy', 'zoro', 'nami', 'sanji', 'usopp', 'chopper', 'robin', 'franky', 'brook', 'jinbe',
    'shanks', 'ace', 'sabo', 'law', 'kaido', 'big mom', 'barba negra', 'blackbeard', 'mihawk',
    'buggy', 'hancock', 'yamato', 'kid', 'garp', 'roger', 'whitebeard', 'barba branca', 'chapeu de palha',
    'mugiwara', 'wano', 'egghead', 'elbaph', 'gear', 'nika', 'yonko', 'imperador', 'haki',
  ],
  'Jujutsu Kaisen': [
    'jjk', 'gojo', 'yuji', 'itadori', 'megumi', 'fushiguro', 'nobara', 'kugisaki', 'geto', 'toji',
    'maki', 'panda', 'yuta', 'mahito', 'jogo', 'nanami', 'todo', 'sukuna', 'satoru',
    'mahoraga', 'shinjuku', 'expansao de dominio',
  ],
  'Bleach': [
    'ichigo', 'kurosaki', 'rukia', 'orihime', 'chad', 'uryu', 'ishida', 'renji', 'byakuya', 'kenpachi',
    'aizen', 'ulquiorra', 'grimmjow', 'urahara', 'yoruichi', 'toshiro', 'hitsugaya', 'zangetsu', 'hollow',
    'shinigami', 'bankai', 'espada', 'arrancar', 'vasto lorde', 'mugetsu', 'quincy', 'vollstandig',
  ],
  'Boruto: Naruto Next Generations': ['boruto', 'naruto', 'kurama', 'baryon', 'sasuke', 'kawaki', 'himawari', 'hokage', 'ninja'],
  'Demon Slayer': [
    'kimetsu no yaiba', 'tanjiro', 'nezuko', 'zenitsu', 'inosuke', 'rengoku', 'giyu', 'shinobu', 'muzan',
    'akaza', 'tengen', 'mitsuri', 'muichiro', 'hashira', 'oni', 'demonio', 'cacador de demonios',
    'tomioka', 'hashibira', 'agatsuma', 'kamado', 'javali',
  ],
  'Inuyasha': ['kagome', 'sesshomaru', 'miroku', 'sango', 'shippo', 'kikyo', 'naraku', 'tessaiga', 'yokai', 'youkai'],
  'Os Cavaleiros do Zodíaco': [
    'saint seiya', 'cdz', 'seiya', 'pegaso', 'pegasus', 'shiryu', 'hyoga', 'shun', 'ikki', 'saori', 'atena',
    'athena', 'cavaleiro de ouro', 'armadura', 'cloth', 'santuario', 'fenix', 'phoenix', 'andromeda',
    'cisne', 'dragao',
  ],
  'Yu Yu Hakusho': ['yusuke', 'urameshi', 'kuwabara', 'kurama', 'hiei', 'genkai', 'botan', 'koenma', 'toguro', 'leigan', 'reigun'],
  'Persona 3 Reload': ['persona', 'p3', 'p3r', 'makoto', 'yuki', 'protagonista', 'sees', 'yukari', 'mitsuru', 'aigis', 'akihiko', 'junpei', 'atlus', 'evoker', 'aegis', 'androide'],
  'Fullmetal Alchemist': [
    'fma', 'brotherhood', 'edward', 'elric', 'alphonse', 'riza', 'hawkeye', 'scar', 'hughes',
    'envy', 'greed', 'gluttony', 'pride', 'wrath', 'sloth', 'homunculo', 'armstrong', 'alquimista',
  ],
  'Witch Hat Atelier': ['ateliê de chapéus de bruxa', 'tongari boushi', 'coco', 'agott', 'tetia', 'richeh', 'bruxa'],
  'Frieren e a Jornada para o Além': [
    'sousou no frieren', 'fern', 'stark', 'himmel', 'heiter', 'eisen', 'serie', 'flamme', 'ubel', 'aura', 'elfa',
  ],
  'Tokyo Ghoul': ['kaneki', 'touka', 'rize', 'jason', 'arima', 'juuzou', 'hide', 'ghoul', 'kagune'],
  'Berserk': ['guts', 'casca', 'griffith', 'femto', 'zodd', 'serpico', 'schierke', 'farnese', 'puck', 'bando do falcao', 'band of the hawk'],
  'Claymore': ['clare', 'teresa', 'priscilla', 'raki', 'galatea', 'miria'],
  'Attack on Titan': [
    'shingeki no kyojin', 'snk', 'aot', 'eren', 'mikasa', 'armin', 'levi', 'erwin', 'hange', 'reiner',
    'annie', 'zeke', 'historia', 'titan', 'tita',
  ],
  'Higurashi When They Cry': ['higurashi no naku koro ni', 'rena', 'keiichi', 'mion', 'shion', 'rika', 'satoko', 'hinamizawa'],
  'Steins;Gate': ['okabe', 'okarin', 'kurisu', 'makise', 'mayuri', 'daru', 'suzuha'],
  'Os Diários do Boticário': ['kusuriya no hitorigoto', 'apothecary diaries', 'maomao', 'jinshi', 'gaoshun', 'boticario'],
  'Avatar · A Lenda de Aang': ['aang', 'katara', 'sokka', 'zuko', 'toph', 'iroh', 'azula', 'appa', 'korra', 'last airbender'],
  'Cyberpunk: Edgerunners 2': ['edgerunners', 'david', 'lucy', 'rebecca', 'maine', 'cyberpunk', 'night city'],

  'The Legend of Zelda': ['zelda', 'link', 'ganon', 'ganondorf', 'navi', 'epona', 'hyrule', 'ocarina', 'majora', 'breath of the wild', 'tears of the kingdom', 'nintendo'],
  'Resident Evil': ['leon', 'claire', 'chris', 'jill', 'ada wong', 'wesker', 'nemesis', 'tyrant', 'lady dimitrescu', 'umbrella', 'biohazard', 'raccoon city'],
  'Bloodborne': ['hunter', 'cacador', 'gehrman', 'yharnam', 'boneca', 'doll', 'ludwig', 'fromsoftware', 'souls'],
  'Clair Obscur · Expedition 33': ['expedition 33', 'expedicao 33', 'gustave', 'maelle', 'lune', 'sciel', 'monoco', 'paintress'],
  'Death Stranding': ['sam', 'norman reedus', 'bb', 'higgs', 'fragile', 'kojima'],
  'Final Fantasy VII': ['ff7', 'ffvii', 'cloud', 'tifa', 'sephiroth', 'barret', 'yuffie', 'vincent', 'zack', 'midgar', 'final fantasy'],
  'Cyberpunk 2077': ['cyberpunk', 'johnny silverhand', 'keanu', 'judy', 'panam', 'night city', 'netrunner'],
  'Cyberpunk 2077 · Phantom Liberty': ['cyberpunk', 'phantom liberty', 'songbird', 'reed', 'dogtown', 'night city'],
  'World of Warcraft': ['wow', 'warcraft', 'alexstrasza', 'sylvanas', 'thrall', 'arthas', 'lich king', 'jaina', 'illidan', 'dragao', 'azeroth', 'blizzard'],
  'StarCraft': ['kerrigan', 'raynor', 'nova', 'zerg', 'protoss', 'terran', 'blizzard'],
  'Overwatch': ['dva', 'tracer', 'widowmaker', 'mercy', 'genji', 'hanzo', 'reaper', 'kiriko', 'blizzard'],
  'Onimusha: Way of the Sword': ['onimusha', 'musashi', 'samurai', 'capcom'],
  'Lineage II': ['lineage', 'elfa', 'mmorpg'],
  'Genshin Impact': ['genshin', 'columbina', 'raiden', 'zhongli', 'venti', 'hu tao', 'furina', 'nahida', 'fatui', 'teyvat', 'mihoyo', 'hoyoverse'],
  'Dragon Age: Origins': ['dragon age', 'morrigan', 'alistair', 'leliana', 'bioware'],
  'Devil May Cry': ['dmc', 'dante', 'vergil', 'nero', 'trish', 'lady', 'capcom'],
  'Marvel Rivals': [
    'malice', 'mulher invisivel', 'invisible woman', 'sue storm', 'susan storm', 'quarteto fantastico',
    'fantastic four', 'senhor fantastico', 'mister fantastic', 'tocha humana', 'coisa', 'marvel',
    'homem de ferro', 'iron man', 'capitao america', 'thor', 'hulk', 'loki', 'hela', 'venom', 'magneto',
    'wolverine', 'tempestade', 'storm', 'psylocke', 'magik', 'luna snow', 'doutor estranho', 'doctor strange',
    'groot', 'rocket', 'star-lord', 'senhor das estrelas', 'pantera negra', 'black panther', 'viuva negra',
    'black widow', 'feiticeira escarlate', 'scarlet witch', 'jeff', 'netease',
  ],
  'The Blood of Dawnwalker': ['dawnwalker', 'coen', 'vampiro'],

  'Marvel · Aranhaverso': ['homem-aranha', 'homem aranha', 'spider-man', 'spiderman', 'miles morales', 'spider-gwen', 'gwen', 'peter parker', 'aranhaverso', 'spider-verse', 'marvel'],
  'DC Comics': ['mulher-maravilha', 'wonder woman', 'diana', 'batman', 'superman', 'coringa', 'joker', 'arlequina', 'liga da justica', 'dc'],
  'Alien': ['xenomorfo', 'xenomorph', 'ripley', 'facehugger', 'nostromo', 'aliens', 'romulus', 'predador'],
  'Predador': ['predator', 'yautja', 'alien vs predador', 'avp'],
  'Inspirada em Harry Potter': ['harry potter', 'hogwarts', 'bruxa', 'bruxo', 'hermione', 'voldemort', 'dumbledore'],
  'Unbreadable · Webcomic': ['webcomic', 'unbreadable'],

  'Folclore japonês': ['jorogumo', 'yokai', 'youkai', 'aranha', 'japao', 'mitologia'],
}
