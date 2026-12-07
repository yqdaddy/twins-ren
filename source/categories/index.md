---
title: 分类
type: categories
date: 2026-12-07
---

<div class="twins-categories">
  <!-- 页面头部 -->
  <header class="page-header">
    <h1>百科分类</h1>
    <p class="page-desc">按年龄阶段或主题浏览双胞胎育儿百科</p>
  </header>

  <!-- 年龄阶段 -->
  <section class="category-group">
    <h2 class="group-title">
      <span class="fas fa-clock"></span>
      年龄阶段
    </h2>
    <div class="category-grid age-grid">
      <a href="/categories/pregnancy/" class="category-card">
        <div class="card-icon"><span class="fas fa-heart"></span></div>
        <h3 class="card-title">孕期</h3>
        <p class="card-desc">双胞胎孕期注意事项与检查指南</p>
      </a>
      <a href="/categories/0-1/" class="category-card">
        <div class="card-icon"><span class="fas fa-baby"></span></div>
        <h3 class="card-title">0-1岁</h3>
        <p class="card-desc">新生儿期护理与喂养要点</p>
      </a>
      <a href="/categories/1-3/" class="category-card">
        <div class="card-icon"><span class="fas fa-shoe-prints"></span></div>
        <h3 class="card-title">1-3岁</h3>
        <p class="card-desc">幼儿期发育与早期教育</p>
      </a>
      <a href="/categories/3-6/" class="category-card">
        <div class="card-icon"><span class="fas fa-school"></span></div>
        <h3 class="card-title">3-6岁</h3>
        <p class="card-desc">学龄前教育与社交发展</p>
      </a>
    </div>
  </section>

  <!-- 主题分类 -->
  <section class="category-group">
    <h2 class="group-title">
      <span class="fas fa-tags"></span>
      主题分类
    </h2>
    <div class="category-grid topic-grid">
      <a href="/categories/feeding/" class="category-card">
        <div class="card-icon"><span class="fas fa-bottle-milk"></span></div>
        <h3 class="card-title">喂养</h3>
        <p class="card-desc">母乳喂养、奶瓶喂养与辅食添加</p>
      </a>
      <a href="/categories/sleep/" class="category-card">
        <div class="card-icon"><span class="fas fa-bed"></span></div>
        <h3 class="card-title">睡眠</h3>
        <p class="card-desc">睡眠安排与作息同步策略</p>
      </a>
      <a href="/categories/health/" class="category-card">
        <div class="card-icon"><span class="fas fa-heart-pulse"></span></div>
        <h3 class="card-title">健康</h3>
        <p class="card-desc">常见健康问题与疫苗接种</p>
      </a>
      <a href="/categories/education/" class="category-card">
        <div class="card-icon"><span class="fas fa-book-open"></span></div>
        <h3 class="card-title">教育</h3>
        <p class="card-desc">早期教育与幼儿园选择</p>
      </a>
      <a href="/categories/development/" class="category-card">
        <div class="card-icon"><span class="fas fa-chart-line"></span></div>
        <h3 class="card-title">发育</h3>
        <p class="card-desc">发育里程碑与语言发展</p>
      </a>
      <a href="/categories/care/" class="category-card">
        <div class="card-icon"><span class="fas fa-hand-holding-heart"></span></div>
        <h3 class="card-title">护理</h3>
        <p class="card-desc">日常护理与如厕训练</p>
      </a>
      <a href="/categories/psychology/" class="category-card">
        <div class="card-icon"><span class="fas fa-brain"></span></div>
        <h3 class="card-title">心理</h3>
        <p class="card-desc">心理健康与公平感教育</p>
      </a>
      <a href="/categories/preterm/" class="category-card">
        <div class="card-icon"><span class="fas fa-hospital"></span></div>
        <h3 class="card-title">早产</h3>
        <p class="card-desc">早产风险预防与早产儿护理</p>
      </a>
      <a href="/categories/products/" class="category-card">
        <div class="card-icon"><span class="fas fa-cart-shopping"></span></div>
        <h3 class="card-title">用品</h3>
        <p class="card-desc">必备用品选购指南</p>
      </a>
      <a href="/categories/family/" class="category-card">
        <div class="card-icon"><span class="fas fa-people-roof"></span></div>
        <h3 class="card-title">家庭</h3>
        <p class="card-desc">家庭关系与经济规划</p>
      </a>
    </div>
  </section>

  <!-- 快速导航 -->
  <section class="quick-nav">
    <h2 class="group-title">快速导航</h2>
    <div class="quick-links">
      <a href="/posts/" class="quick-link">
        <span class="fas fa-list"></span>
        全部词条
      </a>
      <a href="/resources/" class="quick-link">
        <span class="fas fa-link"></span>
        外部资源
      </a>
      <a href="/" class="quick-link">
        <span class="fas fa-home"></span>
        返回首页
      </a>
    </div>
  </section>
