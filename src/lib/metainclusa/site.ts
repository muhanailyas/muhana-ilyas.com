// MetaInclusa helpers shared by the module pages.
// Texts live in content/settings/metainclusa.json (Admin > MetaInclusa: halaman utama dan pengaturan).
import settings from '../../../content/settings/metainclusa.json';
import { getCollection, type CollectionEntry } from 'astro:content';

export type MnSettings = typeof settings;
export const MN = settings as MnSettings;
export const BASE = '/teaching/meta-analisis';
export const OG_IMAGE = '/uploads/images/metainclusa/og-metainclusa.png';

// Structured data shared by all MetaInclusa pages: one consistent author identity (ORCID and profiles)
// and, once the article is published, its DOI (Admin > MetaInclusa > Cara mengutip > DOI artikel).
import site from '../../../content/settings/site.json';
const PROFILE_LABELS = ['ORCID', 'Google Scholar', 'Scopus', 'ResearchGate', 'GitHub', 'LinkedIn'];
export const AUTHOR_LD = {
  '@type': 'Person', name: site.full_name, url: 'https://muhana-ilyas.com/',
  sameAs: (site.socials as { label: string; url: string }[]).filter((s) => PROFILE_LABELS.includes(s.label)).map((s) => s.url),
};
const doi = (settings.citation as { article_doi?: string }).article_doi?.trim();
export const ARTICLE_DOI_URL = doi ? `https://doi.org/${doi.replace(/^https?:\/\/(dx\.)?doi\.org\//, '')}` : '';
/** Extra schema.org fields that point search engines and AI assistants to the citable article. */
export const ARTICLE_LD = ARTICLE_DOI_URL
  ? { citation: ARTICLE_DOI_URL, subjectOf: { '@type': 'ScholarlyArticle', url: ARTICLE_DOI_URL, sameAs: ARTICLE_DOI_URL, author: AUTHOR_LD } }
  : {};

export const LEVELS = {
  dasar: { label: 'Dasar', desc: 'Mulai di sini: instalasi, bahasa R, menyiapkan data, dan konsep inti.' },
  inti: { label: 'Inti', desc: 'Analisis yang paling sering dipakai: single-arm dan dua kelompok.' },
  lanjutan: { label: 'Lanjutan', desc: 'Menguji kekokohan hasil dan menjelaskan heterogenitas.' },
  khusus: { label: 'Khusus', desc: 'Network meta-analysis, uji diagnostik, risiko bias, SWiM, dan pelaporan.' },
} as const;
export type Level = keyof typeof LEVELS;
const levelRank: Record<string, number> = { dasar: 0, inti: 1, lanjutan: 2, khusus: 3 };

/** All published tutorials in reading order. */
export async function tutorials(): Promise<CollectionEntry<'metainclusa'>[]> {
  const all = await getCollection('metainclusa', (t) => !t.data.draft);
  return all.sort((a, b) => levelRank[a.data.level] - levelRank[b.data.level] || (a.data.order ?? 999) - (b.data.order ?? 999));
}

export const TOOLS = [
  { href: `${BASE}/forest-plot/`, title: 'Forest Plot Generator', beta: true, text: 'Tempel data dari Excel: forest, funnel, leave-one-out, kumulatif, Baujat, subgrup, meta-regresi, teks laporan dan kode R.', icon: 'forest' },
  { href: `${BASE}/kalkulator/`, title: 'Kalkulator konversi', beta: false, text: 'SE, CI dan nilai p ke SD; median/IQR ke rerata; gabung kelompok; OR, RR, SMD, HR; satuan laboratorium.', icon: 'calc' },
  { href: `${BASE}/network-plot/`, title: 'Network meta-analysis', beta: true, text: 'Grafik jaringan, tabel liga, forest vs pembanding dan P-score untuk studi dua lengan.', icon: 'network' },
  { href: `${BASE}/risiko-bias/`, title: 'Plot risiko bias', beta: true, text: 'Traffic light dan ringkasan untuk RoB 2, ROBINS-I, EPHPP dan Newcastle-Ottawa.', icon: 'rob' },
  { href: `${BASE}/prisma/`, title: 'Diagram PRISMA 2020', beta: true, text: 'Isi angka setiap tahap, periksa konsistensinya, unduh diagram siap naskah.', icon: 'prisma' },
];

