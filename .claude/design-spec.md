# twins.ren 全站改版设计规范 v2.0

## 1. 设计理念

**核心原则**：全宽沉浸式布局 + 毛玻璃质感 + 流畅动效，突出百科内容，减少视觉干扰。

**设计关键词**：
- Glassmorphism（毛玻璃）
- Full-width Layout（全宽布局）
- Motion Design（动效设计）
- Content-first（内容优先）

---

## 2. 色彩系统

### 2.1 主色保持

| Token | 浅色模式 | 深色模式 | 用途 |
|-------|---------|---------|------|
| `--color-primary` | `#3A9D9D` | `#5CC4C4` | 品牌主色 |
| `--color-primary-strong` | `#2A7373` | `#5CC4C4` | 链接、强调 |
| `--color-primary-hover` | `#1F5A5A` | `#7AD5D5` | 悬停状态 |

### 2.2 背景渐变（新增）

**浅色模式**：
```css
--bg-gradient: linear-gradient(180deg, #FAFCFC 0%, #F0F5F5 50%, #E5F3F3 100%);
```

**深色模式**：
```css
--bg-gradient: linear-gradient(180deg, #0E1616 0%, #132020 50%, #152626 100%);
```

### 2.3 毛玻璃透明度

| Token | 值 | 用途 |
|-------|---|------|
| `--glass-opacity` | `0.75` | 导航栏、卡片背景透明度 |
| `--glass-border-opacity` | `0.12` | 边框透明度（基于前景色） |

---

## 3. 毛玻璃效果（Glassmorphism）

### 3.1 导航栏毛玻璃

```css
/* 导航栏固定顶栏毛玻璃 */
#nav {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 100;
  background: rgba(250, 252, 252, 0.75);
  backdrop-filter: blur(20px) saturate(180%);
  -webkit-backdrop-filter: blur(20px) saturate(180%);
  border-bottom: 1px solid rgba(26, 46, 46, 0.12);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
}

/* 深色模式 */
html[data-theme="dark"] #nav {
  background: rgba(21, 32, 32, 0.75);
  border-bottom-color: rgba(220, 234, 234, 0.12);
}
```

### 3.2 卡片毛玻璃

```css
/* 通用卡片毛玻璃 */
.glass-card {
  background: rgba(255, 255, 255, 0.75);
  backdrop-filter: blur(12px) saturate(150%);
  -webkit-backdrop-filter: blur(12px) saturate(150%);
  border: 1px solid rgba(26, 46, 46, 0.12);
  border-radius: 16px;
  box-shadow: 0 4px 24px rgba(0, 0, 0, 0.06);
}

/* 深色模式卡片 */
html[data-theme="dark"] .glass-card {
  background: rgba(21, 32, 32, 0.75);
  border-color: rgba(220, 234, 234, 0.12);
}
```

### 3.3 毛玻璃参数速查表

| 组件 | backdrop-filter | 背景透明度 | 边框透明度 |
|------|----------------|-----------|-----------|
| 导航栏 | `blur(20px) saturate(180%)` | 0.75 | 0.12 |
| 卡片 | `blur(12px) saturate(150%)` | 0.75 | 0.12 |
| 弹窗/模态框 | `blur(16px) saturate(180%)` | 0.85 | 0.15 |
| 悬浮提示 | `blur(8px) saturate(120%)` | 0.9 | 0.1 |

---

## 4. 动效系统

### 4.1 过渡时长 Token

```css
:root {
  --transition-fast: 150ms ease;
  --transition-normal: 250ms ease;
  --transition-slow: 400ms ease;
  --transition-spring: 350ms cubic-bezier(0.34, 1.56, 0.64, 1);
}
```

### 4.2 Keyframes 定义

**淡入上滑动画**（卡片入场）：
```css
@keyframes fadeSlideUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
```

**微缩放动画**（卡片悬停）：
```css
@keyframes scaleUp {
  from {
    transform: scale(1);
  }
  to {
    transform: scale(1.02);
  }
}
```

**入场交错动画**：
```css
@keyframes staggerFadeIn {
  from {
    opacity: 0;
    transform: translateY(24px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* 应用：卡片逐个入场 */
.card:nth-child(1) { animation-delay: 0ms; }
.card:nth-child(2) { animation-delay: 50ms; }
.card:nth-child(3) { animation-delay: 100ms; }
.card:nth-child(4) { animation-delay: 150ms; }
/* 以此类推 */
```

### 4.3 Hover 动效规范

