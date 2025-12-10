import { createStore } from "solid-js/store";
import { promptAPI } from "../services/promptAPI";
import { WebPageAnalyzer, PageAnalysis } from "../services/webAnalyzer";

export interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

export interface ModelStatus {
  available: boolean;
  status: "unavailable" | "downloading" | "ready";
  message: string;
  debugInfo?: {
    chromeVersion?: string;
    flagEnabled?: boolean;
    windowAiExists?: boolean;
    languageModelExists?: boolean;
    errorDetails?: string;
  };
}

export interface AppState {
  // UI状态
  messages: Message[];
  isLoading: boolean;
  analysis: PageAnalysis | null;
  isAnalyzing: boolean;
  currentTab: "analysis" | "chat";

  // AI状态
  apiAvailable: boolean;
  modelStatus: ModelStatus | null;
  isMonitoring: boolean;
  downloadProgress: number;
}

export interface AppActions {
  // 状态检查
  checkModelStatus: () => Promise<void>;
  startAutoMonitoring: () => void;
  stopAutoMonitoring: () => void;

  // 分析相关
  handleAnalyze: () => Promise<void>;
  handleNewAnalysis: () => void;

  // 聊天相关
  handleSendMessage: (message: string) => Promise<void>;

  // 消息管理
  updateWelcomeMessage: () => void;
  initMessages: () => void;

  // 清理
  cleanup: () => void;
}

const initialState: AppState = {
  messages: [],
  isLoading: false,
  analysis: null,
  isAnalyzing: false,
  currentTab: "analysis",
  apiAvailable: false,
  modelStatus: null,
  isMonitoring: false,
  downloadProgress: 0,
};

export const [appState, setAppState] = createStore<AppState>(initialState);

let monitorCleanup: (() => void) | null = null;

export const appActions: AppActions = {
  checkModelStatus: async () => {
    const status = await promptAPI.getModelStatus();
    setAppState({
      modelStatus: status,
      apiAvailable: status.available,
    });
    console.log("AI Model Status:", status);

    // Auto-start monitoring if downloading
    if (status.status === 'downloading' && !appState.isMonitoring) {
      appActions.startAutoMonitoring();
    }
  },

  startAutoMonitoring: () => {
    if (monitorCleanup) return; // Already monitoring

    setAppState("isMonitoring", true);
    monitorCleanup = promptAPI.startMonitoring(async (status: Awaited<ReturnType<typeof promptAPI.getModelStatus>>) => {
      setAppState({
        modelStatus: status,
        apiAvailable: status.available,
      });

      if (status.status === 'ready') {
        setAppState("isMonitoring", false);
        if (monitorCleanup) {
          monitorCleanup();
          monitorCleanup = null;
        }
        alert('✅ AI 模型下载完成！现在可以使用了。');
      }
    }, 5000);
  },

  stopAutoMonitoring: () => {
    if (monitorCleanup) {
      monitorCleanup();
      monitorCleanup = null;
    }
    setAppState("isMonitoring", false);
  },

  handleAnalyze: async () => {
    setAppState("isAnalyzing", true);
    try {
      const result = await WebPageAnalyzer.analyze();
      setAppState({
        analysis: result,
        currentTab: "analysis",
      });

      // Generate summary and send to AI
      if (appState.apiAvailable) {
        const summary = WebPageAnalyzer.generateSummary(result);
        const aiResponse = await promptAPI.prompt(
          `以下是网页分析结果：\n\n${summary}\n\n请简要总结主要问题并给出3-5条优先级最高的优化建议。`
        );

        setAppState("messages", (prev) => [
          ...prev,
          {
            id: Date.now().toString(),
            role: "assistant" as const,
            content: `📊 网页分析完成！\n\n${aiResponse}`,
            timestamp: new Date(),
          },
        ]);
      }
    } catch (error) {
      console.error("Analysis error:", error);
      alert("分析失败，请重试");
    } finally {
      setAppState("isAnalyzing", false);
    }
  },

  handleNewAnalysis: () => {
    setAppState({
      analysis: null,
      messages: [],
      currentTab: "analysis",
    });
  },

  handleSendMessage: async (message: string) => {
    if (!appState.apiAvailable) {
      alert("Prompt API 不可用，请先启用");
      return;
    }

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: message,
      timestamp: new Date(),
    };

    setAppState("messages", (prev) => [...prev, userMessage]);
    setAppState("isLoading", true);

    try {
      // Include analysis context if available
      let prompt = message;
      if (appState.analysis) {
        const summary = WebPageAnalyzer.generateSummary(appState.analysis);
        prompt = `基于以下网页分析结果回答问题：\n\n${summary}\n\n用户问题：${message}`;
      }

      const response = await promptAPI.prompt(prompt);
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: response,
        timestamp: new Date(),
      };

      setAppState("messages", (prev) => [...prev, assistantMessage]);
    } catch (error) {
      console.error("Chat error:", error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: "抱歉，处理您的请求时出错了。请重试。",
        timestamp: new Date(),
      };
      setAppState("messages", (prev) => [...prev, errorMessage]);
    } finally {
      setAppState("isLoading", false);
    }
  },

  updateWelcomeMessage: () => {
    if (appState.apiAvailable) {
      // Add welcome message
      setAppState("messages", [
        {
          id: "1",
          role: "assistant" as const,
          content:
            '你好！我是 AI 网页优化助手。\n\n✅ Chrome Prompt API 已启用\n\n我可以帮你分析当前网页并提供优化建议。点击"分析网页"开始，或直接向我提问！',
          timestamp: new Date(),
        },
      ]);
    } else {
      const status = appState.modelStatus;
      setAppState("messages", [
        {
          id: "1",
          role: "assistant" as const,
          content: `⚠️ ${
            status?.message || "Chrome Prompt API 未启用"
          }\n\n请在 Chrome 中启用实验性功能：\n1. 访问 chrome://flags/#optimization-guide-on-device-model\n2. 访问 chrome://flags/#prompt-api-for-gemini-nano-multimodal-input\n3. 启用以上功能并重启浏览器\n\n注意：需要 Chrome 128+ 版本，并满足硬件要求（22GB可用空间）`,
          timestamp: new Date(),
        },
      ]);
    }
  },

  initMessages: () => {
    if (appState.messages.length === 0) {
      appActions.updateWelcomeMessage();
    }
  },

  cleanup: () => {
    appActions.stopAutoMonitoring();
  },
};