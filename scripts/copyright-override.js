'use strict';

/**
 * twins.ren 版权声明覆写脚本
 * 在 after_render:html 阶段直接替换版权声明 HTML
 * 实现：保留所有权利 + 非商业转载须知
 */

hexo.extend.filter.register('after_render:html', function (str, data) {
  if (!str || !data || !data.path) return str;

  // 仅处理词条详情页
  if (!str.includes('class="post-copyright"')) return str;

  // 替换版权声明内容
  // 原格式：<span class="post-copyright-info">本博客所有文章除特别声明外，均采用 <a href="...">CC BY-NC-SA 4.0</a> 许可协议。转载请注明来源 <a href="...">twins.ren</a>！</span>
  // 新格式：© 孖仔帮 twins.ren 保留所有权利。非商业全文转载须按<a href="/about/#版权与转载">《转载须知》</a>署名并链接原文；商业使用或改编须获授权。

  const newCopyright = '© 孖仔帮 twins.ren 保留所有权利。非商业全文转载须按<a href="/about/#版权与转载">《转载须知》</a>署名并链接原文；商业使用或改编须获授权。';

  // 匹配版权声明区块（post-copyright__notice 内的 post-copyright-info）
  const copyrightRe = /(<div class="post-copyright__notice">[\s\S]*?<span class="post-copyright-info">)[\s\S]*?(<\/span>[\s\S]*?<\/div>)/gi;

  return str.replace(copyrightRe, function (match, prefix, suffix) {
    return prefix + newCopyright + suffix;
  });
}, 5);