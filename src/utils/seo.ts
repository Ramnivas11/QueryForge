import {
  CheatSectionSeoMeta,
  getCheatSectionSeoMetaById,
} from '../data/cheatsheet/seoMeta';
import { Question, QuestionCatalogEntry } from '../types/sql';
import { getQuestionBySlug, getSlug } from './slug';

export interface SeoConfig {
  title: string;
  description: string;
  canonicalPath: string | null;
  robots?: 'index, follow' | 'noindex, nofollow';
  jsonLd?: Record<string, unknown>;
}

export type StaticSeoRoute =
  | 'problems'
  | 'roadmap'
  | 'progress'
  | 'playground'
  | 'privacy'
  | 'terms';

function getOrigin(): string | null {
  const configuredOrigin = import.meta.env?.VITE_SITE_URL?.trim().replace(/\/+$/, '');
  if (configuredOrigin) {
    return configuredOrigin;
  }
  return typeof window !== 'undefined' && window.location.origin
    ? window.location.origin
    : null;
}

function upsertMetaTag(
  attrName: 'name' | 'property',
  attrValue: string,
  content: string
): void {
  if (typeof document === 'undefined') return;
  let el = document.head.querySelector<HTMLMetaElement>(
    `meta[${attrName}="${attrValue}"]`
  );
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function removeMetaTag(
  attrName: 'name' | 'property',
  attrValue: string
): void {
  if (typeof document === 'undefined') return;
  const el = document.head.querySelector<HTMLMetaElement>(
    `meta[${attrName}="${attrValue}"]`
  );
  if (el) {
    el.remove();
  }
}

function upsertCanonicalLink(url: string | null): void {
  if (typeof document === 'undefined') return;
  const existing = document.head.querySelector<HTMLLinkElement>(
    'link[rel="canonical"]'
  );
  if (!url) {
    if (existing) existing.remove();
    return;
  }
  let link = existing;
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', url);
}

function upsertDynamicJsonLd(payload?: Record<string, unknown>): void {
  if (typeof document === 'undefined') return;
  const existing = document.getElementById('queryforge-route-jsonld');
  if (!payload) {
    if (existing) existing.remove();
    return;
  }

  let script = existing as HTMLScriptElement | null;
  if (!script) {
    script = document.createElement('script');
    script.id = 'queryforge-route-jsonld';
    script.type = 'application/ld+json';
    document.head.appendChild(script);
  }
  script.textContent = JSON.stringify(payload);
}

export function applyRouteSeo(config: SeoConfig): void {
  if (typeof document === 'undefined') return;

  document.title = config.title;
  const origin = getOrigin();
  const canonicalUrl =
    origin && config.canonicalPath ? `${origin}${config.canonicalPath}` : null;
  const socialImageUrl = origin
    ? `${origin}/social-preview.png`
    : '/social-preview.png';
  const robotsValue = config.robots ?? 'index, follow';

  upsertMetaTag('name', 'description', config.description);
  upsertMetaTag('name', 'robots', robotsValue);
  upsertMetaTag('property', 'og:title', config.title);
  upsertMetaTag('property', 'og:description', config.description);
  upsertMetaTag('property', 'og:image', socialImageUrl);
  if (canonicalUrl) {
    upsertMetaTag('property', 'og:url', canonicalUrl);
  } else {
    removeMetaTag('property', 'og:url');
  }
  upsertMetaTag('name', 'twitter:title', config.title);
  upsertMetaTag('name', 'twitter:description', config.description);
  upsertMetaTag('name', 'twitter:image', socialImageUrl);
  upsertCanonicalLink(canonicalUrl);
  upsertDynamicJsonLd(config.jsonLd);
}

function stripMarkdownFormatting(text?: string): string {
  if (!text) return '';
  return text
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

export function buildProblemSeo(
  question: QuestionCatalogEntry | Question
): SeoConfig {
  const origin = getOrigin();
  const slug = getSlug(question);
  const canonicalPath = `/problems/${slug}`;
  const title = `${question.title} (${question.id}) – ${question.difficulty} SQL Problem · QueryForge`;

  const descriptionText =
    (question as Question).description ||
    `Practice SQL problem "${question.title}" (${question.difficulty}, ${question.topic}) on the ${question.databaseId} schema.`;
  const plainPrompt = stripMarkdownFormatting(descriptionText);
  const prefix = `${question.difficulty} ${question.topic} SQL challenge: `;
  const maxExcerptLen = Math.max(40, 158 - prefix.length);
  const excerpt =
    plainPrompt.length > maxExcerptLen
      ? `${plainPrompt.slice(0, maxExcerptLen - 3).trimEnd()}...`
      : plainPrompt;
  const description = `${prefix}${excerpt}`;

  return {
    title,
    description,
    canonicalPath,
    robots: 'index, follow',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'LearningResource',
      name: `${question.title} (${question.id}) — QueryForge SQL Challenge`,
      description,
      ...(origin ? { url: `${origin}${canonicalPath}` } : {}),
      learningResourceType: 'Interactive SQL Coding Problem',
      educationalLevel: question.difficulty,
      teaches: [question.topic],
      inLanguage: 'en',
      isAccessibleForFree: true,
    },
  };
}

export function buildStaticRouteSeo(route: StaticSeoRoute): SeoConfig {
  const origin = getOrigin();

  switch (route) {
    case 'problems': {
      const title =
        'SQL Problems Catalog – 368 Interactive Challenges · QueryForge';
      const description =
        'Practice 368 interactive SQL problems across 19 topics and 8 relational schemas with instant in-browser SQLite execution and result diffing.';
      return {
        title,
        description,
        canonicalPath: '/problems',
        robots: 'index, follow',
        jsonLd: {
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: 'QueryForge',
          applicationCategory: 'DeveloperApplication',
          operatingSystem: 'All',
          ...(origin ? { url: `${origin}/problems` } : {}),
          description,
          offers: {
            '@type': 'Offer',
            price: '0',
            priceCurrency: 'USD',
          },
        },
      };
    }
    case 'roadmap':
      return {
        title: 'SQL Mastery Roadmap – Staged Curriculum · QueryForge',
        description:
          'Follow a structured stage-by-stage SQL and DBMS learning roadmap from SELECT fundamentals to window functions, CTEs, and query optimization.',
        canonicalPath: '/roadmap',
        robots: 'index, follow',
      };
    case 'progress':
      return {
        title: 'Progress & Spaced Repetition Dashboard · QueryForge',
        description:
          'Track solved SQL problems, topic mastery heatmaps, speed drill high scores, and spaced repetition review schedules stored locally in your browser.',
        canonicalPath: '/progress',
        robots: 'index, follow',
      };
    case 'playground':
      return {
        title: 'SQL Sandbox – In-Browser SQLite Workbench · QueryForge',
        description:
          'Run ad-hoc SQL queries in an offline-capable WebAssembly SQLite sandbox with preloaded relational tables and instant result inspection.',
        canonicalPath: '/playground',
        robots: 'index, follow',
      };
    case 'privacy':
      return {
        title: 'Privacy Policy · QueryForge',
        description:
          'QueryForge executes all SQL queries locally in your browser via WebAssembly SQLite and stores your learning progress in local storage.',
        canonicalPath: '/privacy',
        robots: 'index, follow',
      };
    case 'terms':
      return {
        title: 'Terms of Use · QueryForge',
        description:
          'Terms and conditions for using the QueryForge interactive SQL practice platform and DBMS reference.',
        canonicalPath: '/terms',
        robots: 'index, follow',
      };
  }
}

export function buildNotFoundSeo(
  invalidTarget?: string,
  kind: 'page' | 'problem' | 'cheatsheet' = 'page'
): SeoConfig {
  const title =
    kind === 'problem'
      ? 'Problem Not Found (404) · QueryForge'
      : kind === 'cheatsheet'
      ? 'Cheatsheet Section Not Found (404) · QueryForge'
      : 'Page Not Found (404) · QueryForge';

  const label =
    kind === 'problem'
      ? 'SQL problem'
      : kind === 'cheatsheet'
      ? 'cheatsheet section'
      : 'page';

  const description = invalidTarget
    ? `The requested ${label} "${invalidTarget}" could not be found on QueryForge. Return to the problem catalog or DBMS cheatsheet to continue practicing.`
    : 'The requested page could not be found on QueryForge. Return to the problem catalog or DBMS cheatsheet to continue practicing.';

  return {
    title,
    description,
    canonicalPath: null,
    robots: 'noindex, nofollow',
    jsonLd: undefined,
  };
}

export function buildCheatsheetSectionSeo(
  section?: CheatSectionSeoMeta
): SeoConfig {
  const origin = getOrigin();

  if (!section) {
    const title =
      'DBMS & SQL Cheatsheet – Complete Interview & Exam Reference · QueryForge';
    const description =
      'Concise, original DBMS and SQL revision guide: ER modelling, keys, relational algebra, window functions, normalization (1NF–4NF), ACID, 2PL, MVCC, ARIES WAL, B+ trees, query optimization, and formulas.';
    return {
      title,
      description,
      canonicalPath: '/cheatsheet',
      robots: 'index, follow',
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'LearningResource',
        name: 'QueryForge DBMS & SQL Complete Revision Cheatsheet',
        description,
        ...(origin ? { url: `${origin}/cheatsheet` } : {}),
        learningResourceType: 'Study Guide & Reference Cheatsheet',
        educationalLevel: 'Intermediate to Advanced',
        teaches: [
          'Database Management Systems (DBMS)',
          'SQL Query Execution & Window Functions',
          'Database Normalization (1NF, 2NF, 3NF, BCNF, 4NF)',
          'ACID Transactions, 2PL, MVCC & ARIES Recovery',
          'B+ Tree Indexing & Query Optimization',
        ],
        inLanguage: 'en',
        isAccessibleForFree: true,
      },
    };
  }

  const title = `${section.number}. ${section.title} – DBMS & SQL Cheatsheet · QueryForge`;
  const description =
    section.summary.length > 158
      ? `${section.summary.slice(0, 155)}...`
      : section.summary;
  const canonicalPath = `/cheatsheet/${section.id}`;

  return {
    title,
    description,
    canonicalPath,
    robots: 'index, follow',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'LearningResource',
      name: `${section.number}. ${section.title} — QueryForge DBMS & SQL Cheatsheet`,
      description: section.summary,
      ...(origin ? { url: `${origin}${canonicalPath}` } : {}),
      learningResourceType: 'Technical Reference & Interactive Practice Guide',
      educationalLevel: 'University Exam & Software Engineering Interview',
      keywords: section.tags.join(', '),
      teaches: section.relatedTopics,
      isPartOf: {
        '@type': 'LearningResource',
        name: 'QueryForge DBMS & SQL Complete Cheatsheet',
        ...(origin ? { url: `${origin}/cheatsheet` } : {}),
      },
      inLanguage: 'en',
      isAccessibleForFree: true,
    },
  };
}

