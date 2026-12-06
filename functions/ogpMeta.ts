export interface DynamicOgpResult {
  title: string;
  description: string;
  canonicalUrl: string;
  isDefault: boolean;
}

interface FrameworkMeta {
  id: string;
  acronym: string;
  nameJa: string;
  aliases: string[];
}

export const DEFAULT_OGP_TITLE =
  'World Blocs | 国際枠組み・条約・同盟の可視化＆比較プラットフォーム';
export const DEFAULT_OGP_DESCRIPTION =
  'G7, NATO, EU, AUKUS, CPTPP, RCEP, パリ協定などの国際的枠組み・条約の加盟国・締結国を世界地図とタイムラインで可視化・比較探索できるインタラクティブWebデータベース。';

const FRAMEWORK_METAS: FrameworkMeta[] = [
  { id: "nato", acronym: "NATO", nameJa: "北大西洋条約機構", aliases: [] },
  { id: "osce", acronym: "OSCE", nameJa: "欧州安全保障協力機構", aliases: ["csce"] },
  { id: "csto", acronym: "CSTO", nameJa: "集団安全保障条約機構", aliases: ["odkb"] },
  { id: "warsaw_pact", acronym: "Warsaw Pact", nameJa: "ワルシャワ条約機構", aliases: ["wto"] },
  { id: "eu", acronym: "EU", nameJa: "欧州連合", aliases: [] },
  { id: "g7", acronym: "G7", nameJa: "主要国首脳会議（G7）", aliases: [] },
  { id: "g20", acronym: "G20", nameJa: "20カ国・地域首脳会合（G20）", aliases: [] },
  { id: "cptpp", acronym: "CPTPP", nameJa: "包括的および先進的な環太平洋パートナーシップ協定", aliases: [] },
  { id: "rcep", acronym: "RCEP", nameJa: "地域的な包括的経済連携協定", aliases: [] },
  { id: "aukus", acronym: "AUKUS", nameJa: "AUKUS（オーカス）", aliases: [] },
  { id: "quad", acronym: "Quad", nameJa: "日米豪印戦略対話（クアッド）", aliases: [] },
  { id: "five_eyes", acronym: "Five Eyes", nameJa: "ファイブ・アイズ", aliases: [] },
  { id: "asean", acronym: "ASEAN", nameJa: "東南アジア諸国連合", aliases: [] },
  { id: "brics", acronym: "BRICS", nameJa: "BRICS", aliases: [] },
  { id: "sco", acronym: "SCO", nameJa: "上海協力機構", aliases: [] },
  { id: "paris_agreement", acronym: "Paris", nameJa: "パリ協定（気候変動）", aliases: [] },
  { id: "npt", acronym: "NPT", nameJa: "核兵器不拡散条約（NPT）", aliases: [] },
  { id: "tpnw", acronym: "TPNW", nameJa: "核兵器禁止条約（TPNW）", aliases: [] },
  { id: "icc", acronym: "ICC", nameJa: "国際刑事裁判所（ローマ規程）", aliases: [] },
  { id: "apec", acronym: "APEC", nameJa: "アジア太平洋経済協力（APEC）", aliases: [] },
  { id: "arab_league", acronym: "Arab League", nameJa: "アラブ連盟（アラブ諸国連盟）", aliases: [] },
  { id: "unclos", acronym: "UNCLOS", nameJa: "国連海洋法条約（UNCLOS）", aliases: [] },
  { id: "p5", acronym: "P5", nameJa: "国連安保理常任理事国（P5）", aliases: [] },
  { id: "oecd", acronym: "OECD", nameJa: "経済協力開発機構（OECD）", aliases: [] },
  { id: "usmca", acronym: "USMCA", nameJa: "米国・メキシコ・カナダ協定", aliases: ["cusma","tmec","nafta-2"] },
  { id: "mercosur", acronym: "MERCOSUR", nameJa: "南部共同市場", aliases: ["mercosul"] },
  { id: "pacific-alliance", acronym: "Pacific Alliance", nameJa: "太平洋同盟", aliases: ["pa","alianza-del-pacifico"] },
  { id: "afta", acronym: "AFTA", nameJa: "ASEAN自由貿易地域", aliases: ["atiga"] },
  { id: "eea", acronym: "EEA", nameJa: "欧州経済領域", aliases: ["see"] },
  { id: "gafta", acronym: "GAFTA", nameJa: "大アラブ自由貿易地域", aliases: ["pfta","cafta"] },
  { id: "azec", acronym: "AZEC", nameJa: "アジア・ゼロエミッション共同体", aliases: ["asia-zero-emission-community"] },
  { id: "pax_silica", acronym: "Pax Silica", nameJa: "パックス・シリカ", aliases: ["pax-silica","silicon-peace"] },
  { id: "waico", acronym: "WAICO", nameJa: "世界AI協力機構", aliases: ["world-ai-cooperation-organization"] },
  { id: "board_of_peace", acronym: "BOP", nameJa: "平和協議会", aliases: ["bop","board-of-peace","平和評議会"] },
  { id: "cis", acronym: "CIS", nameJa: "独立国家共同体", aliases: ["sng"] },
  { id: "eaeu", acronym: "EAEU", nameJa: "ユーラシア経済同盟", aliases: ["eeu"] },
  { id: "cica", acronym: "CICA", nameJa: "アジア信頼醸成措置会議", aliases: [] },
  { id: "guam", acronym: "GUAM", nameJa: "民主主義と経済発展のための機構-GUAM", aliases: [] },
  { id: "eco", acronym: "ECO", nameJa: "経済協力機構", aliases: [] },
  { id: "carec", acronym: "CAREC", nameJa: "中央アジア地域経済協力", aliases: [] }
];

