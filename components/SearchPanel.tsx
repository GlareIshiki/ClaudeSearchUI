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
    <div className="h-full flex flex-col bg-white border-r border-[#e0e0e0]">
      {/* セグメントコントロール（タブ） */}
      <div className="m-2 p-0.5 bg-[#f0f0f0] rounded-md border border-[#dcdcdc]">
        <div className="grid grid-cols-2">
          <button
            onClick={() => {
              setShowFavorites(false);
              setCurrentPage(1);
            }}
            className={`py-1.5 px-3 text-[12.5px] rounded-[5px] transition-all ${
              !showFavorites
                ? "bg-white text-[#333] font-semibold shadow-sm"
                : "text-[#888] hover:bg-[#e8e8e8]"
            }`}
          >
            全会話
          </button>
          <button
            onClick={() => {
              setShowFavorites(true);
              setCurrentPage(1);
            }}
            className={`py-1.5 px-3 text-[12.5px] rounded-[5px] transition-all ${
              showFavorites
                ? "bg-white text-[#333] font-semibold shadow-sm"
                : "text-[#888] hover:bg-[#e8e8e8]"
            }`}
          >
            ★ お気に入り
          </button>
        </div>
      </div>

      {/* 検索ボックス */}
      <div className="px-2 pb-1">
        <input
          type="text"
          value={keyword}
          onChange={(e) => handleKeywordChange(e.target.value)}
          placeholder="キーワードで検索..."
          className="w-full px-2 py-1.5 border border-gray-300 rounded text-[14px] bg-white focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
        />
        <div className="mt-1 text-[12px] text-gray-500 text-right">
          {filtered.length}件
        </div>
      </div>

      {/* 結果リスト */}
      <div className="flex-1 overflow-y-auto">
        {paged.map((conv) => (
          <div
            key={conv.uuid}
            onClick={() => onSelect(conv)}
            className={`px-2.5 py-2 border-b border-[#e0e0e0] cursor-pointer transition-colors ${
              selectedConversation?.uuid === conv.uuid
                ? "bg-[#e3f2fd]"
                : "hover:bg-[#f5f5f5]"
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1">
                  {favorites.has(conv.uuid) && (
                    <span className="text-[#ffb800] text-[13px]">★</span>
                  )}
                  <span className="font-semibold text-[13px] text-gray-900 truncate">
                    {conv.name}
                  </span>
                </div>
                <div className="text-[11px] text-gray-500 mt-0.5">
                  {formatDate(conv.updatedAt || conv.createdAt)} | {conv.messageCount}msg
                </div>
                {conv.preview && (
                  <p className="text-[11px] text-[#666] mt-0.5 line-clamp-2">
                    {conv.preview}
                  </p>
                )}
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleFavorite(conv.uuid);
                }}
                className="text-[16px] hover:scale-110 transition-transform"
                title={favorites.has(conv.uuid) ? "お気に入り解除" : "お気に入り追加"}
              >
                <span className={favorites.has(conv.uuid) ? "text-[#ffb800]" : "text-[#ccc]"}>
                  {favorites.has(conv.uuid) ? "★" : "☆"}
                </span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* ページネーション（Google風） */}
      {totalPages > 1 && (
        <div className="py-2 px-4 border-t border-[#e0e0e0] flex justify-center items-center gap-1">
          {Array.from({ length: Math.min(totalPages, 10) }, (_, i) => {
            const page = i + 1;
            return (
              <button
                key={page}
                onClick={() => setCurrentPage(page)}
                className={`min-w-[28px] h-[28px] text-[12px] rounded transition-colors ${
                  currentPage === page
                    ? "bg-[#4285f4] text-white font-bold"
                    : "text-[#4285f4] hover:bg-[#f0f0f0]"
                }`}
              >
                {page}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