| 交互元素 | 动效 | 时长 |
|---------|------|------|
| 卡片 | `scale(1.02) translateY(-4px)` | 250ms |
| 按钮 | `scale(1.05)` | 150ms |
| 链接 | `color transition` | 150ms |
| 图片 | `scale(1.03)` | 300ms |
| 导航项 | `background-color + underline` | 200ms |

**卡片 Hover 完整样式**：
```css
.entry-card,
.topic-card,
.story-card,
.resource-card {
  transition:
    transform var(--transition-normal),
    box-shadow var(--transition-normal),
    border-color var(--transition-normal);
}

.entry-card:hover,
.topic-card:hover,
.story-card:hover,
.resource-card:hover {
  transform: scale(1.02) translateY(-4px);
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.12);
  border-color: var(--color-primary-strong);
}
```

### 4.4 入场动画触发

**IntersectionObserver 方案**（推荐，性能更优）：
```css
.animate-on-scroll {
  opacity: 0;
  transform: translateY(24px);
  transition:
    opacity 0.5s ease,
    transform 0.5s ease;
}

.animate-on-scroll.is-visible {
  opacity: 1;
  transform: translateY(0);
}
```

---

## 5. 间距与字号规范

### 5.1 间距 Token（8px 基准）

```css
:root {
  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-5: 20px;
  --space-6: 24px;
  --space-8: 32px;
  --space-10: 40px;
  --space-12: 48px;
  --space-16: 64px;
  --space-20: 80px;
}
```

### 5.2 字号阶梯

| Token | 值 | 用途 |
|-------|---|------|
| `--font-xs` | 12px | 元信息、标签、时间戳 |
| `--font-sm` | 14px | 正文辅助、卡片摘要 |
| `--font-base` | 16px | 正文、导航项 |
| `--font-lg` | 18px | 小标题 |
| `--font-xl` | 20px | 卡片标题 |
| `--font-2xl` | 24px | 区块标题 |
| `--font-3xl` | 30px | 页面主标题 |
| `--font-4xl` | 36px | Hero 大标题 |

---

## 6. 全宽布局规范

### 6.1 去除侧边栏

**配置变更**：
```yaml
# _config.butterfly.yml
aside:
  enable: false  # 关闭全站侧边栏
```

### 6.2 容器宽度

```css
/* 全宽容器 */
.container,
#content-inner {
  max-width: 100%;
  padding-left: var(--space-4);
  padding-right: var(--space-4);
}

/* 内容居中最大宽度 */
.content-wrapper {
  max-width: 1200px;
  margin: 0 auto;
  padding-left: var(--space-6);
  padding-right: var(--space-6);
}

/* 大屏优化 */
@media (min-width: 1440px) {
  .content-wrapper {
    max-width: 1320px;
    padding-left: var(--space-8);
    padding-right: var(--space-8);
  }
}
```

---

## 7. 各页面设计要点

### 7.1 首页：Bento 网格布局

**结构**：
```
┌─────────────────────────────────────────────┐
│           毛玻璃导航栏（固定）                │
├─────────────────────────────────────────────┤
│  Hero 区：左文右图 + 搜索 + 阶段选择器        │
├─────────────────────────────────────────────┤
│  12 主题 Bento 网格（4x3 / 响应式）          │
│  ┌───┬───┬───┬───┐                          │
│  │ 1 │ 2 │ 3 │ 4 │  大卡片 1x1              │
│  ├───┼───┼───┼───┤                          │
│  │ 5 │ 6 │ 7 │ 8 │                          │
│  ├───┼───┼───┼───┤                          │
│  │ 9 │10 │11 │12 │                          │
│  └───┴───┴───┴───┘                          │
├─────────────────────────────────────────────┤
│  推荐词条卡片网格（3列）                      │
├─────────────────────────────────────────────┤
│  实战精选卡片（3列）                          │
├─────────────────────────────────────────────┤
│  资源入口 Pills（4列）                        │
├─────────────────────────────────────────────┤
│  公众号导流卡 + 免责声明                      │
└─────────────────────────────────────────────┘
```

**Bento 网格 CSS**：
```css
/* 首页主题 Bento 网格 */
.bento-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: var(--space-4);
}

@media (min-width: 640px) {
  .bento-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (min-width: 1024px) {
  .bento-grid {
    grid-template-columns: repeat(4, 1fr);
    gap: var(--space-5);
  }
}

/* 大卡片（可跨列） */
.bento-card--large {
  grid-column: span 2;
}

/* 推荐词条区 */
.featured-entries {
  display: grid;
  grid-template-columns: 1fr;
  gap: var(--space-4);
}

@media (min-width: 768px) {
  .featured-entries {
    grid-template-columns: repeat(3, 1fr);
    gap: var(--space-5);
  }
}
```

