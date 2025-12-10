import { Component, Show } from 'solid-js';
import type { PageAnalysis } from '../services/webAnalyzer';

interface AnalysisResultsProps {
  analysis: PageAnalysis | null;
  isLoading: boolean;
}

const AnalysisResults: Component<AnalysisResultsProps> = (props) => {
  const getScoreColor = (value: number, max: number) => {
    const percentage = (value / max) * 100;
    if (percentage < 30) return 'bg-green-100 text-green-800';
    if (percentage < 70) return 'bg-yellow-100 text-yellow-800';
    return 'bg-red-100 text-red-800';
  };

  const getFileName = (url: string) => {
    try {
      // 移除查询参数和片段
      const urlWithoutQuery = url.split('?')[0].split('#')[0];
      // 获取最后一部分
      const fileName = urlWithoutQuery.split('/').pop();
      // 如果没有文件名，返回域名
      return fileName || new URL(url).hostname;
    } catch {
      // 如果URL解析失败，返回最后一部分
      return url.split('/').pop() || url;
    }
  };

  return (
    <>
      <Show when={props.isLoading}>
        <div class="flex flex-col items-center justify-center py-15 px-5 gap-5">
          <div class="w-12 h-12 border-4 border-gray-200 border-t-blue-600 rounded-full animate-spin"></div>
          <p class="text-lg">正在分析网页...</p>
        </div>
      </Show>

      <Show when={!props.isLoading && props.analysis}>
        <div class="flex flex-col gap-6">
          {/* Performance Section */}
          <div class="border-b border-gray-200 pb-6 last:border-b-0 last:pb-0">
            <h3 class="text-xl mb-4 text-gray-900">⚡ 性能指标</h3>
            <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div class="flex flex-col gap-2 p-4 bg-gray-50 rounded-lg">
                <span class="text-sm text-gray-600 font-medium">DOM 加载时间</span>
                <span class="text-2xl font-bold text-blue-600">
                  {props.analysis!.performance.domContentLoaded.toFixed(2)}ms
                </span>
              </div>
              <div class="flex flex-col gap-2 p-4 bg-gray-50 rounded-lg">
                <span class="text-sm text-gray-600 font-medium">页面加载时间</span>
                <span class="text-2xl font-bold text-blue-600">
                  {props.analysis!.performance.loadTime.toFixed(2)}ms
                </span>
              </div>
              <div class="flex flex-col gap-2 p-4 bg-gray-50 rounded-lg">
                <span class="text-sm text-gray-600 font-medium">资源总数</span>
                <span class="text-2xl font-bold text-blue-600">{props.analysis!.performance.resourceCount}</span>
              </div>
            </div>
            
            <Show when={props.analysis!.performance.largeResources.length > 0}>
              <div class="mt-4">
                <h4 class="text-lg mb-3 text-gray-700">大文件 (&gt;100KB)</h4>
                <div class="flex flex-col gap-2">
                  {props.analysis!.performance.largeResources.slice(0, 5).map((res) => (
                    <div class="grid grid-cols-[80px_80px_1fr] gap-3 items-center p-2.5 bg-gray-50 rounded-md text-sm">
                      <span class="font-semibold text-blue-600 uppercase">{res.type}</span>
                      <span class="font-semibold text-gray-600">
                        {(res.size / 1024).toFixed(1)} KB
                      </span>
                      <span class="text-gray-700 overflow-hidden text-ellipsis whitespace-nowrap" title={res.url}>
                        {getFileName(res.url)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </Show>

            <Show when={props.analysis!.performance.suggestions.length > 0}>
              <div class="mt-4 flex flex-col gap-2">
                {props.analysis!.performance.suggestions.map((suggestion) => (
                  <div class="p-3 bg-blue-50 border-l-4 border-blue-500 rounded-md text-blue-900 text-sm">💡 {suggestion}</div>
                ))}
              </div>
            </Show>
          </div>

          {/* Accessibility Section */}
          <div class="border-b border-gray-200 pb-6 last:border-b-0 last:pb-0">
            <h3 class="text-xl mb-4 text-gray-900">♿ 可访问性</h3>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mt-3">
              <div class={`p-5 rounded-lg text-center ${getScoreColor(props.analysis!.accessibility.missingAltText, 10)}`}>
                <div class="text-3xl font-bold mb-2">{props.analysis!.accessibility.missingAltText}</div>
                <div class="text-sm opacity-90">缺少 Alt 的图片</div>
              </div>
              <div class={`p-5 rounded-lg text-center ${getScoreColor(props.analysis!.accessibility.missingLabels, 10)}`}>
                <div class="text-3xl font-bold mb-2">{props.analysis!.accessibility.missingLabels}</div>
                <div class="text-sm opacity-90">缺少 Label 的表单</div>
              </div>
            </div>
            
            <Show when={props.analysis!.accessibility.issues.length > 0}>
              <div class="mt-4 flex flex-col gap-3">
                {props.analysis!.accessibility.issues.slice(0, 5).map((issue) => (
                  <div class="p-3 bg-yellow-50 border-l-4 border-yellow-500 rounded-md">
                    <div class="text-xs font-bold text-yellow-800 uppercase mb-1">{issue.type}</div>
                    <div class="text-sm text-yellow-900">{issue.description}</div>
                  </div>
                ))}
              </div>
            </Show>
          </div>

          {/* SEO Section */}
          <div class="border-b border-gray-200 pb-6 last:border-b-0 last:pb-0">
            <h3 class="text-xl mb-4 text-gray-900">🔍 SEO</h3>
            <div class="flex flex-col gap-3 mt-3">
              <div class={`flex items-center gap-3 p-3 rounded-lg font-medium ${props.analysis!.seo.hasTitle ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                <span class="text-lg font-bold">{props.analysis!.seo.hasTitle ? '✓' : '✗'}</span>
                <span>Title 标签</span>
              </div>
              <div class={`flex items-center gap-3 p-3 rounded-lg font-medium ${props.analysis!.seo.hasMetaDescription ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                <span class="text-lg font-bold">{props.analysis!.seo.hasMetaDescription ? '✓' : '✗'}</span>
                <span>Meta Description</span>
              </div>
              <div class={`flex items-center gap-3 p-3 rounded-lg font-medium ${props.analysis!.seo.hasH1 && props.analysis!.seo.h1Count === 1 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                <span class="text-lg font-bold">{props.analysis!.seo.hasH1 && props.analysis!.seo.h1Count === 1 ? '✓' : '✗'}</span>
                <span>H1 标签 ({props.analysis!.seo.h1Count})</span>
              </div>
            </div>
            
            <Show when={props.analysis!.seo.issues.length > 0}>
              <div class="mt-4 flex flex-col gap-3">
                {props.analysis!.seo.issues.map((issue) => (
                  <div class="p-3 bg-yellow-50 border-l-4 border-yellow-500 rounded-md">
                    <div class="text-xs font-bold text-yellow-800 uppercase mb-1">{issue.type}</div>
                    <div class="text-sm text-yellow-900">{issue.description}</div>
                  </div>
                ))}
              </div>
            </Show>
          </div>

          {/* Best Practices Section */}
          <div class="border-b border-gray-200 pb-6 last:border-b-0 last:pb-0">
            <h3 class="text-xl mb-4 text-gray-900">✨ 最佳实践</h3>
            <div class="flex flex-col gap-3 mt-3">
              <div class={`flex items-center gap-3 p-3 rounded-lg font-medium ${props.analysis!.bestPractices.hasHttps ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                <span class="text-lg font-bold">{props.analysis!.bestPractices.hasHttps ? '✓' : '✗'}</span>
                <span>HTTPS</span>
              </div>
            </div>
            
            <Show when={props.analysis!.bestPractices.issues.length > 0}>
              <div class="mt-4 flex flex-col gap-2">
                {props.analysis!.bestPractices.issues.map((issue) => (
                  <div class="p-3 bg-blue-50 border-l-4 border-blue-500 rounded-md text-blue-900 text-sm">⚠️ {issue}</div>
                ))}
              </div>
            </Show>
          </div>

          {/* Security Section */}
          <div class="border-b border-gray-200 pb-6 last:border-b-0 last:pb-0">
            <h3 class="text-xl mb-4 text-gray-900">🔒 安全性</h3>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mt-3">
              <div class={`p-5 rounded-lg text-center ${getScoreColor(props.analysis!.security.mixedContent, 5)}`}>
                <div class="text-3xl font-bold mb-2">{props.analysis!.security.mixedContent}</div>
                <div class="text-sm opacity-90">混合内容</div>
              </div>
              <div class={`p-5 rounded-lg text-center ${getScoreColor(props.analysis!.security.insecureForms, 5)}`}>
                <div class="text-3xl font-bold mb-2">{props.analysis!.security.insecureForms}</div>
                <div class="text-sm opacity-90">不安全表单</div>
              </div>
            </div>
            
            <Show when={props.analysis!.security.issues.length > 0}>
              <div class="mt-4 flex flex-col gap-2">
                {props.analysis!.security.issues.map((issue) => (
                  <div class="p-3 bg-red-50 border-l-4 border-red-500 rounded-md text-red-900 text-sm">🚨 {issue}</div>
                ))}
              </div>
            </Show>
          </div>
        </div>
      </Show>
    </>
  );
};

export default AnalysisResults;
