---
title: 分类
type: categories
date: 2026-12-07
---

<div class="categories-container">
  <h1>百科分类</h1>
  <p class="page-desc">按年龄阶段或主题浏览双胞胎育儿百科</p>
  
  <div class="category-group">
    <h2 class="group-title">
      <span class="mdi mdi-timelapse"></span>
      年龄阶段
    </h2>
    <div class="category-list">
      <a href="/categories/pregnancy/" class="category-card">
        <span class="mdi mdi-heart-outline card-icon"></span>
        <span class="card-title">孕期</span>
        <span class="card-count">待补充</span>
      </a>
      <a href="/categories/0-1/" class="category-card">
        <span class="mdi mdi-baby card-icon"></span>
        <span class="card-title">0-1岁</span>
        <span class="card-count">待补充</span>
      </a>
      <a href="/categories/1-3/" class="category-card">
        <span class="mdi mdi-foot-print card-icon"></span>
        <span class="card-title">1-3岁</span>
        <span class="card-count">待补充</span>
      </a>
      <a href="/categories/3-6/" class="category-card">
        <span class="mdi mdi-school card-icon"></span>
        <span class="card-title">3-6岁</span>
        <span class="card-count">待补充</span>
      </a>
    </div>
  </div>

  <div class="category-group">
    <h2 class="group-title">
      <span class="mdi mdi-tag-multiple"></span>
      主题分类
    </h2>
    <div class="category-list">
      <a href="/categories/feeding/" class="category-card">
        <span class="mdi mdi-baby-bottle-outline card-icon"></span>
        <span class="card-title">喂养</span>
        <span class="card-count">待补充</span>
      </a>
      <a href="/categories/sleep/" class="category-card">
        <span class="mdi mdi-sleep card-icon"></span>
        <span class="card-title">睡眠</span>
        <span class="card-count">待补充</span>
      </a>
      <a href="/categories/health/" class="category-card">
        <span class="mdi mdi-heart-pulse card-icon"></span>
        <span class="card-title">健康</span>
        <span class="card-count">待补充</span>
      </a>
      <a href="/categories/education/" class="category-card">
        <span class="mdi mdi-book-open-variant card-icon"></span>
        <span class="card-title">教育</span>
        <span class="card-count">待补充</span>
      </a>
      <a href="/categories/development/" class="category-card">
        <span class="mdi mdi-chart-line card-icon"></span>
        <span class="card-title">发育</span>
        <span class="card-count">待补充</span>
      </a>
      <a href="/categories/care/" class="category-card">
        <span class="mdi mdi-hand-heart card-icon"></span>
        <span class="card-title">护理</span>
        <span class="card-count">待补充</span>
      </a>
      <a href="/categories/psychology/" class="category-card">
        <span class="mdi mdi-brain card-icon"></span>
        <span class="card-title">心理</span>
        <span class="card-count">待补充</span>
      </a>
      <a href="/categories/preterm/" class="category-card">
        <span class="mdi mdi-hospital-box-outline card-icon"></span>
        <span class="card-title">早产</span>
        <span class="card-count">待补充</span>
      </a>
      <a href="/categories/products/" class="category-card">
        <span class="mdi mdi-shopping card-icon"></span>
        <span class="card-title">用品</span>
        <span class="card-count">待补充</span>
      </a>
      <a href="/categories/family/" class="category-card">
        <span class="mdi mdi-home-heart card-icon"></span>
        <span class="card-title">家庭</span>
        <span class="card-count">待补充</span>
      </a>
    </div>
  </div>
</div>

<style>
.categories-container {
  max-width: 800px;
  margin: 0 auto;
  padding: 24px 12px;
}

@media (min-width: 768px) {
  .categories-container {
    padding: 48px 24px;
  }
}

.categories-container h1 {
  font-size: 26px;
  font-weight: 700;
  color: #1A2E2E;
  margin-bottom: 8px;
}

.page-desc {
  color: #4A6666;
  margin-bottom: 32px;
}

.category-group {
  margin-bottom: 32px;
}

.group-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 18px;
  font-weight: 600;
  color: #1A2E2E;
  margin-bottom: 16px;
}

.group-title .mdi {
  color: #3A9D9D;
}

.category-list {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}

@media (min-width: 768px) {
  .category-list {
    grid-template-columns: repeat(4, 1fr);
    gap: 16px;
  }
}

.category-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20px 12px;
  background: #FFFFFF;
  border: 1px solid #D8E4E4;
  border-radius: 12px;
  text-decoration: none;
  transition: all 0.15s ease;
}

.category-card:hover {
  box-shadow: 0 3px 8px rgba(26, 46, 46, 0.08);
  transform: translateY(-2px);
  border-color: #3A9D9D;
}

.card-icon {
  font-size: 28px;
  color: #3A9D9D;
  margin-bottom: 8px;
}

.card-title {
  font-size: 15px;
  font-weight: 600;
  color: #1A2E2E;
  margin-bottom: 4px;
}

.card-count {
  font-size: 11px;
  color: #6A8888;
}
</style>