export function resolveSeoForPathname(pathname: string): SeoConfig {
  const cleanPath =
    pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname || '/';

  if (cleanPath === '/' || cleanPath === '/problems') {
    return buildStaticRouteSeo('problems');
  }
  if (cleanPath === '/roadmap') {
    return buildStaticRouteSeo('roadmap');
  }
  if (cleanPath === '/progress') {
    return buildStaticRouteSeo('progress');
  }
  if (cleanPath === '/playground') {
    return buildStaticRouteSeo('playground');
  }
  if (cleanPath === '/privacy') {
    return buildStaticRouteSeo('privacy');
  }
  if (cleanPath === '/terms') {
    return buildStaticRouteSeo('terms');
  }
  if (cleanPath === '/cheatsheet') {
    return buildCheatsheetSectionSeo(undefined);
  }

  const cheatsheetMatch = /^\/cheatsheet\/([^/]+)$/.exec(cleanPath);
  if (cheatsheetMatch) {
    const sectionId = decodeURIComponent(cheatsheetMatch[1]);
    const matchedSection = getCheatSectionSeoMetaById(sectionId);
    if (matchedSection) {
      return buildCheatsheetSectionSeo(matchedSection);
    }
    return buildNotFoundSeo(sectionId, 'cheatsheet');
  }

  const problemMatch = /^\/problems\/([^/]+)$/.exec(cleanPath);
  if (problemMatch) {
    const slug = decodeURIComponent(problemMatch[1]);
    const matchedQuestion = getQuestionBySlug(slug);
    if (matchedQuestion) {
      return buildProblemSeo(matchedQuestion);
    }
    return buildNotFoundSeo(slug, 'problem');
  }

  return buildNotFoundSeo(cleanPath, 'page');
}