</div>

<style>
/* ============================================================
   twins.ren 分类页样式
   ============================================================ */

.twins-categories {
  max-width: 800px;
  margin: 0 auto;
  padding: 24px 16px;
}

@media (min-width: 1024px) {
  .twins-categories {
    max-width: 1200px;
    padding: 48px 32px;
  }
}

/* 页面头部 */
.page-header {
  margin-bottom: 32px;
}

.page-header h1 {
  font-size: 26px;
  font-weight: 700;
  color: var(--color-text);
  margin: 0 0 8px 0;
}

@media (min-width: 1024px) {
  .page-header h1 {
    font-size: 32px;
  }
}

.page-desc {
  font-size: 15px;
  color: var(--color-text-secondary);
  margin: 0;
}

/* 分类组 */
.category-group {
  margin-bottom: 48px;
}

.group-title {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 18px;
  font-weight: 600;
  color: var(--color-text);
  margin: 0 0 20px 0;
}

.group-title .fas {
  font-size: 18px;
  color: var(--color-primary);
}

@media (min-width: 1024px) {
  .group-title {
    font-size: 22px;
    margin-bottom: 24px;
  }

  .group-title .fas {
    font-size: 22px;
  }
}

/* 分类网格 */
.category-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}

@media (min-width: 768px) {
  .category-grid {
    grid-template-columns: repeat(4, 1fr);
    gap: 16px;
  }
}

@media (min-width: 1024px) {
  .topic-grid {
    grid-template-columns: repeat(5, 1fr);
  }
}

/* 分类卡片 */
.category-card {
  display: flex;
  flex-direction: column;
  padding: 20px 16px;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: 12px;
  text-decoration: none;
  transition: box-shadow 0.15s ease, transform 0.15s ease, border-color 0.15s ease;
}

.category-card:hover {
  box-shadow: 0 3px 8px rgba(26, 46, 46, 0.08);
  transform: translateY(-2px);
  border-color: var(--color-primary);
}

.card-icon {
  width: 44px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--color-primary-soft);
  border-radius: 8px;
  margin-bottom: 12px;
}

.card-icon .fas {
  font-size: 22px;
  color: var(--color-primary-strong);
}

.card-title {
  font-size: 15px;
  font-weight: 600;
  color: var(--color-text);
  margin: 0 0 6px 0;
}

.card-desc {
  display: none;
  font-size: 13px;
  color: var(--color-text-secondary);
  line-height: 1.5;
  margin: 0;
}

@media (min-width: 1024px) {
  .category-card {
    padding: 24px 20px;
  }

  .card-title {
    font-size: 17px;
  }

  .card-desc {
    display: block;
  }
}

/* 快速导航 */
.quick-nav {
  background: var(--color-surface-alt);
  border-radius: 12px;
  padding: 24px 20px;
}

.quick-nav .group-title {
  margin-bottom: 16px;
}

.quick-links {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.quick-link {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 0 16px;
  height: 36px;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: 999px;
  font-size: 13px;
  color: var(--color-text);
  text-decoration: none;
  transition: background-color 0.15s ease, color 0.15s ease;
}

.quick-link:hover {
  background: var(--color-primary-soft);
  color: var(--color-primary-strong);
}

.quick-link .fas {
  font-size: 14px;
  color: var(--color-primary);
}
</style>