import { Component, createSignal, For, onMount, Show } from 'solid-js';

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

interface ChatProps {
  onSendMessage: (message: string) => Promise<void>;
  messages: Message[];
  isLoading: boolean;
}

const Chat: Component<ChatProps> = (props) => {
  const [input, setInput] = createSignal('');
  let messagesEnd: HTMLDivElement | undefined;

  const scrollToBottom = () => {
    messagesEnd?.scrollIntoView({ behavior: 'smooth' });
  };

  onMount(() => {
    scrollToBottom();
  });

  const handleSubmit = async (e: Event) => {
    e.preventDefault();
    const message = input().trim();
    if (!message || props.isLoading) return;

    setInput('');
    await props.onSendMessage(message);
    setTimeout(scrollToBottom, 100);
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('zh-CN', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div class="flex flex-col h-[600px] bg-white rounded-xl shadow-lg overflow-hidden">
      <div class="flex-1 overflow-y-auto p-5 flex flex-col gap-4">
        <For each={props.messages}>
          {(message) => (
            <div
              class={`max-w-[80%] p-3 rounded-xl animate-[slideIn_0.3s_ease-out] ${
                message.role === 'user'
                  ? 'self-end bg-gradient-to-r from-blue-500 to-purple-600 text-white'
                  : 'self-start bg-gray-100 text-gray-900'
              }`}
            >
              <div class="flex justify-between items-center mb-1.5 text-xs opacity-80">
                <span class="font-semibold">
                  {message.role === 'user' ? '👤 你' : '🤖 AI 助手'}
                </span>
                <span class="text-[11px]">{formatTime(message.timestamp)}</span>
              </div>
              <div class="leading-relaxed whitespace-pre-wrap break-words">{message.content}</div>
            </div>
          )}
        </For>
        <Show when={props.isLoading}>
          <div class="max-w-[80%] self-start p-3 rounded-xl bg-gray-100 text-gray-900">
            <div class="flex justify-between items-center mb-1.5 text-xs opacity-80">
              <span class="font-semibold">🤖 AI 助手</span>
            </div>
            <div class="flex gap-1.5 p-2">
              <span class="w-2 h-2 rounded-full bg-blue-600 animate-[bounce_1.4s_infinite_ease-in-out_both] [animation-delay:-0.32s]"></span>
              <span class="w-2 h-2 rounded-full bg-blue-600 animate-[bounce_1.4s_infinite_ease-in-out_both] [animation-delay:-0.16s]"></span>
              <span class="w-2 h-2 rounded-full bg-blue-600 animate-[bounce_1.4s_infinite_ease-in-out_both]"></span>
            </div>
          </div>
        </Show>
        <div ref={messagesEnd} />
      </div>

      <form class="flex gap-3 p-5 border-t border-gray-200 bg-white" onSubmit={handleSubmit}>
        <input
          type="text"
          value={input()}
          onInput={(e) => setInput(e.currentTarget.value)}
          placeholder="询问关于网页优化的问题..."
          class="flex-1 px-4 py-3 border-2 border-gray-200 rounded-lg text-sm transition-colors focus:border-blue-600 focus:outline-none disabled:bg-gray-50 disabled:cursor-not-allowed"
          disabled={props.isLoading}
        />
        <button
          type="submit"
          class="px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white border-none rounded-lg font-semibold cursor-pointer transition-all duration-200 hover:shadow-lg hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:transform-none disabled:hover:shadow-none"
          disabled={props.isLoading || !input().trim()}
        >
          发送
        </button>
      </form>
    </div>
  );
};

export default Chat;