**首页入场动画**：
```css
.twins-home > * {
  animation: fadeSlideUp 0.6s ease forwards;
}

.twins-home > *:nth-child(1) { animation-delay: 0ms; }
.twins-home > *:nth-child(2) { animation-delay: 100ms; }
.twins-home > *:nth-child(3) { animation-delay: 200ms; }
.twins-home > *:nth-child(4) { animation-delay: 300ms; }
.twins-home > *:nth-child(5) { animation-delay: 400ms; }
```

---

### 7.2 词条详情页

**布局**：
```
┌─────────────────────────────────────────────┐
│           毛玻璃导航栏（固定）                │
├─────────────────────────────────────────────┤
│                                             │
│     词条标题 + 元信息（居中，max-720px）      │
│                                             │
├─────────────────────────────────────────────┤
│                                             │
│     正文内容（居中，max-720px，毛玻璃卡片）   │
│                                             │
├─────────────────────────────────────────────┤
│     相关推荐卡片（全宽，3列）                 │
├─────────────────────────────────────────────┤
│     上下篇导航（双列）                        │
├─────────────────────────────────────────────┤
│     公众号导流卡 + 免责声明                   │
└─────────────────────────────────────────────┘
```

**正文卡片样式**：
```css
/* 词条正文区：居中毛玻璃卡片 */
#post {
  max-width: 840px;
  margin: 0 auto;
  padding: var(--space-8);
  background: rgba(255, 255, 255, 0.75);
  backdrop-filter: blur(12px) saturate(150%);
  border-radius: 20px;
  box-shadow: var(--shadow-md);
}

html[data-theme="dark"] #post {
  background: rgba(21, 32, 32, 0.75);
}

/* 相关推荐区：全宽 */
.relatedPosts {
  max-width: 1200px;
  margin: var(--space-8) auto 0;
}
```

---

### 7.3 分类/标签页

**布局**：
```
┌─────────────────────────────────────────────┐
│           毛玻璃导航栏（固定）                │
├─────────────────────────────────────────────┤
│  分类/标签导览卡（左图右文）                  │
├─────────────────────────────────────────────┤
│  词条卡片网格（响应式：1-2-3列）              │
│  ┌─────┬─────┬─────┐                        │
│  │     │     │     │                        │
│  │ 卡片 │ 卡片 │ 卡片 │                        │
│  │     │     │     │                        │
│  └─────┴─────┴─────┘                        │
├─────────────────────────────────────────────┤
│  分页导航                                    │
└─────────────────────────────────────────────┘
```

**卡片网格**：
```css
.category-grid,
.tag-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: var(--space-4);
}

@media (min-width: 640px) {
  .category-grid,
  .tag-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (min-width: 1024px) {
  .category-grid,
  .tag-grid {
    grid-template-columns: repeat(3, 1fr);
    gap: var(--space-5);
  }
}
```

---

### 7.4 实战/资源页

**布局**：
```
┌─────────────────────────────────────────────┐
│           毛玻璃导航栏（固定）                │
├─────────────────────────────────────────────┤
│  页面标题 + 描述                             │
├─────────────────────────────────────────────┤
│  筛选器区（毛玻璃卡片）                      │
├─────────────────────────────────────────────┤
│  内容卡片网格（2-3列）                       │
├─────────────────────────────────────────────┤
│  分页导航                                    │
└─────────────────────────────────────────────┘
```

**筛选器样式**：
```css
.filter-panel {
  padding: var(--space-5);
  background: rgba(255, 255, 255, 0.75);
  backdrop-filter: blur(12px);
  border-radius: 16px;
  margin-bottom: var(--space-6);
}

html[data-theme="dark"] .filter-panel {
  background: rgba(21, 32, 32, 0.75);
}
```

---

### 7.5 导航栏

**固定毛玻璃顶栏**：
```css
#nav {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 100;
  height: 60px;
  display: flex;
  align-items: center;
  padding: 0 var(--space-6);
  background: rgba(250, 252, 252, 0.75);
  backdrop-filter: blur(20px) saturate(180%);
  border-bottom: 1px solid rgba(26, 46, 46, 0.12);
}

/* 页面内容上边距（避免被导航栏遮挡） */
#content-inner {
  padding-top: 76px; /* 60px nav + 16px spacing */
}

/* 滚动时加深背景 */
#nav.is-scrolled {
  background: rgba(250, 252, 252, 0.92);
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
}
```

---

## 8. 阴影系统（优化版）

