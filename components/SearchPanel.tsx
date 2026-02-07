"use client";

import { useState, useMemo } from "react";
import { Conversation } from "@/types/conversation";

interface SearchPanelProps {
  conversations: Conversation[];
  selectedConversation: Conversation | null;
  onSelect: (conv: Conversation) => void;
  favorites: Set<string>;
  onToggleFavorite: (uuid: string) => void;
}

const ITEMS_PER_PAGE = 20;

export default function SearchPanel({
  conversations,
  selectedConversation,
  onSelect,
  favorites,
  onToggleFavorite,
}: SearchPanelProps) {
  const [keyword, setKeyword] = useState("");
  const [showFavorites, setShowFavorites] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  // フィルタリング
  const filtered = useMemo(() => {
    let list = conversations;

    if (showFavorites) {
      list = list.filter((c) => favorites.has(c.uuid));
    }

    if (keyword.trim()) {
      const lower = keyword.toLowerCase();
      list = list.filter(
        (c) =>
          c.name.toLowerCase().includes(lower) ||
          c.fullText.toLowerCase().includes(lower)
      );
    }

    return list;
  }, [conversations, keyword, showFavorites, favorites]);

  // ページネーション
  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const paged = filtered.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  // キーワード変更時はページをリセット
  const handleKeywordChange = (value: string) => {
    setKeyword(value);
    setCurrentPage(1);
  };

  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return "";
    try {
      return new Date(dateStr).toLocaleDateString("ja-JP");
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="h-full flex flex-col bg-white border-r border-gray-200">
      {/* タブ */}
      <div className="flex border-b border-gray-200">
        <button
          onClick={() => {
            setShowFavorites(false);
            setCurrentPage(1);
          }}
          className={`flex-1 py-3 text-sm font-medium transition-colors ${
            !showFavorites
              ? "text-blue-600 border-b-2 border-blue-600"
              : "text-gray-500 hover:text-gray-700"
          }`}
        >
          全会話
        </button>
        <button
          onClick={() => {
            setShowFavorites(true);
            setCurrentPage(1);
          }}
          className={`flex-1 py-3 text-sm font-medium transition-colors ${
            showFavorites
              ? "text-blue-600 border-b-2 border-blue-600"
              : "text-gray-500 hover:text-gray-700"
          }`}
        >
          ★ お気に入り ({favorites.size})
        </button>
      </div>

      {/* 検索ボックス */}
      <div className="p-3 border-b border-gray-200">
        <input
          type="text"
          value={keyword}
          onChange={(e) => handleKeywordChange(e.target.value)}
          placeholder="キーワードで検索..."
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
        <div className="mt-2 text-xs text-gray-500">
          {filtered.length}件の会話
        </div>
      </div>

      {/* 結果リスト */}
      <div className="flex-1 overflow-y-auto">
        {paged.map((conv) => (
          <div
            key={conv.uuid}
            onClick={() => onSelect(conv)}
            className={`p-3 border-b border-gray-100 cursor-pointer transition-colors ${
              selectedConversation?.uuid === conv.uuid
                ? "bg-blue-50"
                : "hover:bg-gray-50"
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1">
                  {favorites.has(conv.uuid) && (
                    <span className="text-yellow-500">★</span>
                  )}
                  <span className="font-medium text-sm text-gray-900 truncate">
                    {conv.name}
                  </span>
                </div>
                <div className="text-xs text-gray-500 mt-1">
                  {formatDate(conv.updatedAt || conv.createdAt)} | {conv.messageCount}msg
                </div>
                {conv.preview && (
                  <p className="text-xs text-gray-600 mt-1 line-clamp-2">
                    {conv.preview}
                  </p>
                )}
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleFavorite(conv.uuid);
                }}
                className="text-lg hover:scale-110 transition-transform"
                title={favorites.has(conv.uuid) ? "お気に入り解除" : "お気に入り追加"}
              >
                {favorites.has(conv.uuid) ? "★" : "☆"}
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* ページネーション */}
      {totalPages > 1 && (
        <div className="p-3 border-t border-gray-200 flex justify-center gap-1">
          <button
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            disabled={currentPage === 1}
            className="px-3 py-1 text-sm rounded hover:bg-gray-100 disabled:opacity-50"
          >
            ←
          </button>
          <span className="px-3 py-1 text-sm">
            {currentPage} / {totalPages}
          </span>
          <button
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
            className="px-3 py-1 text-sm rounded hover:bg-gray-100 disabled:opacity-50"
          >
            →
          </button>
        </div>
      )}
    </div>
  );
}
