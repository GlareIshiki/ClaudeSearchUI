"use client";

import { useCallback } from "react";

interface FileUploadProps {
  onFileLoaded: (content: string) => void;
  isLoading: boolean;
}

export default function FileUpload({ onFileLoaded, isLoading }: FileUploadProps) {
  const handleFile = useCallback(
    async (file: File) => {
      const text = await file.text();
      onFileLoaded(text);
    },
    [onFileLoaded]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      const file = e.dataTransfer.files[0];
      if (file && file.name.endsWith(".json")) {
        handleFile(file);
      }
    },
    [handleFile]
  );

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
        handleFile(file);
      }
    },
    [handleFile]
  );

  return (
    <div
      onDrop={handleDrop}
      onDragOver={(e) => e.preventDefault()}
      className="border-2 border-dashed border-gray-300 rounded-xl p-12 text-center hover:border-blue-400 hover:bg-blue-50 transition-colors cursor-pointer"
    >
      <input
        type="file"
        accept=".json"
        onChange={handleChange}
        className="hidden"
        id="file-input"
        disabled={isLoading}
      />
      <label htmlFor="file-input" className="cursor-pointer">
        <div className="text-5xl mb-4">📁</div>
        <p className="text-lg font-medium text-gray-700 mb-2">
          {isLoading ? "読み込み中..." : "Claude.aiのエクスポートファイルをドロップ"}
        </p>
        <p className="text-sm text-gray-500">
          または<span className="text-blue-600 underline">クリックして選択</span>
        </p>
        <p className="text-xs text-gray-400 mt-4">
          JSONファイル形式（conversations.json など）
        </p>
      </label>
    </div>
  );
}