/** Small inline icons (stroke = currentColor) */
export const ICONS: Record<string, string> = {
  forest: '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2"><line x1="20" y1="4" x2="20" y2="36" stroke-dasharray="2 2"/><line x1="8" y1="9" x2="26" y2="9"/><rect x="15" y="6" width="6" height="6" fill="currentColor"/><line x1="14" y1="17" x2="34" y2="17"/><rect x="22" y="15" width="4" height="4" fill="currentColor"/><line x1="6" y1="25" x2="22" y2="25"/><rect x="12" y="23" width="5" height="5" fill="currentColor"/><path d="M12 33 L20 30 L28 33 L20 36 Z" fill="currentColor"/></svg>',
  calc: '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2"><rect x="8" y="4" width="24" height="32" rx="3"/><rect x="12" y="8" width="16" height="7"/><circle cx="14" cy="21" r="1.4" fill="currentColor"/><circle cx="20" cy="21" r="1.4" fill="currentColor"/><circle cx="26" cy="21" r="1.4" fill="currentColor"/><circle cx="14" cy="27" r="1.4" fill="currentColor"/><circle cx="20" cy="27" r="1.4" fill="currentColor"/><circle cx="26" cy="27" r="1.4" fill="currentColor"/><line x1="12" y1="32" x2="28" y2="32"/></svg>',
  network: '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2"><line x1="20" y1="6" x2="7" y2="26"/><line x1="20" y1="6" x2="33" y2="26"/><line x1="7" y1="26" x2="33" y2="26"/><line x1="20" y1="6" x2="20" y2="35" stroke-width="3.5"/><line x1="7" y1="26" x2="20" y2="35"/><line x1="33" y1="26" x2="20" y2="35"/><circle cx="20" cy="6" r="3.5" fill="currentColor"/><circle cx="7" cy="26" r="3.5" fill="currentColor"/><circle cx="33" cy="26" r="3.5" fill="currentColor"/><circle cx="20" cy="35" r="3.5" fill="currentColor"/></svg>',
  rob: '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2"><circle cx="9" cy="10" r="4" fill="currentColor"/><circle cx="20" cy="10" r="4"/><circle cx="31" cy="10" r="4" fill="currentColor"/><circle cx="9" cy="21" r="4"/><circle cx="20" cy="21" r="4" fill="currentColor"/><circle cx="31" cy="21" r="4"/><rect x="5" y="30" width="30" height="5"/><rect x="5" y="30" width="18" height="5" fill="currentColor"/></svg>',
  prisma: '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2"><rect x="6" y="3" width="16" height="7"/><rect x="6" y="16" width="16" height="7"/><rect x="6" y="29" width="16" height="8" fill="currentColor"/><rect x="27" y="16" width="9" height="7"/><line x1="14" y1="10" x2="14" y2="16"/><line x1="14" y1="23" x2="14" y2="29"/><line x1="22" y1="19.5" x2="27" y2="19.5"/></svg>',
  book: '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 8 Q14 5 20 9 Q26 5 34 8 V33 Q26 30 20 34 Q14 30 6 33 Z"/><line x1="20" y1="9" x2="20" y2="34"/></svg>',
};

/** Hero illustration: a small forest plot in the site's line style */
export const HERO_SVG = `<svg class="mn-hero-fig" viewBox="0 0 240 200" fill="none" stroke="currentColor" role="img" aria-label="Ilustrasi forest plot">
<line x1="120" y1="12" x2="120" y2="170" stroke-width="1"/>
<line x1="138" y1="12" x2="138" y2="170" stroke-width="1" stroke-dasharray="3 3"/>
${[[30, 70, 170, 13], [50, 100, 205, 9], [70, 92, 160, 15], [90, 40, 150, 11], [110, 110, 190, 10], [130, 120, 180, 14]].map(([y, a, b, s]) => `<line x1="${a}" y1="${y}" x2="${b}" y2="${y}" stroke-width="1.2"/><rect x="${(a + b) / 2 - s / 2}" y="${y - s / 2}" width="${s}" height="${s}" fill="#032f3c" stroke="none"/>`).join('')}
<path d="M112 155 L138 148 L164 155 L138 162 Z" fill="#ca3737" stroke="none"/>
<line x1="40" y1="178" x2="210" y2="178" stroke-width="1"/>
${[40, 80, 120, 160, 200].map((x) => `<line x1="${x}" y1="178" x2="${x}" y2="183" stroke-width="1"/>`).join('')}
</svg>`;

