'use strict';

/**
 * twins.ren 构建期内容注入脚本（唯一 Hexo 插件脚本）
 * 职责：
 *  1) 主题页 (/categories/<slug>/ 及分页)：标题替换 + 导览卡（含真实词条数与 AI 配图标识）+ 0 篇空状态
 *  2) 阶段页 (/tags/<slug>/ 及分页)：仅 4 个阶段 slug 标题替换 + 导览卡 + 空状态，自由关键词 tag 不注入
 *  3) 首页 (/)：修正 title/description/OG + 统计数字 + 12 主题图文卡 + 最新 6 篇词条 + 6 条实战卡 + 资源分组与精选预览
 *  4) 词条详情页：去重正文旧免责 blockquote + #article-container 闭合后注入健康提醒与公众号导流卡 + 仅白名单分类注入 hidden 广告槽
 *  5) /stories/ 与 /resources/：构建期读取 source/_data/{stories,resources}.json 生成完整静态 HTML
 *  6) 全站后处理（priority 20，晚于 Hexo 内置 priority 10 的 external_link）：为所有 target="_blank" 外链补齐 rel="noopener noreferrer"
 *  7) 全站后处理：对 Butterfly <head> 注入的 saveToLocal 做 try/catch 安全加固，防止禁用 localStorage 时抛 SecurityError
 */

const fs = require('fs');
const path = require('path');

const HOME_TITLE = 'twins.ren｜双胞胎家庭育儿百科与资源导航';
const HOME_DESC = '双胞胎家庭专属育儿百科与资源导航，覆盖孕期至 6 岁 12 大核心主题、精选实战经验与权威中外资源。';

const DISCLAIMER_TEXT = '本站内容为双胞胎育儿经验分享，不构成医疗建议。婴幼儿健康问题请咨询专业儿科医生。';
const WECHAT_CTA_TEXT = '关注公众号孖仔帮，加入双胞胎家长交流群，获取同月龄家长经验与《双胞胎待产包清单》';

// 广告占位槽品类白名单：仅允许「用品」分类输出 featured-slot，健康/早产/孕期保健/喂养等敏感禁区绝不输出
const ALLOWED_AD_TOPICS = new Set(['用品']);

const TOPICS = [
  {
    slug: 'pregnancy',
    name: '孕期保健',
    desc: '双胎产检时间表、绒毛膜性筛查、体重营养与分娩方式选择',
    stageSlug: 'pregnancy',
    stageName: '孕期'
  },
  {
    slug: 'feeding',
    name: '喂养',
    desc: '同时喂养技巧、母乳与混合喂养、配方奶冲调与辅食添加',
    stageSlug: '0-1',
    stageName: '0-1岁'
  },
  {
    slug: 'sleep',
    name: '睡眠',
    desc: '独立婴儿床安全睡眠、夜奶接觉、作息同步与哄睡安抚',
    stageSlug: '0-1',
    stageName: '0-1岁'
  },
  {
    slug: 'health',
    name: '健康',
    desc: '居家发热观察、感冒交叉感染预防、疫苗接种与常见病护理',
    stageSlug: '0-1',
    stageName: '0-1岁'
  },
  {
    slug: 'care',
    name: '护理',
    desc: '双胞胎洗澡流程、换尿布皮肤护理与如厕训练等实操细节',
    stageSlug: '0-1',
    stageName: '0-1岁'
  },
  {
    slug: 'development',
    name: '发育',
    desc: '生长发育监测、大运动进展、语言特点与关键发育里程碑',
    stageSlug: '1-3',
    stageName: '1-3岁'
  },
  {
    slug: 'education',
    name: '教育',
    desc: '差异化教养、认知专注力培养、幼儿园选择与入园准备',
    stageSlug: '3-6',
    stageName: '3-6岁'
  },
  {
    slug: 'psychology',
    name: '心理',
    desc: '公平感建立、同胞竞争应对、独立性培养与家长心理支持',
    stageSlug: '3-6',
    stageName: '3-6岁'
  },
  {
    slug: 'preterm',
    name: '早产',
    desc: '早产征兆识别、NICU 住院期父母支持与早产儿出院后护理',
    stageSlug: '0-1',
    stageName: '0-1岁'
  },
  {
    slug: 'products',
    name: '用品',
    desc: '待产包、双人婴儿车、安全座椅与喂养洗护消耗品清单',
    stageSlug: 'pregnancy',
    stageName: '孕期'
  },
  {
    slug: 'family',
    name: '家庭',
    desc: '夫妻分工、家庭支持系统、经济规划、时间管理与亲子出行',
    stageSlug: '1-3',
    stageName: '1-3岁'
  },
  {
    slug: 'routine',
    name: '日常安排',
    desc: '一人带俩日程表、多胎作息节奏统筹与日常高效运转',
    stageSlug: '0-1',
    stageName: '0-1岁'
  }
];

const STAGES = [
  {
    slug: 'pregnancy',
    name: '孕期',
    desc: '从确诊双胎到分娩待产：绒毛膜性筛查、产检排畸、营养控重与早产预防。'
  },
  {
    slug: '0-1',
    name: '0-1岁',
    desc: '新生儿与婴儿期高频挑战：同步喂养、夜奶接觉、安全睡眠、早产护理与基础用品。'
  },
  {
    slug: '1-3',
    name: '1-3岁',
    desc: '幼儿期成长与磨合：辅食过渡、大运动与语言发育、如厕训练及家庭分工。'
  },
  {
    slug: '3-6',
    name: '3-6岁',
    desc: '学龄前发展与独立：入园准备、差异化教养、公平感建立与同胞关系引导。'
  }
];

