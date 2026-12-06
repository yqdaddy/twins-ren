---
title: 关于
date: 2026-12-07
---

<div class="about-container">
  <h1>关于 twins.ren</h1>

  <div class="about-intro">
    <p>twins.ren 是一个专注于双胞胎育儿的百科与资源导航站，由孖仔帮团队创建和维护。</p>
    <p>我们的目标是为双胞胎家庭提供专业、实用的育儿知识和资源导航，帮助家长在双胞胎育儿的道路上少走弯路。</p>
  </div>

  <div class="about-section">
    <h2>
      <span class="mdi mdi-target"></span>
      我们的使命
    </h2>
    <ul>
      <li>整理双胞胎育儿专业知识，构建百科词条库</li>
      <li>汇集优质双胞胎育儿资源，提供便捷导航</li>
      <li>服务双胞胎家庭，解决育儿难题</li>
    </ul>
  </div>

  <div class="about-section">
    <h2>
      <span class="mdi mdi-link-variant"></span>
      相关站点
    </h2>
    <div class="related-sites">
      <a href="https://www.sgguy.com" target="_blank" rel="noopener noreferrer" class="site-card">
        <span class="mdi mdi-web site-icon"></span>
        <div class="site-info">
          <h3>孖仔帮官网</h3>
          <p>双胞胎育儿社区与文章</p>
          <span class="site-url">sgguy.com</span>
        </div>
        <span class="mdi mdi-open-in-new"></span>
      </a>
    </div>
  </div>

  <div class="about-section">
    <h2>
      <span class="mdi mdi-email-outline"></span>
      联系我们
    </h2>
    <p>如有问题或建议，欢迎通过以下方式联系我们：</p>
    <ul>
      <li>微信公众号：孖仔帮</li>
      <li>邮箱：contact@twins.ren</li>
    </ul>
  </div>

  <div class="about-footer">
    <p>© 2026 twins.ren - 双胞胎育儿百科与资源导航</p>
  </div>
</div>

<style>
.about-container {
  max-width: 720px;
  margin: 0 auto;
  padding: 24px 12px;
}

@media (min-width: 768px) {
  .about-container {
    padding: 48px 24px;
  }
}

.about-container h1 {
  font-size: 26px;
  font-weight: 700;
  color: #1A2E2E;
  margin-bottom: 24px;
}

.about-intro {
  background: #F0F5F5;
  padding: 20px;
  border-radius: 12px;
  margin-bottom: 32px;
}

.about-intro p {
  color: #4A6666;
  line-height: 1.8;
  margin-bottom: 12px;
}

.about-intro p:last-child {
  margin-bottom: 0;
}

.about-section {
  margin-bottom: 32px;
}

.about-section h2 {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 18px;
  font-weight: 600;
  color: #1A2E2E;
  margin-bottom: 16px;
}

.about-section h2 .mdi {
  color: #3A9D9D;
}

.about-section ul {
  list-style: none;
  padding: 0;
  margin: 0;
}

.about-section li {
  position: relative;
  padding-left: 20px;
  margin-bottom: 8px;
  color: #4A6666;
  line-height: 1.6;
}

.about-section li::before {
  content: '';
  position: absolute;
  left: 0;
  top: 10px;
  width: 6px;
  height: 6px;
  background: #3A9D9D;
  border-radius: 50%;
}

.about-section p {
  color: #4A6666;
  line-height: 1.6;
  margin-bottom: 12px;
}

.related-sites {
  display: grid;
  gap: 12px;
}

.site-card {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px;
  background: #FFFFFF;
  border: 1px solid #D8E4E4;
  border-radius: 12px;
  text-decoration: none;
  transition: all 0.15s ease;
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
  background: #E5F3F3;
  border-radius: 8px;
  font-size: 20px;
  color: #3A9D9D;
}

.site-info {
  flex: 1;
}

.site-info h3 {
  font-size: 15px;
  font-weight: 600;
  color: #1A2E2E;
  margin-bottom: 2px;
}

.site-info p {
  font-size: 13px;
  color: #4A6666;
  margin-bottom: 2px;
}

.site-url {
  font-size: 11px;
  color: #6A8888;
}

.about-footer {
  border-top: 1px solid #D8E4E4;
  padding-top: 24px;
  margin-top: 48px;
}

.about-footer p {
  font-size: 13px;
  color: #6A8888;
  text-align: center;
}
</style>