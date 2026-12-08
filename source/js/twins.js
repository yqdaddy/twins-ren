/* ============================================================
   twins.ren 客户端交互增强
   功能：阶段记忆 / 词条 80% 滚动已读 / 实战双维筛选 / 导航深色按钮 / 搜索触发
   ============================================================ */
(function () {
  'use strict';

  var STAGE_KEY = 'twins-stage';
  var READ_KEY = 'twins-read';
  var MAX_READ_ITEMS = 200;

  function safeGet(key) {
    try {
      return window.localStorage.getItem(key);
    } catch (e) {
      return null;
    }
  }

  function safeSet(key, val) {
    try {
      window.localStorage.setItem(key, val);
    } catch (e) {
      // 隐私模式或禁用存储时静默降级
    }
  }

  function extractSlug(href) {
    try {
      var u = new URL(href, window.location.origin);
      if (u.origin !== window.location.origin) return null;
      var p = decodeURIComponent(u.pathname)
        .replace(/\/index\.html$/i, '')
        .replace(/^\/+|\/+$/g, '');
      return p || null;
    } catch (e) {
      return null;
    }
  }

  /* 1. 触发主题自带 local_search */
  function initSearchTriggers() {
    var triggers = document.querySelectorAll('[data-action="open-search"]');
    triggers.forEach(function (btn) {
      if (btn.dataset.bound === '1') return;
      btn.dataset.bound = '1';
      btn.addEventListener('click', function () {
        var target = document.querySelector('#search-button > .search') ||
          document.querySelector('#search-button .social-icon') ||
          document.getElementById('search-button');
        if (target) {
          target.click();
        }
      });
    });
  }

  /* 2. 导航栏深色模式切换按钮副本（同步右侧 #darkmode 点击） */
  function syncNavDarkmodeState(btn) {
    if (!btn) return;
    var isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    btn.setAttribute('aria-pressed', isDark ? 'true' : 'false');
    btn.setAttribute('aria-label', isDark ? '切换到浅色模式' : '切换到深色模式');
    btn.setAttribute('title', isDark ? '切换到浅色模式' : '切换到深色模式');
  }

  function initNavDarkmode() {
    var darkBtn = document.getElementById('darkmode');
    var menus = document.getElementById('menus');
    if (!darkBtn || !menus) return;

    var navBtn = document.getElementById('nav-darkmode');
    if (!navBtn) {
      navBtn = document.createElement('button');
      navBtn.id = 'nav-darkmode';
      navBtn.type = 'button';
      navBtn.className = 'nav-darkmode-btn';
      navBtn.innerHTML = '<i class="fas fa-adjust" aria-hidden="true"></i>';

      var toggleMenu = document.getElementById('toggle-menu');
      if (toggleMenu && toggleMenu.parentNode === menus) {
        menus.insertBefore(navBtn, toggleMenu);
      } else {
        menus.appendChild(navBtn);
      }

      navBtn.addEventListener('click', function () {
        var target = document.getElementById('darkmode');
        if (target) {
          target.click();
        }
        window.requestAnimationFrame(function () {
          syncNavDarkmodeState(navBtn);
        });
      });

      if (window.MutationObserver && !document.documentElement.dataset.twinsThemeObserved) {
        document.documentElement.dataset.twinsThemeObserved = '1';
        var observer = new MutationObserver(function () {
          syncNavDarkmodeState(document.getElementById('nav-darkmode'));
        });
        observer.observe(document.documentElement, {
          attributes: true,
          attributeFilter: ['data-theme']
        });
      }
    }

    syncNavDarkmodeState(navBtn);
  }

  /* 3. 阶段选择器记忆 */
  function initStageMemory() {
    var stageMatch = window.location.pathname.match(/^\/tags\/(pregnancy|0-1|1-3|3-6)(?:\/page\/\d+)?(?:\/index\.html)?\/?$/);
    if (stageMatch) {
      safeSet(STAGE_KEY, stageMatch[1]);
    }

    var savedStage = safeGet(STAGE_KEY);
    var pills = document.querySelectorAll('.stage-pill[data-stage]');
    pills.forEach(function (pill) {
      var stage = pill.getAttribute('data-stage');
      var isMatched = Boolean(savedStage && stage === savedStage);
      pill.classList.toggle('is-remembered', isMatched);
      pill.setAttribute('aria-pressed', isMatched ? 'true' : 'false');

      if (pill.dataset.bound !== '1') {
        pill.dataset.bound = '1';
        pill.addEventListener('click', function () {
          if (stage) safeSet(STAGE_KEY, stage);
        });
      }
    });
  }

  /* 4. 词条已读记录（80% 滚动观察）与列表已读标记 */
  function getReadList() {
    var raw = safeGet(READ_KEY);
    if (!raw) return [];
    try {
      var arr = JSON.parse(raw);
      return Array.isArray(arr) ? arr : [];
    } catch (e) {
      return [];
    }
  }

  function saveReadSlug(slug) {
    if (typeof slug !== 'string' || !slug) return;
    var normalizedSlug = slug.replace(/\/index\.html$/i, '').replace(/^\/+|\/+$/g, '');
    if (!normalizedSlug) return;
    var list = getReadList().filter(function (item) {
      if (typeof item !== 'string' || !item) return false;
      var normalizedItem = item.replace(/\/index\.html$/i, '').replace(/^\/+|\/+$/g, '');
      return item !== normalizedSlug && normalizedItem !== normalizedSlug;
    });
    list.unshift(normalizedSlug);
    if (list.length > MAX_READ_ITEMS) {
      list = list.slice(0, MAX_READ_ITEMS);
    }
    safeSet(READ_KEY, JSON.stringify(list));
  }

  function initPostReadObserver() {
    var postEl = document.getElementById('post');
    var articleEl = document.getElementById('article-container');
    if (!postEl || !articleEl || articleEl.dataset.readObserved === '1') {
      return;
    }
    articleEl.dataset.readObserved = '1';

    var slug = extractSlug(window.location.href);
    if (!slug) return;

    var recorded = false;
    var observer = null;

    function markRecorded() {
      if (recorded) return;
      recorded = true;
      saveReadSlug(slug);
      if (observer) {
        observer.disconnect();
        observer = null;
      }
      window.removeEventListener('scroll', checkScrollProgress);
    }

    function checkScrollProgress() {
      if (recorded) return;
      var rect = articleEl.getBoundingClientRect();
      var articleTop = rect.top + window.scrollY;
      var articleHeight = Math.max(articleEl.scrollHeight, 1);
      var threshold = articleTop + articleHeight * 0.8;
      var viewportBottom = window.scrollY + window.innerHeight;
      var docBottom = document.documentElement.scrollHeight - 40;
      if (viewportBottom >= threshold || viewportBottom >= docBottom) {
        markRecorded();
      }
    }

    // 在正文 80% 位置放置哨兵元素
    var sentinel = document.createElement('span');
    sentinel.className = 'twins-read-sentinel';
    sentinel.setAttribute('aria-hidden', 'true');
    sentinel.style.cssText = 'display:block;height:1px;width:1px;pointer-events:none;';

    var children = articleEl.children;
    if (children.length >= 2) {
      var targetIdx = Math.min(children.length - 1, Math.floor(children.length * 0.8));
      articleEl.insertBefore(sentinel, children[targetIdx]);
    } else {
      articleEl.appendChild(sentinel);
    }

    if (window.IntersectionObserver) {
      observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            markRecorded();
          }
        });
      }, { threshold: 0 });
      observer.observe(sentinel);
    }

    window.addEventListener('scroll', checkScrollProgress, { passive: true });
    // 短页面若首屏已覆盖 80% 正文则顺延一帧检查
    window.requestAnimationFrame(checkScrollProgress);
  }

  function appendCheckIcon(el) {
    if (!el || el.querySelector('.read-check-icon')) return;
    var icon = document.createElement('i');
    icon.className = 'fas fa-check read-check-icon';
    icon.setAttribute('aria-hidden', 'true');
    el.insertBefore(icon, el.firstChild);
  }

  function markReadItems() {
    var readList = getReadList();
    if (!readList.length) return;
    var readSet = new Set();
    readList.forEach(function (item) {
      if (typeof item === 'string' && item) {
        readSet.add(item);
        readSet.add(item.replace(/\/index\.html$/i, '').replace(/^\/+|\/+$/g, ''));
      }
    });

    // 首页 / 空状态推荐词条卡片
    var entryCards = document.querySelectorAll('.entry-card[href], .entry-card[data-slug]');
    entryCards.forEach(function (card) {
      var slug = card.getAttribute('data-slug') || extractSlug(card.getAttribute('href') || '');
      if (slug && readSet.has(slug)) {
        card.classList.add('is-read');
        appendCheckIcon(card.querySelector('.entry-title'));
      }
    });

    // 主题页 / 阶段页 / 归档页文章列表
    var sortLinks = document.querySelectorAll('.article-sort-item-title[href]');
    sortLinks.forEach(function (link) {
      var slug = extractSlug(link.getAttribute('href') || '');
      if (slug && readSet.has(slug)) {
        var item = link.closest('.article-sort-item');
        if (item) item.classList.add('is-read');
        appendCheckIcon(link);
      }
    });

    // /posts/ 全部词条列表
    var recentLinks = document.querySelectorAll('.recent-post-item .article-title[href]');
    recentLinks.forEach(function (link) {
      var slug = extractSlug(link.getAttribute('href') || '');
      if (slug && readSet.has(slug)) {
        var item = link.closest('.recent-post-item');
        if (item) item.classList.add('is-read');
        appendCheckIcon(link);
      }
    });
  }

  /* 5. 实战精选页 (/stories/) 双维筛选 */
  function initStoriesFilter() {
    var container = document.getElementById('stories-filter-bar');
    if (!container || container.dataset.bound === '1') return;
    container.dataset.bound = '1';

    var activeTopic = 'all';
    var activeStage = 'all';
    var cards = Array.prototype.slice.call(document.querySelectorAll('.story-card[data-topic]'));
    var countEl = document.getElementById('stories-visible-count');
    var emptyEl = document.getElementById('stories-empty-state');
    var resetBtn = document.getElementById('stories-reset-btn');

    function applyFilter() {
      var visible = 0;
      cards.forEach(function (card) {
        var topic = card.getAttribute('data-topic') || '';
        var stages = (card.getAttribute('data-stages') || '').split(',');
        var topicMatch = activeTopic === 'all' || topic === activeTopic;
        var stageMatch = activeStage === 'all' || stages.indexOf(activeStage) !== -1;
        if (topicMatch && stageMatch) {
          card.classList.remove('is-hidden');
          visible++;
        } else {
          card.classList.add('is-hidden');
        }
      });

      if (countEl) {
        countEl.textContent = String(visible);
      }
      if (emptyEl) {
        emptyEl.hidden = visible > 0;
      }
    }

    var TOPIC_SLUG_TO_NAME = {
      pregnancy: '孕期保健',
      feeding: '喂养',
      sleep: '睡眠',
      health: '健康',
      care: '护理',
      development: '发育',
      education: '教育',
      psychology: '心理',
      preterm: '早产',
      products: '用品',
      family: '家庭',
      routine: '日常安排'
    };
    var STAGE_NAME_TO_SLUG = {
      '孕期': 'pregnancy',
      '0-1岁': '0-1',
      '1-3岁': '1-3',
      '3-6岁': '3-6'
    };

    function hasFilterOption(type, value) {
      var btns = container.querySelectorAll('.filter-pill[data-filter-type="' + type + '"]');
      for (var i = 0; i < btns.length; i++) {
        if (btns[i].getAttribute('data-filter-value') === value) {
          return true;
        }
      }
      return false;
    }

    function resolveFilterValue(type, rawValue) {
      if (typeof rawValue !== 'string' || !rawValue.trim()) return 'all';
      var candidate = rawValue.trim();
      if (hasFilterOption(type, candidate)) return candidate;
      if (type === 'topic') {
        var mappedTopic = TOPIC_SLUG_TO_NAME[candidate.toLowerCase()];
        if (mappedTopic && hasFilterOption('topic', mappedTopic)) return mappedTopic;
      }
      if (type === 'stage') {
        var mappedStage = STAGE_NAME_TO_SLUG[candidate];
        if (mappedStage && hasFilterOption('stage', mappedStage)) return mappedStage;
      }
      return 'all';
    }

    function setActive(type, value) {
      var safeValue = resolveFilterValue(type, value);
      if (type === 'topic') activeTopic = safeValue;
      if (type === 'stage') activeStage = safeValue;
      var btns = container.querySelectorAll('.filter-pill[data-filter-type="' + type + '"]');
      btns.forEach(function (b) {
        var isMatch = b.getAttribute('data-filter-value') === safeValue;
        b.classList.toggle('is-active', isMatch);
        b.setAttribute('aria-pressed', isMatch ? 'true' : 'false');
      });
      applyFilter();
    }

    container.addEventListener('click', function (e) {
      var btn = e.target.closest('.filter-pill[data-filter-type]');
      if (!btn) return;
      var type = btn.getAttribute('data-filter-type');
      var value = btn.getAttribute('data-filter-value') || 'all';
      setActive(type, value);
    });

    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        setActive('topic', 'all');
        setActive('stage', 'all');
      });
    }

    // 支持 URL query 初始筛选（校验命中真实按钮，未命中回退 all）
    try {
      var params = new URLSearchParams(window.location.search);
      var qTopic = params.get('topic');
      var qStage = params.get('stage');
      if (qTopic !== null) setActive('topic', qTopic);
      if (qStage !== null) setActive('stage', qStage);
    } catch (e) {
      // 忽略异常参数
    }
  }

  function initAll() {
    initSearchTriggers();
    initNavDarkmode();
    initStageMemory();
    initPostReadObserver();
    markReadItems();
    initStoriesFilter();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAll);
  } else {
    initAll();
  }
  document.addEventListener('pjax:complete', initAll);
})();