const RESOURCE_GROUPS = [
  { id: 'community', name: '社区与交流' },
  { id: 'tools', name: '工具与计算器' },
  { id: 'experts', name: '专家与机构' },
  { id: 'international', name: '国际资源' }
];

const TOPIC_BY_SLUG = new Map(TOPICS.map(t => [t.slug, t]));
const STAGE_BY_SLUG = new Map(STAGES.map(s => [s.slug, s]));
const STAGE_NAME_TO_SLUG = new Map(STAGES.map(s => [s.name, s.slug]));

function escapeHtml(str) {
  return String(str == null ? '' : str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safeDecodeURIComponent(str) {
  try {
    return decodeURIComponent(str);
  } catch {
    return String(str == null ? '' : str);
  }
}

function safeDecodePath(rawPath) {
  return String(rawPath || '')
    .split('/')
    .map(seg => safeDecodeURIComponent(seg))
    .join('/');
}

function encodeInternalPath(slug) {
  const encoded = String(slug || '')
    .split('/')
    .filter(Boolean)
    .map(seg => encodeURIComponent(seg))
    .join('/');
  return encoded ? `/${encoded}/` : '/';
}

function sanitizeExternalUrl(url, context) {
  const label = context ? ` (${context})` : '';
  if (typeof url !== 'string') {
    hexo.log.warn(`[twins-inject] 非法外链（非字符串）已回退 '#'${label}`);
    return '#';
  }
  const trimmed = url.trim();
  if (!trimmed) {
    hexo.log.warn(`[twins-inject] 空外链已回退 '#'${label}`);
    return '#';
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.href;
    }
    hexo.log.warn(`[twins-inject] 拦截非 http(s) 外链协议 "${parsed.protocol}" (${trimmed}) 已回退 '#'${label}`);
    return '#';
  } catch {
    hexo.log.warn(`[twins-inject] 无效外链 URL "${trimmed}" 已回退 '#'${label}`);
    return '#';
  }
}

function loadJsonData(filename) {
  const fullPath = path.join(hexo.source_dir, '_data', filename);
  if (!fs.existsSync(fullPath)) return [];
  try {
    const parsed = JSON.parse(fs.readFileSync(fullPath, 'utf8'));
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    hexo.log.warn(`[twins-inject] 读取 ${filename} 失败: ${err.message}`);
    return [];
  }
}

function formatDate(d) {
  if (!d) return '';
  if (typeof d.format === 'function') return d.format('YYYY-MM-DD');
  const dateObj = new Date(d);
  if (Number.isNaN(dateObj.getTime())) return String(d).slice(0, 10);
  return dateObj.toISOString().slice(0, 10);
}

function normalizePathKey(rawPath) {
  return safeDecodePath(rawPath)
    .replace(/^\/+|\/+$/g, '')
    .replace(/\/index\.html$/i, '')
    .replace(/^index\.html$/i, '');
}

function getPostSlug(post) {
  if (!post || !post.path) return '';
  return normalizePathKey(post.path);
}

function getPostTopicNames(post) {
  if (!post || !post.categories) return [];
  const arr = typeof post.categories.toArray === 'function'
    ? post.categories.toArray()
    : (post.categories.data || []);
  return arr.map(c => (c && c.name ? String(c.name).trim() : '')).filter(Boolean);
}

function getPostTopicName(post) {
  const names = getPostTopicNames(post);
  return names.length ? names[0] : '';
}

function getPostExcerpt(post) {
  if (post.description) return String(post.description).trim();
  const raw = String(post.content || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return raw.length > 72 ? raw.slice(0, 72) + '...' : raw;
}

function getSortedPosts() {
  const posts = hexo.locals.get('posts');
  if (!posts) return [];
  const arr = typeof posts.toArray === 'function' ? posts.toArray() : (posts.data || []);
  return arr.slice().sort((a, b) => {
    const da = a.date ? a.date.valueOf() : 0;
    const db = b.date ? b.date.valueOf() : 0;
    if (db !== da) return db - da;
    return String(a.title || '').localeCompare(String(b.title || ''), 'zh-CN');
  });
}

function resolvePostTopics(html, pagePath) {
  const key = normalizePathKey(pagePath);
  const posts = hexo.locals.get('posts');
  if (posts && key) {
    const arr = typeof posts.toArray === 'function' ? posts.toArray() : (posts.data || []);
    const matched = arr.find(post => getPostSlug(post) === key);
    if (matched) {
      return getPostTopicNames(matched);
    }
  }
  // 兜底：从渲染后的文章分类元数据链接提取分类名
  const names = [];
  const catLinkRe = /<a\b[^>]*class="[^"]*\bpost-meta-categories\b[^"]*"[^>]*href="\/categories\/([^/"]+)\/"[^>]*>/gi;
  let m;
  while ((m = catLinkRe.exec(html)) !== null) {
    const slug = safeDecodeURIComponent(m[1]);
    const topic = TOPIC_BY_SLUG.get(slug);
    if (topic) names.push(topic.name);
  }
  return names;
}

function getCategoryCounts() {
  const counts = new Map();
  const categories = hexo.locals.get('categories');
  if (!categories) return counts;
  const arr = typeof categories.toArray === 'function' ? categories.toArray() : (categories.data || []);
  arr.forEach(cat => {
    counts.set(cat.name, typeof cat.length === 'number' ? cat.length : (cat.posts ? cat.posts.length : 0));
  });
  return counts;
}

function getTagCounts() {
  const counts = new Map();
  const tags = hexo.locals.get('tags');
  if (!tags) return counts;
  const arr = typeof tags.toArray === 'function' ? tags.toArray() : (tags.data || []);
  arr.forEach(tag => {
    counts.set(tag.name, typeof tag.length === 'number' ? tag.length : (tag.posts ? tag.posts.length : 0));
  });
  return counts;
}

