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
  'lib/fontawesome/css/all.min.css'
];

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
const classTagRe = /<(?:i|span|button|a|div)\b[^>]*\bclass\s*=\s*(?:"([^"]*)"|'([^']*)')[^>]*>/gi;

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

    // 禁止外部 script / stylesheet
    if (tag === 'script' && /^(https?:)?\/\//i.test(url)) {
      fail('外部脚本', `${relFile} 引用外部脚本: ${url}`);
      continue;
    }
    if (tag === 'link' && /\bstylesheet\b/i.test(attrs.rel || '') && /^(https?:)?\/\//i.test(url)) {
      fail('外部样式', `${relFile} 引用外部样式表: ${url}`);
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

  // 2d) 扫描 Font Awesome 类名与 fa-weixin 必须配 fab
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
      if (token === 'fa-weixin' && !tokens.includes('fab') && !tokens.includes('fa-brands')) {
        fail('微信图标前缀错误', `${relFile} 使用 fa-weixin 但缺少 fab/fa-brands 前缀（class="${classStr}"）`);
      }
    }
  }
}

// 2e) 也检查站点自写 JS 中的 fa-* 类名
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

// 5) 校验全部词条 front matter（1 主题 category + 至少 1 个阶段 tag）
const postFiles = walkFiles(path.join(SOURCE_DIR, '_posts'), f => f.endsWith('.md'));
function parseListField(fm, key) {
  const inlineRe = new RegExp(`^${key}:\\s*\\[(.*?)\\]\\s*$`, 'm');
  const inlineMatch = fm.match(inlineRe);
  if (inlineMatch) {
    return inlineMatch[1]
      .split(',')
      .map(s => s.trim().replace(/^['"]|['"]$/g, ''))
      .filter(Boolean);
  }
  const blockRe = new RegExp(`^${key}:\\s*\\n((?:[ \\t]+-\\s+.*\\n?)+)`, 'm');
  const blockMatch = fm.match(blockRe);
  if (blockMatch) {
    return blockMatch[1]
      .split('\n')
      .map(l => l.replace(/^\s*-\s*/, '').trim().replace(/^['"]|['"]$/g, ''))
      .filter(Boolean);
  }
  const singleRe = new RegExp(`^${key}:\\s*([^\\n\\[#]+)$`, 'm');
  const singleMatch = fm.match(singleRe);
  if (singleMatch && singleMatch[1].trim()) {
    return [singleMatch[1].trim().replace(/^['"]|['"]$/g, '')];
  }
  return [];
}

for (const postFile of postFiles) {
  const text = fs.readFileSync(postFile, 'utf8');
  const fmMatch = text.match(/^---\n([\s\S]*?)\n---/);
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
console.log(`扫描 HTML 页面: ${htmlFiles.length} 个`);
console.log(`核验站内链接/资源: ${checkedInternalLinks} 条`);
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
