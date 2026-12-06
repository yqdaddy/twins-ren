---
title: 外部资源
date: 2026-12-07
---

<div class="resources-container">
  <h1>外部资源</h1>
  <p class="page-desc">精选双胞胎育儿相关网站、工具和社区</p>

  <div class="resource-group">
    <h2 class="group-title">
      <span class="mdi mdi-account-group"></span>
      社区与论坛
    </h2>
    <div class="resource-list">
      <a href="https://www.sgguy.com" target="_blank" rel="noopener noreferrer" class="resource-card">
        <div class="resource-icon mdi mdi-account-group"></div>
        <div class="resource-info">
          <h3 class="resource-name">孖仔帮官网</h3>
          <p class="resource-desc">双胞胎育儿社区与文章，由双胞胎家庭创建</p>
          <span class="resource-url">sgguy.com</span>
        </div>
        <span class="mdi mdi-open-in-new external-icon"></span>
      </a>
    </div>
  </div>

  <div class="resource-group">
    <h2 class="group-title">
      <span class="mdi mdi-calculator"></span>
      工具与计算器
    </h2>
    <div class="resource-list">
      <div class="resource-card coming-soon">
        <div class="resource-icon mdi mdi-calendar-clock"></div>
        <div class="resource-info">
          <h3 class="resource-name">预产期计算器</h3>
          <p class="resource-desc">双胞胎预产期估算工具</p>
          <span class="resource-url">即将上线</span>
        </div>
      </div>
    </div>
  </div>

  <div class="resource-group">
    <h2 class="group-title">
      <span class="mdi mdi-hospital-building"></span>
      专家与机构
    </h2>
    <div class="resource-list">
      <div class="resource-card coming-soon">
        <div class="resource-icon mdi mdi-stethoscope"></div>
        <div class="resource-info">
          <h3 class="resource-name">专业医疗机构</h3>
          <p class="resource-desc">双胞胎孕期与育儿专业医疗资源</p>
          <span class="resource-url">整理中</span>
        </div>
      </div>
    </div>
  </div>
</div>

<style>
.resources-container {
  max-width: 800px;
  margin: 0 auto;
  padding: 24px 12px;
}

@media (min-width: 768px) {
  .resources-container {
    padding: 48px 24px;
  }
}

.resources-container h1 {
  font-size: 26px;
  font-weight: 700;
  color: #1A2E2E;
  margin-bottom: 8px;
}

.page-desc {
  color: #4A6666;
  margin-bottom: 32px;
}

.resource-group {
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
  color: #D4A24A;
}

.resource-list {
  display: grid;
  grid-template-columns: 1fr;
  gap: 12px;
}

@media (min-width: 768px) {
  .resource-list {
    grid-template-columns: repeat(2, 1fr);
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

.resource-card.coming-soon {
  opacity: 0.7;
  cursor: default;
}

.resource-card.coming-soon:hover {
  transform: none;
  box-shadow: none;
}

.resource-icon {
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #FBF3E1;
  border-radius: 8px;
  font-size: 20px;
  color: #D4A24A;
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
  line-height: 1.5;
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
</style>