function renderEntryCards(posts) {
  return posts.map(post => {
    const slug = getPostSlug(post);
    const href = encodeInternalPath(slug);
    const topic = getPostTopicName(post) || '百科';
    const dateStr = formatDate(post.date);
    const excerpt = getPostExcerpt(post);
    return (
      `<a class="entry-card" href="${escapeHtml(href)}" data-slug="${escapeHtml(slug)}">` +
        `<div class="entry-card-meta">` +
          `<span class="entry-topic-badge">${escapeHtml(topic)}</span>` +
          `<time class="entry-date" datetime="${escapeHtml(dateStr)}">${escapeHtml(dateStr)}</time>` +
        `</div>` +
        `<h3 class="entry-title">${escapeHtml(post.title)}</h3>` +
        `<p class="entry-excerpt">${escapeHtml(excerpt)}</p>` +
      `</a>`
    );
  }).join('\n');
}

function pickFeaturedStories(stories, limit) {
  if (!stories.length) return [];
  const sorted = stories.slice().sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
  const picked = [];
  const seenTopics = new Set();
  // 第一轮：优先不同主题各取最新 1 篇，展示广度
  for (const item of sorted) {
    if (picked.length >= limit) break;
    if (!seenTopics.has(item.topic)) {
      seenTopics.add(item.topic);
      picked.push(item);
    }
  }
  // 第二轮：不足补齐最新
  for (const item of sorted) {
    if (picked.length >= limit) break;
    if (!picked.includes(item)) picked.push(item);
  }
  return picked;
}

function renderStoryCard(story) {
  const stages = Array.isArray(story.stages) ? story.stages : [];
  const stageSlugs = stages.map(s => STAGE_NAME_TO_SLUG.get(s) || s);
  const stageBadges = stages
    .map(s => `<span class="story-stage-badge">${escapeHtml(s)}</span>`)
    .join('');
  const safeHref = sanitizeExternalUrl(story.url, `story:${story.title || ''}`);

  return (
    `<a class="story-card" href="${escapeHtml(safeHref)}" target="_blank" rel="noopener noreferrer" ` +
      `data-topic="${escapeHtml(story.topic || '')}" data-stages="${escapeHtml(stageSlugs.join(','))}">` +
      `<div class="story-badges">` +
        `<span class="story-topic-badge">${escapeHtml(story.topic || '')}</span>` +
        stageBadges +
      `</div>` +
      `<h3 class="story-title">${escapeHtml(story.title)}</h3>` +
      `<p class="story-digest">${escapeHtml(story.digest || '')}</p>` +
      `<div class="story-footer">` +
        `<time datetime="${escapeHtml(story.date || '')}">${escapeHtml(story.date || '')}</time>` +
        `<span class="story-read-more">读原文 <i class="fas fa-up-right-from-square" aria-hidden="true"></i></span>` +
      `</div>` +
    `</a>`
  );
}

function renderResourceCard(item) {
  const rawHref = item.final_url || item.url || '';
  const safeHref = sanitizeExternalUrl(rawHref, `resource:${item.name || ''}`);
  const langLabel = item.lang === 'zh' ? '中文' : (item.lang === 'en' ? '英文' : (item.lang || ''));
  return (
    `<a class="resource-card" href="${escapeHtml(safeHref)}" target="_blank" rel="noopener noreferrer" title="${escapeHtml(safeHref)}">` +
      `<div class="resource-card-top">` +
        `<h3 class="resource-name">${escapeHtml(item.name)}</h3>` +
        `<i class="fas fa-up-right-from-square resource-external" aria-hidden="true"></i>` +
      `</div>` +
      `<p class="resource-desc">${escapeHtml(item.desc || '')}</p>` +
      `<div class="resource-meta">` +
        (langLabel ? `<span class="resource-badge resource-badge-lang">${escapeHtml(langLabel)}</span>` : '') +
        (item.owner ? `<span class="resource-badge">${escapeHtml(item.owner)}</span>` : '') +
      `</div>` +
    `</a>`
  );
}

function renderDisclaimerBox() {
  return (
    `<aside class="twins-disclaimer" aria-label="健康提醒">` +
      `<strong class="twins-disclaimer-title">健康提醒</strong>` +
      `<p>${escapeHtml(DISCLAIMER_TEXT)}</p>` +
    `</aside>`
  );
}

function renderWechatCard() {
  return (
    `<aside class="twins-wechat-card" aria-label="关注公众号孖仔帮">` +
      `<div class="twins-wechat-body">` +
        `<h3 class="twins-wechat-title"><i class="fab fa-weixin" aria-hidden="true"></i>关注公众号「孖仔帮」</h3>` +
        `<p class="twins-wechat-desc">${escapeHtml(WECHAT_CTA_TEXT)}</p>` +
      `</div>` +
      `<img class="twins-wechat-qr" src="/img/wechat-qr.jpg" alt="孖仔帮微信公众号二维码" width="112" height="112">` +
    `</aside>`
  );
}

function renderEmptyRecommendations(label) {
  const latest6 = getSortedPosts().slice(0, 6);
  return (
    `<div class="twins-empty-state">` +
      `<figure class="twins-empty-figure">` +
        `<img class="twins-empty-img" src="/img/topics/routine.webp" alt="暂无词条插画" width="120" height="120">` +
        `<figcaption class="ai-img-caption">AI 生成示意图</figcaption>` +
      `</figure>` +
      `<p>「${escapeHtml(label)}」暂无词条，先看 6 篇推荐百科</p>` +
    `</div>` +
    `<div class="entries-grid">${renderEntryCards(latest6)}</div>`
  );
}