const ENTITY_NAME_JA: Record<string, string> = {"ATA":"南極","BHS":"バハマ","BEN":"ベナン","BFA":"ブルキナファソ","FLK":"フォークランド諸島","ATF":"フランス領南方・南極地域","GMB":"ガンビア","GIN":"ギニア","GNB":"ギニアビサウ","LBR":"リベリア","Cundefined":"北キプロス","PRI":"プエルトリコ","SLE":"シエラレオネ","TGO":"トーゴ","ISL":"アイスランド","IRL":"アイルランド","AZE":"アゼルバイジャン","AFG":"アフガニスタン","USA":"アメリカ合衆国","ARE":"アラブ首長国連邦","DZA":"アルジェリア","ARG":"アルゼンチン","ALB":"アルバニア","ARM":"アルメニア","AGO":"アンゴラ","YEM":"イエメン","GBR":"イギリス","ISR":"イスラエル","ITA":"イタリア","IRQ":"イラク","IRN":"イラン","IND":"インド","IDN":"インドネシア","UGA":"ウガンダ","UKR":"ウクライナ","UZB":"ウズベキスタン","URY":"ウルグアイ","ECU":"エクアドル","EGY":"エジプト","EST":"エストニア","SWZ":"エスワティニ","ETH":"エチオピア","ERI":"エリトリア","SLV":"エルサルバドル","AUS":"オーストラリア","AUT":"オーストリア","OMN":"オマーン","NLD":"オランダ","GHA":"ガーナ","GUY":"ガイアナ","KAZ":"カザフスタン","QAT":"カタール","CAN":"カナダ","GAB":"ガボン","CMR":"カメルーン","KHM":"カンボジア","CYP":"キプロス","CUB":"キューバ","GRC":"ギリシャ","KGZ":"キルギス","GTM":"グアテマラ","KWT":"クウェート","GRL":"グリーンランド","HRV":"クロアチア","KEN":"ケニア","CIV":"コートジボワール","CRI":"コスタリカ","COM":"コモロ","COL":"コロンビア","COG":"コンゴ共和国","COD":"コンゴ民主共和国","SAU":"サウジアラビア","ZMB":"ザンビア","DJI":"ジブチ","JAM":"ジャマイカ","GEO":"ジョージア","SYR":"シリア","SGP":"シンガポール","ZWE":"ジンバブエ","CHE":"スイス","SWE":"スウェーデン","SDN":"スーダン","ESP":"スペイン","SUR":"スリナム","LKA":"スリランカ","SVK":"スロバキア","SVN":"スロベニア","SEN":"セネガル","SRB":"セルビア","SOM":"ソマリア","SLB":"ソロモン諸島","THA":"タイ","TJK":"タジキスタン","TZA":"タンザニア","CZE":"チェコ","TCD":"チャド","TUN":"チュニジア","CHL":"チリ","DNK":"デンマーク","DEU":"ドイツ","DOM":"ドミニカ共和国","TTO":"トリニダード・トバゴ","TKM":"トルクメニスタン","TUR":"トルコ","NGA":"ナイジェリア","NAM":"ナミビア","NIC":"ニカラグア","NER":"ニジェール","NCL":"ニューカレドニア","NZL":"ニュージーランド","NPL":"ネパール","NOR":"ノルウェー","BHR":"バーレーン","HTI":"ハイチ","PAK":"パキスタン","PAN":"パナマ","VUT":"バヌアツ","PNG":"パプアニューギニア","PRY":"パラグアイ","PSE":"パレスチナ","HUN":"ハンガリー","BGD":"バングラデシュ","FJI":"フィジー","PHL":"フィリピン","FIN":"フィンランド","BTN":"ブータン","BRA":"ブラジル","FRA":"フランス","BGR":"ブルガリア","BRN":"ブルネイ","BDI":"ブルンジ","VNM":"ベトナム","VEN":"ベネズエラ","BLR":"ベラルーシ","BLZ":"ベリーズ","PER":"ペルー","BEL":"ベルギー","POL":"ポーランド","BIH":"ボスニア・ヘルツェゴビナ","BWA":"ボツワナ","BOL":"ボリビア","PRT":"ポルトガル","HND":"ホンジュラス","MDG":"マダガスカル","MWI":"マラウイ","MLI":"マリ","MLT":"マルタ","MYS":"マレーシア","MMR":"ミャンマー","MEX":"メキシコ","MRT":"モーリタニア","MOZ":"モザンビーク","MDA":"モルドバ","MAR":"モロッコ","MNG":"モンゴル","MNE":"モンテネグロ","JOR":"ヨルダン","LAO":"ラオス","LVA":"ラトビア","LTU":"リトアニア","LBY":"リビア","ROU":"ルーマニア","LUX":"ルクセンブルク","RWA":"ルワンダ","LSO":"レソト","LBN":"レバノン","RUS":"ロシア","KOR":"韓国","HKG":"香港","ESH":"西サハラ","GNQ":"赤道ギニア","TWN":"台湾","CAF":"中央アフリカ","CHN":"中国","TLS":"東ティモール","ZAF":"南アフリカ","SSD":"南スーダン","JPN":"日本","MKD":"北マケドニア","PRK":"北朝鮮","LIE":"リヒテンシュタイン","AND":"アンドラ","ATG":"アンティグア・バーブーダ","BRB":"バルバドス","CPV":"カーボベルデ","DMA":"ドミニカ国","GRD":"グレナダ","KIR":"キリバス","MDV":"モルディブ","MHL":"マーシャル諸島","MUS":"モーリシャス","FSM":"ミクロネシア連邦","MCO":"モナコ","NRU":"ナウル","PLW":"パラオ","KNA":"セントクリストファー・ネイビス","LCA":"セントルシア","VCT":"セントビンセント・グレナディーン","WSM":"サモア","SMR":"サンマリノ","STP":"サントメ・プリンシペ","SYC":"セーシェル","TON":"トンガ","TUV":"ツバル","VAT":"バチカン市国","COK":"クック諸島","NIU":"ニウエ","EUR":"欧州連合","AFU":"アフリカ連合","XKX":"コソボ","SUN":"ソビエト社会主義共和国連邦","DDR":"ドイツ民主共和国","CSK":"チェコスロバキア","YUG":"ユーゴスラビア社会主義連邦共和国","EU":"欧州連合","AU":"アフリカ連合","KOS":"コソボ"};

