import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { allQuestions } from '../src/data/questions';
import { getQuestionBySlug, getSlug } from '../src/utils/slug';
import {
  allCheatSections,
  extractAllFlashcards,
  validateCheatsheetSections,
} from '../src/data/cheatsheet';
import {
  buildCheatsheetSectionSeo,
  buildProblemSeo,
  buildStaticRouteSeo,
  resolveSeoForPathname,
} from '../src/utils/seo';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function runCheatsheetValidationTests(): void {
  const validation = validateCheatsheetSections(allCheatSections);

  if (!validation.valid) {
    console.error('Cheatsheet validation errors:\n', validation.errors.join('\n'));
    throw new Error(
      `Cheatsheet validation failed with ${validation.errors.length} error(s).`
    );
  }

  if (allCheatSections.length < 14) {
    throw new Error(
      `Expected at least 14 cheatsheet sections, found ${allCheatSections.length}`
    );
  }

  const countWorkedExamplesInSection = (
    section: (typeof allCheatSections)[number] | undefined
  ): number => {
    if (!section) return 0;
    let count = 0;
    for (const block of section.blocks) {
      if (block.type === 'bullets') {
        const itemMatches = block.items.filter((item) =>
          /Worked Example\s*\d*/i.test(item)
        ).length;
        if (itemMatches > 0) {
          count += itemMatches;
          continue;
        }
      }
      if (block.title && /Worked Example/i.test(block.title)) {
        count += 1;
      }
    }
    return count;
  };

  // Verify Normalization worked examples (>= 3)
  const normSection = allCheatSections.find((s) => s.id === 'normalization');
  if (!normSection) {
    throw new Error('Missing normalization section');
  }
  const normWorkedCount = countWorkedExamplesInSection(normSection);
  if (normWorkedCount < 3) {
    throw new Error(
      `Normalization section requires at least 3 worked examples, found ${normWorkedCount}`
    );
  }

  // Verify Transactions & Concurrency worked examples (>= 2)
  const txSection = allCheatSections.find((s) => s.id === 'transactions');
  const ccSection = allCheatSections.find((s) => s.id === 'concurrency-control');
  const txWorkedCount =
    countWorkedExamplesInSection(txSection) +
    countWorkedExamplesInSection(ccSection);
  if (txWorkedCount < 2) {
    throw new Error(
      `Transactions/Concurrency sections require at least 2 worked examples, found ${txWorkedCount}`
    );
  }

  // Verify flashcards extraction
  const flashcards = extractAllFlashcards(allCheatSections);
  if (flashcards.length < 25) {
    throw new Error(
      `Expected at least 25 flashcards extracted from definitions and quizzes, found ${flashcards.length}`
    );
  }

  let totalQuizQuestions = 0;
  for (const section of allCheatSections) {
    for (const block of section.blocks) {
      if (block.type === 'quiz') {
        for (const q of block.questions) {
          totalQuizQuestions++;
          if (
            q.correctIndex < 0 ||
            q.correctIndex >= q.options.length ||
            typeof q.options[q.correctIndex] !== 'string'
          ) {
            throw new Error(
              `Invalid quiz correctIndex ${q.correctIndex} in section ${section.id}`
            );
          }
        }
      }
    }
  }

  console.log(
    `✓ Cheatsheet tests passed: ${allCheatSections.length} sections, ${totalQuizQuestions} MCQs, ${flashcards.length} flashcards verified.`
  );
}

interface SitemapRouteEntry {
  path: string;
  priority: string;
  changefreq: string;
}

function getAllSitemapRoutes(): SitemapRouteEntry[] {
  const staticRoutes: SitemapRouteEntry[] = [
    { path: '/problems', priority: '1.0', changefreq: 'weekly' },
    { path: '/cheatsheet', priority: '0.9', changefreq: 'weekly' },
    { path: '/roadmap', priority: '0.8', changefreq: 'monthly' },
    { path: '/progress', priority: '0.7', changefreq: 'monthly' },
    { path: '/playground', priority: '0.8', changefreq: 'monthly' },
  ];

  const cheatsheetRoutes: SitemapRouteEntry[] = allCheatSections.map((sec) => ({
    path: `/cheatsheet/${sec.id}`,
    priority: '0.85',
    changefreq: 'monthly',
  }));

  const problemRoutes: SitemapRouteEntry[] = allQuestions.map((q) => ({
    path: `/problems/${getSlug(q)}`,
    priority: '0.75',
    changefreq: 'monthly',
  }));

  return [...staticRoutes, ...cheatsheetRoutes, ...problemRoutes];
}