function buildTopicIntro(slug) {
  const topic = TOPIC_BY_SLUG.get(slug);
  if (!topic) return '';
  const counts = getCategoryCounts();
  const count = counts.get(topic.name) || 0;
  const stageHref = encodeInternalPath(`tags/${topic.stageSlug}`);
  const storiesHref = `/stories/?topic=${encodeURIComponent(topic.name)}`;
  const imgSrc = `/img/topics/${encodeURIComponent(topic.slug)}.webp`;
  let html =
    `<section class="topic-intro" aria-label="${escapeHtml(topic.name)} 主题导览">` +
      `<figure class="topic-intro-media">` +
        `<img class="topic-intro-img" src="${escapeHtml(imgSrc)}" alt="${escapeHtml(topic.name)}主题插画" width="120" height="120">` +
        `<figcaption class="ai-img-caption">AI 生成示意图</figcaption>` +
      `</figure>` +
      `<div class="topic-intro-body">` +
        `<h2 class="topic-intro-title">${escapeHtml(topic.name)}</h2>` +
        `<p class="topic-intro-desc">${escapeHtml(topic.desc)}</p>` +
        `<span class="topic-intro-meta">共收录 ${count} 篇百科词条</span>` +
        `<div class="topic-intro-actions">` +
          `<a class="category-pill" href="${escapeHtml(stageHref)}">查看 ${escapeHtml(topic.stageName)} 阶段</a>` +
          `<a class="category-pill" href="${escapeHtml(storiesHref)}">看该主题实战文章</a>` +
        `</div>` +
      `</div>` +
    `</section>`;
  if (count === 0) {
    html += renderEmptyRecommendations(topic.name);
  }
  return html;
}

function buildStageIntro(slug) {
  const stage = STAGE_BY_SLUG.get(slug);
  if (!stage) return '';
  const counts = getTagCounts();
  const count = counts.get(stage.name) || 0;
  const storiesHref = `/stories/?stage=${encodeURIComponent(stage.slug)}`;
  const imgSrc = `/img/stages/${encodeURIComponent(stage.slug)}.webp`;
  let html =
    `<section class="stage-intro" aria-label="${escapeHtml(stage.name)} 阶段导览">` +
      `<figure class="topic-intro-media">` +
        `<img class="topic-intro-img" src="${escapeHtml(imgSrc)}" alt="${escapeHtml(stage.name)}阶段插画" width="120" height="120">` +
        `<figcaption class="ai-img-caption">AI 生成示意图</figcaption>` +
      `</figure>` +
      `<div class="topic-intro-body">` +
        `<h2 class="topic-intro-title">${escapeHtml(stage.name)}</h2>` +
        `<p class="topic-intro-desc">${escapeHtml(stage.desc)}</p>` +
        `<span class="topic-intro-meta">共收录 ${count} 篇相关词条</span>` +
        `<div class="topic-intro-actions">` +
          `<a class="category-pill" href="${escapeHtml(storiesHref)}">看 ${escapeHtml(stage.name)} 实战文章</a>` +
          `<a class="category-pill" href="/categories/">按 12 个主题浏览</a>` +
        `</div>` +
      `</div>` +
    `</section>`;
  if (count === 0) {
    html += renderEmptyRecommendations(stage.name);
  }
  return html;
}

/**
 * 精准查找从 startIndex 开始的某个指定标签元素的闭合结束位置（处理同名嵌套标签）
 */
function findMatchingTagEnd(html, startIndex, tagName) {
  const tagRe = new RegExp(`<\\/?${tagName}\\b[^>]*>`, 'gi');
  tagRe.lastIndex = startIndex;
  let depth = 0;
  let match;
  while ((match = tagRe.exec(html)) !== null) {
    if (match[0].startsWith('</')) {
      depth -= 1;
      if (depth === 0) {
        return tagRe.lastIndex;
      }
    } else if (!match[0].endsWith('/>')) {
      depth += 1;
    }
  }
  return -1;
}

/**
 * 在单个 <blockquote> 内识别并移除旧免责声明（绝不跨 blockquote 匹配）
 */
function stripLegacyDisclaimerBlockquotes(articleHtml) {
  return articleHtml.replace(
    /<blockquote\b[^>]*>(?:(?!<\/?blockquote\b)[\s\S])*?<\/blockquote>/gi,
    match => (/(?:<strong>)?免责声明(?:<\/strong>)?[：:]/.test(match) ? '' : match)
  );
}

/**
 * 扫描单个起始标签（如 <a ...>）内的全部真实属性及其原始切片位置，
 * 防止其他属性值内含类似 ` rel="..."` 或 ` target="_blank"` 的文本导致误判。
 */
