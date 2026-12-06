---
layout: page
title: 首页
type: home
---

<div class="home-container">
  <!-- 按年龄分类 -->
  <div class="category-section">
    <h2 class="section-title">按孩子年龄找</h2>
    <div class="category-pills">
      <a href="/categories/pregnancy/" class="category-pill">
        <span class="fas fa-heart"></span>
        孕期
      </a>
      <a href="/categories/0-1/" class="category-pill">
        <span class="fas fa-baby"></span>
        0-1岁
      </a>
      <a href="/categories/1-3/" class="category-pill">
        <span class="fas fa-shoe-prints"></span>
        1-3岁
      </a>
      <a href="/categories/3-6/" class="category-pill">
        <span class="fas fa-school"></span>
        3-6岁
      </a>
    </div>
  </div>

  <!-- 按主题分类 -->
  <div class="category-section">
    <h2 class="section-title">按主题找</h2>
    <div class="category-pills">
      <a href="/categories/feeding/" class="category-pill">
        <span class="fas fa-bottle-milk"></span>
        喂养
      </a>
      <a href="/categories/sleep/" class="category-pill">
        <span class="fas fa-bed"></span>
        睡眠
      </a>
      <a href="/categories/health/" class="category-pill">
        <span class="fas fa-heart-pulse"></span>
        健康
      </a>
      <a href="/categories/education/" class="category-pill">
        <span class="fas fa-book-open"></span>
        教育
      </a>
      <a href="/categories/development/" class="category-pill">发育</a>
      <a href="/categories/care/" class="category-pill">护理</a>
      <a href="/categories/psychology/" class="category-pill">心理</a>
      <a href="/categories/preterm/" class="category-pill">早产</a>
      <a href="/categories/products/" class="category-pill">用品</a>
      <a href="/categories/family/" class="category-pill">家庭</a>
    </div>
  </div>

  <!-- 热门百科 -->
  <div class="entries-section">
    <h2 class="section-title">热门百科</h2>
    <div class="entries-grid">
      <p class="coming-soon">百科词条正在整理中，敬请期待...</p>
    </div>
  </div>

  <!-- 外部资源 -->
  <div class="resources-section">
    <h2 class="section-title">外部资源</h2>
    <div class="resources-grid">
      <a href="https://www.sgguy.com" target="_blank" rel="noopener noreferrer" class="resource-card">
        <div class="resource-icon"><span class="fas fa-users"></span></div>
        <div class="resource-info">
          <h3 class="resource-name">孖仔帮官网</h3>
          <p class="resource-desc">双胞胎育儿社区与文章</p>
          <span class="resource-url">sgguy.com</span>
        </div>
        <span class="fas fa-up-right-from-square external-icon"></span>
      </a>
    </div>
    <a href="/resources/" class="view-more">查看全部资源 →</a>
  </div>
</div>

<style>
.home-container {
  max-width: 800px;
  margin: 0 auto;
  padding: 24px 12px;
}

@media (min-width: 768px) {
  .home-container {
    padding: 48px 24px;
  }
}

/* 分类区块 */
.category-section {
  margin-bottom: 24px;
}

.section-title {
  font-size: 18px;
  font-weight: 600;
  color: #1A2E2E;
  margin-bottom: 12px;
}

@media (min-width: 768px) {
  .section-title {
    font-size: 20px;
  }
}

.category-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.category-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 0 16px;
  height: 36px;
  border-radius: 18px;
  background: #F0F5F5;
  color: #1A2E2E;
  font-size: 13px;
  text-decoration: none;
  transition: all 0.15s ease;
}

@media (min-width: 768px) {
  .category-pill {
    height: 40px;
    padding: 0 20px;
    font-size: 14px;
  }
}

.category-pill:hover {
  background: #E5F3F3;
  color: #2D7A7A;
}

.category-pill .fas {
  font-size: 18px;
}

/* 词条区块 */
.entries-section {
  margin-bottom: 32px;
}

.entries-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}

@media (min-width: 768px) {
  .entries-grid {
    grid-template-columns: repeat(4, 1fr);
    gap: 16px;
  }
}

.coming-soon {
  grid-column: 1 / -1;
  text-align: center;
  color: #6A8888;
  padding: 48px 24px;
  background: #F0F5F5;
  border-radius: 12px;
}

/* 资源区块 */
.resources-section {
  margin-bottom: 32px;
}

.resources-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 12px;
  margin-bottom: 16px;
}

@media (min-width: 768px) {
  .resources-grid {
    grid-template-columns: repeat(3, 1fr);
    gap: 16px;
  }
}

.resource-card {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 16px;
  background: #FFFFFF;
  border: 1px solid #D8E4E4;
  border-radius: 12px;
  text-decoration: none;
  transition: all 0.15s ease;
}

.resource-card:hover {
  box-shadow: 0 3px 8px rgba(26, 46, 46, 0.08);
  transform: translateY(-2px);
}

.resource-icon {
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #E5F3F3;
  border-radius: 8px;
  font-size: 20px;
  color: #3A9D9D;
  flex-shrink: 0;
}

.resource-info {
  flex: 1;
  min-width: 0;
}

.resource-name {
  font-size: 15px;
  font-weight: 600;
  color: #1A2E2E;
  margin-bottom: 4px;
}

.resource-desc {
  font-size: 13px;
  color: #4A6666;
  margin-bottom: 4px;
}

.resource-url {
  font-size: 11px;
  color: #6A8888;
}

.external-icon {
  font-size: 16px;
  color: #6A8888;
  margin-top: 12px;
}

.view-more {
  display: inline-block;
  color: #2D7A7A;
  text-decoration: none;
  font-size: 14px;
}

.view-more:hover {
  color: #3A9D9D;
}
</style>