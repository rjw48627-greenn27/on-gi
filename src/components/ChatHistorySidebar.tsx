import React, { useState, useMemo } from "react";
import { ChatMessage } from "../types";
import { Search, History, X, MessageSquare, Trash2, BookmarkCheck, User, Bot, Clock } from "lucide-react";

interface ChatHistorySidebarProps {
  messages: ChatMessage[];
  savedMessages: string[];
  onSelectMessage: (id: string) => void;
  onClearHistory: () => void;
  isOpen: boolean;
  onToggle: () => void;
}

export const ChatHistorySidebar: React.FC<ChatHistorySidebarProps> = ({
  messages,
  savedMessages,
  onSelectMessage,
  onClearHistory,
  isOpen,
  onToggle,
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [activeFilter, setActiveFilter] = useState<"all" | "user" | "assistant" | "saved">("all");

  const filteredMessages = useMemo(() => {
    return messages.filter((msg) => {
      // Role filter
      if (activeFilter === "user" && msg.role !== "user") return false;
      if (activeFilter === "assistant" && msg.role !== "assistant") return false;
      if (activeFilter === "saved" && !savedMessages.includes(msg.id)) return false;

      // Keyword search
      if (!searchTerm.trim()) return true;
      const term = searchTerm.toLowerCase();
      return (
        msg.content.toLowerCase().includes(term) ||
        (msg.category && msg.category.toLowerCase().includes(term)) ||
        (msg.timestamp && msg.timestamp.includes(term))
      );
    });
  }, [messages, savedMessages, searchTerm, activeFilter]);

  if (!isOpen) {
    return (
      <button
        onClick={onToggle}
        className="hidden md:flex items-center gap-2 bg-[#F2F4EF] hover:bg-[#E9EDDE] text-[#4A5043] border border-[#E0E6DC] px-3.5 py-2 rounded-2xl text-xs font-semibold cursor-pointer transition-all shrink-0 self-start shadow-xs"
        title="상담 히스토리 검색 열기"
      >
        <History className="w-4 h-4 text-[#7A8B74]" />
        <span>상담 기록 검색</span>
        <span className="bg-[#7A8B74] text-white text-[10px] px-2 py-0.5 rounded-full font-mono">
          {messages.length}
        </span>
      </button>
    );
  }

  return (
    <div className="w-full md:w-80 bg-[#FDFBF7] border border-[#EBE6DE] rounded-[28px] p-4 flex flex-col gap-3.5 shadow-sm shrink-0 h-full max-h-[650px] transition-all overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[#EBE6DE] pb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-[#7A8B74] text-white flex items-center justify-center">
            <History className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-[#2D312A] font-serif">상담 기록 히스토리</h3>
            <p className="text-[10px] text-[#8C8C8C]">총 {messages.length}개의 대화 메시지</p>
          </div>
        </div>

        <button
          onClick={onToggle}
          className="p-1.5 text-[#8C8C8C] hover:text-[#2D312A] hover:bg-[#F2F4EF] rounded-full transition-colors cursor-pointer"
          title="사이드바 접기"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="w-3.5 h-3.5 text-[#8C8C8C] absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="대화 내용, 키워드 검색..."
          className="w-full bg-white border border-[#EBE6DE] rounded-full pl-8 pr-8 py-1.5 text-xs text-[#2D312A] placeholder-[#8C8C8C] focus:outline-none focus:ring-1 focus:ring-[#7A8B74] font-sans"
        />
        {searchTerm && (
          <button
            onClick={() => setSearchTerm("")}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#8C8C8C] hover:text-[#2D312A]"
          >
            <X className="w-3 h-3" />
          </button>
        )}
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-1 overflow-x-auto pb-1 scrollbar-none text-[11px]">
        <button
          onClick={() => setActiveFilter("all")}
          className={`px-2.5 py-1 rounded-full whitespace-nowrap cursor-pointer transition-colors ${
            activeFilter === "all"
              ? "bg-[#7A8B74] text-white font-bold"
              : "bg-[#F2F4EF] text-[#6B7066] hover:bg-[#E9EDDE]"
          }`}
        >
          전체 ({messages.length})
        </button>
        <button
          onClick={() => setActiveFilter("user")}
          className={`px-2.5 py-1 rounded-full whitespace-nowrap cursor-pointer transition-colors ${
            activeFilter === "user"
              ? "bg-[#7A8B74] text-white font-bold"
              : "bg-[#F2F4EF] text-[#6B7066] hover:bg-[#E9EDDE]"
          }`}
        >
          내 질문
        </button>
        <button
          onClick={() => setActiveFilter("assistant")}
          className={`px-2.5 py-1 rounded-full whitespace-nowrap cursor-pointer transition-colors ${
            activeFilter === "assistant"
              ? "bg-[#7A8B74] text-white font-bold"
              : "bg-[#F2F4EF] text-[#6B7066] hover:bg-[#E9EDDE]"
          }`}
        >
          마음샘 답변
        </button>
        <button
          onClick={() => setActiveFilter("saved")}
          className={`px-2.5 py-1 rounded-full whitespace-nowrap cursor-pointer transition-colors ${
            activeFilter === "saved"
              ? "bg-[#A67D73] text-white font-bold"
              : "bg-[#F4E8E4] text-[#A67D73] hover:bg-[#E8D4CE]"
          }`}
        >
          보관됨 ({savedMessages.length})
        </button>
      </div>

      {/* Message History List */}
      <div className="flex-1 overflow-y-auto flex flex-col gap-2 pr-1 scrollbar-thin">
        {filteredMessages.length === 0 ? (
          <div className="p-6 text-center text-[#8C8C8C] text-xs font-sans my-auto">
            {searchTerm ? `"${searchTerm}" 검색 결과가 없습니다.` : "저장된 상담 기록이 없습니다."}
          </div>
        ) : (
          filteredMessages.map((msg) => {
            const isUser = msg.role === "user";
            const isSaved = savedMessages.includes(msg.id);

            return (
              <div
                key={msg.id}
                onClick={() => onSelectMessage(msg.id)}
                className="p-3 bg-white hover:bg-[#F2F4EF] border border-[#EBE6DE] rounded-[18px] transition-all cursor-pointer shadow-2xs group flex flex-col gap-1.5"
              >
                <div className="flex items-center justify-between text-[10px] text-[#8C8C8C]">
                  <div className="flex items-center gap-1.5 font-medium">
                    <span
                      className={`w-4 h-4 rounded-full flex items-center justify-center text-[9px] text-white ${
                        isUser ? "bg-[#4A5043]" : "bg-[#7A8B74]"
                      }`}
                    >
                      {isUser ? <User className="w-2.5 h-2.5" /> : <Bot className="w-2.5 h-2.5" />}
                    </span>
                    <span className="text-[#4A5043] font-bold">{isUser ? "선생님" : "마음샘"}</span>
                    {msg.category && (
                      <span className="bg-[#E9EDDE] text-[#4A5043] px-1.5 py-0.2 rounded-md text-[9px]">
                        {msg.category}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1">
                    {isSaved && <BookmarkCheck className="w-3 h-3 text-[#A67D73]" />}
                    <span className="flex items-center gap-0.5">
                      <Clock className="w-2.5 h-2.5 text-[#8C8C8C]" />
                      {msg.timestamp}
                    </span>
                  </div>
                </div>

                <p className="text-xs text-[#2D312A] line-clamp-2 leading-relaxed font-sans group-hover:text-[#7A8B74] transition-colors">
                  {msg.content}
                </p>
              </div>
            );
          })
        )}
      </div>

      {/* Footer / Clear button */}
      <div className="pt-2 border-t border-[#EBE6DE] flex items-center justify-between text-xs">
        <span className="text-[10px] text-[#8C8C8C]">클릭시 대화 위치로 이동</span>
        <button
          onClick={onClearHistory}
          className="text-[11px] text-[#A67D73] hover:text-[#8C5D53] hover:underline flex items-center gap-1 cursor-pointer font-medium"
        >
          <Trash2 className="w-3 h-3" />
          <span>전체 대화 초기화</span>
        </button>
      </div>
    </div>
  );
};
