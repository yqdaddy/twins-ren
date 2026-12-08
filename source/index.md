---
layout: page
title: twins.ren
type: home
top_img: false
description: 双胞胎家庭专属育儿百科与资源导航，覆盖孕期至 6 岁 12 大核心主题、精选实战经验与权威中外资源。
---

<div class="twins-home">
  <!-- 1. Hero：桌面左文右图 / 移动首屏可见价值主张 + 搜索入口 + 4 阶段 pill -->
  <section class="twins-hero" aria-label="双胞胎家庭育儿百科概览">
    <div class="hero-content">
      <p class="hero-eyebrow">
        <span class="hero-eyebrow-mark" aria-hidden="true"><i></i><i></i></span>
        <span>两份答案 · 双倍关爱</span>
      </p>
      <h1 class="hero-title">双胞胎家庭的育儿百科</h1>
      <p class="hero-stats"><!-- TWINS_HOME_STATS --></p>
      <button type="button" class="hero-search-trigger" data-action="open-search" aria-label="打开站内搜索">
        <i class="fas fa-search" aria-hidden="true"></i>
        <span>搜「双胞胎 夜奶」「待产包」「早产」...</span>
      </button>
      <!-- 2. 阶段选择器（localStorage 记忆） -->
      <div class="stage-selector" role="group" aria-label="按成长阶段查找">
        <p class="stage-selector-label">先选宝宝当前阶段：</p>
        <div class="stage-pills">
          <a href="/tags/pregnancy/" class="stage-pill" data-stage="pregnancy" aria-pressed="false">孕期</a>
          <a href="/tags/0-1/" class="stage-pill" data-stage="0-1" aria-pressed="false">0-1岁</a>
          <a href="/tags/1-3/" class="stage-pill" data-stage="1-3" aria-pressed="false">1-3岁</a>
          <a href="/tags/3-6/" class="stage-pill" data-stage="3-6" aria-pressed="false">3-6岁</a>
        </div>
      </div>
    </div>
    <div class="hero-visual">
      <figure class="twins-figure">
        <img class="hero-img" src="/img/hero.webp" alt="双胞胎家庭温暖客厅育儿插画" width="640" height="480" loading="eager">
        <figcaption class="ai-img-caption">AI 生成示意图</figcaption>
      </figure>
    </div>
  </section>
  <!-- 3. 12 主题图文导览 -->
  <section class="topics-section" aria-label="按 12 个主题浏览">
    <div class="section-head">
      <h2 class="section-title">12 个核心主题</h2>
      <a href="/categories/" class="section-link">全部主题 <i class="fas fa-arrow-right" aria-hidden="true"></i></a>
    </div>
    <div class="topics-grid">
      <!-- TWINS_HOME_TOPICS -->
    </div>
  </section>
  <!-- 4. 推荐词条（构建期注入最新 6 篇，带已读状态） -->
  <section class="entries-section" aria-label="最新推荐词条">
    <div class="section-head">
      <h2 class="section-title">推荐百科词条</h2>
      <a href="/posts/" class="section-link">全部词条 <i class="fas fa-arrow-right" aria-hidden="true"></i></a>
    </div>
    <div class="entries-grid">
      <!-- TWINS_HOME_ENTRIES -->
    </div>
  </section>
  <!-- 5. 实战精选（构建期注入 6 条，外跳 sgguy.com） -->
  <section class="stories-section" aria-label="双胞胎家长实战精选">
    <div class="section-head">
      <h2 class="section-title">实战精选</h2>
      <a href="/stories/" class="section-link">全部实战 <i class="fas fa-arrow-right" aria-hidden="true"></i></a>
    </div>
    <div class="stories-grid">
      <!-- TWINS_HOME_STORIES -->
    </div>
  </section>
  <!-- 6. 资源导航（4 分组直达 + 精选资源预览） -->
  <section class="resources-section" aria-label="权威资源导航">
    <div class="section-head">
      <h2 class="section-title">资源导航</h2>
      <a href="/resources/" class="section-link">全部资源 <i class="fas fa-arrow-right" aria-hidden="true"></i></a>
    </div>
    <!-- TWINS_HOME_RESOURCES -->
  </section>
  <!-- 7. 公众号导流 + 免责声明 -->
  <section class="community-section" aria-label="公众号交流与健康提醒">
    <aside class="twins-wechat-card" aria-label="关注公众号孖仔帮">
      <div class="twins-wechat-body">
        <h2 class="twins-wechat-title"><i class="fab fa-weixin" aria-hidden="true"></i>关注公众号「孖仔帮」</h2>
        <p class="twins-wechat-desc">关注公众号孖仔帮，加入双胞胎家长交流群，获取同月龄家长经验与《双胞胎待产包清单》</p>
      </div>
      <img class="twins-wechat-qr" src="/img/wechat-qr.jpg" alt="孖仔帮微信公众号二维码" width="112" height="112">
    </aside>
  </section>
  <aside class="twins-disclaimer" aria-label="健康提醒">
    <strong class="twins-disclaimer-title">健康提醒</strong>
    <p>本站内容为双胞胎育儿经验分享，不构成医疗建议。婴幼儿健康问题请咨询专业儿科医生。</p>
  </aside>
</div>
