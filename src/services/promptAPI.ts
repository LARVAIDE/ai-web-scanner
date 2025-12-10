import type {
  LanguageModel,
  LanguageModelAPI,
  LanguageModelParams,
  LanguageModelCreateOptions,
  LanguageModelDownloadMonitor,
  LanguageModelDownloadProgressEvent
} from '../types/prompt-api';

export class PromptAPIService {
  private session: LanguageModel | null = null;
  private languageModel: LanguageModelAPI | null = null;
  private params: LanguageModelParams | null = null;

  constructor() {
    if (window.ai?.languageModel) {
      this.languageModel = window.ai.languageModel;
    }
  }

  /**
   * Get detailed status information about the AI model
   */
  async getModelStatus(): Promise<{
    available: boolean;
    status: 'unavailable' | 'downloading' | 'ready';
    message: string;
    capabilities?: { available: 'readily' | 'after-download' | 'unavailable' };
    debugInfo?: {
      chromeVersion?: string;
      flagEnabled?: boolean;
      windowAiExists?: boolean;
      languageModelExists?: boolean;
      errorDetails?: string;
    };
  }> {
    const debugInfo = {
      chromeVersion: this.getChromeVersion(),
      flagEnabled: false,
      windowAiExists: !!window.ai,
      languageModelExists: !!window.ai?.languageModel,
      errorDetails: '',
    };

    if (!this.languageModel) {
      debugInfo.errorDetails = 'LanguageModel API 不可用';
      return {
        available: false,
        status: 'unavailable',
        message: 'Chrome Prompt API 未启用。请在 chrome://flags/#optimization-guide-on-device-model 中启用该功能。',
        debugInfo,
      };
    }

    try {
      const availability = await this.languageModel.availability();
      debugInfo.flagEnabled = true;

      switch (availability) {
        case 'unavailable':
          return {
            available: false,
            status: 'unavailable',
            message: 'AI 模型不可用。可能正在下载中，请等待几分钟后刷新页面重试。',
            capabilities: { available: 'unavailable' },
            debugInfo,
          };

        case 'after-download':
          return {
            available: false,
            status: 'downloading',
            message: 'AI 模型正在下载中 (~1-2GB)。请确保网络连接正常，下载完成后刷新页面。',
            capabilities: { available: 'after-download' },
            debugInfo,
          };

        case 'readily':
          return {
            available: true,
            status: 'ready',
            message: 'AI 模型已准备就绪，可以开始使用！',
            capabilities: { available: 'readily' },
            debugInfo,
          };

        default:
          debugInfo.errorDetails = `未知状态: ${availability}`;
          return {
            available: false,
            status: 'unavailable',
            message: '未知状态，请刷新页面重试。',
            capabilities: { available: 'unavailable' },
            debugInfo,
          };
      }
    } catch (error) {
      debugInfo.errorDetails = error instanceof Error ? error.message : '未知错误';
      console.error('Error checking model status:', error);
      return {
        available: false,
        status: 'unavailable',
        message: `检查模型状态时出错: ${debugInfo.errorDetails}`,
        debugInfo,
      };
    }
  }

  /**
   * Get Chrome version from user agent
   */
  private getChromeVersion(): string {
    const userAgent = navigator.userAgent;
    const chromeMatch = userAgent.match(/Chrome\/(\d+)/);
    return chromeMatch ? chromeMatch[1] : 'Unknown';
  }

  /**
   * Start monitoring model download status with progress
   * Returns a cleanup function to stop monitoring
   */
  startMonitoring(callback: (status: Awaited<ReturnType<typeof this.getModelStatus>>) => void, interval: number = 5000): () => void {
    let isMonitoring = true;
    let downloadStartTime = Date.now();
    let downloadProgress = 0;

    const monitor = async () => {
      while (isMonitoring) {
        const status = await this.getModelStatus();

        // Add download progress info if downloading
        if (status.status === 'downloading') {
          const elapsedMinutes = Math.floor((Date.now() - downloadStartTime) / 60000);
          const estimatedTotal = 15; // 预计15分钟
          const progress = Math.min(Math.floor((elapsedMinutes / estimatedTotal) * 100), 95);

          // If we have real progress from monitor, use it
          const displayProgress = Math.max(progress, downloadProgress * 100);

          status.message = `AI 模型正在下载中 (~1-2GB)\n\n已等待: ${elapsedMinutes} 分钟\n下载进度: ${Math.floor(displayProgress)}%\n预计还需: ${Math.max(0, estimatedTotal - elapsedMinutes)} 分钟`;
        }

        callback(status);

        // Stop monitoring if ready
        if (status.status === 'ready') {
          isMonitoring = false;
          break;
        }

        await new Promise(resolve => setTimeout(resolve, interval));
      }
    };

    monitor();

    return () => {
      isMonitoring = false;
    };
  }

