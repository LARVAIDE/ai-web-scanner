export interface PageAnalysis {
  performance: PerformanceMetrics;
  accessibility: AccessibilityIssues;
  seo: SEOIssues;
  bestPractices: BestPracticeIssues;
  security: SecurityIssues;
}

export interface PerformanceMetrics {
  domContentLoaded: number;
  loadTime: number;
  resourceCount: number;
  largeResources: Array<{
    url: string;
    size: number;
    type: string;
  }>;
  suggestions: string[];
}

export interface AccessibilityIssues {
  missingAltText: number;
  lowContrastElements: number;
  missingLabels: number;
  issues: Array<{
    type: string;
    element: string;
    description: string;
  }>;
}

export interface SEOIssues {
  hasTitle: boolean;
  hasMetaDescription: boolean;
  hasH1: boolean;
  h1Count: number;
  brokenLinks: number;
  issues: Array<{
    type: string;
    description: string;
  }>;
}

export interface BestPracticeIssues {
  hasHttps: boolean;
  hasCompression: boolean;
  hasCaching: boolean;
  issues: string[];
}

export interface SecurityIssues {
  mixedContent: number;
  insecureForms: number;
  issues: string[];
}

export class WebPageAnalyzer {
  /**
   * Analyze the current webpage for optimization opportunities
   */
  static async analyze(): Promise<PageAnalysis> {
    const performance = await this.analyzePerformance();
    const accessibility = this.analyzeAccessibility();
    const seo = this.analyzeSEO();
    const bestPractices = this.analyzeBestPractices();
    const security = this.analyzeSecurity();

    return {
      performance,
      accessibility,
      seo,
      bestPractices,
      security,
    };
  }

  /**
   * Analyze performance metrics
   */
  private static async analyzePerformance(): Promise<PerformanceMetrics> {
    const perfData = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
    const resources = performance.getEntriesByType('resource') as PerformanceResourceTiming[];

    const largeResources = resources
      .filter((r) => r.transferSize > 100000) // > 100KB
      .map((r) => ({
        url: r.name,
        size: r.transferSize,
        type: r.initiatorType,
      }))
      .sort((a, b) => b.size - a.size)
      .slice(0, 10);

    const suggestions: string[] = [];
    
    if (largeResources.length > 0) {
      suggestions.push(`发现 ${largeResources.length} 个大文件（>100KB），建议压缩或懒加载`);
    }
    
    if (perfData.domContentLoadedEventEnd - perfData.domContentLoadedEventStart > 3000) {
      suggestions.push('DOM 加载时间过长，考虑优化 JavaScript 执行');
    }

    const images = resources.filter(r => r.initiatorType === 'img');
    if (images.length > 20) {
      suggestions.push(`页面包含 ${images.length} 张图片，建议使用图片懒加载`);
    }

    return {
      domContentLoaded: perfData.domContentLoadedEventEnd - perfData.domContentLoadedEventStart,
      loadTime: perfData.loadEventEnd - perfData.loadEventStart,
      resourceCount: resources.length,
      largeResources,
      suggestions,
    };
  }

  /**
   * Analyze accessibility issues
   */
  private static analyzeAccessibility(): AccessibilityIssues {
    const images = Array.from(document.querySelectorAll('img'));
    const missingAlt = images.filter((img) => !img.alt || img.alt.trim() === '');

    const inputs = Array.from(document.querySelectorAll('input, textarea, select'));
    const missingLabels = inputs.filter((input) => {
      const id = input.id;
      return !id || !document.querySelector(`label[for="${id}"]`);
    });

    const issues: Array<{ type: string; element: string; description: string }> = [];

    missingAlt.forEach((img) => {
      issues.push({
        type: 'missing-alt',
        element: img.outerHTML.substring(0, 100),
        description: '图片缺少 alt 属性，影响屏幕阅读器用户',
      });
    });

    missingLabels.forEach((input) => {
      issues.push({
        type: 'missing-label',
        element: input.outerHTML.substring(0, 100),
        description: '表单元素缺少关联的 label，影响可访问性',
      });
    });

    return {
      missingAltText: missingAlt.length,
      lowContrastElements: 0, // Would need color contrast calculation
      missingLabels: missingLabels.length,
      issues: issues.slice(0, 20), // Limit to 20 issues
    };
  }

  /**
   * Analyze SEO issues
   */
  private static analyzeSEO(): SEOIssues {
    const title = document.querySelector('title');
    const metaDesc = document.querySelector('meta[name="description"]');
    const h1Elements = document.querySelectorAll('h1');
    const links = Array.from(document.querySelectorAll('a[href]'));

    const issues: Array<{ type: string; description: string }> = [];

    if (!title || !title.textContent?.trim()) {
      issues.push({
        type: 'missing-title',
        description: '页面缺少 <title> 标签或标题为空',
      });
    }

    if (!metaDesc) {
      issues.push({
        type: 'missing-meta-description',
        description: '页面缺少 meta description，影响搜索引擎展示',
      });
    }

    if (h1Elements.length === 0) {
      issues.push({
        type: 'missing-h1',
        description: '页面缺少 <h1> 标签，不利于 SEO',
      });
    } else if (h1Elements.length > 1) {
      issues.push({
        type: 'multiple-h1',
        description: `页面有 ${h1Elements.length} 个 <h1> 标签，建议只使用一个`,
      });
    }

    const brokenLinks = links.filter((link) => {
      const href = link.getAttribute('href');
      return !href || href === '#' || href === 'javascript:void(0)';
    });

    if (brokenLinks.length > 0) {
      issues.push({
        type: 'broken-links',
        description: `发现 ${brokenLinks.length} 个无效或空链接`,
      });
    }

    return {
      hasTitle: !!title?.textContent?.trim(),
      hasMetaDescription: !!metaDesc,
      hasH1: h1Elements.length > 0,
      h1Count: h1Elements.length,
      brokenLinks: brokenLinks.length,
      issues,
    };
  }

