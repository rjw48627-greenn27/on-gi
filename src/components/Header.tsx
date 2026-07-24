import React from "react";
import { TabType } from "../types";
import { Heart, MessageSquare, Mail, BookOpen, ShieldAlert, Wind, Sparkles } from "lucide-react";

interface HeaderProps {
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
  todayQuote: string;
}

export const Header: React.FC<HeaderProps> = ({ activeTab, setActiveTab, todayQuote }) => {
  const tabs = [
    { id: "chat" as TabType, label: "AI 마음 상담소", icon: MessageSquare, badge: "인기" },
    { id: "letter" as TabType, label: "오늘의 위로 편지", icon: Mail },
    { id: "journal" as TabType, label: "교사 감정 일기", icon: BookOpen },
    { id: "boundary" as TabType, label: "마음 방어 SOS", icon: ShieldAlert },
    { id: "breathing" as TabType, label: "5분 호흡&퇴근 스위치", icon: Wind },
  ];

  return (
    <header className="bg-[#FDFBF7]/90 border-b border-[#EBE6DE] sticky top-0 z-30 backdrop-blur-md transition-all">
      {/* Top Banner Notice */}
      <div className="bg-[#4A5043] text-[#FDFBF7] px-4 py-2 text-xs md:text-sm font-medium text-center flex items-center justify-center gap-2 shadow-inner">
        <Sparkles className="w-3.5 h-3.5 text-[#C5A298] animate-pulse" />
        <span className="truncate italic font-serif tracking-wide">{todayQuote}</span>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-5 pb-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {/* Brand Logo & Title */}
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-full bg-[#7A8B74] text-white flex items-center justify-center font-serif italic text-2xl shadow-sm ring-4 ring-[#E9EDDE]">
              M
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <h1 className="text-2xl font-serif italic font-normal text-[#2D312A] tracking-tight">
                  선생님의 마음 쉼터
                </h1>
                <span className="px-2.5 py-0.5 text-[10px] font-bold tracking-widest uppercase bg-[#E9EDDE] text-[#4A5043] rounded-full border border-[#D5DDD0]">
                  Mind Forest
                </span>
              </div>
              <p className="text-xs text-[#6B7066] font-normal mt-0.5">
                지친 마음, 잠시 숨을 고르셔도 괜찮습니다
              </p>
            </div>
          </div>

          {/* Teacher Status Pill */}
          <div className="hidden md:flex items-center gap-2 text-xs bg-[#F2F4EF] border border-[#E0E6DC] rounded-full px-4 py-1.5 text-[#4A5043]">
            <span className="w-2 h-2 rounded-full bg-[#7A8B74] animate-pulse" />
            <span className="font-medium">백엔드 서버 데이터 보관 • 100% 비밀 보장</span>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="flex items-center gap-2 mt-5 overflow-x-auto pb-1.5 scrollbar-none">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-sm font-medium transition-all whitespace-nowrap cursor-pointer ${
                  isActive
                    ? "bg-[#7A8B74] text-white shadow-sm ring-1 ring-[#657361]"
                    : "bg-[#F2F4EF] text-[#6B7066] hover:bg-[#E9EDDE] hover:text-[#2D312A]"
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? "text-[#E9EDDE]" : "text-[#7A8B74]"}`} />
                <span>{tab.label}</span>
                {tab.badge && !isActive && (
                  <span className="px-1.5 py-0.2 bg-[#F4E8E4] text-[#A67D73] text-[10px] rounded-full font-bold">
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
};
