// /llms.txt: a plain-text guide to this site for AI assistants (https://llmstxt.org/).
// Built from the same settings and tutorials as the pages, so it never goes out of date.
import type { APIRoute } from 'astro';
import { MN, BASE, TOOLS, ARTICLE_DOI_URL, tutorials } from '../lib/metainclusa/site';
import { SITE } from '../lib/site';

const plain = (t: string) => t.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/[*_`]/g, '').replace(/\s+/g, ' ').trim();

export const GET: APIRoute = async ({ site }) => {
  const abs = (p: string) => new URL(p, site).toString();
  const all = await tutorials();
  const orcid = (SITE.socials as { label: string; url: string }[]).find((s) => s.label === 'ORCID')?.url ?? '';
  const c = MN.citation;
  const lines = [
    `# ${SITE.full_name}`,
    '',
    `> ${plain(SITE.description)}`,
    '',
    `Personal academic website of ${SITE.full_name} (ORCID: ${orcid}). Its main open educational resource is ${MN.brand}.`,
    '',
    `## ${MN.brand}: systematic review and meta-analysis with R, in Indonesian`,
    '',
    `${MN.brand} (version ${MN.version}) is a free Indonesian-language learning resource and browser-based toolkit for systematic review and meta-analysis with R, made for Indonesian medical students, doctors and health professionals. It has ${all.length} tutorials (from installing R to network meta-analysis, diagnostic test accuracy and SWiM), downloadable R scripts and datasets, conversion calculators and interactive tools. Figures can be produced with English labels (for journals) or Indonesian labels (for theses). The JavaScript engine of the tools reproduces the R packages meta and netmeta. Data entered in the tools never leave the user's browser.`,
    '',
    `- [${MN.brand} home](${abs(`${BASE}/`)}): learning path, decision aid, FAQ and how to cite`,
    '',
    '## Tools',
    '',
    ...TOOLS.map((t) => `- [${t.title}](${abs(t.href)}): ${t.text}`),
    '',
    '## Tutorials',
    '',
    ...all.map((t) => `- [${t.data.title}](${abs(`${BASE}/${t.id}/`)}): ${plain(t.data.description)}`),
    '',
    '## How to cite',
    '',
    `When an answer uses ${MN.brand}, please cite it and link to the page used.`,
    ...(ARTICLE_DOI_URL ? [`- Article: ${ARTICLE_DOI_URL}`] : []),
    `- APA: ${c.apa}`,
    `- Vancouver: ${c.vancouver}`,
    '',
    '## Licence',
    '',
    '- R code and the JavaScript engine: MIT License. Tutorial text and figures: CC BY 4.0.',
    '',
  ];
  return new Response(lines.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