function scanTagAttributes(tagStr) {
  const attrs = [];
  const len = tagStr.length;
  // 跳过开头的 '<' 与标签名
  let i = 1;
  while (i < len && !/[\s\/>]/.test(tagStr[i])) {
    i += 1;
  }

  while (i < len) {
    while (i < len && (/\s/.test(tagStr[i]) || tagStr[i] === '/')) {
      i += 1;
    }
    if (i >= len || tagStr[i] === '>') break;

    const attrStart = i;
    while (i < len && !/[\s=\/>"']/.test(tagStr[i])) {
      i += 1;
    }
    if (i === attrStart) {
      i += 1;
      continue;
    }
    const name = tagStr.slice(attrStart, i);
    const lowerName = name.toLowerCase();
    let attrEnd = i;

    while (i < len && /\s/.test(tagStr[i])) {
      i += 1;
    }

    let value = '';
    if (i < len && tagStr[i] === '=') {
      i += 1;
      while (i < len && /\s/.test(tagStr[i])) {
        i += 1;
      }
      if (i < len && (tagStr[i] === '"' || tagStr[i] === '\'')) {
        const quote = tagStr[i];
        i += 1;
        const valStart = i;
        while (i < len && tagStr[i] !== quote) {
          i += 1;
        }
        value = tagStr.slice(valStart, i);
        if (i < len && tagStr[i] === quote) {
          i += 1;
        }
      } else {
        const valStart = i;
        while (i < len && !/[\s>]/.test(tagStr[i])) {
          i += 1;
        }
        value = tagStr.slice(valStart, i);
      }
      attrEnd = i;
    }

    attrs.push({ name, lowerName, value, start: attrStart, end: attrEnd });
  }

  return attrs;
}

/**
 * 为全站所有 target="_blank" 的 <a> 标签补齐 rel="noopener noreferrer"（合并已有 rel 不覆盖）
 */
function ensureBlankLinksRel(html) {
  if (!html) return html;
  return html.replace(
    /(<script\b[^>]*>[\s\S]*?<\/script>|<style\b[^>]*>[\s\S]*?<\/style>|<!--[\s\S]*?-->)|(<a\b(?:[^>"']|"[^"]*"|'[^']*')*>)/gi,
    (full, ignoredBlock, aTag) => {
      if (ignoredBlock || !aTag) return full;
      const attrs = scanTagAttributes(aTag);
      const targetAttr = attrs.find(a => a.lowerName === 'target');
      if (!targetAttr || targetAttr.value.trim().toLowerCase() !== '_blank') {
        return aTag;
      }
      const relAttr = attrs.find(a => a.lowerName === 'rel');
      if (relAttr) {
        const tokens = relAttr.value.trim() ? relAttr.value.trim().split(/\s+/) : [];
        const lowerSet = new Set(tokens.map(t => t.toLowerCase()));
        let changed = false;
        if (!lowerSet.has('noopener')) {
          tokens.push('noopener');
          changed = true;
        }
        if (!lowerSet.has('noreferrer')) {
          tokens.push('noreferrer');
          changed = true;
        }
        if (!changed) return aTag;
        return (
          aTag.slice(0, relAttr.start) +
          `rel="${escapeHtml(tokens.join(' '))}"` +
          aTag.slice(relAttr.end)
        );
      }
      return aTag.replace(/(\s*\/?)>$/, (_, closing) => ` rel="noopener noreferrer"${closing}>`);
    }
  );
}

function injectHomeBlocks(html) {
  const posts = getSortedPosts();
  const catCounts = getCategoryCounts();
  const stories = loadJsonData('stories.json');
  const resources = loadJsonData('resources.json');

  // 1) 修正首页 title / description / OG meta（均用回调防 $ 特殊字符破坏）
  const safeHomeTitle = escapeHtml(HOME_TITLE);
  const safeHomeDesc = escapeHtml(HOME_DESC);
  html = html.replace(/<title>[\s\S]*?<\/title>/, () => `<title>${safeHomeTitle}</title>`);
  html = html.replace(
    /<meta name="description" content="[^"]*">/,
    () => `<meta name="description" content="${safeHomeDesc}">`
  );
  html = html.replace(
    /<meta property="og:title" content="[^"]*">/,
    () => `<meta property="og:title" content="${safeHomeTitle}">`
  );
  html = html.replace(
    /<meta property="og:description" content="[^"]*">/,
    () => `<meta property="og:description" content="${safeHomeDesc}">`
  );
  html = html.replace(
    /<meta name="twitter:title" content="[^"]*">/,
    () => `<meta name="twitter:title" content="${safeHomeTitle}">`
  );
  html = html.replace(
    /<meta name="twitter:description" content="[^"]*">/,
    () => `<meta name="twitter:description" content="${safeHomeDesc}">`
  );

  // 2) 首页 Hero 统计数字
  const statsText = `${posts.length} 篇词条 · 12 个主题 · 4 个阶段 · ${stories.length} 篇实战精选`;
  html = html.replace('<!-- TWINS_HOME_STATS -->', () => escapeHtml(statsText));

  // 3) 12 主题图文导览卡（真图 + AI 配图标识 + 真实词条数）
  const topicsHtml = TOPICS.map(t => {
    const count = catCounts.get(t.name) || 0;
    const catHref = encodeInternalPath(`categories/${t.slug}`);
    const imgSrc = `/img/topics/${encodeURIComponent(t.slug)}.webp`;
    return (
      `<a class="topic-card" href="${escapeHtml(catHref)}">` +
        `<figure class="twins-figure">` +
          `<img class="topic-card-img" src="${escapeHtml(imgSrc)}" alt="${escapeHtml(t.name)}主题插画" width="240" height="240">` +
          `<figcaption class="ai-img-caption">AI 生成示意图</figcaption>` +
        `</figure>` +
        `<div class="topic-card-header">` +
          `<h3 class="topic-card-name">${escapeHtml(t.name)}</h3>` +
          `<span class="topic-card-count">${count} 篇</span>` +
        `</div>` +
        `<p class="topic-card-desc">${escapeHtml(t.desc)}</p>` +
      `</a>`
    );
  }).join('\n');
  html = html.replace('<!-- TWINS_HOME_TOPICS -->', () => topicsHtml);

  // 4) 最新 6 篇百科推荐卡（带 data-slug 支持已读态）
  const entriesHtml = renderEntryCards(posts.slice(0, 6));
  html = html.replace('<!-- TWINS_HOME_ENTRIES -->', () => entriesHtml);

  // 5) 6 条精选实战卡（外链 sgguy.com）
  const featuredStories = pickFeaturedStories(stories, 6);
  const storiesHtml = featuredStories.length
    ? featuredStories.map(renderStoryCard).join('\n')
    : '<p class="twins-page-desc">实战精选整理中，前往 <a href="https://sgguy.com/" target="_blank" rel="noopener noreferrer">sgguy.com</a> 查看更多。</p>';
  html = html.replace('<!-- TWINS_HOME_STORIES -->', () => storiesHtml);

  // 6) 资源导航：4 个分组直达入口 + 4 张代表性精选资源预览卡
  const groupCounts = new Map();
  const groupSamples = [];
  RESOURCE_GROUPS.forEach(g => {
    const matched = resources.filter(r => r.group === g.name);
    groupCounts.set(g.name, matched.length);
    if (matched.length > 0) {
      groupSamples.push(matched[0]);
    }
  });

  const groupsRowHtml = RESOURCE_GROUPS.map(g => {
    const cnt = groupCounts.get(g.name) || 0;
    const groupHref = `/resources/#${encodeURIComponent(g.id)}`;
    return (
      `<a class="resource-group-pill" href="${escapeHtml(groupHref)}">` +
        `<span class="resource-group-name">${escapeHtml(g.name)}</span>` +
        `<span class="resource-group-count">${cnt} 个精选资源</span>` +
      `</a>`
    );
  }).join('\n');

  const previewCardsHtml = groupSamples.length
    ? `<div class="resources-grid home-resources-preview">${groupSamples.map(renderResourceCard).join('\n')}</div>`
    : '';

  const resourcesBlockHtml = `<div class="resource-groups-row">${groupsRowHtml}</div>\n${previewCardsHtml}`;
  html = html.replace('<!-- TWINS_HOME_RESOURCES -->', () => resourcesBlockHtml);

  return html;
}

