/**
 * Builds the big word dictionaries from `lib-pqWords.json` (categories, difficulty)
 * and English Wiktionary translation tables (one word per language). Run by hand:
 * it is the only data script besides `fonts:cjk` that touches the network, and
 * `bun run build` never runs it. Outputs `dictionaries/<lang>.json` plus the small
 * offline core pack in `src/data/words/<lang>.ts`.
 */

import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const root = join(import.meta.dir, '..');
const cacheDir = join(root, 'node_modules', '.cache', 'pqgb-dictionary');
const dictionaryDir = join(root, 'dictionaries');
const coreDir = join(root, 'src', 'data', 'words');

const TIERS = ['core', 'easy', 'medium', 'hard', 'hardcore'] as const;
type Tier = (typeof TIERS)[number];

interface Lang {
  code: string;
  name: string;
  wiki: string;
  native: boolean;
}

const LANGS: Lang[] = [
  { code: 'nl', name: 'Nederlands', wiki: 'Dutch', native: false },
  { code: 'de', name: 'Deutsch', wiki: 'German', native: false },
  { code: 'es', name: 'Español', wiki: 'Spanish', native: false },
  { code: 'fr', name: 'Français', wiki: 'French', native: false },
  { code: 'pt', name: 'Português', wiki: 'Portuguese', native: false },
  { code: 'it', name: 'Italiano', wiki: 'Italian', native: false },
  { code: 'id', name: 'Bahasa Indonesia', wiki: 'Indonesian', native: false },
  { code: 'tr', name: 'Türkçe', wiki: 'Turkish', native: false },
  { code: 'vi', name: 'Tiếng Việt', wiki: 'Vietnamese', native: false },
  { code: 'pl', name: 'Polski', wiki: 'Polish', native: false },
  { code: 'ja', name: '日本語', wiki: 'Japanese', native: true },
  { code: 'zh', name: '简体中文', wiki: 'Chinese', native: true },
  { code: 'ko', name: '한국어', wiki: 'Korean', native: true },
];

/** The English label for every theme; unknown themes fall back to their last path part. */
const THEMES: Record<string, string> = {
  'nouns/anatomy': 'Anatomy',
  'nouns/animals': 'Animals',
  'nouns/clothes': 'Clothing',
  'nouns/creative': 'Creative',
  'nouns/digital': 'Digital',
  'nouns/food': 'Food',
  'nouns/general': 'General',
  'nouns/items': 'Items',
  'nouns/music': 'Music',
  'nouns/nature': 'Nature',
  'nouns/occupations': 'Jobs',
  'nouns/people': 'People',
  'nouns/places': 'Places',
  'nouns/shapes': 'Shapes',
  'nouns/sports': 'Sports',
  'nouns/business': 'Business',
  'nouns/science': 'Science',
  'nouns/military': 'Military',
  'nouns/travel': 'Travel',
  'nouns/vehicles': 'Vehicles',
  'nouns/time': 'Time',
  'nouns/colors': 'Colours',
  'nouns/events': 'Events',
  'geography/cities': 'Cities',
  'geography/countries': 'Countries',
  'geography/locations': 'Locations',
  'geography/planets': 'Planets',
  'geography/continents': 'Continents',
  names: 'Names',
};

/**
 * Category names are labels, not dictionary headwords: translating "general" as a
 * noun gives the military rank, and "creative" gives an adjective. These are written
 * once per language, in the same order as `THEMES` above.
 */