const STAT_INDICATOR_LABELS: Record<string, { nameJa: string; descJa: string }> = {
  population: {
    nameJa: '総人口',
    descJa: '国連・世界銀行推計に基づく国・地域別の総人口を世界地図で比較。',
  },
  gdp: {
    nameJa: '名目GDP',
    descJa: 'IMF・世界銀行データに基づく名目GDP（経済規模）を世界地図で比較。',
  },
  gdp_per_capita: {
    nameJa: '一人当たり名目GDP',
    descJa: 'IMF・世界銀行データに基づく一人当たり名目GDPを世界地図で可視化。',
  },
  gender_gap: {
    nameJa: 'ジェンダーギャップ指数',
    descJa: '世界経済フォーラム（WEF）のジェンダーギャップ指数スコアを世界地図で可視化。',
  },
  income_level: {
    nameJa: '所得水準別分類（世界銀行）',
    descJa: '世界銀行の所得水準4区分（HIC / UMIC / LMIC / LIC）を世界地図と枠組み別に分析。',
  },
};

function normalizeKey(str: string): string {
  return str.toLowerCase().replace(/[-_\s]+/g, '');
}

function findMeta(rawKey: string | null | undefined): FrameworkMeta | null {
  if (!rawKey) return null;
  let decoded = rawKey;
  try {
    decoded = decodeURIComponent(rawKey);
  } catch {
    // ignore malformed URI sequence
  }
  const norm = normalizeKey(decoded.trim());
  if (!norm) return null;

  return (
    FRAMEWORK_METAS.find(
      (f) =>
        normalizeKey(f.id) === norm ||
        normalizeKey(f.acronym) === norm ||
        f.aliases.some((a) => normalizeKey(a) === norm)
    ) || null
  );
}