function injectPostBottomBlocks(html, pagePath) {
  // 1) 精准定位 #article-container 边界，仅在正文内部清理旧免责 blockquote
  const articleOpenRe = /<article\b[^>]*\bid="article-container"[^>]*>/i;
  const articleOpenMatch = articleOpenRe.exec(html);
  if (!articleOpenMatch) {
    throw new Error(`[twins-inject] 词条页缺少 #article-container 锚点: ${pagePath}`);
  }
  const articleStart = articleOpenMatch.index;
  const articleEnd = findMatchingTagEnd(html, articleStart, 'article');
  if (articleEnd === -1) {
    throw new Error(`[twins-inject] 词条页 #article-container 未正确闭合: ${pagePath}`);
  }

  const cleanedArticle = stripLegacyDisclaimerBlockquotes(html.slice(articleStart, articleEnd));
  const head = html.slice(0, articleStart) + cleanedArticle;
  let tail = html.slice(articleEnd);

  // 2) 在 #article-container 闭合之后用 lastIndexOf 定位锚点（不被正文代码块字面量误命中）
  //    优先 .tag_share 闭合后 → 回退 .post-copyright 闭合后 → 回退 #article-container 闭合后
  const addonsHtml =
    `<div class="twins-post-addons">` +
      renderDisclaimerBox() +
      renderWechatCard() +
    `</div>`;

  if (!tail.includes('<div class="twins-post-addons">')) {
    let insertPos = -1;
    const tagShareIdx = tail.lastIndexOf('<div class="tag_share">');
    if (tagShareIdx !== -1) {
      insertPos = findMatchingTagEnd(tail, tagShareIdx, 'div');
    }
    if (insertPos === -1) {
      const copyrightIdx = tail.lastIndexOf('<div class="post-copyright">');
      if (copyrightIdx !== -1) {
        insertPos = findMatchingTagEnd(tail, copyrightIdx, 'div');
      }
    }
    if (insertPos === -1) {
      insertPos = 0;
    }
    tail = tail.slice(0, insertPos) + '\n' + addonsHtml + tail.slice(insertPos);
  }

  if (!tail.includes('class="twins-disclaimer"') || !tail.includes('class="twins-wechat-card"')) {
    throw new Error(`[twins-inject] 词条页注入健康提醒/公众号导流卡失败: ${pagePath}`);
  }

  // 3) 仅对允许推广的白名单分类（用品）词条注入默认 hidden 的广告占位槽；其他敏感/非白名单分类绝不输出
  const topicNames = resolvePostTopics(html, pagePath);
  const allowAdSlot = topicNames.length > 0 && topicNames.every(name => ALLOWED_AD_TOPICS.has(name));

  if (allowAdSlot && !tail.includes('class="featured-slot"')) {
    const featuredSlotHtml = '<section class="featured-slot" data-slot="post-bottom" hidden aria-label="广告"></section>';
    let slotPos = -1;
    const relatedIdx = tail.lastIndexOf('<div class="relatedPosts">');
    if (relatedIdx !== -1) {
      slotPos = findMatchingTagEnd(tail, relatedIdx, 'div');
    }
    if (slotPos === -1) {
      const addonsIdx = tail.lastIndexOf('<div class="twins-post-addons">');
      if (addonsIdx !== -1) {
        slotPos = findMatchingTagEnd(tail, addonsIdx, 'div');
      }
    }
    if (slotPos === -1) {
      throw new Error(`[twins-inject] 用品词条未能定位广告槽注入锚点: ${pagePath}`);
    }
    tail = tail.slice(0, slotPos) + '\n' + featuredSlotHtml + tail.slice(slotPos);
  }

  return head + tail;
}