const THEME_LABELS: Record<string, Record<string, string>> = {
  nl: {
    'nouns/anatomy': 'Anatomie',
    'nouns/animals': 'Dieren',
    'nouns/clothes': 'Kleding',
    'nouns/creative': 'Creatief',
    'nouns/digital': 'Digitaal',
    'nouns/food': 'Voedsel',
    'nouns/general': 'Algemeen',
    'nouns/items': 'Voorwerpen',
    'nouns/music': 'Muziek',
    'nouns/nature': 'Natuur',
    'nouns/occupations': 'Beroepen',
    'nouns/people': 'Mensen',
    'nouns/places': 'Plaatsen',
    'nouns/shapes': 'Vormen',
    'nouns/sports': 'Sport',
    'nouns/business': 'Bedrijfsleven',
    'nouns/science': 'Wetenschap',
    'nouns/military': 'Militair',
    'nouns/travel': 'Reizen',
    'nouns/vehicles': 'Voertuigen',
    'nouns/time': 'Tijd',
    'nouns/colors': 'Kleuren',
    'nouns/events': 'Evenementen',
    'geography/cities': 'Steden',
    'geography/countries': 'Landen',
    'geography/locations': 'Locaties',
    'geography/planets': 'Planeten',
    'geography/continents': 'Continenten',
    names: 'Namen',
  },
  de: {
    'nouns/anatomy': 'Anatomie',
    'nouns/animals': 'Tiere',
    'nouns/clothes': 'Kleidung',
    'nouns/creative': 'Kreativ',
    'nouns/digital': 'Digital',
    'nouns/food': 'Essen',
    'nouns/general': 'Allgemein',
    'nouns/items': 'Gegenstände',
    'nouns/music': 'Musik',
    'nouns/nature': 'Natur',
    'nouns/occupations': 'Berufe',
    'nouns/people': 'Menschen',
    'nouns/places': 'Orte',
    'nouns/shapes': 'Formen',
    'nouns/sports': 'Sport',
    'nouns/business': 'Wirtschaft',
    'nouns/science': 'Wissenschaft',
    'nouns/military': 'Militär',
    'nouns/travel': 'Reisen',
    'nouns/vehicles': 'Fahrzeuge',
    'nouns/time': 'Zeit',
    'nouns/colors': 'Farben',
    'nouns/events': 'Ereignisse',
    'geography/cities': 'Städte',
    'geography/countries': 'Länder',
    'geography/locations': 'Standorte',
    'geography/planets': 'Planeten',
    'geography/continents': 'Kontinente',
    names: 'Namen',
  },
  es: {
    'nouns/anatomy': 'Anatomía',
    'nouns/animals': 'Animales',
    'nouns/clothes': 'Ropa',
    'nouns/creative': 'Creativo',
    'nouns/digital': 'Digital',
    'nouns/food': 'Comida',
    'nouns/general': 'General',
    'nouns/items': 'Objetos',
    'nouns/music': 'Música',
    'nouns/nature': 'Naturaleza',
    'nouns/occupations': 'Trabajos',
    'nouns/people': 'Gente',
    'nouns/places': 'Lugares',
    'nouns/shapes': 'Formas',
    'nouns/sports': 'Deportes',
    'nouns/business': 'Negocios',
    'nouns/science': 'Ciencia',
    'nouns/military': 'Militar',
    'nouns/travel': 'Viajes',
    'nouns/vehicles': 'Vehículos',
    'nouns/time': 'Tiempo',
    'nouns/colors': 'Colores',
    'nouns/events': 'Eventos',
    'geography/cities': 'Ciudades',
    'geography/countries': 'Países',
    'geography/locations': 'Ubicaciones',
    'geography/planets': 'Planetas',
    'geography/continents': 'Continentes',
    names: 'Nombres',
  },
  fr: {
    'nouns/anatomy': 'Anatomie',
    'nouns/animals': 'Animaux',
    'nouns/clothes': 'Vêtements',
    'nouns/creative': 'Créatif',
    'nouns/digital': 'Numérique',
    'nouns/food': 'Nourriture',
    'nouns/general': 'Général',
    'nouns/items': 'Objets',
    'nouns/music': 'Musique',
    'nouns/nature': 'Nature',
    'nouns/occupations': 'Métiers',
    'nouns/people': 'Gens',
    'nouns/places': 'Endroits',
    'nouns/shapes': 'Formes',
    'nouns/sports': 'Sports',
    'nouns/business': 'Entreprise',
    'nouns/science': 'Science',
    'nouns/military': 'Militaire',
    'nouns/travel': 'Voyages',
    'nouns/vehicles': 'Véhicules',
    'nouns/time': 'Temps',
    'nouns/colors': 'Couleurs',
    'nouns/events': 'Événements',
    'geography/cities': 'Villes',
    'geography/countries': 'Pays',
    'geography/locations': 'Lieux',
    'geography/planets': 'Planètes',
    'geography/continents': 'Continents',
    names: 'Noms',
  },
  pt: {
    'nouns/anatomy': 'Anatomia',
    'nouns/animals': 'Animais',
    'nouns/clothes': 'Roupas',
    'nouns/creative': 'Criativo',
    'nouns/digital': 'Digital',
    'nouns/food': 'Comida',
    'nouns/general': 'Geral',
    'nouns/items': 'Itens',
    'nouns/music': 'Música',
    'nouns/nature': 'Natureza',
    'nouns/occupations': 'Profissões',
    'nouns/people': 'Pessoas',
    'nouns/places': 'Lugares',
    'nouns/shapes': 'Formas',
    'nouns/sports': 'Esportes',
    'nouns/business': 'Negócios',
    'nouns/science': 'Ciência',
    'nouns/military': 'Militar',
    'nouns/travel': 'Viagens',
    'nouns/vehicles': 'Veículos',
    'nouns/time': 'Tempo',
    'nouns/colors': 'Cores',
    'nouns/events': 'Eventos',
    'geography/cities': 'Cidades',
    'geography/countries': 'Países',
    'geography/locations': 'Locais',
    'geography/planets': 'Planetas',
    'geography/continents': 'Continentes',
    names: 'Nomes',
  },
  it: {
    'nouns/anatomy': 'Anatomia',
    'nouns/animals': 'Animali',
    'nouns/clothes': 'Abbigliamento',
    'nouns/creative': 'Creativo',
    'nouns/digital': 'Digitale',
    'nouns/food': 'Cibo',
    'nouns/general': 'Generale',
    'nouns/items': 'Oggetti',
    'nouns/music': 'Musica',
    'nouns/nature': 'Natura',
    'nouns/occupations': 'Lavori',
    'nouns/people': 'Persone',
    'nouns/places': 'Posti',
    'nouns/shapes': 'Forme',
    'nouns/sports': 'Sport',
    'nouns/business': 'Affari',
    'nouns/science': 'Scienza',
    'nouns/military': 'Militare',
    'nouns/travel': 'Viaggi',
    'nouns/vehicles': 'Veicoli',
    'nouns/time': 'Tempo',
    'nouns/colors': 'Colori',
    'nouns/events': 'Eventi',
    'geography/cities': 'Città',
    'geography/countries': 'Paesi',
    'geography/locations': 'Luoghi',
    'geography/planets': 'Pianeti',
    'geography/continents': 'Continenti',
    names: 'Nomi',
  },
  id: {
    'nouns/anatomy': 'Anatomi',
    'nouns/animals': 'Hewan',
    'nouns/clothes': 'Pakaian',
    'nouns/creative': 'Kreatif',
    'nouns/digital': 'Digital',
    'nouns/food': 'Makanan',
    'nouns/general': 'Umum',
    'nouns/items': 'Benda',
    'nouns/music': 'Musik',
    'nouns/nature': 'Alam',
    'nouns/occupations': 'Pekerjaan',
    'nouns/people': 'Orang',
    'nouns/places': 'Tempat',
    'nouns/shapes': 'Bentuk',
    'nouns/sports': 'Olahraga',
    'nouns/business': 'Bisnis',
    'nouns/science': 'Sains',
    'nouns/military': 'Militer',
    'nouns/travel': 'Perjalanan',
    'nouns/vehicles': 'Kendaraan',
    'nouns/time': 'Waktu',
    'nouns/colors': 'Warna',
    'nouns/events': 'Peristiwa',
    'geography/cities': 'Kota',
    'geography/countries': 'Negara',
    'geography/locations': 'Lokasi',
    'geography/planets': 'Planet',
    'geography/continents': 'Benua',
    names: 'Nama',
  },
  tr: {
    'nouns/anatomy': 'Anatomi',
    'nouns/animals': 'Hayvanlar',
    'nouns/clothes': 'Kıyafet',
    'nouns/creative': 'Yaratıcı',
    'nouns/digital': 'Dijital',
    'nouns/food': 'Yiyecek',
    'nouns/general': 'Genel',
    'nouns/items': 'Nesneler',
    'nouns/music': 'Müzik',
    'nouns/nature': 'Doğa',
    'nouns/occupations': 'Meslekler',
    'nouns/people': 'İnsanlar',
    'nouns/places': 'Yerler',
    'nouns/shapes': 'Şekiller',
    'nouns/sports': 'Spor',
    'nouns/business': 'Ticaret',
    'nouns/science': 'Bilim',
    'nouns/military': 'Askeriye',
    'nouns/travel': 'Seyahat',
    'nouns/vehicles': 'Araçlar',
    'nouns/time': 'Zaman',
    'nouns/colors': 'Renkler',
    'nouns/events': 'Etkinlikler',
    'geography/cities': 'Şehirler',
    'geography/countries': 'Ülkeler',
    'geography/locations': 'Konumlar',
    'geography/planets': 'Gezegenler',
    'geography/continents': 'Kıtalar',
    names: 'İsimler',
  },
  vi: {
    'nouns/anatomy': 'Giải phẫu',
    'nouns/animals': 'Động vật',
    'nouns/clothes': 'Quần áo',
    'nouns/creative': 'Sáng tạo',
    'nouns/digital': 'Kỹ thuật số',
    'nouns/food': 'Thức ăn',
    'nouns/general': 'Chung',
    'nouns/items': 'Vật phẩm',
    'nouns/music': 'Âm nhạc',
    'nouns/nature': 'Thiên nhiên',
    'nouns/occupations': 'Nghề nghiệp',
    'nouns/people': 'Con người',
    'nouns/places': 'Nơi chốn',
    'nouns/shapes': 'Hình dạng',
    'nouns/sports': 'Thể thao',
    'nouns/business': 'Kinh doanh',
    'nouns/science': 'Khoa học',
    'nouns/military': 'Quân đội',
    'nouns/travel': 'Du lịch',
    'nouns/vehicles': 'Phương tiện',
    'nouns/time': 'Thời gian',
    'nouns/colors': 'Màu sắc',
    'nouns/events': 'Sự kiện',
    'geography/cities': 'Thành phố',
    'geography/countries': 'Quốc gia',
    'geography/locations': 'Địa điểm',
    'geography/planets': 'Hành tinh',
    'geography/continents': 'Lục địa',
    names: 'Tên',
  },
  pl: {
    'nouns/anatomy': 'Anatomia',
    'nouns/animals': 'Zwierzęta',
    'nouns/clothes': 'Odzież',
    'nouns/creative': 'Twórczość',
    'nouns/digital': 'Cyfrowe',
    'nouns/food': 'Jedzenie',
    'nouns/general': 'Ogólne',
    'nouns/items': 'Przedmioty',
    'nouns/music': 'Muzyka',
    'nouns/nature': 'Przyroda',
    'nouns/occupations': 'Zawody',
    'nouns/people': 'Ludzie',
    'nouns/places': 'Miejsca',
    'nouns/shapes': 'Kształty',
    'nouns/sports': 'Sport',
    'nouns/business': 'Biznes',
    'nouns/science': 'Nauka',
    'nouns/military': 'Wojsko',
    'nouns/travel': 'Podróże',
    'nouns/vehicles': 'Pojazdy',
    'nouns/time': 'Czas',
    'nouns/colors': 'Kolory',
    'nouns/events': 'Wydarzenia',
    'geography/cities': 'Miasta',
    'geography/countries': 'Kraje',
    'geography/locations': 'Lokalizacje',
    'geography/planets': 'Planety',
    'geography/continents': 'Kontynenty',
    names: 'Imiona',
  },
  ja: {
    'nouns/anatomy': '解剖学',
    'nouns/animals': '動物',
    'nouns/clothes': '衣類',
    'nouns/creative': '創作',
    'nouns/digital': 'デジタル',
    'nouns/food': '食べ物',
    'nouns/general': '一般',
    'nouns/items': 'アイテム',
    'nouns/music': '音楽',
    'nouns/nature': '自然',
    'nouns/occupations': '職業',
    'nouns/people': '人々',
    'nouns/places': '場所',
    'nouns/shapes': '形',
    'nouns/sports': 'スポーツ',
    'nouns/business': 'ビジネス',
    'nouns/science': '科学',
    'nouns/military': '軍隊',
    'nouns/travel': '旅行',
    'nouns/vehicles': '乗り物',
    'nouns/time': '時間',
    'nouns/colors': '色',
    'nouns/events': 'イベント',
    'geography/cities': '都市',
    'geography/countries': '国',
    'geography/locations': '地域',
    'geography/planets': '惑星',
    'geography/continents': '大陸',
    names: '名前',
  },
  zh: {
    'nouns/anatomy': '解剖学',
    'nouns/animals': '动物',
    'nouns/clothes': '服装',
    'nouns/creative': '创意',
    'nouns/digital': '数码',
    'nouns/food': '食物',
    'nouns/general': '一般',
    'nouns/items': '物品',
    'nouns/music': '音乐',
    'nouns/nature': '自然',
    'nouns/occupations': '职业',
    'nouns/people': '人们',
    'nouns/places': '地方',
    'nouns/shapes': '形状',
    'nouns/sports': '运动',
    'nouns/business': '商业',
    'nouns/science': '科学',
    'nouns/military': '军事',
    'nouns/travel': '旅行',
    'nouns/vehicles': '交通工具',
    'nouns/time': '时间',
    'nouns/colors': '颜色',
    'nouns/events': '事件',
    'geography/cities': '城市',
    'geography/countries': '国家',
    'geography/locations': '地点',
    'geography/planets': '行星',
    'geography/continents': '大洲',
    names: '名字',
  },
  ko: {
    'nouns/anatomy': '해부학',
    'nouns/animals': '동물',
    'nouns/clothes': '의류',
    'nouns/creative': '창작',
    'nouns/digital': '디지털',
    'nouns/food': '음식',
    'nouns/general': '일반',
    'nouns/items': '물품',
    'nouns/music': '음악',
    'nouns/nature': '자연',
    'nouns/occupations': '직업',
    'nouns/people': '사람들',
    'nouns/places': '장소',
    'nouns/shapes': '모양',
    'nouns/sports': '스포츠',
    'nouns/business': '사업',
    'nouns/science': '과학',
    'nouns/military': '군대',
    'nouns/travel': '여행',
    'nouns/vehicles': '차량',
    'nouns/time': '시간',
    'nouns/colors': '색상',
    'nouns/events': '행사',
    'geography/cities': '도시',
    'geography/countries': '국가',
    'geography/locations': '위치',
    'geography/planets': '행성',
    'geography/continents': '대륙',
    names: '이름',
  },
};

