---
title: 搜索
type: search
---

<div class="twins-search">
  <h1>搜索</h1>
  <p class="search-desc">搜索百科词条与资源</p>
  <div id="local-search">
    <div class="search-form">
      <span class="fas fa-search search-icon"></span>
      <input type="search" id="local-search-input" placeholder="输入关键词搜索..." class="search-input" autocomplete="off">
    </div>
    <div id="local-search-result" class="search-results"></div>
  </div>
</div>

<style>
.twins-search {
  max-width: 720px;
  margin: 0 auto;
  padding: 24px 16px;
}

@media (min-width: 1024px) {
  .twins-search {
    padding: 48px 32px;
  }
}

.twins-search h1 {
  font-size: 26px;
  font-weight: 700;
  color: var(--color-text);
  margin: 0 0 8px 0;
}

@media (min-width: 1024px) {
  .twins-search h1 {
    font-size: 32px;
  }
}

.search-desc {
  font-size: 15px;
  color: var(--color-text-secondary);
  margin: 0 0 24px 0;
}

.search-form {
  position: relative;
  margin-bottom: 24px;
}

.search-icon {
  position: absolute;
  left: 16px;
  top: 50%;
  transform: translateY(-50%);
  font-size: 18px;
  color: var(--color-text-tertiary);
}

.search-input {
  width: 100%;
  height: 48px;
  padding: 0 16px 0 44px;
  border: 1px solid var(--color-border-strong);
  border-radius: 8px;
  background: var(--color-surface);
  font-size: 16px;
  color: var(--color-text);
  font-family: inherit;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
}

.search-input:focus {
  outline: none;
  border-color: var(--color-primary);
  box-shadow: 0 0 0 3px rgba(58, 157, 157, 0.15);
}

.search-input::placeholder {
  color: var(--color-text-tertiary);
}

.search-results {
  min-height: 200px;
}

.search-results .search-result-item {
  padding: 16px;
  margin-bottom: 12px;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: 12px;
  text-decoration: none;
  display: block;
  transition: box-shadow 0.15s ease, transform 0.15s ease;
}

.search-results .search-result-item:hover {
  box-shadow: 0 3px 8px rgba(26, 46, 46, 0.08);
  transform: translateY(-2px);
}

.search-results .search-result-title {
  font-size: 16px;
  font-weight: 600;
  color: var(--color-text);
  margin-bottom: 8px;
}

.search-results .search-result-content {
  font-size: 14px;
  color: var(--color-text-secondary);
  line-height: 1.6;
}

.search-results mark {
  background: var(--color-primary-soft);
  color: var(--color-primary-strong);
  padding: 0 2px;
  border-radius: 2px;
}

.search-result-empty {
  padding: 48px 24px;
  text-align: center;
  color: var(--color-text-tertiary);
}
</style>