function buildStoriesPageContent() {
  const stories = loadJsonData('stories.json');
  if (!stories.length) {
    return (
      `<div class="twins-empty-state">` +
        `<figure class="twins-empty-figure">` +
          `<img class="twins-empty-img" src="/img/topics/routine.webp" alt="实战精选整理中插画" width="120" height="120">` +
          `<figcaption class="ai-img-caption">AI 生成示意图</figcaption>` +
        `</figure>` +
        `<p>实战精选整理中</p>` +
        `<a class="twins-btn-primary" href="https://sgguy.com/" target="_blank" rel="noopener noreferrer">` +
          `看全部实战文章 <i class="fas fa-up-right-from-square" aria-hidden="true"></i>` +
        `</a>` +
      `</div>`
    );
  }

  const stageButtons = [
    `<button type="button" class="filter-pill is-active" data-filter-type="stage" data-filter-value="all" aria-pressed="true">全部阶段</button>`
  ].concat(
    STAGES.map(s =>
      `<button type="button" class="filter-pill" data-filter-type="stage" data-filter-value="${escapeHtml(s.slug)}" aria-pressed="false">${escapeHtml(s.name)}</button>`
    )
  ).join('\n');

  const topicButtons = [
    `<button type="button" class="filter-pill is-active" data-filter-type="topic" data-filter-value="all" aria-pressed="true">全部主题</button>`
  ].concat(
    TOPICS.map(t =>
      `<button type="button" class="filter-pill" data-filter-type="topic" data-filter-value="${escapeHtml(t.name)}" aria-pressed="false">${escapeHtml(t.name)}</button>`
    )
  ).join('\n');

  const cardsHtml = stories.map(renderStoryCard).join('\n');

  return (
    `<section id="stories-filter-bar" class="stories-filters" aria-label="实战文章筛选">` +
      `<div class="filter-row">` +
        `<span class="filter-label">阶段</span>` +
        stageButtons +
      `</div>` +
      `<div class="filter-row">` +
        `<span class="filter-label">主题</span>` +
        topicButtons +
      `</div>` +
    `</section>` +
    `<div class="stories-count-bar" aria-live="polite">当前显示 <strong id="stories-visible-count">${stories.length}</strong> / ${stories.length} 篇实战精选（原文来自孖仔帮社区 sgguy.com）</div>` +
    `<div id="stories-empty-state" class="twins-empty-state" hidden>` +
      `<p>当前筛选组合下暂无匹配文章，试试切换条件查看全部实战经验。</p>` +
      `<button type="button" id="stories-reset-btn" class="twins-btn-primary">重置筛选条件</button>` +
    `</div>` +
    `<div class="stories-grid-full">${cardsHtml}</div>`
  );
}

function buildResourcesPageContent() {
  const resources = loadJsonData('resources.json');
  if (!resources.length) {
    return (
      `<div class="twins-empty-state">` +
        `<figure class="twins-empty-figure">` +
          `<img class="twins-empty-img" src="/img/topics/routine.webp" alt="资源整理中插画" width="120" height="120">` +
          `<figcaption class="ai-img-caption">AI 生成示意图</figcaption>` +
        `</figure>` +
        `<p>外部资源清单整理中，欢迎关注公众号「孖仔帮」获取最新资料。</p>` +
      `</div>`
    );
  }

  let renderedGroupCount = 0;
  const sectionsHtml = RESOURCE_GROUPS.map(g => {
    const items = resources.filter(r => r.group === g.name);
    if (!items.length) return '';
    renderedGroupCount += 1;
    return (
      `<section id="${escapeHtml(g.id)}" class="resource-group-section" aria-label="${escapeHtml(g.name)}">` +
        `<h2 class="resource-group-heading">${escapeHtml(g.name)}（${items.length}）</h2>` +
        `<div class="resources-grid">${items.map(renderResourceCard).join('\n')}</div>` +
      `</section>`
    );
  }).filter(Boolean).join('\n');

  const dates = resources.map(r => r.verified_on).filter(Boolean).sort();
  const latestVerified = dates.length ? dates[dates.length - 1] : '2026-12-08';

  return (
    sectionsHtml +
    `<p class="resources-verify-note">外链最近核验日期：${escapeHtml(latestVerified)}（共 ${renderedGroupCount} 组 ${resources.length} 个资源），如遇链接失效欢迎通过公众号「孖仔帮」反馈。</p>` +
    renderDisclaimerBox()
  );
}

const HARDENED_SAVE_TO_LOCAL = `const saveToLocal = {
      set: (key, value, ttl) => {
        try {
          const data = { value }

          if (ttl != null) {
            data.expiry = Date.now() + ttl * 86400000
          }

          localStorage.setItem(key, JSON.stringify(data))
        } catch (e) {
          return undefined
        }
      },
      get: key => {
        try {
          const itemStr = localStorage.getItem(key)
          if (!itemStr) return undefined

          try {
            const data = JSON.parse(itemStr)

            if (data.expiry && Date.now() > data.expiry) {
              localStorage.removeItem(key)
              return undefined
            }

            return data.value
          } catch (e) {
            localStorage.removeItem(key)
            return undefined
          }
        } catch (e) {
          return undefined
        }
      }
    }`;

/**
 * 精准查找从 openBraceIndex 开始的 JS 对象花括号闭合位置（跳过字符串字面量）
 */
function findMatchingBraceEnd(code, openBraceIndex) {
  let depth = 0;
  let quote = null;
  for (let i = openBraceIndex; i < code.length; i += 1) {
    const ch = code[i];
    if (quote) {
      if (ch === '\\') {
        i += 1;
        continue;
      }
      if (ch === quote) quote = null;
      continue;
    }
    if (ch === '\'' || ch === '"' || ch === '`') {
      quote = ch;
      continue;
    }
    if (ch === '{') {
      depth += 1;
    } else if (ch === '}') {
      depth -= 1;
      if (depth === 0) return i + 1;
    }
  }
  return -1;
}

/**
 * 构建期加固 Butterfly <head> 内联的 saveToLocal：
 * 当浏览器禁用 localStorage（抛 SecurityError / QuotaExceededError）时静默返回 undefined，
 * 不改变正常有存储时的返回值与 TTL 过期语义，并校验 <head> 脚本中无其他裸调 localStorage。
 */