export function crumbsLD(items: { name: string; url: string }[], site: URL | undefined) {
  return {
    '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: new URL(it.url, site).toString() })),
  };
}

/** Published papers whose data are used as examples (Vancouver style). */
export const PAPERS = [
  { key: 'rvd', cite: 'Wijayanto MA, Tristan CD, Lukas GA, Rahma AA, Ilyas MF, Myrtha R, Muliawan HS, Siswanto BB. Prevalence and associated outcomes of right ventricular dysfunction in peripartum cardiomyopathy: a systematic review, meta-analysis and meta-regression. Open Heart. 2025;12(2):e003253.', doi: '10.1136/openhrt-2025-003253', used: 'Single-arm proporsi dan rerata, leave-one-out, subgrup, kumulatif, bias publikasi, meta-regresi, MD, RR, HR' },
  { key: 'zf', cite: 'Irnizarifka, Tristan CD, Wijayanto MA, Myrtha R, Modesty K, Rahma AA, Budiono EA, Rahman ARK, Hamka MF, Ilyas MF. Zero-fluoroscopy versus fluoroscopy-guided catheter ablation in ventricular arrhythmia: a systematic review and meta-analysis. Narra J. 2025;5(2):e2094.', doi: '10.52225/narraj.v5i2.2094', used: 'Dua kelompok biner (RR) dan kontinu (MD, SMD), analisis sensitivitas dan influence' },
  { key: 'acu', cite: 'Nurwati I, Tristan CD, Modesty K, Kynaya EM, Hanif I, Sudiono NE, Ilyas MF. Safety of acupuncture in polycystic ovary syndrome: a systematic review and meta-analysis of randomized controlled trials. Med Acupunct. 2025;37(4):281-91.', doi: '10.1177/19336586251360119', used: 'Odds ratio Mantel-Haenszel, kejadian langka dan sel nol' },
  { key: 'gerd', cite: 'Nurita R, Faturohman A, Santoso FM, Magdalena B, Ilyas MF. Bidirectional association between gastroesophageal reflux disease and bipolar disorder: a systematic review and meta-analysis of longitudinal studies. Middle East J Dig Dis. 2025;17(1):68-75.', doi: '10.34172/mejdd.2025.411', used: 'Mereplikasi hasil RevMan di R' },
  { key: 'hit', cite: 'Cantika CC, Wiradiharja MNHR, Fahreza L, Putri CI, Ahmad V, Ilyas MF, Wijayanto MA, Febrianto AP. High-intensity training on patients with hypertrophic cardiomyopathy: a systematic review. Egypt Heart J. 2025;77:45.', doi: '10.1186/s43044-025-00642-2', used: 'SWiM, ukuran efek tanpa pooling, risiko bias EPHPP' },
  { key: 'alp', cite: 'Tristan CD, Nugroho NA, Wijayanto MA, Kynaya EM, Ilyas MF. Autopsy findings and histopathological changes in aluminum phosphide-related death: a systematic literature review and meta-analysis. Egypt J Forensic Sci. 2025;15:28.', doi: '10.1186/s41935-025-00446-0', used: 'Proporsi mendekati 100% dan contoh diagram PRISMA' },
  { key: 'ssp', cite: 'Wijayanto MA, Myrtha R, Lukas GA, Rahma AA, Hanifa SN, Zahira HA, Ilyas MF. Outcomes of subsequent pregnancy in women with peripartum cardiomyopathy: a systematic review and meta-analysis. Open Heart. 2024;11(1):e002626.', doi: '10.1136/openhrt-2024-002626', used: 'Contoh pemilihan model dan pelaporan' },
  { key: 'olez', cite: 'Tristan CD, Myrtha R, Wijayanto MA, Kynaya EM, Hamka MF, Sudiono NE, Rusyidi MA, Ilyas MF. Efficacy and safety of olezarsen in dyslipidemia: a systematic review and dose-response meta-analysis of randomized controlled trials. J Saudi Heart Assoc. 2025;37(3):3.', doi: '10.37616/2212-5043.1439', used: 'Pengantar meta-analisis dosis-respons (meta-regresi)' },
];
