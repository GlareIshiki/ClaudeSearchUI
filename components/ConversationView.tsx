"use client";

import { Conversation } from "@/types/conversation";

interface ConversationViewProps {
  conversation: Conversation | null;
  isFavorite: boolean;
  onToggleFavorite: () => void;
}

// 簡易Markdownレンダラー
function renderMarkdown(text: string): React.ReactNode {
  // コードブロック
  const parts = text.split(/(```[\s\S]*?```)/g);

  return parts.map((part, i) => {
    if (part.startsWith("```") && part.endsWith("```")) {
      const code = part.slice(3, -3).replace(/^\w+\n/, "");
      return (
        <pre key={i} className="bg-[#1e1e1e] text-[#d4d4d4] p-3 rounded-md overflow-x-auto my-2 text-[13px] font-mono">
          <code>{code}</code>
        </pre>
      );
    }

    // インラインコード
    const inlineParts = part.split(/(`[^`]+`)/g);
    return (
      <span key={i}>
        {inlineParts.map((p, j) => {
          if (p.startsWith("`") && p.endsWith("`")) {
            return (
              <code key={j} className="bg-black/10 px-1.5 py-0.5 rounded text-[0.9em] font-mono">
                {p.slice(1, -1)}
              </code>
            );
          }
          return <span key={j}>{p}</span>;
        })}
      </span>
    );
  });
}

export default function ConversationView({
  conversation,
  isFavorite,
  onToggleFavorite,
}: ConversationViewProps) {
  if (!conversation) {
    return (
      <div className="h-full flex items-center justify-center text-gray-400 bg-white">
        <div className="text-center">
          <p className="text-sm">会話を選択してください</p>
        </div>
      </div>
    );
  }

  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return "";
    try {
      return new Date(dateStr).toLocaleString("ja-JP");
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="h-full flex flex-col bg-white">
      {/* ヘッダー */}
      <div className="px-4 py-3 border-b border-[#e0e0e0] bg-[#fafafa]">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <h2 className="text-[16px] font-bold text-gray-900 truncate">
              {conversation.name}
            </h2>
            <div className="text-[12px] text-gray-500 mt-0.5">
              {formatDate(conversation.createdAt)} | {conversation.messageCount}件のメッセージ
            </div>
          </div>
          <button
            onClick={onToggleFavorite}
            className="text-[20px] hover:scale-110 transition-transform px-1"
            title={isFavorite ? "お気に入り解除" : "お気に入り追加"}
          >
            <span className={isFavorite ? "text-[#ffb800]" : "text-[#ccc]"}>
              {isFavorite ? "★" : "☆"}
            </span>
          </button>
        </div>
      </div>

      {/* メッセージ一覧 */}
      <div className="flex-1 overflow-y-auto py-2">
        {conversation.messages.map((msg, i) => {
          const isHuman = msg.sender === "human" || msg.sender === "user";
          return (
            <div
              key={i}
              className={`flex px-2 ${isHuman ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`chat-bubble my-1 ${
                  isHuman ? "chat-bubble-human" : "chat-bubble-assistant"
                }`}
              >
                <div className="text-[11px] font-semibold text-[#555] mb-1">
                  {isHuman ? "ユーザー" : "Claude"}
                </div>
                <div className="markdown-content whitespace-pre-wrap">
                  {renderMarkdown(msg.text)}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