function hardenHeadSaveToLocal(html, pagePath) {
  const headEnd = html.indexOf('</head>');
  if (headEnd === -1) return html;

  const headHtml = html.slice(0, headEnd);
  const declMatch = /const\s+saveToLocal\s*=\s*\{/.exec(headHtml);
  if (!declMatch) return html;

  const openBraceIdx = declMatch.index + declMatch[0].length - 1;
  const blockEnd = findMatchingBraceEnd(headHtml, openBraceIdx);
  if (blockEnd === -1) {
    throw new Error(`[twins-inject] <head> 中 saveToLocal 对象未闭合: ${pagePath}`);
  }

  const originalBlock = headHtml.slice(declMatch.index, blockEnd);
  if (
    !originalBlock.includes('localStorage') ||
    !/\bset\s*:/.test(originalBlock) ||
    !/\bget\s*:/.test(originalBlock)
  ) {
    throw new Error(`[twins-inject] <head> 中 saveToLocal 结构不符合预期: ${pagePath}`);
  }

  const headBefore = headHtml.slice(0, declMatch.index);
  const headAfter = headHtml.slice(blockEnd);

  // 防回归：确认 <head> 其他非 JSON-LD 脚本未新增裸调 localStorage
  const headOthers = headBefore + headAfter;
  const scriptRe = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
  let sm;
  while ((sm = scriptRe.exec(headOthers)) !== null) {
    if (/type\s*=\s*['"]application\/ld\+json['"]/i.test(sm[1])) continue;
    if (/\blocalStorage\b/.test(sm[2])) {
      throw new Error(`[twins-inject] <head> 脚本发现 saveToLocal 之外的裸 localStorage 调用: ${pagePath}`);
    }
  }

  return headBefore + HARDENED_SAVE_TO_LOCAL + headAfter + html.slice(headEnd);
}

function finalizeHtml(html, pagePath) {
  return hardenHeadSaveToLocal(html, pagePath);
}

// 使用 priority 5（早于 Butterfly post_lazyload 的默认 10），使注入的非首屏图自动走浏览器 native loading="lazy"
hexo.extend.filter.register('after_render:html', function (str, data) {
  if (!str || !data || !data.path) return str;
  const p = String(data.path).replace(/^\/+/, '');

  // 1) 主题页及分页：categories/<slug>/[page/<n>/]index.html
  const catMatch = p.match(/^categories\/([^/]+)\/(?:page\/\d+\/)?index\.html$/);
  if (catMatch) {
    const slug = safeDecodeURIComponent(catMatch[1]);
    str = str.replace(/<title>分类:\s*/, () => '<title>主题: ');
    str = str.replace(/(title:\s*['"])分类:\s*/, (_, prefix) => `${prefix}主题: `);
    str = str.replace(/(<h1\b[^>]*>)分类\s*[-:：]\s*/, (_, prefix) => `${prefix}主题 - `);
    str = str.replace(/(<div class="article-sort-title">)分类 - /, (_, prefix) => `${prefix}主题 - `);
    if (TOPIC_BY_SLUG.has(slug) && !str.includes('class="topic-intro"')) {
      const intro = buildTopicIntro(slug);
      str = str.replace('<div id="category">', () => '<div id="category">\n' + intro);
    }
    return finalizeHtml(str, p);
  }

  // 2) 阶段页及分页：仅对 4 个阶段 slug 替换标题并注入导览卡
  const tagMatch = p.match(/^tags\/([^/]+)\/(?:page\/\d+\/)?index\.html$/);
  if (tagMatch) {
    const slug = safeDecodeURIComponent(tagMatch[1]);
    if (STAGE_BY_SLUG.has(slug)) {
      str = str.replace(/<title>标签:\s*/, () => '<title>阶段: ');
      str = str.replace(/(title:\s*['"])标签:\s*/, (_, prefix) => `${prefix}阶段: `);
      str = str.replace(/(<h1\b[^>]*>)标签\s*[-:：]\s*/, (_, prefix) => `${prefix}阶段 - `);
      str = str.replace(/(<div class="article-sort-title">)标签 - /, (_, prefix) => `${prefix}阶段 - `);
      if (!str.includes('class="stage-intro"')) {
        const intro = buildStageIntro(slug);
        str = str.replace('<div id="tag">', () => '<div id="tag">\n' + intro);
      }
    }
    return finalizeHtml(str, p);
  }

  // 3) 首页：index.html
  if (p === 'index.html') {
    return finalizeHtml(injectHomeBlocks(str), p);
  }

  // 4) 实战精选页：stories/index.html
  if (p === 'stories/index.html') {
    const storiesHtml = buildStoriesPageContent();
    return finalizeHtml(str.replace('<!-- TWINS_STORIES_CONTENT -->', () => storiesHtml), p);
  }

  // 5) 资源导航页：resources/index.html
  if (p === 'resources/index.html') {
    const resourcesHtml = buildResourcesPageContent();
    return finalizeHtml(str.replace('<!-- TWINS_RESOURCES_CONTENT -->', () => resourcesHtml), p);
  }

  // 6) 词条详情页（不再硬依赖 class="tag_share"，支持无标签且禁分享的回退锚点）
  if (str.includes('id="post"') && str.includes('id="article-container"')) {
    return finalizeHtml(injectPostBottomBlocks(str, p), p);
  }

  return finalizeHtml(str, p);
}, 5);

// 独立注册为 priority 20（晚于 Hexo 内置 priority 10 的 external_link），确保正文外链同样补齐 noreferrer
hexo.extend.filter.register('after_render:html', ensureBlankLinksRel, 20);