function runSeoAndSitemapValidationTests(): void {
  const seenSlugs = new Set<string>();
  for (const question of allQuestions) {
    const slug = getSlug(question);
    if (!slug || !/^[a-z0-9-]+$/.test(slug)) {
      throw new Error(`Invalid slug "${slug}" generated for question ${question.id}`);
    }
    if (seenSlugs.has(slug)) {
      throw new Error(`Duplicate question slug detected: "${slug}"`);
    }
    seenSlugs.add(slug);

    const resolvedQuestion = getQuestionBySlug(slug);
    if (!resolvedQuestion || resolvedQuestion.id !== question.id) {
      throw new Error(`Slug "${slug}" did not round-trip to question ${question.id}`);
    }

    const problemSeo = resolveSeoForPathname(`/problems/${slug}`);
    if (problemSeo.canonicalPath !== `/problems/${slug}`) {
      throw new Error(
        `Problem route /problems/${slug} returned canonicalPath=${String(problemSeo.canonicalPath)}`
      );
    }
    if (problemSeo.robots !== 'index, follow') {
      throw new Error(
        `Problem route /problems/${slug} should be indexable, got robots="${problemSeo.robots}"`
      );
    }
    if (!problemSeo.title.includes(question.title) || !problemSeo.title.includes(question.id)) {
      throw new Error(
        `Problem route /problems/${slug} title "${problemSeo.title}" is missing problem title or ID`
      );
    }
    if (!problemSeo.description || problemSeo.description.length < 30) {
      throw new Error(
        `Problem route /problems/${slug} has an invalid description: "${problemSeo.description}"`
      );
    }
    if (!problemSeo.jsonLd || problemSeo.jsonLd['@type'] !== 'LearningResource') {
      throw new Error(`Problem route /problems/${slug} is missing LearningResource JSON-LD`);
    }
  }

  const allRoutes = getAllSitemapRoutes();
  const seenPaths = new Set<string>();
  for (const route of allRoutes) {
    if (!route.path.startsWith('/') || route.path.includes(' ')) {
      throw new Error(`Invalid sitemap route path: "${route.path}"`);
    }
    if (seenPaths.has(route.path)) {
      throw new Error(`Duplicate sitemap route path: "${route.path}"`);
    }
    seenPaths.add(route.path);

    const seo = resolveSeoForPathname(route.path);
    if (seo.canonicalPath !== route.path) {
      throw new Error(
        `Sitemap route "${route.path}" resolved to mismatched canonicalPath "${String(seo.canonicalPath)}"`
      );
    }
    if (seo.robots !== 'index, follow') {
      throw new Error(
        `Sitemap route "${route.path}" must have robots="index, follow", found "${seo.robots}"`
      );
    }
    if (!seo.title || !seo.description) {
      throw new Error(`Sitemap route "${route.path}" is missing title or description`);
    }
  }

  const unknownRoutes = [
    '/unknown-page',
    '/problems/non-existent-problem-slug',
    '/problems/q-1-select-all-employees/extra',
    '/cheatsheet/non-existent-cheatsheet-section',
    '/cheatsheet/dbms-basics/extra',
    '/roadmap/extra',
    '/progress/extra',
    '/playground/extra',
  ];

  for (const invalidPath of unknownRoutes) {
    const seo = resolveSeoForPathname(invalidPath);
    if (seo.canonicalPath !== null) {
      throw new Error(
        `Unknown route "${invalidPath}" must have canonicalPath=null, got "${seo.canonicalPath}"`
      );
    }
    if (seo.robots !== 'noindex, nofollow') {
      throw new Error(
        `Unknown route "${invalidPath}" must have robots="noindex, nofollow", got "${seo.robots}"`
      );
    }
    if (!seo.title.includes('404')) {
      throw new Error(
        `Unknown route "${invalidPath}" must have a 404 title, got "${seo.title}"`
      );
    }
    if (seo.jsonLd !== undefined) {
      throw new Error(`Unknown route "${invalidPath}" must not include JSON-LD metadata`);
    }
  }

  console.log(
    `✓ SEO & route validation passed: ${allRoutes.length} sitemap routes and ${unknownRoutes.length} unknown-route 404 guards verified.`
  );
}

function getConfiguredSiteUrl(): string | null {
  const value = (process.env.VITE_SITE_URL ?? '').trim().replace(/\/+$/, '');
  return value || null;
}