  /**
   * Get model parameters
   */
  async getModelParams(): Promise<LanguageModelParams | null> {
    if (!this.languageModel) return null;

    if (!this.params) {
      try {
        this.params = await this.languageModel.params();
      } catch (error) {
        console.error('Error getting model params:', error);
        return null;
      }
    }

    return this.params;
  }

  /**
   * Initialize a new AI session with download progress monitoring
   */
  async initSession(options?: {
    temperature?: number;
    topK?: number;
    initialPrompts?: LanguageModelCreateOptions['initialPrompts'];
    expectedInputs?: LanguageModelCreateOptions['expectedInputs'];
    expectedOutputs?: LanguageModelCreateOptions['expectedOutputs'];
    onDownloadProgress?: (progress: number) => void;
  }): Promise<boolean> {
    if (!this.languageModel) {
      throw new Error('LanguageModel API not available');
    }

    try {
      // Get default params if not provided
      const defaultParams = await this.getModelParams();
      if (!defaultParams) {
        throw new Error('Unable to get model parameters');
      }

      const createOptions: LanguageModelCreateOptions = {
        temperature: options?.temperature ?? defaultParams.defaultTemperature,
        topK: options?.topK ?? defaultParams.defaultTopK,
        initialPrompts: options?.initialPrompts,
        expectedInputs: options?.expectedInputs,
        expectedOutputs: options?.expectedOutputs,
      };

      // Add download progress monitoring if callback provided
      if (options?.onDownloadProgress) {
        createOptions.monitor = (monitor: LanguageModelDownloadMonitor) => {
          monitor.addEventListener('downloadprogress', (event: LanguageModelDownloadProgressEvent) => {
            options.onDownloadProgress!(event.loaded);
          });
        };
      }

      this.session = await this.languageModel.create(createOptions);
      return true;
    } catch (error) {
      console.error('Error creating AI session:', error);
      return false;
    }
  }

  /**
   * Send a prompt and get a response
   */
  async prompt(input: string, options?: { signal?: AbortSignal; responseConstraint?: any; omitResponseConstraintInput?: boolean }): Promise<string> {
    if (!this.session) {
      const initialized = await this.initSession();
      if (!initialized) {
        throw new Error('Failed to initialize AI session');
      }
    }

    try {
      const response = await this.session!.prompt(input, options);
      return response;
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        throw error;
      }
      console.error('Error during prompt:', error);
      throw new Error('AI 请求失败，请重试');
    }
  }

  /**
   * Send a prompt and get a streaming response
   */
  async promptStreaming(input: string, options?: { signal?: AbortSignal; responseConstraint?: any; omitResponseConstraintInput?: boolean }): Promise<ReadableStream<string>> {
    if (!this.session) {
      const initialized = await this.initSession();
      if (!initialized) {
        throw new Error('Failed to initialize AI session');
      }
    }

    try {
      return this.session!.promptStreaming(input, options);
    } catch (error) {
      console.error('Error during streaming prompt:', error);
      throw new Error('AI 流式请求失败，请重试');
    }
  }

  /**
   * Append messages to the session
   */
  async appendMessages(messages: Array<{
    role: 'system' | 'user' | 'assistant';
    content: string | Array<{
      type: 'text' | 'image' | 'audio';
      value: string | File;
    }>;
  }>): Promise<void> {
    if (!this.session) {
      throw new Error('No active session');
    }

    try {
      await this.session.append(messages);
    } catch (error) {
      console.error('Error appending messages:', error);
      throw new Error('添加消息失败');
    }
  }

  /**
   * Destroy the current session
   */
  destroySession(): void {
    if (this.session) {
      this.session.destroy();
      this.session = null;
    }
  }

  /**
   * Clone the current session
   */
  async cloneSession(options?: { signal?: AbortSignal }): Promise<LanguageModel | null> {
    if (!this.session) return null;

    try {
      return await this.session.clone(options);
    } catch (error) {
      console.error('Error cloning session:', error);
      return null;
    }
  }

  /**
   * Get current session usage info
   */
  getSessionUsage(): { inputUsage: number; inputQuota: number } | null {
    if (!this.session) return null;

    return {
      inputUsage: this.session.inputUsage,
      inputQuota: this.session.inputQuota,
    };
  }
}

// Singleton instance
export const promptAPI = new PromptAPIService();