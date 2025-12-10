import { Component, Show, onMount } from "solid-js";
import Chat from "./components/Chat";
import AnalysisResults from "./components/AnalysisResults";
import { appState, setAppState, appActions } from "./store/appStore";

const App: Component = () => {
  onMount(async () => {
    // Check AI model status
    await appActions.checkModelStatus();

    // Cleanup on unmount
    return () => {
      appActions.cleanup();
    };
  });

  // Initialize messages after mount
  onMount(() => {
    setTimeout(appActions.initMessages, 100);
  });

  return (
    <div class="min-h-screen flex flex-col max-w-[1200px] mx-auto">
      <header class="px-6 py-8 text-center">
        <h1 class="text-4xl font-bold mb-2 bg-linear-to-r from-blue-500 to-purple-600 bg-clip-text text-transparent">
          🔍 AI Web Scanner
        </h1>
        <p class="text-gray-600 text-lg mb-6">
          基于 Chrome Prompt API 的本地网页优化分析助手
        </p>

        <Show when={appState.modelStatus}>
          <div
            class={`mb-6 p-4 rounded-lg text-center font-medium ${
              appState.modelStatus?.status === "ready"
                ? "bg-green-50 text-green-800 border border-green-200"
                : appState.modelStatus?.status === "downloading"
                ? "bg-yellow-50 text-yellow-800 border border-yellow-200"
                : "bg-red-50 text-red-800 border border-red-200"
            }`}
          >
            <div class="flex items-center justify-center gap-2 mb-2">
              {appState.modelStatus?.status === "ready" && "✅"}
              {appState.modelStatus?.status === "downloading" && "⏳"}
              {appState.modelStatus?.status === "unavailable" && "❌"}
              <span class="font-semibold">
                {appState.modelStatus?.status === "ready" && "AI 模型已就绪"}
                {appState.modelStatus?.status === "downloading" && "AI 模型下载中"}
                {appState.modelStatus?.status === "unavailable" && "AI 模型不可用"}
              </span>
            </div>
            <p class="text-sm mb-3">{appState.modelStatus?.message}</p>

            <Show when={appState.modelStatus?.debugInfo}>
              <details class="text-left text-xs bg-gray-100 p-2 rounded mt-2">
                <summary class="cursor-pointer font-medium">
                  🔧 调试信息
                </summary>
                <div class="mt-2 space-y-1">
                  <div>
                    Chrome 版本: {appState.modelStatus?.debugInfo?.chromeVersion}
                  </div>
                  <div>
                    实验性功能:{" "}
                    {appState.modelStatus?.debugInfo?.flagEnabled
                      ? "✅ 已启用"
                      : "❌ 未启用"}
                  </div>
                  <div>
                    window.ai 对象:{" "}
                    {appState.modelStatus?.debugInfo?.windowAiExists
                      ? "✅ 存在"
                      : "❌ 不存在"}
                  </div>
                  <div>
                    LanguageModel API:{" "}
                    {appState.modelStatus?.debugInfo?.languageModelExists
                      ? "✅ 存在"
                      : "❌ 不存在"}
                  </div>
                  <Show when={appState.modelStatus?.debugInfo?.errorDetails}>
                    <div>
                      错误详情: {appState.modelStatus?.debugInfo?.errorDetails}
                    </div>
                  </Show>
                </div>
              </details>
            </Show>
          </div>
        </Show>

        <div class="flex gap-3 justify-center items-center flex-wrap">
          <button
            class="bg-linear-to-r from-blue-500 to-purple-600 text-white px-8 py-3 rounded-lg font-semibold text-lg transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5 disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:transform-none"
            onClick={appActions.handleAnalyze}
            disabled={appState.isAnalyzing}
          >
            {appState.isAnalyzing ? "分析中..." : "🚀 分析当前网页"}
          </button>
          <button
            class="bg-white text-green-600 px-6 py-3 border-2 border-green-600 rounded-lg font-semibold transition-all duration-300 hover:bg-green-600 hover:text-white"
            onClick={appActions.checkModelStatus}
          >
            🔍 检查 AI 模型状态
          </button>
          <Show when={appState.modelStatus?.status === 'downloading'}>
            <button
              class={`px-6 py-3 border-2 rounded-lg font-semibold transition-all duration-300 ${
                appState.isMonitoring
                  ? "bg-yellow-600 text-white border-yellow-600 hover:bg-yellow-700"
                  : "bg-white text-yellow-600 border-yellow-600 hover:bg-yellow-600 hover:text-white"
              }`}
              onClick={() => appState.isMonitoring ? appActions.stopAutoMonitoring() : appActions.startAutoMonitoring()}
            >
              {appState.isMonitoring ? '⏸️ 停止监控' : '▶️ 开始监控下载'}
            </button>
          </Show>
          <Show when={appState.analysis}>
            <button
              class="bg-white text-blue-600 px-6 py-3 border-2 border-blue-600 rounded-lg font-semibold transition-all duration-300 hover:bg-blue-600 hover:text-white"
              onClick={appActions.handleNewAnalysis}
            >
              ✨ 新建分析
            </button>
          </Show>
        </div>
      </header>

      <div class="flex gap-1 bg-white px-6 border-b-2 border-gray-200">
        <button
          class={`px-6 py-3 border-none font-semibold text-sm cursor-pointer transition-all duration-200 rounded-t-lg ${
            appState.currentTab === "analysis"
              ? "text-blue-600 border-b-3 border-blue-600 bg-blue-50 -mb-0.5"
              : "text-gray-500 bg-transparent border-b-3 border-transparent -mb-0.5 hover:text-blue-600"
          }`}
          onClick={() => setAppState("currentTab", "analysis")}
        >
          📊 分析结果
        </button>
        <button
          class={`px-6 py-3 border-none font-semibold text-sm cursor-pointer transition-all duration-200 rounded-t-lg ${
            appState.currentTab === "chat"
              ? "text-blue-600 border-b-3 border-blue-600 bg-blue-50 -mb-0.5"
              : "text-gray-500 bg-transparent border-b-3 border-transparent -mb-0.5 hover:text-blue-600"
          }`}
          onClick={() => setAppState("currentTab", "chat")}
        >
          💬 AI 对话 {appState.messages.length > 0 && `(${appState.messages.length})`}
        </button>
      </div>

      <main class="flex-1 px-6 py-6">
        <Show when={appState.currentTab === "analysis"}>
          <AnalysisResults analysis={appState.analysis} isLoading={appState.isAnalyzing} />
          <Show when={!appState.isAnalyzing && !appState.analysis}>
            <div class="text-center py-20 px-5 bg-white rounded-xl shadow-lg">
              <div class="text-8xl mb-6 opacity-50">🔍</div>
              <h2 class="text-3xl mb-3 text-gray-900">开始分析网页</h2>
              <p class="text-lg text-gray-600 mb-8">
                点击上方"分析当前网页"按钮，让 AI 帮你找出优化机会
              </p>
              <ul class="inline-block text-left">
                <li class="text-lg py-3 text-gray-700 font-medium">
                  ⚡ 性能指标分析
                </li>
                <li class="text-lg py-3 text-gray-700 font-medium">
                  ♿ 可访问性检查
                </li>
                <li class="text-lg py-3 text-gray-700 font-medium">
                  🔍 SEO 优化建议
                </li>
                <li class="text-lg py-3 text-gray-700 font-medium">
                  ✨ 最佳实践检测
                </li>
                <li class="text-lg py-3 text-gray-700 font-medium">
                  🔒 安全性审查
                </li>
              </ul>
            </div>
          </Show>
        </Show>

        <Show when={appState.currentTab === "chat"}>
          <Chat
            messages={appState.messages}
            onSendMessage={appActions.handleSendMessage}
            isLoading={appState.isLoading}
          />
        </Show>
      </main>

      <footer class="px-6 py-6 text-center text-gray-600 border-t border-gray-200 mt-auto">
        <p class="text-sm text-gray-400">
          本应用完全在本地运行，不会发送任何数据到外部服务器
        </p>
      </footer>
    </div>
  );
};

export default App;