const CRAWLER_UA_PATTERN =
  /Twitterbot|facebookexternalhit|Facebot|Slackbot|Discordbot|LinkedInBot|note|Hatena|Line|WhatsApp|TelegramBot|SkypeUriPreview|Embedly|Applebot|Pinterest/i;

export function isSocialCrawler(userAgent: string | null): boolean {
  if (!userAgent) return false;
  return CRAWLER_UA_PATTERN.test(userAgent);
}

export function resolveDynamicOgp(url: URL): DynamicOgpResult {
  const canonicalUrl = url.toString();
  const params = url.searchParams;

  const rawCountry = (params.get('country') || params.get('c') || '').trim().toUpperCase();
  const countryNameJa = rawCountry ? ENTITY_NAME_JA[rawCountry] : undefined;
  const countrySuffix = countryNameJa ? `（注目国: ${countryNameJa} / ${rawCountry}）` : '';

  let relPath = decodeURIComponent(url.pathname);
  const segments = relPath.split('/').filter(Boolean);
  if (segments.length > 0 && segments[0].toLowerCase() === 'world-blocs') {
    segments.shift();
  }

  const qMode = (params.get('mode') || '').trim().toLowerCase();
  const first = segments[0]?.toLowerCase() || '';

  // 1. 統計マップ (/stats or ?mode=stats)
  if (first === 'stats' || qMode === 'stats') {
    const indKey = (params.get('indicator') || params.get('ind') || 'population').trim();
    const indMeta = STAT_INDICATOR_LABELS[indKey] || STAT_INDICATOR_LABELS.population;
    const fwMeta = findMeta(params.get('f') || params.get('framework'));
    const fwScope = fwMeta ? ` × ${fwMeta.acronym}加盟国` : '';
    const title = `統計マップ: ${indMeta.nameJa}${fwScope}${countrySuffix} | World Blocs`;
    const description = `${indMeta.descJa}${
      fwMeta ? `対象枠組み: ${fwMeta.nameJa}（${fwMeta.acronym}）。` : ''
    }${countryNameJa ? `${countryNameJa}の詳細プロファイルを表示。` : ''}`;
    return { title, description, canonicalUrl, isDefault: false };
  }

  // 2. 掛け合わせ比較 (/compare/... or ?mode=compare)
  if (first === 'compare' || qMode === 'compare' || params.has('compare') || params.has('a') || params.has('b')) {
    let fA: FrameworkMeta | null = null;
    let fB: FrameworkMeta | null = null;
    if (first === 'compare') {
      if (segments.length >= 3) {
        fA = findMeta(segments[1]);
        fB = findMeta(segments[2]);
      } else if (segments.length === 2) {
        const vsParts = segments[1].split(/-vs-|x/i);
        if (vsParts.length === 2) {
          fA = findMeta(vsParts[0]);
          fB = findMeta(vsParts[1]);
        } else {
          fA = findMeta(segments[1]);
        }
      }
    }
    if (!fA && params.get('a')) fA = findMeta(params.get('a'));
    if (!fB && params.get('b')) fB = findMeta(params.get('b'));
    if (!fA && !fB && params.get('compare')) {
      const parts = (params.get('compare') || '').split(',');
      fA = findMeta(parts[0]);
      fB = findMeta(parts[1]);
    }

    if (fA && fB) {
      return {
        title: `${fA.acronym} × ${fB.acronym} 加盟国比較${countrySuffix} | World Blocs`,
        description: `${fA.nameJa}（${fA.acronym}）と${fB.nameJa}（${fB.acronym}）の参加国・重複国・差集合を世界地図上でインタラクティブに比較分析。`,
        canonicalUrl,
        isDefault: false,
      };
    }
    return {
      title: `国際枠組み 掛け合わせ比較${countrySuffix} | World Blocs`,
      description: '2つの国際枠組み・条約の参加国をベン図と世界地図で重ね合わせて比較探索。',
      canonicalUrl,
      isDefault: false,
    };
  }

  // 3. 国・地域一覧 (/countries or ?mode=country)
  if (first === 'countries' || first === 'country' || qMode === 'country' || qMode === 'countries') {
    if (countryNameJa) {
      return {
        title: `${countryNameJa} (${rawCountry}) の参加国際枠組み | World Blocs`,
        description: `${countryNameJa}（${rawCountry}）が参加する同盟・国際条約・経済連携枠組みと世界銀行統計指標の一覧。`,
        canonicalUrl,
        isDefault: false,
      };
    }
    return {
      title: '国・地域別 参加枠組み一覧 | World Blocs',
      description: '世界205カ国・地域ごとに加盟している同盟・経済連携・国際条約を逆引き検索。',
      canonicalUrl,
      isDefault: false,
    };
  }

  // 4. 個別枠組み (/{ACRONYM} or ?f=...)
  const fwTarget =
    (first && first !== 'index.html' ? findMeta(segments[0]) : null) ||
    findMeta(params.get('f') || params.get('framework'));
  if (fwTarget) {
    const rawYear = (params.get('year') || params.get('y') || '').trim();
    const yearSuffix = /^\d{4}$/.test(rawYear) && rawYear !== '2026' ? ` (${rawYear}年時点)` : '';
    return {
      title: `${fwTarget.acronym} — ${fwTarget.nameJa}${yearSuffix}${countrySuffix} | World Blocs`,
      description: `${fwTarget.nameJa}（${fwTarget.acronym}）の参加国・締約国マップ、歴史的拡大タイムライン、一次資料記録を閲覧。`,
      canonicalUrl,
      isDefault: false,
    };
  }

  // 5. トップページ + ?country=... 単独指定
  if (countryNameJa) {
    return {
      title: `${countryNameJa} (${rawCountry}) | World Blocs`,
      description: `${countryNameJa}（${rawCountry}）が加盟・締約する国際枠組み・条約および統計指標プロファイル。`,
      canonicalUrl,
      isDefault: false,
    };
  }

  return {
    title: DEFAULT_OGP_TITLE,
    description: DEFAULT_OGP_DESCRIPTION,
    canonicalUrl,
    isDefault: true,
  };
}
