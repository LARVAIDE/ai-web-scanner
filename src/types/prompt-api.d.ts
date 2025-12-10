// Type definitions for Chrome's Prompt API
// Reference: https://developer.chrome.com/docs/ai/prompt-api

export interface LanguageModelParams {
  defaultTopK: number;
  maxTopK: number;
  defaultTemperature: number;
  maxTemperature: number;
}

export interface LanguageModelCreateOptions {
  temperature?: number;
  topK?: number;
  signal?: AbortSignal;
  initialPrompts?: Array<{
    role: 'system' | 'user' | 'assistant';
    content: string;
    prefix?: boolean;
  }>;
  expectedInputs?: Array<{
    type: 'text' | 'image' | 'audio';
    languages: string[];
  }>;
  expectedOutputs?: Array<{
    type: 'text';
    languages: string[];
  }>;
  monitor?: (monitor: LanguageModelDownloadMonitor) => void;
}

export interface LanguageModelDownloadMonitor {
  addEventListener(type: 'downloadprogress', listener: (event: LanguageModelDownloadProgressEvent) => void): void;
  removeEventListener(type: 'downloadprogress', listener: (event: LanguageModelDownloadProgressEvent) => void): void;
}

export interface LanguageModelDownloadProgressEvent {
  loaded: number; // 0-1 progress value
}

export interface LanguageModelPromptOptions {
  signal?: AbortSignal;
  responseConstraint?: any; // JSON schema
  omitResponseConstraintInput?: boolean;
}

export interface LanguageModel {
  prompt(input: string, options?: LanguageModelPromptOptions): Promise<string>;
  promptStreaming(input: string, options?: LanguageModelPromptOptions): ReadableStream<string>;
  append(messages: Array<{
    role: 'system' | 'user' | 'assistant';
    content: string | Array<{
      type: 'text' | 'image' | 'audio';
      value: string | File;
    }>;
  }>): Promise<void>;
  destroy(): void;
  clone(options?: { signal?: AbortSignal }): Promise<LanguageModel>;
  inputUsage: number;
  inputQuota: number;
}

export interface LanguageModelAPI {
  availability(options?: LanguageModelCreateOptions): Promise<'unavailable' | 'after-download' | 'readily'>;
  params(): Promise<LanguageModelParams>;
  create(options?: LanguageModelCreateOptions): Promise<LanguageModel>;
}

declare global {
  interface Window {
    ai?: {
      languageModel: LanguageModelAPI;
    };
  }
}

export {};