  /**
   * Analyze best practices
   */
  private static analyzeBestPractices(): BestPracticeIssues {
    const issues: string[] = [];
    const isHttps = window.location.protocol === 'https:';

    if (!isHttps) {
      issues.push('网站未使用 HTTPS，存在安全风险');
    }

    // Check for common performance best practices
    const scripts = Array.from(document.querySelectorAll('script'));
    const blockingScripts = scripts.filter(
      (script) => !script.async && !script.defer && !script.type?.includes('module')
    );

    if (blockingScripts.length > 0) {
      issues.push(`发现 ${blockingScripts.length} 个阻塞渲染的脚本，建议添加 async 或 defer 属性`);
    }

    // Check for inline styles
    const inlineStyles = document.querySelectorAll('[style]');
    if (inlineStyles.length > 10) {
      issues.push(`发现 ${inlineStyles.length} 个内联样式，建议使用外部 CSS`);
    }

    return {
      hasHttps: isHttps,
      hasCompression: false, // Would need to check response headers
      hasCaching: false, // Would need to check response headers
      issues,
    };
  }

  /**
   * Analyze security issues
   */
  private static analyzeSecurity(): SecurityIssues {
    const issues: string[] = [];
    const isHttps = window.location.protocol === 'https:';

    let mixedContent = 0;
    if (isHttps) {
      // Check for mixed content (HTTP resources on HTTPS page)
      const resources = performance.getEntriesByType('resource') as PerformanceResourceTiming[];
      mixedContent = resources.filter((r) => r.name.startsWith('http://')).length;

      if (mixedContent > 0) {
        issues.push(`发现 ${mixedContent} 个混合内容资源（HTTP 资源在 HTTPS 页面）`);
      }
    }

    // Check for insecure forms
    const forms = Array.from(document.querySelectorAll('form'));
    const insecureForms = forms.filter((form) => {
      const action = form.action;
      return action && action.startsWith('http://');
    });

    if (insecureForms.length > 0) {
      issues.push(`发现 ${insecureForms.length} 个不安全的表单（提交到 HTTP）`);
    }

    return {
      mixedContent,
      insecureForms: insecureForms.length,
      issues,
    };
  }

  /**
   * Generate a text summary of the analysis for AI prompting
   */
  static generateSummary(analysis: PageAnalysis): string {
    let summary = '# 网页分析报告\n\n';

    summary += '## 性能指标\n';
    summary += `- DOM 加载时间: ${analysis.performance.domContentLoaded.toFixed(2)}ms\n`;
    summary += `- 页面加载时间: ${analysis.performance.loadTime.toFixed(2)}ms\n`;
    summary += `- 资源总数: ${analysis.performance.resourceCount}\n`;
    if (analysis.performance.largeResources.length > 0) {
      summary += `- 大文件 (>100KB): ${analysis.performance.largeResources.length} 个\n`;
    }
    if (analysis.performance.suggestions.length > 0) {
      summary += '- 优化建议:\n';
      analysis.performance.suggestions.forEach((s) => {
        summary += `  * ${s}\n`;
      });
    }

    summary += '\n## 可访问性\n';
    summary += `- 缺少 alt 属性的图片: ${analysis.accessibility.missingAltText} 个\n`;
    summary += `- 缺少 label 的表单元素: ${analysis.accessibility.missingLabels} 个\n`;

    summary += '\n## SEO\n';
    summary += `- Title 标签: ${analysis.seo.hasTitle ? '✓' : '✗'}\n`;
    summary += `- Meta Description: ${analysis.seo.hasMetaDescription ? '✓' : '✗'}\n`;
    summary += `- H1 标签: ${analysis.seo.h1Count} 个\n`;
    if (analysis.seo.brokenLinks > 0) {
      summary += `- 无效链接: ${analysis.seo.brokenLinks} 个\n`;
    }

    summary += '\n## 最佳实践\n';
    summary += `- HTTPS: ${analysis.bestPractices.hasHttps ? '✓' : '✗'}\n`;
    if (analysis.bestPractices.issues.length > 0) {
      summary += '- 问题:\n';
      analysis.bestPractices.issues.forEach((issue) => {
        summary += `  * ${issue}\n`;
      });
    }

    summary += '\n## 安全性\n';
    if (analysis.security.mixedContent > 0) {
      summary += `- 混合内容: ${analysis.security.mixedContent} 个\n`;
    }
    if (analysis.security.insecureForms > 0) {
      summary += `- 不安全表单: ${analysis.security.insecureForms} 个\n`;
    }

    return summary;
  }
}