```css
:root {
  /* 更柔和的阴影，适配毛玻璃 */
  --shadow-xs: 0 1px 2px rgba(0, 0, 0, 0.04);
  --shadow-sm: 0 2px 8px rgba(0, 0, 0, 0.06);
  --shadow-md: 0 4px 16px rgba(0, 0, 0, 0.08);
  --shadow-lg: 0 8px 32px rgba(0, 0, 0, 0.10);
  --shadow-xl: 0 16px 48px rgba(0, 0, 0, 0.12);
  
  /* 悬停增强阴影 */
  --shadow-hover: 0 12px 40px rgba(0, 0, 0, 0.15);
}

html[data-theme="dark"] {
  --shadow-xs: 0 1px 2px rgba(0, 0, 0, 0.2);
  --shadow-sm: 0 2px 8px rgba(0, 0, 0, 0.3);
  --shadow-md: 0 4px 16px rgba(0, 0, 0, 0.35);
  --shadow-lg: 0 8px 32px rgba(0, 0, 0, 0.4);
  --shadow-xl: 0 16px 48px rgba(0, 0, 0, 0.5);
  --shadow-hover: 0 12px 40px rgba(0, 0, 0, 0.6);
}
```

---

## 9. 圆角规范

```css
:root {
  --radius-sm: 8px;   /* 按钮、输入框 */
  --radius-md: 12px;  /* 小卡片、标签 */
  --radius-lg: 16px;  /* 大卡片、区块 */
  --radius-xl: 20px;  /* Hero、正文容器 */
  --radius-pill: 999px; /* Pills、徽章 */
}
```

---

## 10. 无障碍要求

### 10.1 色彩对比度
- 所有文字与背景对比度 >= 4.5:1（WCAG AA）
- 主色 `#2A7373` 用于链接，确保在浅色背景上可读
- 深色模式主色 `#5CC4C4` 在 `#152020` 背景上满足对比度

### 10.2 动效无障碍
```css
/* 尊重用户减少动画偏好 */
@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}
```

### 10.3 焦点可见
```css
:focus-visible {
  outline: 2px solid var(--color-primary-strong);
  outline-offset: 2px;
}
```

---

## 11. 实施清单

### 11.1 配置变更
- [ ] `_config.butterfly.yml` 关闭侧边栏 `aside.enable: false`
- [ ] 添加新增 CSS 文件到 `inject.head`

### 11.2 CSS 文件更新
- [ ] `source/css/twins-tokens.css` - 添加毛玻璃、动效 Token
- [ ] `source/css/twins-dark.css` - 深色模式毛玻璃适配
- [ ] 新增 `source/css/twins-glass.css` - 毛玻璃组件样式

### 11.3 组件更新
- [ ] 导航栏：固定定位 + 毛玻璃
- [ ] 卡片：毛玻璃背景 + hover scale 动效
- [ ] 首页：Bento 网格 + 入场动画
- [ ] 正文容器：居中毛玻璃卡片

---

## 12. 设计 Token 汇总

```css
/* twins.ren Design Tokens v2.0 */
:root {
  /* 色彩 */
  --color-primary: #3A9D9D;
  --color-primary-strong: #2A7373;
  --color-primary-hover: #1F5A5A;
  
  /* 毛玻璃 */
  --glass-opacity: 0.75;
  --glass-blur: 20px;
  --glass-saturate: 180%;
  --glass-border-opacity: 0.12;
  
  /* 动效 */
  --transition-fast: 150ms ease;
  --transition-normal: 250ms ease;
  --transition-slow: 400ms ease;
  --transition-spring: 350ms cubic-bezier(0.34, 1.56, 0.64, 1);
  
  /* 间距 */
  --space-1: 4px;
  --space-2: 8px;
  --space-4: 16px;
  --space-6: 24px;
  --space-8: 32px;
  
  /* 字号 */
  --font-xs: 12px;
  --font-sm: 14px;
  --font-base: 16px;
  --font-lg: 18px;
  --font-xl: 20px;
  --font-2xl: 24px;
  --font-3xl: 30px;
  --font-4xl: 36px;
  
  /* 圆角 */
  --radius-sm: 8px;
  --radius-md: 12px;
  --radius-lg: 16px;
  --radius-xl: 20px;
  --radius-pill: 999px;
  
  /* 阴影 */
  --shadow-sm: 0 2px 8px rgba(0, 0, 0, 0.06);
  --shadow-md: 0 4px 16px rgba(0, 0, 0, 0.08);
  --shadow-lg: 0 8px 32px rgba(0, 0, 0, 0.10);
  --shadow-hover: 0 12px 40px rgba(0, 0, 0, 0.15);
}
```

---

**版本**：v2.0
**日期**：2026-12-17
**状态**：待开发实施
**后续**：完成 CSS 实现后交 `dev-sg-reality-checker` 验证