interface Entry {
  word: string;
  category: string;
  theme: string;
  tier: number;
  /** True when this row is the English spelling of a proper name with no translation. */
  english?: boolean;
}

interface Report {
  language: string;
  entries: number;
  translated: number;
  english: number;
  omitted: number;
  themes: number;
}

const tierIndex = (name: Tier): number => TIERS.indexOf(name);

function clean(text: string): string {
  return String(text ?? '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

/** Every word in the library, with the easiest tier it appears in. */
function flattenLibrary(): Map<string, Entry> {
  const raw = JSON.parse(readFileSync(join(root, 'lib-pqWords.json'), 'utf8')) as Record<string, unknown>;
  const found = new Map<string, Entry>();

  function visit(node: unknown, path: string[]): void {
    if (Array.isArray(node)) {
      const tierName = path.find((part): part is Tier => (TIERS as readonly string[]).includes(part));
      if (!tierName) return;
      const parts = path.filter((part) => !(TIERS as readonly string[]).includes(part));
      const group = parts[0] ?? 'nouns';
      const theme = group === 'names' ? 'names' : parts.slice(0, 2).join('/');
      const category = parts.join('/') || 'nouns/general';
      for (const item of node) {
        const word = clean(String(item));
        if (!word) continue;
        const next: Entry = { word, category, theme, tier: tierIndex(tierName) };
        const previous = found.get(word);
        if (!previous || next.tier < previous.tier) found.set(word, next);
      }
      return;
    }
    if (node && typeof node === 'object') {
      for (const [key, value] of Object.entries(node)) visit(value, [...path, key]);
    }
  }

  visit(raw, []);
  return found;
}

/**
 * The words the old hand-written English pack had that pqWords does not. They live
 * in a text file, not in the generated `src/data/words/en.ts`, so running the
 * generator twice cannot make the list lose them.
 */
function legacyEnglish(): string[] {
  const path = join(root, 'scripts', 'legacy-words.txt');
  if (!existsSync(path)) return [];
  return [
    ...new Set(
      readFileSync(path, 'utf8')
        .split(/\r?\n/)
        .map((word) => clean(word))
        .filter((word) => word.length > 1),
    ),
  ];
}

function resolveTitle(title: string, aliases: Map<string, string>): string {
  let current = title;
  for (let step = 0; step < 5; step += 1) {
    const next = aliases.get(current.toLowerCase());
    if (!next || next === current) break;
    current = next;
  }
  return current;
}

function headingLevel(line: string): number {
  const match = line.trim().match(/^(=+)\s*\S/);
  return match ? match[1].length : 0;
}

function isTranslationsHeading(line: string): boolean {
  return /^=+\s*Translations\s*=+$/.test(line.trim());
}

/** Words that mark the sense a theme wants, used to pick between a noun's meanings. */
const THEME_KEYWORDS: Record<string, string[]> = {
  'nouns/animals': ['animal', 'bird', 'mammal', 'fish', 'insect', 'reptile', 'amphibian', 'arachnid', 'crustacean', 'mollusc', 'mollusk', 'invertebrate', 'pet', 'livestock', 'feline', 'canine', 'primate', 'rodent', 'marsupial', 'dinosaur', 'dragon', 'worm', 'bug', 'pest', 'organism', 'species'],
  'nouns/anatomy': ['body', 'organ', 'bone', 'muscle', 'blood', 'anatomy', 'anatomical', 'limb', 'skin', 'tooth', 'teeth', 'eye', 'ear', 'nose', 'mouth', 'hand', 'foot', 'arm', 'leg', 'head', 'hair', 'brain', 'heart', 'lung', 'stomach', 'intestine', 'kidney', 'liver', 'vein', 'nerve'],
  'nouns/food': ['food', 'fruit', 'vegetable', 'dish', 'meal', 'drink', 'beverage', 'meat', 'spice', 'herb', 'grain', 'dairy', 'bread', 'cake', 'sweet', 'edible', 'cooking', 'culinary', 'nut', 'seed'],
  'nouns/colors': ['color', 'colour', 'shade', 'hue', 'pigment', 'dye'],
  'nouns/clothes': ['clothing', 'garment', 'clothes', 'fabric', 'textile', 'wear', 'dress', 'shoe', 'hat'],
  'nouns/vehicles': ['vehicle', 'car', 'automobile', 'truck', 'bus', 'train', 'ship', 'boat', 'aircraft', 'plane', 'bicycle', 'motorcycle', 'transport'],
  'nouns/music': ['music', 'musical', 'sound', 'song', 'instrument', 'band', 'melody', 'rhythm', 'tune', 'composition'],
  'nouns/sports': ['sport', 'game', 'athletic', 'athletics', 'competition', 'player', 'team', 'ball'],
  'nouns/occupations': ['job', 'occupation', 'profession', 'worker', 'person who', 'one who', 'employ'],
  'nouns/business': ['business', 'commerce', 'company', 'trade', 'finance', 'financial', 'money', 'economic', 'market', 'industry'],
  'nouns/science': ['science', 'scientific', 'study', 'biology', 'physics', 'chemistry', 'mathematics', 'math', 'astronomy', 'geology', 'medicine', 'medical'],
  'nouns/military': ['military', 'war', 'weapon', 'soldier', 'army', 'navy', 'combat', 'battle', 'armed'],
  'nouns/time': ['time', 'period', 'duration', 'moment', 'day', 'year', 'month', 'week', 'hour', 'minute', 'season', 'calendar', 'clock'],
  'nouns/digital': ['computer', 'internet', 'digital', 'online', 'software', 'hardware', 'data', 'network', 'electronic', 'website', 'program'],
  'nouns/nature': ['nature', 'natural', 'plant', 'tree', 'flower', 'landscape', 'earth', 'water', 'river', 'mountain', 'forest', 'weather', 'sky', 'rock', 'mineral'],
  'nouns/people': ['person', 'people', 'human', 'man', 'woman', 'child', 'group', 'member', 'individual'],
  'nouns/shapes': ['shape', 'geometry', 'geometric', 'figure', 'form', 'outline'],
  'nouns/places': ['place', 'location', 'area', 'region', 'site', 'spot', 'building', 'room'],
  'geography/cities': ['city', 'town', 'municipality', 'urban'],
  'geography/countries': ['country', 'nation', 'state', 'republic', 'kingdom'],
  'geography/locations': ['location', 'region', 'area', 'place', 'geography', 'geographical'],
  'geography/planets': ['planet', 'celestial', 'astronomical'],
  'geography/continents': ['continent', 'landmass'],
  'nouns/events': ['event', 'occasion', 'ceremony', 'festival', 'celebration', 'incident'],
  'nouns/items': ['object', 'item', 'thing', 'tool', 'container', 'device', 'instrument', 'utensil', 'furniture'],
  'nouns/creative': ['film', 'movie', 'book', 'novel', 'story', 'song', 'album', 'art', 'artwork', 'painting', 'game', 'video game', 'television', 'series', 'character', 'fictional'],
};

function isVerbGloss(text: string): boolean {
  return /^to\s/i.test(text) || /\((?:transitive|intransitive)\)/i.test(text);
}

/** Only the English section: other languages have their own translation tables. */
function englishSection(text: string): string {
  const start = text.search(/^==\s*English\s*==\s*$/m);
  if (start < 0) return text;
  const rest = text.slice(start + 2);
  const end = rest.search(/^==\s*[^=\s][^=]*\s*==\s*$/m);
  return end < 0 ? rest : rest.slice(0, end + 2);
}

/**
 * Every translation table on the page with its sense gloss. A page can have one
 * per etymology, and the first is often the verb ("to duck") while a word game
 * wants the noun ("duck", the bird).
 */
function translationSections(text: string): { gloss: string; body: string; noun: boolean }[] {
  const lines = text.split('\n');
  const out: { gloss: string; body: string; noun: boolean }[] = [];
  for (let index = 0; index < lines.length; index += 1) {
    if (!isTranslationsHeading(lines[index])) continue;
    const level = headingLevel(lines[index]);
    let parent = '';
    for (let up = index - 1; up >= 0; up -= 1) {
      const upLevel = headingLevel(lines[up]);
      if (upLevel && upLevel < level) {
        parent = lines[up];
        break;
      }
    }
    const body = sectionBody(lines, index, lines.length);
    const noun = /noun/i.test(parent);
    const starts = [...body.matchAll(/\{\{trans-top(?:-see)?\|/g)].map((match) => match.index ?? 0);
    if (!starts.length) {
      out.push({ gloss: '', body, noun });
      continue;
    }
    // One Translations heading can hold one trans-top per sense (bank: money,
    // then a river). Split them so the gloss can pick the sense the theme wants.
    for (let part = 0; part < starts.length; part += 1) {
      const block = body.slice(starts[part], starts[part + 1] ?? body.length);
      const gloss = /\{\{trans-top(?:-see)?\|([^}|]*)/.exec(block)?.[1]?.trim() ?? '';
      out.push({ gloss, body: block, noun });
    }
  }
  return out;
}

function sectionScore(section: { gloss: string; noun: boolean }, theme: string): number {
  let score = section.noun ? 3 : 0;
  if (isVerbGloss(section.gloss)) score -= 8;
  const text = section.gloss.toLowerCase();
  if ((THEME_KEYWORDS[theme] ?? []).some((word) => text.includes(word))) score += 6;
  return score;
}

function bestTranslation(text: string, lang: Lang, theme: string): string | null {
  const sections = translationSections(englishSection(text));
  if (!sections.length) return null;
  const scored = sections
    .map((section) => ({ section, score: sectionScore(section, theme) }))
    .sort((a, b) => b.score - a.score);
  // A verb or adjective sense is never the answer for a noun list when a noun
  // sense exists: "chicken" must be pollo, not pusilánime.
  const nonVerb = scored.filter(({ section }) => !isVerbGloss(section.gloss));
  const nounSections = nonVerb.filter(({ section }) => section.noun);
  for (const { section } of nounSections.length ? nounSections : nonVerb.length ? nonVerb : scored) {
    const word = parseTranslation(section.body, lang);
    if (word) return word;
  }
  return null;
}

/** The body under a heading, ending at the next heading of the same or a higher level. */
function sectionBody(lines: string[], start: number, limit: number): string {
  const level = headingLevel(lines[start]);
  let end = limit;
  for (let index = start + 1; index < limit; index += 1) {
    const next = headingLevel(lines[index]);
    if (next && next <= level) {
      end = index;
      break;
    }
  }
  return lines.slice(start + 1, end).join('\n');
}

function stripWiki(text: string): string {
  let out = text
    .replace(/<ref[^>]*>[\s\S]*?<\/ref>/g, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_match, target: string, label: string) => label ?? target)
    .replace(/\{\{[^{}]*\}\}/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/''+/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  out = out.replace(/^[;:,.\s]+|[;:,.\s]+$/g, '');
  return out;
}

/**
 * Wiktionary glosses a translation with an optional part in parentheses and offers
 * variants separated by a slash. Keep the word: "(gumowa) kaczuszka" is kaczuszka,
 * "가수(歌手)" is 가수, and "recordar/arrecordar" is recordar.
 */
function cleanTranslation(text: string): string {
  let word = text
    .replace(/[\u200b-\u200d\u2060\ufeff\u00ad]/g, '')
    .replace(/\([^)]*\)/g, ' ')
    .replace(/（[^）]*）/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const slash = word.indexOf('/');
  if (slash >= 0) word = word.slice(0, slash).trim();
  return word.replace(/^[;:,.·'"‘’“”\s]+|[;:,.·'"‘’“”\s]+$/g, '');
}

const NATIVE = /[\u3040-\u30ff\u3400-\u9fff\uf900-\ufaff\uac00-\ud7a3]/;

function parseTranslation(section: string, lang: Lang): string | null {
  const prefixes =
    lang.code === 'zh'
      ? ['*: Mandarin:', '* Chinese:', '* Mandarin:']
      : [`* ${lang.wiki}:`];
  const lines = section.split('\n');
  for (const prefix of prefixes) {
    for (const line of lines) {
      if (!line.startsWith(prefix)) continue;
      const rest = line.slice(prefix.length);
      for (const match of rest.matchAll(/\{\{(?:t|tt|t\+|tt\+|t-check|tt-check)\|([a-z-]+)\|([^|}]+)/g)) {
        const code = match[1];
        if (code !== lang.code && !(lang.code === 'zh' && (code === 'cmn' || code === 'zh'))) continue;
        const word = cleanTranslation(stripWiki(match[2]));
        if (!word || word.length > 40) continue;
        if (!/\p{L}/u.test(word)) continue;
        if (word.split(/\s+/).length > 6) continue;
        if (/[{}[\]<>|]/.test(word)) continue;
        if (lang.native && !NATIVE.test(word)) continue;
        return word;
      }
    }
  }
  return null;
}

function translationSubpage(section: string): string | null {
  if (!section.includes('translation subpage')) return null;
  const match = section.match(/\{\{[^}]*translation subpage\|([^}|]+)/i);
  return match ? match[1].trim() : 'Noun';
}

function transSeeTarget(section: string): string | null {
  const match = section.match(/\{\{trans-see\|([^}]*)\}\}/);
  if (!match) return null;
  const parts = match[1].split('|').map((part) => part.trim()).filter(Boolean);
  const target = parts[parts.length - 1];
  if (!target || target.includes('#') || target.includes(':')) return null;
  return target;
}

const sleep = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

/** Wiktionary throttles anonymous bulk reads; one request every few seconds is polite. */
let lastRequestAt = 0;
async function waitForTurn(): Promise<void> {
  const wait = 3000 - (Date.now() - lastRequestAt);
  if (wait > 0) await sleep(wait);
  lastRequestAt = Date.now();
}

async function fetchBatch(titles: string[]): Promise<Map<string, string>> {
  const key = createHash('sha1').update(titles.join('\n')).digest('hex');
  const cacheFile = join(cacheDir, `${key}.json`);
  let payload: any;
  if (existsSync(cacheFile)) {
    payload = JSON.parse(readFileSync(cacheFile, 'utf8'));
  } else {
    const body = new URLSearchParams({
      action: 'query',
      prop: 'revisions',
      rvprop: 'content',
      rvslots: 'main',
      format: 'json',
      formatversion: '2',
      redirects: '1',
      titles: titles.join('|'),
    });
    let lastError: unknown = null;
    for (let attempt = 0; attempt < 6; attempt += 1) {
      try {
        await waitForTurn();
        const response = await fetch('https://en.wiktionary.org/w/api.php', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
            'User-Agent': 'pq-game-buddy-dictionary/1.0 (one-time data generation; contact: pandaqi.com)',
          },
          body,
        });
        if (response.status === 429) {
          const after = Number(response.headers.get('retry-after') ?? 0);
          const wait = Math.max(10_000 * (attempt + 1), after * 1000);
          console.warn(`[dictionaries] rate limited; waiting ${Math.round(wait / 1000)}s`);
          await sleep(wait);
          continue;
        }
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        payload = await response.json();
        break;
      } catch (error) {
        lastError = error;
        await sleep(2000 * (attempt + 1));
      }
    }
    if (!payload) throw lastError instanceof Error ? lastError : new Error('wiktionary fetch failed');
    writeFileSync(cacheFile, JSON.stringify(payload));
  }

  const aliases = new Map<string, string>();
  for (const item of payload.query?.normalized ?? []) aliases.set(String(item.from).toLowerCase(), String(item.to));
  for (const item of payload.query?.redirects ?? []) aliases.set(String(item.from).toLowerCase(), String(item.to));
  const pages = new Map<string, string>();
  for (const page of payload.query?.pages ?? []) {
    if (page.missing || page.invalid) continue;
    const content = page.revisions?.[0]?.slots?.main?.content;
    if (typeof content === 'string') pages.set(String(page.title).toLowerCase(), content);
  }
  const out = new Map<string, string>();
  for (const title of titles) {
    const content = pages.get(resolveTitle(title, aliases).toLowerCase());
    if (content) out.set(title, content);
  }
  return out;
}

/** Fetches a page per word and reads the translation table that matches its theme. */
async function collectTranslations(
  words: string[],
  themeFor: Map<string, string>,
): Promise<{
  found: Map<string, Map<string, string>>;
  subpages: string[];
  see: Map<string, string>;
}> {
  mkdirSync(cacheDir, { recursive: true });
  const found = new Map<string, Map<string, string>>();
  const subpages: string[] = [];
  const see = new Map<string, string>();
  const batchSize = 50;

  for (let start = 0; start < words.length; start += batchSize) {
    const batch = words.slice(start, start + batchSize);
    const pages = await fetchBatch(batch);
    for (const [word, content] of pages) {
      const english = englishSection(content);
      if (translationSubpage(english)) {
        subpages.push(word);
        continue;
      }
      const target = transSeeTarget(english);
      if (target && target.toLowerCase() !== word) see.set(word, target.toLowerCase());
      const theme = themeFor.get(word) ?? '';
      const row = new Map<string, string>();
      for (const lang of LANGS) {
        const wordOut = bestTranslation(content, lang, theme);
        if (wordOut) row.set(lang.code, wordOut);
      }
      // A `trans-see` page may still carry some languages; keep them and follow the rest.
      if (row.size) found.set(word, row);
    }
    console.log(`[dictionaries] main pages ${Math.min(start + batchSize, words.length)}/${words.length}`);
  }

  if (subpages.length) {
    console.log(`[dictionaries] ${subpages.length} translation subpages`);
    for (let start = 0; start < subpages.length; start += batchSize) {
      const batch = subpages.slice(start, start + batchSize);
      const pages = await fetchBatch(batch.map((word) => `${word}/translations`));
      for (const word of batch) {
        const content = pages.get(`${word}/translations`);
        if (!content) continue;
        const theme = themeFor.get(word) ?? '';
        const row = found.get(word) ?? new Map<string, string>();
        for (const lang of LANGS) {
          if (row.has(lang.code)) continue;
          const wordOut = bestTranslation(content, lang, theme);
          if (wordOut) row.set(lang.code, wordOut);
        }
        if (row.size) found.set(word, row);
      }
    }
  }

  if (see.size) {
    const targets = [...new Set(see.values())].filter((target) => !found.has(target) || found.get(target)!.size < LANGS.length);
    console.log(`[dictionaries] ${targets.length} related pages`);
    for (let start = 0; start < targets.length; start += batchSize) {
      const batch = targets.slice(start, start + batchSize);
      const pages = await fetchBatch(batch);
      for (const [word, target] of see) {
        if (!batch.includes(target)) continue;
        const content = pages.get(target);
        if (!content) continue;
        const theme = themeFor.get(word) ?? '';
        const own = found.get(word) ?? new Map<string, string>();
        for (const lang of LANGS) {
          if (own.has(lang.code)) continue;
          const wordOut = bestTranslation(content, lang, theme);
          if (wordOut) own.set(lang.code, wordOut);
        }
        if (own.size) found.set(word, own);
      }
    }
  }

  return { found, subpages, see };
}

function capitalise(word: string, code: string): string {
  if (!word) return word;
  if (['ja', 'zh', 'ko'].includes(code)) return word;
  return word[0].toLocaleUpperCase(code) + word.slice(1);
}

function themeLabel(theme: string, code: string): string {
  const fallback = theme.split('/').pop() ?? theme;
  return THEME_LABELS[code]?.[theme] ?? THEMES[theme] ?? capitalise(fallback, code);
}

function corePack(entries: Entry[], count = 300): string[] {
  const chosen: Entry[] = [];
  const seen = new Set<string>();
  const ordered = [...entries]
    .filter((entry) => entry.tier <= 1 && !/\s/.test(entry.word))
    .sort((a, b) => {
      const aName = a.theme === 'names' ? 1 : 0;
      const bName = b.theme === 'names' ? 1 : 0;
      return aName - bName || a.tier - b.tier || a.word.length - b.word.length || a.word.localeCompare(b.word);
    });
  for (const entry of ordered) {
    const key = entry.word.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    chosen.push(entry);
    if (chosen.length >= count) break;
  }
  return chosen.map((entry) => entry.word);
}

async function main(): Promise<void> {
  console.log('[dictionaries] reading lib-pqWords.json');
  const library = flattenLibrary();
  const english = legacyEnglish();
  let added = 0;
  let already = 0;
  for (const word of english) {
    if (library.has(word)) {
      already += 1;
      continue;
    }
    library.set(word, { word, category: 'nouns/general/added', theme: 'nouns/general', tier: 1 });
    added += 1;
  }
  const entries = [...library.values()].sort(
    (a, b) => a.tier - b.tier || a.word.localeCompare(b.word),
  );
  console.log(
    `[dictionaries] ${entries.length} English words (${added} added from the old pack, ${already} already present)`,
  );

  // Theme labels are written by hand in THEME_LABELS, so only headwords are fetched.
  const requestWords = [...new Set(entries.map((entry) => entry.word))];
  const { found } = await collectTranslations(
    requestWords,
    new Map(entries.map((entry) => [entry.word, entry.theme])),
  );

  mkdirSync(dictionaryDir, { recursive: true });
  const reports: Report[] = [];

  const englishThemes = new Set(entries.map((entry) => entry.theme));
  const write = (code: string, name: string, rows: [string, string, number][], themes: Record<string, string>) => {
    const payload = {
      format: 1,
      language: code,
      name,
      license: 'CC BY-SA 4.0',
      source:
        'Base list: Pandaqi pqWords (CC BY-SA 4.0). Translations: English Wiktionary (CC BY-SA 3.0).',
      themes,
      words: rows,
    };
    writeFileSync(join(dictionaryDir, `${code}.json`), `${JSON.stringify(payload)}\n`);
  };

  const englishRows = [...entries].sort(
    (a, b) =>
      Number(a.theme === 'names') - Number(b.theme === 'names') ||
      a.tier - b.tier ||
      a.word.localeCompare(b.word),
  );
  write(
    'en',
    'English',
    englishRows.map((entry) => [entry.word, entry.category, entry.tier]),
    Object.fromEntries(
      [...englishThemes]
        .map((theme) => [theme, themeLabel(theme, 'en')])
        .sort((a, b) => a[1].localeCompare(b[1])),
    ),
  );
  reports.push({
    language: 'en',
    entries: entries.length,
    translated: entries.length,
    english: 0,
    omitted: 0,
    themes: englishThemes.size,
  });

  for (const lang of LANGS) {
    const seen = new Map<string, Entry>();
    let omitted = 0;
    for (const entry of entries) {
      const translated = found.get(entry.word)?.get(lang.code);
      let word = translated;
      const hasTranslation = Boolean(word);
      if (!word && entry.theme === 'names') word = entry.word;
      if (!word) {
        omitted += 1;
        continue;
      }
      const key = word.normalize('NFC').toLowerCase();
      const previous = seen.get(key);
      const name = entry.theme === 'names';
      const previousName = previous?.theme === 'names';
      // A common noun must win a shared spelling from a proper name, whatever the
      // tiers say: "pato" is the duck long before it is a musician called Pato.
      if (
        !previous ||
        (!name && previousName) ||
        (name === previousName && entry.tier < previous.tier)
      ) {
        seen.set(key, {
          ...entry,
          word,
          english: entry.theme === 'names' && !hasTranslation,
        });
      }
    }
    const rowsEntries = [...seen.values()].sort(
      (a, b) =>
        Number(a.theme === 'names') - Number(b.theme === 'names') ||
        a.tier - b.tier ||
        a.word.localeCompare(b.word),
    );
    const englishFallbacks = rowsEntries.filter((entry) => entry.english).length;
    const rows = rowsEntries.map(
      (entry) => [entry.word, entry.category, entry.tier] as [string, string, number],
    );

    const themes = new Map<string, string>();
    for (const theme of new Set(rowsEntries.map((entry) => entry.theme))) {
      themes.set(theme, themeLabel(theme, lang.code));
    }
    const sortedThemes = Object.fromEntries([...themes].sort((a, b) => a[1].localeCompare(b[1])));
    write(lang.code, lang.name, rows, sortedThemes);
    reports.push({
      language: lang.code,
      entries: rows.length,
      translated: rows.length - englishFallbacks,
      english: englishFallbacks,
      omitted,
      themes: themes.size,
    });

    const core = corePack(rowsEntries);
    const separator = ['ja', 'zh', 'ko'].includes(lang.code) ? '、' : ' ';
    const file = `/** Offline core words for ${lang.name}: the first ${core.length} easy words. Generated by scripts/gen-dictionaries.ts. */\n\nexport default ${JSON.stringify(
      core.join(separator),
    )};\n`;
    writeFileSync(join(coreDir, `${lang.code}.ts`), file);
    console.log(`[dictionaries] ${lang.code}: ${rows.length} words, ${themes.size} themes, core ${core.length}`);
  }

  const englishCore = corePack(entries);
  writeFileSync(
    join(coreDir, 'en.ts'),
    `/** Offline core words for English: the first ${englishCore.length} easy words. Generated by scripts/gen-dictionaries.ts. */\n\nexport default ${JSON.stringify(
      englishCore.join(' '),
    )};\n`,
  );

  console.log('\n[dictionaries] report');
  for (const report of reports) {
    console.log(
      `${report.language}: ${report.entries} entries, ${report.translated} translated, ${report.english} English fallback, ${report.omitted} omitted, ${report.themes} themes`,
    );
  }
  console.log('[dictionaries] done');
}

await main();