function generateSitemapAndRobots(siteUrl: string | null): void {
  const baseUrl = siteUrl ?? '';
  const allRoutes = getAllSitemapRoutes();

  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${allRoutes
  .map(
    (r) => `  <url>
    <loc>${baseUrl}${r.path}</loc>
    <changefreq>${r.changefreq}</changefreq>
    <priority>${r.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>
`;

  const robotsTxt = `User-agent: *
Allow: /

Sitemap: ${baseUrl}/sitemap.xml
`;

  const publicDir = path.join(rootDir, 'public');
  fs.mkdirSync(publicDir, { recursive: true });
  fs.writeFileSync(path.join(publicDir, 'sitemap.xml'), sitemapXml, 'utf8');
  fs.writeFileSync(path.join(publicDir, 'robots.txt'), robotsTxt, 'utf8');
  console.log(
    `✓ Generated public/sitemap.xml (${allRoutes.length} URLs) and public/robots.txt${siteUrl ? ` for ${siteUrl}` : ' with relative paths (VITE_SITE_URL unset)'}.`
  );
}

function injectHeadTagsIntoHtml(
  templateHtml: string,
  options: {
    title: string;
    description: string;
    canonicalUrl: string | null;
    origin: string | null;
    robots?: 'index, follow' | 'noindex, nofollow';
    jsonLd?: Record<string, unknown>;
  }
): string {
  const safeTitle = escapeHtmlAttr(options.title);
  const safeDesc = escapeHtmlAttr(options.description);
  const safeRobots = escapeHtmlAttr(options.robots ?? 'index, follow');
  const jsonLdStr = options.jsonLd ? JSON.stringify(options.jsonLd) : '';

  let html = templateHtml.replace(
    /<title>[\s\S]*?<\/title>/i,
    `<title>${safeTitle}</title>`
  );

  html = html.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="description" content="${safeDesc}" />`
  );

  if (/<meta\s+name="robots"\s+content="[^"]*"\s*\/?>/i.test(html)) {
    html = html.replace(
      /<meta\s+name="robots"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="robots" content="${safeRobots}" />`
    );
  } else {
    html = html.replace(
      /<\/head>/i,
      `    <meta name="robots" content="${safeRobots}" />\n  </head>`
    );
  }

  html = html.replace(
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:title" content="${safeTitle}" />`
  );

  html = html.replace(
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:description" content="${safeDesc}" />`
  );

  html = html.replace(
    /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:title" content="${safeTitle}" />`
  );

  html = html.replace(
    /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:description" content="${safeDesc}" />`
  );

  const extraTags: string[] = [];
  if (options.canonicalUrl) {
    const safeUrl = escapeHtmlAttr(options.canonicalUrl);
    const canonicalTag = `<link rel="canonical" href="${safeUrl}" />`;
    const ogUrlTag = `<meta property="og:url" content="${safeUrl}" />`;
    if (/<link\s+rel="canonical"/i.test(html)) {
      html = html.replace(/<link\s+rel="canonical"[^>]*\/?\s*>/i, canonicalTag);
    } else extraTags.push(`    ${canonicalTag}`);
    if (/<meta\s+property="og:url"/i.test(html)) {
      html = html.replace(/<meta\s+property="og:url"[^>]*\/?\s*>/i, ogUrlTag);
    } else extraTags.push(`    ${ogUrlTag}`);
  } else {
    html = html.replace(/<link\s+rel="canonical"[^>]*\/?\s*>/ig, '');
    html = html.replace(/<meta\s+property="og:url"[^>]*\/?\s*>/ig, '');
  }
  const socialImage = escapeHtmlAttr(
    options.origin ? `${options.origin}/social-preview.png` : '/social-preview.png'
  );
  const ogImageTag = `<meta property="og:image" content="${socialImage}" />`;
  const twitterImageTag = `<meta name="twitter:image" content="${socialImage}" />`;
  if (/<meta\s+property="og:image"/i.test(html)) {
    html = html.replace(/<meta\s+property="og:image"[^>]*\/?\s*>/i, ogImageTag);
  } else extraTags.push(`    ${ogImageTag}`);
  if (/<meta\s+name="twitter:image"/i.test(html)) {
    html = html.replace(/<meta\s+name="twitter:image"[^>]*\/?\s*>/i, twitterImageTag);
  } else extraTags.push(`    ${twitterImageTag}`);
  if (jsonLdStr) {
    extraTags.push(
      `    <script id="queryforge-route-jsonld" type="application/ld+json">${jsonLdStr}</script>`
    );
  }

  if (extraTags.length > 0) {
    html = html.replace(/<\/head>/i, `${extraTags.join('\n')}\n  </head>`);
  }

  return html;
}

