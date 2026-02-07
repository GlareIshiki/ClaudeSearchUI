"use client";

import { useState, useCallback, useEffect } from "react";
import FileUpload from "@/components/FileUpload";
import SearchPanel from "@/components/SearchPanel";
import ConversationView from "@/components/ConversationView";
import { parseExportFile } from "@/lib/parser";
import { Conversation, ParsedData } from "@/types/conversation";

const FAVORITES_KEY = "claude-search-favorites";

export default function Home() {
  const [data, setData] = useState<ParsedData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
  const [favorites, setFavorites] = useState<Set<string>>(new Set());

  // お気に入りをlocalStorageから復元
  useEffect(() => {
    const saved = localStorage.getItem(FAVORITES_KEY);
    if (saved) {
      try {
        setFavorites(new Set(JSON.parse(saved)));
      } catch {
        // ignore
      }
    }
  }, []);

  // お気に入りをlocalStorageに保存
  useEffect(() => {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify([...favorites]));
  }, [favorites]);

  const handleFileLoaded = useCallback((content: string) => {
    setIsLoading(true);
    setError(null);

    try {
      const parsed = parseExportFile(content);
      setData(parsed);
      setSelectedConversation(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "ファイルの読み込みに失敗しました");
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleToggleFavorite = useCallback((uuid: string) => {
    setFavorites((prev) => {
      const next = new Set(prev);
      if (next.has(uuid)) {
        next.delete(uuid);
      } else {
        next.add(uuid);
      }
      return next;
    });
  }, []);

  const handleReset = useCallback(() => {
    setData(null);
    setSelectedConversation(null);
    setError(null);
  }, []);

  // データ未読み込み時
  if (!data) {
    return (
      <main className="min-h-screen flex items-center justify-center p-8">
        <div className="max-w-xl w-full">
          <h1 className="text-3xl font-bold text-center text-gray-900 mb-2">
            Claude Search
          </h1>
          <p className="text-center text-gray-600 mb-8">
            Claude.aiのエクスポートした会話履歴を検索・閲覧
          </p>

          {error && (
            <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
              {error}
            </div>
          )}

          <FileUpload onFileLoaded={handleFileLoaded} isLoading={isLoading} />

          <div className="mt-8 text-center text-sm text-gray-500">
            <p className="mb-2">データはブラウザ内でのみ処理されます</p>
            <p>サーバーには送信されません</p>
          </div>
        </div>
      </main>
    );
  }

  // データ読み込み済み
  return (
    <main className="h-screen flex flex-col">
      {/* ヘッダー */}
      <header className="bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <h1 className="text-xl font-bold text-gray-900">Claude Search</h1>
          <div className="text-sm text-gray-500">
            {data.stats.totalConversations}件の会話 / {data.stats.totalMessages}件のメッセージ
          </div>
        </div>
        <button
          onClick={handleReset}
          className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors"
        >
          ファイルを変更
        </button>
      </header>

      {/* メインコンテンツ */}
      <div className="flex-1 flex overflow-hidden">
        {/* 左: 検索パネル */}
        <div className="w-80 flex-shrink-0">
          <SearchPanel
            conversations={data.conversations}
            selectedConversation={selectedConversation}
            onSelect={setSelectedConversation}
            favorites={favorites}
            onToggleFavorite={handleToggleFavorite}
          />
        </div>

        {/* 右: 会話ビュー */}
        <div className="flex-1 bg-gray-50">
          <ConversationView
            conversation={selectedConversation}
            isFavorite={selectedConversation ? favorites.has(selectedConversation.uuid) : false}
            onToggleFavorite={() => {
              if (selectedConversation) {
                handleToggleFavorite(selectedConversation.uuid);
              }
            }}
          />
        </div>
      </div>
    </main>
  );
}
