---
title: 关于
date: 2026-12-07
---

<div class="twins-about">
  <!-- 页面头部 -->
  <header class="page-header">
    <h1>关于 twins.ren</h1>
    <p class="page-tagline">双胞胎育儿百科与资源导航</p>
  </header>

  <!-- 使命介绍 -->
  <section class="about-intro">
    <p>twins.ren 是一个专注于双胞胎育儿的百科与资源导航站，由孖仔帮团队创建和维护。</p>
    <p>我们的目标是为双胞胎家庭提供专业、实用的育儿知识和资源导航，帮助家长在双胞胎育儿的道路上少走弯路。</p>
  </section>

  <!-- 我们的使命 -->
  <section class="about-section">
    <h2>
      <span class="fas fa-bullseye"></span>
      我们的使命
    </h2>
    <ul class="mission-list">
      <li>整理双胞胎育儿专业知识，构建百科词条库</li>
      <li>汇集优质双胞胎育儿资源，提供便捷导航</li>
      <li>服务双胞胎家庭，解决育儿难题</li>
    </ul>
  </section>

  <!-- 内容覆盖 -->
  <section class="about-section">
    <h2>
      <span class="fas fa-folder"></span>
      内容覆盖
    </h2>
    <div class="coverage-grid">
      <div class="coverage-item">
        <span class="fas fa-clock"></span>
        <strong>年龄阶段</strong>
        <span>孕期 / 0-1岁 / 1-3岁 / 3-6岁</span>
      </div>
      <div class="coverage-item">
        <span class="fas fa-tags"></span>
        <strong>主题分类</strong>
        <span>喂养 / 睡眠 / 健康 / 教育 / 发育 / 护理 / 心理 / 早产 / 用品 / 家庭</span>
      </div>
    </div>
  </section>

  <!-- 相关站点 -->
  <section class="about-section">
    <h2>
      <span class="fas fa-link"></span>
      相关站点
    </h2>
    <div class="related-sites">
      <a href="https://www.sgguy.com" target="_blank" rel="noopener noreferrer" class="site-card">
        <div class="site-icon"><span class="fas fa-globe"></span></div>
        <div class="site-info">
          <h3>孖仔帮官网</h3>
          <p>双胞胎育儿社区与文章</p>
          <span class="site-url">sgguy.com</span>
        </div>
        <span class="fas fa-up-right-from-square site-external"></span>
      </a>
    </div>
  </section>

  <!-- 联系我们 -->
  <section class="about-section">
    <h2>
      <span class="fas fa-envelope"></span>
      联系我们
    </h2>
    <div class="contact-info">
      <div class="contact-item">
        <span class="fas fa-weixin"></span>
        <div class="contact-body">
          <strong>微信公众号</strong>
          <span>孖仔帮</span>
        </div>
      </div>
      <div class="contact-item">
        <span class="fas fa-envelope"></span>
        <div class="contact-body">
          <strong>邮箱</strong>
          <span>contact@twins.ren</span>
        </div>
      </div>
    </div>
  </section>

  <!-- 版权信息 -->
  <footer class="about-footer">
    <p>© 2026 twins.ren</p>
    <p>双胞胎育儿百科与资源导航</p>
  </footer>
</div>

<style>
/* ============================================================
   twins.ren 关于页样式
   ============================================================ */

.twins-about {
  max-width: 680px;
  margin: 0 auto;
  padding: 24px 16px;
}

@media (min-width: 1024px) {
  .twins-about {
    padding: 48px 32px;
  }
}

/* 页面头部 */
.page-header {
  margin-bottom: 32px;
  text-align: center;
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

.page-tagline {
  font-size: 16px;
  color: var(--color-primary-strong);
  font-weight: 500;
  margin: 0;
}

/* 使命介绍 */
.about-intro {
  background: var(--color-primary-soft);
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 32px;
}

.about-intro p {
  font-size: 15px;
  color: var(--color-text);
  line-height: 1.8;
  margin: 0 0 12px 0;
}

.about-intro p:last-child {
  margin-bottom: 0;
}

@media (min-width: 1024px) {
  .about-intro {
    padding: 24px;
  }

  .about-intro p {
    font-size: 16px;
  }
}

/* 区块 */
.about-section {
  margin-bottom: 32px;
}

.about-section h2 {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 18px;
  font-weight: 600;
  color: var(--color-text);
  margin: 0 0 16px 0;
}

.about-section h2 .fas {
  font-size: 18px;
  color: var(--color-primary);
}

@media (min-width: 1024px) {
  .about-section h2 {
    font-size: 20px;
    margin-bottom: 20px;
  }
}

/* 使命列表 */
.mission-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.mission-list li {
  position: relative;
  padding-left: 20px;
  margin-bottom: 10px;
  font-size: 15px;
  color: var(--color-text-secondary);
  line-height: 1.6;
}

.mission-list li::before {
  content: '';
  position: absolute;
  left: 0;
  top: 10px;
  width: 6px;
  height: 6px;
  background: var(--color-primary);
  border-radius: 50%;
}

/* 内容覆盖 */
.coverage-grid {
  display: grid;
  gap: 12px;
}

.coverage-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 16px;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: 12px;
}

.coverage-item .fas {
  font-size: 18px;
  color: var(--color-primary);
}

.coverage-item strong {
  font-size: 15px;
  color: var(--color-text);
}

.coverage-item span:last-child {
  font-size: 13px;
  color: var(--color-text-secondary);
}

/* 相关站点 */
.related-sites {
  display: grid;
  gap: 12px;
}

.site-card {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: 12px;
  text-decoration: none;
  transition: box-shadow 0.15s ease, transform 0.15s ease;
}

.site-card:hover {
  box-shadow: 0 3px 8px rgba(26, 46, 46, 0.08);
  transform: translateY(-2px);
}

.site-icon {
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--color-primary-soft);
  border-radius: 8px;
  flex-shrink: 0;
}

.site-icon .fas {
  font-size: 20px;
  color: var(--color-primary-strong);
}

.site-info {
  flex: 1;
}

.site-info h3 {
  font-size: 15px;
  font-weight: 600;
  color: var(--color-text);
  margin: 0 0 2px 0;
}

.site-info p {
  font-size: 13px;
  color: var(--color-text-secondary);
  margin: 0 0 2px 0;
}

.site-url {
  font-size: 11px;
  color: var(--color-text-tertiary);
}

.site-external {
  font-size: 14px;
  color: var(--color-text-tertiary);
}

/* 联系信息 */
.contact-info {
  display: grid;
  gap: 12px;
}

.contact-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: 12px;
}

.contact-item .fas {
  font-size: 20px;
  color: var(--color-secondary-strong);
}

.contact-body {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.contact-body strong {
  font-size: 13px;
  color: var(--color-text-secondary);
}

.contact-body span {
  font-size: 15px;
  color: var(--color-text);
}

/* 页脚 */
.about-footer {
  margin-top: 48px;
  padding-top: 24px;
  border-top: 1px solid var(--color-border);
  text-align: center;
}

.about-footer p {
  font-size: 13px;
  color: var(--color-text-tertiary);
  margin: 0 0 4px 0;
}

.about-footer p:last-child {
  margin-bottom: 0;
}
</style>