function prerenderDistRoutes(origin: string | null): void {
  const distDir = path.join(rootDir, 'dist');
  const distIndex = path.join(distDir, 'index.html');
  if (!fs.existsSync(distIndex)) {
    return;
  }

  const templateHtml = fs.readFileSync(distIndex, 'utf8');

  // Copy updated sitemap.xml and robots.txt to dist/ as well
  const publicSitemap = path.join(rootDir, 'public', 'sitemap.xml');
  const publicRobots = path.join(rootDir, 'public', 'robots.txt');
  if (fs.existsSync(publicSitemap)) {
    fs.copyFileSync(publicSitemap, path.join(distDir, 'sitemap.xml'));
  }
  if (fs.existsSync(publicRobots)) {
    fs.copyFileSync(publicRobots, path.join(distDir, 'robots.txt'));
  }

  const writeRouteHtml = (routePath: string, seo: ReturnType<typeof resolveSeoForPathname>) => {
    const relativeDir = routePath.replace(/^\/+/, '');
    const targetDir = path.join(distDir, relativeDir);
    fs.mkdirSync(targetDir, { recursive: true });
    const html = injectHeadTagsIntoHtml(templateHtml, {
      title: seo.title,
      description: seo.description,
      canonicalUrl: origin && seo.canonicalPath ? `${origin}${seo.canonicalPath}` : null,
      origin,
      robots: seo.robots,
      jsonLd: seo.jsonLd,
    });
    fs.writeFileSync(path.join(targetDir, 'index.html'), html, 'utf8');
  };

  // Prerender the root catalog as well as its explicit /problems route.
  writeRouteHtml('/', buildStaticRouteSeo('problems'));

  // Prerender static app routes
  for (const staticRoute of [
    'problems',
    'roadmap',
    'progress',
    'playground',
    'privacy',
    'terms',
  ] as const) {
    writeRouteHtml(`/${staticRoute}`, buildStaticRouteSeo(staticRoute));
  }

  // Prerender /cheatsheet and /cheatsheet/:sectionId
  writeRouteHtml('/cheatsheet', buildCheatsheetSectionSeo(undefined));
  for (const section of allCheatSections) {
    writeRouteHtml(`/cheatsheet/${section.id}`, buildCheatsheetSectionSeo(section));
  }

  // Prerender /problems/:slug for all questions
  for (const question of allQuestions) {
    const slug = getSlug(question);
    writeRouteHtml(`/problems/${slug}`, buildProblemSeo(question));
  }

  const rootHtml = fs.readFileSync(distIndex, 'utf8');
  if (origin) {
    const rootCanonicalPath = buildStaticRouteSeo('problems').canonicalPath;
    if (
      !rootCanonicalPath ||
      !rootHtml.includes(`<link rel="canonical" href="${origin}${rootCanonicalPath}" />`)
    ) {
      throw new Error('Rendered root HTML is missing its absolute canonical URL.');
    }
    if (!rootHtml.includes(`${origin}/social-preview.png`)) {
      throw new Error('Rendered root HTML is missing its absolute social preview URL.');
    }
  } else {
    if (/<link\s+rel="canonical"/i.test(rootHtml)) {
      throw new Error('Rendered root HTML must omit canonical URL when VITE_SITE_URL is unset.');
    }
    if (!rootHtml.includes('content="/social-preview.png"')) {
      throw new Error('Rendered root HTML should use a relative social preview URL when VITE_SITE_URL is unset.');
    }
  }

  const notFoundPath = path.join(distDir, '404.html');
  if (!fs.existsSync(notFoundPath)) {
    throw new Error('Production output must include public/404.html.');
  }
  const notFoundHtml = fs.readFileSync(notFoundPath, 'utf8');
  if (
    !notFoundHtml.includes('noindex, nofollow') ||
    /<link\s+rel="canonical"/i.test(notFoundHtml)
  ) {
    throw new Error('Static 404 page must be noindex and have no canonical URL.');
  }
  const vercelConfig = JSON.parse(
    fs.readFileSync(path.join(rootDir, 'vercel.json'), 'utf8')
  ) as { rewrites?: unknown[] };
  if (vercelConfig.rewrites?.length) {
    throw new Error('A catch-all Vercel rewrite would turn unknown URLs into soft 404s.');
  }

  console.log(
    `✓ Prerendered static routes, ${allCheatSections.length + 1} cheatsheet routes, and ${allQuestions.length} problem routes in dist/.`
  );
}

const siteUrl = getConfiguredSiteUrl();
if (!siteUrl) {
  console.warn(
    '⚠ Warning: VITE_SITE_URL is not set. Canonical tags will be omitted and SEO/sitemap URLs will be relative. Set VITE_SITE_URL (e.g. https://your-domain.example) for production builds.'
  );
}

runCheatsheetValidationTests();
runSeoAndSitemapValidationTests();
generateSitemapAndRobots(siteUrl);
prerenderDistRoutes(siteUrl);

