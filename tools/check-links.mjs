#!/usr/bin/env node
/**
 * twins.ren 构建产物链路、图标、结构与安全校验脚本
 * 独立 CLI，放 tools/ 而非 scripts/，防止被 Hexo 当插件自动加载。
 * 用法：node tools/check-links.mjs（或 npm run check）
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const PUBLIC_DIR = path.join(ROOT, 'public');
const SOURCE_DIR = path.join(ROOT, 'source');

const EXPECTED_TOPIC_SLUGS = [
  'care',
  'development',
  'education',
  'family',
  'feeding',
  'health',
  'pregnancy',
  'preterm',
  'products',
  'psychology',
  'routine',
  'sleep'
];

const EXPECTED_TOPIC_NAMES = new Set([
  '孕期保健', '喂养', '睡眠', '健康', '护理', '发育',
  '教育', '心理', '早产', '用品', '家庭', '日常安排'
]);

const EXPECTED_STAGE_SLUGS = ['pregnancy', '0-1', '1-3', '3-6'];
const EXPECTED_STAGE_NAMES = new Set(['孕期', '0-1岁', '1-3岁', '3-6岁']);

const REQUIRED_PATHS = [
  'index.html',
  'stories/index.html',
  'resources/index.html',
  'about/index.html',
  'posts/index.html',
  'categories/index.html',
  'tags/index.html',
  'robots.txt',
  'sitemap.xml',
  'search.xml',
  'img/brand-mark.svg',
  'img/favicon.png',
  'img/apple-touch-icon.png',
  'img/hero.webp',
  'img/about.webp',
  'img/og-cover.jpg',
  'img/wechat-qr.jpg',
  'lib/fontawesome/css/all.min.css',
  'lib/fontawesome/webfonts/fa-solid-900.woff2',
  'lib/fontawesome/webfonts/fa-regular-400.woff2',
  'lib/fontawesome/webfonts/fa-brands-400.woff2',
  'lib/fontawesome/webfonts/fa-v4compatibility.woff2',
  ...EXPECTED_TOPIC_SLUGS.map(s => `img/topics/${s}.webp`),
  ...EXPECTED_STAGE_SLUGS.map(s => `img/stages/${s}.webp`)
];

const EXPECTED_MIN_POSTS = 51;
const NON_BRAND_FA_PREFIXES = new Set(['fas', 'far', 'fal', 'fat', 'fad', 'fa-solid', 'fa-regular', 'fa-light', 'fa-thin', 'fa-duotone']);

const errors = [];
function fail(category, detail) {
  errors.push(`[${category}] ${detail}`);
}

function walkFiles(dir, predicate, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkFiles(full, predicate, out);
    } else if (!predicate || predicate(full)) {
      out.push(full);
    }
  }
  return out;
}

function resolvePublicTarget(rawUrl, fromHtmlFile) {
  const cleaned = rawUrl.split('#')[0].split('?')[0].trim();
  if (!cleaned) return { ok: true };

  let decoded;
  try {
    decoded = decodeURIComponent(cleaned);
  } catch {
    decoded = cleaned;
  }

  let relPath;
  if (decoded.startsWith('/')) {
    relPath = decoded.replace(/^\/+/, '');
  } else {
    const baseDir = path.relative(PUBLIC_DIR, path.dirname(fromHtmlFile));
    relPath = path.normalize(path.join(baseDir, decoded));
  }

  const candidate = path.join(PUBLIC_DIR, relPath);
  if (!candidate.startsWith(PUBLIC_DIR)) {
    return { ok: false, target: relPath };
  }

  if (fs.existsSync(candidate)) {
    const stat = fs.statSync(candidate);
    if (stat.isFile()) return { ok: true };
    if (stat.isDirectory() && fs.existsSync(path.join(candidate, 'index.html'))) {
      return { ok: true };
    }
  }
  if (fs.existsSync(candidate + '.html')) return { ok: true };
  return { ok: false, target: relPath };
}

function isExternalOrIgnoredHref(url) {
  if (!url) return true;
  const trimmed = url.trim();
  if (!trimmed || trimmed.startsWith('#')) return true;
  return /^(https?:|\/\/|mailto:|tel:|javascript:|data:)/i.test(trimmed);
}

// 0) 确认 public 目录存在
if (!fs.existsSync(PUBLIC_DIR)) {
  console.error('错误：未找到 public/ 目录，请先运行 npx hexo generate。');
  process.exit(1);
}

// 1) 解析 Font Awesome 7.3.1 定义的全部 .fa-* 类名
const faCssPath = path.join(SOURCE_DIR, 'lib/fontawesome/css/all.min.css');
const faDefinedClasses = new Set();
if (!fs.existsSync(faCssPath)) {
  fail('图标库', '缺少 source/lib/fontawesome/css/all.min.css');
} else {
  const faCss = fs.readFileSync(faCssPath, 'utf8');
  const faRe = /\.(fa-[a-z0-9-]+)(?=[^a-z0-9-]|$)/g;
  let m;
  while ((m = faRe.exec(faCss)) !== null) {
    faDefinedClasses.add(m[1]);
  }
}

// 2) 扫描全部 HTML 文件：死链 + 外部资源 + FA 图标 + 占位符与邮箱残留
const htmlFiles = walkFiles(PUBLIC_DIR, f => f.endsWith('.html'));
let checkedInternalLinks = 0;
let checkedFaTokens = 0;

const linkTagRe = /<(a|img|link|script)\b([^>]*)>/gi;
const attrRe = /\b(href|src|rel)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/gi;
const classTagRe = /<[a-z][a-z0-9-]*\b[^>]*\bclass\s*=\s*(?:"([^"]*)"|'([^']*)')[^>]*>/gi;
let renderedPostPages = 0;

for (const file of htmlFiles) {
  const relFile = path.relative(PUBLIC_DIR, file);
  const html = fs.readFileSync(file, 'utf8');

  // 2a) 禁止 jsdelivr / busuanzi
  if (/cdn\.jsdelivr\.net|busuanzi\.ibruce\.info|busuanzi_value_/i.test(html)) {
    fail('第三方外链', `${relFile} 包含 jsdelivr 或 busuanzi 引用`);
  }

  // 2b) 禁止残留占位符或旧邮箱
  if (/<!--\s*TWINS_[A-Z_]+\s*-->/.test(html)) {
    fail('占位符残留', `${relFile} 含未替换的 TWINS_* 占位符`);
  }
  if (html.includes('contact@twins.ren')) {
    fail('旧信息残留', `${relFile} 仍包含未确认的 contact@twins.ren`);
  }

  // 2b-2) 词条详情页结构校验：唯一免责声明 + 无旧免责残留 + hidden 广告槽
  if (html.includes('id="post"') && html.includes('id="article-container"')) {
    renderedPostPages += 1;
    const disclaimerCount = (html.match(/class="twins-disclaimer"/g) || []).length;
    if (disclaimerCount !== 1) {
      fail('免责声明数量', `${relFile} .twins-disclaimer 数量异常: ${disclaimerCount}（预期 1）`);
    }
    if (/<blockquote>\s*<p>(?:<strong>)?免责声明(?:<\/strong>)?[：:]/.test(html)) {
      fail('旧免责残留', `${relFile} 仍包含未清理的旧免责声明 blockquote`);
    }
    if (!/<section\b[^>]*class="featured-slot"[^>]*\bhidden\b/.test(html)) {
      fail('广告槽缺失', `${relFile} 缺少默认 hidden 的 section.featured-slot`);
    }
  }

  // 2c) 扫描 a/img/link/script 标签
  let tagMatch;
  linkTagRe.lastIndex = 0;
  while ((tagMatch = linkTagRe.exec(html)) !== null) {
    const tag = tagMatch[1].toLowerCase();
    const attrsStr = tagMatch[2];
    const attrs = {};
    let am;
    attrRe.lastIndex = 0;
    while ((am = attrRe.exec(attrsStr)) !== null) {
      attrs[am[1].toLowerCase()] = am[2] ?? am[3] ?? am[4] ?? '';
    }

    const url = tag === 'a' || tag === 'link' ? attrs.href : attrs.src;
    if (!url) continue;

    // 禁止外部 script / stylesheet / preload 资源
    if (tag === 'script' && /^(https?:)?\/\//i.test(url)) {
      fail('外部脚本', `${relFile} 引用外部脚本: ${url}`);
      continue;
    }
    if (
      tag === 'link' &&
      /\b(stylesheet|preload|prefetch|modulepreload)\b/i.test(attrs.rel || '') &&
      /^(https?:)?\/\//i.test(url)
    ) {
      fail('外部样式/资源', `${relFile} 引用外部 ${attrs.rel}: ${url}`);
      continue;
    }

    // 站内链接存在性检查
    if (!isExternalOrIgnoredHref(url)) {
      checkedInternalLinks += 1;
      const res = resolvePublicTarget(url, file);
      if (!res.ok) {
        fail('站内死链', `${relFile} -> <${tag}> ${url}（目标不存在: public/${res.target}）`);
      }
    }
  }

  // 2d) 扫描 Font Awesome 类名与 fa-weixin 仅限 fab/fa-brands
  let cm;
  classTagRe.lastIndex = 0;
  while ((cm = classTagRe.exec(html)) !== null) {
    const classStr = cm[1] ?? cm[2] ?? '';
    if (!/\bfa-/.test(classStr)) continue;
    const tokens = classStr.trim().split(/\s+/);
    const faTokens = tokens.filter(t => t.startsWith('fa-'));
    for (const token of faTokens) {
      checkedFaTokens += 1;
      if (faDefinedClasses.size > 0 && !faDefinedClasses.has(token)) {
        fail('无效 FA 图标', `${relFile} 使用了 FA 7.3.1 中不存在的类: ${token}`);
      }
      if (token === 'fa-weixin') {
        const hasBrand = tokens.includes('fab') || tokens.includes('fa-brands');
        const hasNonBrand = tokens.some(t => NON_BRAND_FA_PREFIXES.has(t));
        if (!hasBrand || hasNonBrand) {
          fail('微信图标前缀错误', `${relFile} 使用 fa-weixin 但前缀必须仅限 fab/fa-brands（class="${classStr}"）`);
        }
      }
    }
  }
}

// 2e) 检查站点自写 JS、CSS 与索引文件：FA 类名 / 外部依赖 / 旧邮箱残留
const customJsPath = path.join(PUBLIC_DIR, 'js/twins.js');
if (fs.existsSync(customJsPath)) {
  const jsText = fs.readFileSync(customJsPath, 'utf8');
  const jsFaRe = /\bfa-[a-z0-9-]+/g;
  let jm;
  while ((jm = jsFaRe.exec(jsText)) !== null) {
    checkedFaTokens += 1;
    if (faDefinedClasses.size > 0 && !faDefinedClasses.has(jm[0])) {
      fail('无效 FA 图标', `js/twins.js 使用了不存在的类: ${jm[0]}`);
    }
  }
  if (jsText.includes('contact@twins.ren')) {
    fail('旧信息残留', 'js/twins.js 仍包含 contact@twins.ren');
  }
}

const cssFiles = walkFiles(PUBLIC_DIR, f => f.endsWith('.css'));
for (const cssFile of cssFiles) {
  const relCss = path.relative(PUBLIC_DIR, cssFile);
  const cssText = fs.readFileSync(cssFile, 'utf8');
  if (/@import\s+(?:url\()?\s*['"]?(?:https?:)?\/\//i.test(cssText)) {
    fail('外部样式', `${relCss} 包含外部 @import`);
  }
  if (/url\(\s*['"]?(?:https?:)?\/\//i.test(cssText)) {
    fail('外部资源', `${relCss} 包含外部 url() 引用`);
  }
}

for (const extraRel of ['search.xml', 'sitemap.xml', 'robots.txt']) {
  const full = path.join(PUBLIC_DIR, extraRel);
  if (fs.existsSync(full)) {
    const content = fs.readFileSync(full, 'utf8');
    if (content.includes('contact@twins.ren')) {
      fail('旧信息残留', `${extraRel} 仍包含 contact@twins.ren`);
    }
  }
}

// 3) 校验目录结构与必须文件
for (const rel of REQUIRED_PATHS) {
  if (!fs.existsSync(path.join(PUBLIC_DIR, rel))) {
    fail('缺失产物', `public/${rel} 不存在`);
  }
}

// 3a) public/_data 不得存在
if (fs.existsSync(path.join(PUBLIC_DIR, '_data'))) {
  fail('数据泄露', 'public/_data/ 不应被复制到构建产物中');
}

// 3b) public/categories/ 恰好 12 个单层主题目录、无嵌套子分类
const categoriesDir = path.join(PUBLIC_DIR, 'categories');
if (!fs.existsSync(categoriesDir)) {
  fail('分类目录', 'public/categories/ 不存在');
} else {
  const catDirs = fs.readdirSync(categoriesDir, { withFileTypes: true })
    .filter(d => d.isDirectory())
    .map(d => d.name)
    .sort();
  if (catDirs.length !== EXPECTED_TOPIC_SLUGS.length || catDirs.join(',') !== EXPECTED_TOPIC_SLUGS.join(',')) {
    fail(
      '分类目录',
      `public/categories/ 目录与 12 主题不匹配。实际(${catDirs.length}): [${catDirs.join(', ')}]`
    );
  }
  for (const slug of catDirs) {
    const subDirs = fs.readdirSync(path.join(categoriesDir, slug), { withFileTypes: true })
      .filter(d => d.isDirectory() && d.name !== 'page')
      .map(d => d.name);
    if (subDirs.length > 0) {
      fail('嵌套子分类', `public/categories/${slug}/ 存在嵌套子目录: [${subDirs.join(', ')}]`);
    }
    if (!fs.existsSync(path.join(categoriesDir, slug, 'index.html'))) {
      fail('分类目录', `public/categories/${slug}/index.html 缺失`);
    }
  }
}

// 3c) public/tags/ 下 4 个阶段目录存在
for (const slug of EXPECTED_STAGE_SLUGS) {
  if (!fs.existsSync(path.join(PUBLIC_DIR, 'tags', slug, 'index.html'))) {
    fail('阶段目录', `public/tags/${slug}/index.html 缺失`);
  }
}

// 4) 校验静态数据与生成页面卡片数量一致
const storiesJsonPath = path.join(SOURCE_DIR, '_data/stories.json');
const resourcesJsonPath = path.join(SOURCE_DIR, '_data/resources.json');
if (fs.existsSync(storiesJsonPath)) {
  const stories = JSON.parse(fs.readFileSync(storiesJsonPath, 'utf8'));
  const storiesHtml = fs.readFileSync(path.join(PUBLIC_DIR, 'stories/index.html'), 'utf8');
  const renderedStories = (storiesHtml.match(/class="story-card"/g) || []).length;
  if (renderedStories !== stories.length) {
    fail('数据一致', `/stories/ 渲染条数(${renderedStories}) 与 stories.json(${stories.length}) 不一致`);
  }
} else {
  fail('静态数据', 'source/_data/stories.json 缺失');
}

if (fs.existsSync(resourcesJsonPath)) {
  const resources = JSON.parse(fs.readFileSync(resourcesJsonPath, 'utf8'));
  const resourcesHtml = fs.readFileSync(path.join(PUBLIC_DIR, 'resources/index.html'), 'utf8');
  const renderedResources = (resourcesHtml.match(/class="resource-card"/g) || []).length;
  if (renderedResources !== resources.length) {
    fail('数据一致', `/resources/ 渲染条数(${renderedResources}) 与 resources.json(${resources.length}) 不一致`);
  }
} else {
  fail('静态数据', 'source/_data/resources.json 缺失');
}

// 5) 校验全部词条 front matter（数量 >= 51、1 主题 category + 至少 1 个阶段 tag）
const postFiles = walkFiles(path.join(SOURCE_DIR, '_posts'), f => f.endsWith('.md'));
if (postFiles.length < EXPECTED_MIN_POSTS) {
  fail('词条数量', `source/_posts 词条数量(${postFiles.length}) 少于预期下限 ${EXPECTED_MIN_POSTS}`);
}
if (renderedPostPages !== postFiles.length) {
  fail('词条数量', `渲染词条详情页(${renderedPostPages}) 与 source/_posts(${postFiles.length}) 不一致`);
}
function parseListField(fm, key) {
  const inlineRe = new RegExp(`^${key}:\\s*\\[(.*?)\\]\\s*$`, 'm');
  const inlineMatch = fm.match(inlineRe);
  if (inlineMatch) {
    return inlineMatch[1]
      .split(',')
      .map(s => s.trim().replace(/^['"]|['"]$/g, ''))
      .filter(Boolean);
  }
  const blockRe = new RegExp(`^${key}:\\s*\\r?\\n((?:[ \\t]+-\\s+.*\\r?\\n?)+)`, 'm');
  const blockMatch = fm.match(blockRe);
  if (blockMatch) {
    return blockMatch[1]
      .split(/\r?\n/)
      .map(l => l.replace(/^\s*-\s*/, '').trim().replace(/^['"]|['"]$/g, ''))
      .filter(Boolean);
  }
  const singleRe = new RegExp(`^${key}:\\s*([^\\r\\n\\[#]+)$`, 'm');
  const singleMatch = fm.match(singleRe);
  if (singleMatch && singleMatch[1].trim()) {
    return [singleMatch[1].trim().replace(/^['"]|['"]$/g, '')];
  }
  return [];
}

for (const postFile of postFiles) {
  const text = fs.readFileSync(postFile, 'utf8');
  const fmMatch = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  const name = path.basename(postFile);
  if (!fmMatch) {
    fail('词条格式', `${name} 缺少 front matter`);
    continue;
  }
  const fm = fmMatch[1];
  const cats = parseListField(fm, 'categories');
  const tags = parseListField(fm, 'tags');
  if (cats.length !== 1 || !EXPECTED_TOPIC_NAMES.has(cats[0])) {
    fail('词条分类', `${name} categories 异常: [${cats.join(', ')}]`);
  }
  if (!tags.some(t => EXPECTED_STAGE_NAMES.has(t))) {
    fail('词条阶段', `${name} tags 缺少 4 阶段名: [${tags.join(', ')}]`);
  }
}

// 6) 输出结果
console.log('=== twins.ren 构建产物校验报告 ===');
console.log(`扫描 HTML 页面: ${htmlFiles.length} 个（其中词条详情页 ${renderedPostPages} 篇）`);
console.log(`核验站内链接/资源: ${checkedInternalLinks} 条`);
console.log(`核验 CSS 文件无外部依赖: ${cssFiles.length} 个`);
console.log(`核验 Font Awesome 图标引用: ${checkedFaTokens} 处（FA 7.3.1 定义类 ${faDefinedClasses.size} 个）`);
console.log(`核验词条 Front Matter: ${postFiles.length} 篇`);

if (errors.length > 0) {
  console.error(`\n校验失败，发现 ${errors.length} 处错误：`);
  for (const err of errors) {
    console.error(`  - ${err}`);
  }
  process.exit(1);
}

console.log('\n校验通过：0 errors');
