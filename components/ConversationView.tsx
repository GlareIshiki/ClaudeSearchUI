"use client";

import { Conversation } from "@/types/conversation";

interface ConversationViewProps {
  conversation: Conversation | null;
  isFavorite: boolean;
  onToggleFavorite: () => void;
}

export default function ConversationView({
  conversation,
  isFavorite,
  onToggleFavorite,
}: ConversationViewProps) {
  if (!conversation) {
    return (
      <div className="h-full flex items-center justify-center text-gray-400">
        <div className="text-center">
          <div className="text-5xl mb-4">💬</div>
          <p>左のリストから会話を選択してください</p>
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
    <div className="h-full flex flex-col">
      {/* ヘッダー */}
      <div className="p-4 border-b border-gray-200 bg-white">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <h2 className="text-lg font-bold text-gray-900 truncate">
              {conversation.name}
            </h2>
            <div className="text-sm text-gray-500 mt-1">
              {formatDate(conversation.createdAt)} | {conversation.messageCount}件のメッセージ
            </div>
          </div>
          <button
            onClick={onToggleFavorite}
            className="text-2xl hover:scale-110 transition-transform"
            title={isFavorite ? "お気に入り解除" : "お気に入り追加"}
          >
            {isFavorite ? "★" : "☆"}
          </button>
        </div>
      </div>

      {/* メッセージ一覧 */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {conversation.messages.map((msg, i) => {
          const isHuman = msg.sender === "human" || msg.sender === "user";
          return (
            <div
              key={i}
              className={`flex ${isHuman ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[80%] rounded-lg p-3 ${
                  isHuman
                    ? "bg-blue-600 text-white"
                    : "bg-gray-100 text-gray-900"
                }`}
              >
                <div
                  className={`text-xs mb-1 ${
                    isHuman ? "text-blue-200" : "text-gray-500"
                  }`}
                >
                  {isHuman ? "You" : "Claude"}
                </div>
                <div className="whitespace-pre-wrap text-sm">{msg.text}</div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
