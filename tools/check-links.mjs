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

// 广告槽合规白名单：仅允许「用品」分类词条输出 hidden 的 featured-slot
const ALLOWED_AD_TOPICS = new Set(['用品']);

// 允许外链的 <link rel>（非静态资源加载型）
const NON_RESOURCE_LINK_RELS = new Set([
  'canonical',
  'alternate',
  'openid',
  'author',
  'license',
  'prev',
  'next',
  'me',
  'pingback',
  'webmention'
]);

// 禁止加载外部静态资源的 src 标签集合
const STATIC_SRC_TAGS = new Set(['script', 'img', 'iframe', 'source', 'video', 'audio', 'embed']);

const REQUIRED_PATHS = [
  'index.html',
  'stories/index.html',
  'resources/index.html',
  'about/index.html',
  'posts/index.html',
  'categories/index.html',
  'tags/index.html',
  'CNAME',
  '.nojekyll',
  'favicon.ico',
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

function stripScriptAndStyleBody(html) {
  return html
    .replace(/(<script\b[^>]*>)[\s\S]*?(<\/script>)/gi, '$1$2')
    .replace(/(<style\b[^>]*>)[\s\S]*?(<\/style>)/gi, '$1$2');
}

export function parseTagAttrs(attrsStr) {
  const attrs = Object.create(null);
  const str = String(attrsStr || '');
  const len = str.length;
  let i = 0;

  while (i < len) {
    // 跳过前导空白与自闭合斜杠
    while (i < len && (/\s/.test(str[i]) || str[i] === '/')) {
      i += 1;
    }
    if (i >= len) break;

    // 顺序读取属性名（允许紧接在前一个闭合引号之后而无空格）
    const nameStart = i;
    while (i < len && !/[\s=\/>"']/.test(str[i])) {
      i += 1;
    }
    if (i === nameStart) {
      i += 1;
      continue;
    }
    const name = str.slice(nameStart, i).toLowerCase();

    while (i < len && /\s/.test(str[i])) {
      i += 1;
    }

    // 解析可选 =value（支持双引号 / 单引号 / 无引号）
    let value = '';
    if (i < len && str[i] === '=') {
      i += 1;
      while (i < len && /\s/.test(str[i])) {
        i += 1;
      }
      if (i < len && (str[i] === '"' || str[i] === '\'')) {
        const quote = str[i];
        i += 1;
        const valStart = i;
        while (i < len && str[i] !== quote) {
          i += 1;
        }
        value = str.slice(valStart, i);
        if (i < len && str[i] === quote) {
          i += 1;
        }
      } else {
        const valStart = i;
        while (i < len && !/[\s>]/.test(str[i])) {
          i += 1;
        }
        value = str.slice(valStart, i);
      }
    }

    // 忽略内联事件处理属性（如 onerror="this.src=..."），并按 HTML 规范仅保留同名属性首次出现的值
    if (/^on[a-z0-9_-]+$/.test(name)) {
      continue;
    }
    if (!(name in attrs)) {
      attrs[name] = value;
    }
  }

  return attrs;
}

function decodeHtmlEntitiesBasic(str) {
  return String(str)
    .replace(/&#x([0-9a-f]+);?/gi, (_, hex) => {
      const code = parseInt(hex, 16);
      return Number.isFinite(code) ? String.fromCodePoint(code) : '';
    })
    .replace(/&#(\d+);?/g, (_, dec) => {
      const code = parseInt(dec, 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : '';
    })
    .replace(/&colon;/gi, ':')
    .replace(/&tab;/gi, '\t')
    .replace(/&newline;/gi, '\n');
}

// 仅放行常见安全位图的 data: URL，拒绝 svg+xml / text/html / text/javascript / application/xhtml+xml 等全部其他 data:
const SAFE_DATA_IMAGE_RE = /^data:image\/(?:png|jpeg|jpg|gif|webp);/i;

export function isDangerousProtocol(rawUrl) {
  if (!rawUrl) return false;
  const normalized = decodeHtmlEntitiesBasic(rawUrl)
    .replace(/[\x00-\x20]+/g, '')
    .toLowerCase();
  if (/^(javascript:|vbscript:)/i.test(normalized)) {
    return true;
  }
  if (normalized.startsWith('data:')) {
    return !SAFE_DATA_IMAGE_RE.test(normalized);
  }
  return false;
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

export function isExternalOrIgnoredHref(url) {
  if (!url) return true;
  const trimmed = url.trim();
  if (!trimmed || trimmed.startsWith('#')) return true;
  if (/^(https?:|\/\/|mailto:|tel:)/i.test(trimmed)) return true;
  const normalized = decodeHtmlEntitiesBasic(trimmed)
    .replace(/[\x00-\x20]+/g, '')
    .toLowerCase();
  return SAFE_DATA_IMAGE_RE.test(normalized);
}

function runCheck() {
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

// 2) 扫描全部 HTML 文件：死链 + 危险协议 + 外部静态资源 + target=_blank 安全 + FA 图标 + 占位符与广告白名单
const htmlFiles = walkFiles(PUBLIC_DIR, f => f.endsWith('.html'));
let checkedInternalLinks = 0;
let checkedFaTokens = 0;
let checkedBlankLinks = 0;
let renderedPostPages = 0;
let adAllowedPosts = 0;
let adBlockedPosts = 0;
let hardenedSaveToLocalPages = 0;

const allTagRe = /<([a-z][a-z0-9-]*)\b((?:[^>"']|"[^"]*"|'[^']*')*)>/gi;
const classTagRe = /<[a-z][a-z0-9-]*\b[^>]*\bclass\s*=\s*(?:"([^"]*)"|'([^']*)')[^>]*>/gi;

for (const file of htmlFiles) {
  const relFile = path.relative(PUBLIC_DIR, file).split(path.sep).join('/');
  const html = fs.readFileSync(file, 'utf8');
  const htmlNoBodyScripts = stripScriptAndStyleBody(html);

  // 2a) 禁止 jsdelivr / busuanzi
  if (/cdn\.jsdelivr\.net|busuanzi\.ibruce\.info|busuanzi_value_/i.test(html)) {
    fail('第三方外链', `${relFile} 包含 jsdelivr 或 busuanzi 引用`);
  }

  // 2a-1) 确认 <head> 内联 saveToLocal 已做 try/catch 安全加固（防止主题升级导致 SecurityError 回归）
  const headEndIdx = html.indexOf('</head>');
  const headHtml = headEndIdx === -1 ? '' : html.slice(0, headEndIdx);
  if (headHtml.includes('const saveToLocal')) {
    const hasHardenedSet =
      /set:\s*\(key,\s*value,\s*ttl\)\s*=>\s*\{\s*try\s*\{(?:(?!\bget:|\bconsole\.error\b)[\s\S])*?catch\s*\(e\)\s*\{\s*return undefined\s*\}/.test(headHtml);
    const hasHardenedGet =
      /get:\s*key\s*=>\s*\{\s*try\s*\{\s*const itemStr = localStorage\.getItem\(key\)[\s\S]*?catch\s*\(e\)\s*\{\s*localStorage\.removeItem\(key\)\s*return undefined\s*\}\s*\}\s*catch\s*\(e\)\s*\{\s*return undefined\s*\}/.test(headHtml);
    if (!hasHardenedSet || !hasHardenedGet) {
      fail('存储安全加固', `${relFile} <head> 中的 saveToLocal 未完成 try/catch 安全加固`);
    } else {
      hardenedSaveToLocalPages += 1;
    }
  } else if (relFile === 'index.html') {
    fail('存储安全加固', 'index.html <head> 缺少 saveToLocal 定义');
  }

  // 2b) 禁止残留占位符或旧邮箱
  if (/<!--\s*TWINS_[A-Z_]+\s*-->/.test(html)) {
    fail('占位符残留', `${relFile} 含未替换的 TWINS_* 占位符`);
  }
  if (html.includes('contact@twins.ren')) {
    fail('旧信息残留', `${relFile} 仍包含未确认的 contact@twins.ren`);
  }

  // 2b-1) 主题页/阶段页（含分页）标题与导览卡完整性校验
  const catPageMatch = relFile.match(/^categories\/([^/]+)\/(?:page\/\d+\/)?index\.html$/);
  if (catPageMatch && EXPECTED_TOPIC_SLUGS.includes(catPageMatch[1])) {
    if (/<title>分类:\s*/.test(html)) {
      fail('分页标题', `${relFile} 仍保留未替换的 <title>分类: ...`);
    }
    if (!html.includes('class="topic-intro"')) {
      fail('主题导览缺失', `${relFile} 缺少 .topic-intro 导览卡`);
    }
  }
  const stagePageMatch = relFile.match(/^tags\/([^/]+)\/(?:page\/\d+\/)?index\.html$/);
  if (stagePageMatch && EXPECTED_STAGE_SLUGS.includes(stagePageMatch[1])) {
    if (/<title>标签:\s*/.test(html)) {
      fail('分页标题', `${relFile} 仍保留未替换的 <title>标签: ...`);
    }
    if (!html.includes('class="stage-intro"')) {
      fail('阶段导览缺失', `${relFile} 缺少 .stage-intro 导览卡`);
    }
  }

  // 2b-2) 词条详情页结构校验：唯一免责声明 + 无旧免责残留 + 广告槽品类白名单
  if (html.includes('id="post"') && html.includes('id="article-container"')) {
    renderedPostPages += 1;
    const disclaimerCount = (html.match(/class="twins-disclaimer"/g) || []).length;
    if (disclaimerCount !== 1) {
      fail('免责声明数量', `${relFile} .twins-disclaimer 数量异常: ${disclaimerCount}（预期 1）`);
    }
    const blockquoteRe = /<blockquote\b[^>]*>(?:(?!<\/?blockquote\b)[\s\S])*?<\/blockquote>/gi;
    let bqm;
    while ((bqm = blockquoteRe.exec(html)) !== null) {
      if (/(?:<strong>)?免责声明(?:<\/strong>)?[：:]/.test(bqm[0])) {
        fail('旧免责残留', `${relFile} 仍包含未清理的旧免责声明 blockquote`);
        break;
      }
    }

    // 解析词条分类并校验广告槽合规白名单
    const postCats = [];
    const catLinkRe = /<a\b[^>]*class="[^"]*\bpost-meta-categories\b[^"]*"[^>]*>([^<]+)<\/a>/gi;
    let catM;
    while ((catM = catLinkRe.exec(html)) !== null) {
      const catName = catM[1].trim();
      if (catName) postCats.push(catName);
    }
    if (postCats.length === 0) {
      fail('词条分类', `${relFile} 未检测到渲染分类`);
    } else {
      const isAdAllowed = postCats.every(c => ALLOWED_AD_TOPICS.has(c));
      const hasFeaturedSlot = /class="[^"]*\bfeatured-slot\b[^"]*"/i.test(html);
      const hasHiddenFeaturedSlot =
        /<section\b[^>]*class="[^"]*\bfeatured-slot\b[^"]*"[^>]*\bhidden\b/i.test(html) ||
        /<section\b[^>]*\bhidden\b[^>]*class="[^"]*\bfeatured-slot\b[^"]*"/i.test(html);

      if (isAdAllowed) {
        adAllowedPosts += 1;
        if (!hasHiddenFeaturedSlot) {
          fail('广告槽缺失', `${relFile}（分类：${postCats.join('/')}）缺少默认 hidden 的 section.featured-slot`);
        }
      } else {
        adBlockedPosts += 1;
        if (hasFeaturedSlot) {
          fail('广告槽违规', `${relFile}（分类：${postCats.join('/')}）禁止输出 featured-slot 广告占位槽`);
        }
      }
    }
  }

  // 2c) 扫描全量标签：危险协议 + 外部静态资源 + target=_blank rel + 站内链接存在性
  let tagMatch;
  allTagRe.lastIndex = 0;
  while ((tagMatch = allTagRe.exec(htmlNoBodyScripts)) !== null) {
    const tag = tagMatch[1].toLowerCase();
    const attrs = parseTagAttrs(tagMatch[2]);

    // 危险协议拦截（所有标签的 href / src）
    const hrefDangerous = Boolean(attrs.href && isDangerousProtocol(attrs.href));
    const srcDangerous = Boolean(attrs.src && isDangerousProtocol(attrs.src));
    if (hrefDangerous) {
      fail('危险协议', `${relFile} <${tag} href> 含禁止协议: ${attrs.href.slice(0, 80)}`);
    }
    if (srcDangerous) {
      fail('危险协议', `${relFile} <${tag} src> 含禁止协议: ${attrs.src.slice(0, 80)}`);
    }

    // target="_blank" 外链必须同时含 noopener 与 noreferrer
    if (tag === 'a' && (attrs.target || '').trim().toLowerCase() === '_blank') {
      checkedBlankLinks += 1;
      const relTokens = (attrs.rel || '').trim().toLowerCase().split(/\s+/).filter(Boolean);
      const missing = [];
      if (!relTokens.includes('noopener')) missing.push('noopener');
      if (!relTokens.includes('noreferrer')) missing.push('noreferrer');
      if (missing.length > 0) {
        fail('外链安全', `${relFile} <a target="_blank" href="${attrs.href || ''}"> 缺少 rel="${missing.join(' ')}"`);
      }
    }

    // 外部静态资源禁令：<script src>、<img src>、<iframe src>、<source src> 等
    if (STATIC_SRC_TAGS.has(tag) && attrs.src) {
      const srcVal = attrs.src.trim();
      if (/^(https?:)?\/\//i.test(srcVal)) {
        fail('外部静态资源', `${relFile} <${tag}> 引用外部资源: ${srcVal}`);
        continue;
      }
      if (!srcDangerous && !isExternalOrIgnoredHref(srcVal)) {
        checkedInternalLinks += 1;
        const res = resolvePublicTarget(srcVal, file);
        if (!res.ok) {
          fail('站内死链', `${relFile} -> <${tag}> ${srcVal}（目标不存在: public/${res.target}）`);
        }
      }
    }

    // <link href> 外部资源禁令（放行 canonical / alternate / openid 等非资源 rel）与站内存在性
    if (tag === 'link' && attrs.href) {
      const hrefVal = attrs.href.trim();
      if (/^(https?:)?\/\//i.test(hrefVal)) {
        const relTokens = (attrs.rel || '').trim().toLowerCase().split(/\s+/).filter(Boolean);
        const isNonResourceLink =
          relTokens.length > 0 && relTokens.every(r => NON_RESOURCE_LINK_RELS.has(r));
        if (!isNonResourceLink) {
          fail('外部静态资源', `${relFile} <link rel="${attrs.rel || ''}"> 引用外部资源: ${hrefVal}`);
        }
        continue;
      }
      if (!hrefDangerous && !isExternalOrIgnoredHref(hrefVal)) {
        checkedInternalLinks += 1;
        const res = resolvePublicTarget(hrefVal, file);
        if (!res.ok) {
          fail('站内死链', `${relFile} -> <link> ${hrefVal}（目标不存在: public/${res.target}）`);
        }
      }
    }

    // <a href> 站内链接存在性检查（允许 http/https 外链）
    if (tag === 'a' && attrs.href) {
      const hrefVal = attrs.href.trim();
      if (!hrefDangerous && !isExternalOrIgnoredHref(hrefVal)) {
        checkedInternalLinks += 1;
        const res = resolvePublicTarget(hrefVal, file);
        if (!res.ok) {
          fail('站内死链', `${relFile} -> <a> ${hrefVal}（目标不存在: public/${res.target}）`);
        }
      }
    }
  }

  // 2d) 扫描 Font Awesome 类名与 fa-weixin 仅限 fab/fa-brands
  let cm;
  classTagRe.lastIndex = 0;
  while ((cm = classTagRe.exec(htmlNoBodyScripts)) !== null) {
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
  // 兼容 0 缩进或有缩进的 YAML 块列表（如 `- 孕期` 或 `  - 孕期`）
  const blockRe = new RegExp(`^${key}:\\s*\\r?\\n((?:[ \\t]*-\\s+.*\\r?\\n?)+)`, 'm');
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
console.log(`扫描 HTML 页面: ${htmlFiles.length} 个（其中词条详情页 ${renderedPostPages} 篇，saveToLocal 已加固 ${hardenedSaveToLocalPages} 页）`);
console.log(`广告槽合规校验: 白名单用品词条 ${adAllowedPosts} 篇（含 hidden 槽） / 非白名单词条 ${adBlockedPosts} 篇（零广告槽）`);
console.log(`核验站内链接/资源: ${checkedInternalLinks} 条`);
console.log(`核验 target="_blank" 安全属性: ${checkedBlankLinks} 条`);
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
}

const isMain = Boolean(
  process.argv[1] &&
  path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url))
);
if (isMain) {
  runCheck();
}
