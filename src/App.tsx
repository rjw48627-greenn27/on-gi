import React, { useState } from "react";
import { TabType } from "./types";
import { Header } from "./components/Header";
import { CounselorChat } from "./components/CounselorChat";
import { SolaceLetter } from "./components/SolaceLetter";
import { EmotionJournal } from "./components/EmotionJournal";
import { BoundarySOS } from "./components/BoundarySOS";
import { BreathingReset } from "./components/BreathingReset";
import { TEACHER_AFFIRMATIONS } from "./data/presetData";
import { Heart, ShieldCheck } from "lucide-react";

export default function App() {
  const [activeTab, setActiveTab] = useState<TabType>("chat");
  const [todayQuote] = useState(() => TEACHER_AFFIRMATIONS[Math.floor(Math.random() * TEACHER_AFFIRMATIONS.length)]);

  return (
    <div className="min-h-screen bg-[#FDFBF7] text-[#2D312A] font-sans flex flex-col justify-between selection:bg-[#E9EDDE] selection:text-[#2D312A]">
      <div>
        {/* Main Header */}
        <Header activeTab={activeTab} setActiveTab={setActiveTab} todayQuote={todayQuote} />

        {/* Dynamic Tab Body */}
        <main className="pb-12">
          {activeTab === "chat" && <CounselorChat />}
          {activeTab === "letter" && <SolaceLetter />}
          {activeTab === "journal" && <EmotionJournal />}
          {activeTab === "boundary" && <BoundarySOS />}
          {activeTab === "breathing" && <BreathingReset />}
        </main>
      </div>

      {/* Footer */}
      <footer className="bg-[#2D312A] text-[#C0C7BB] text-xs py-8 px-4 border-t border-[#4A5043]">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-full bg-[#7A8B74] text-white flex items-center justify-center font-serif italic text-xs">
              M
            </div>
            <span className="text-white font-serif italic font-bold">선생님의 마음 쉼터</span>
            <span>•</span>
            <span className="text-[#A4AEA0]">지친 교사를 위한 AI 신일 카이사르 위로 상담소</span>
          </div>

          <div className="flex items-center gap-2 text-[#A4AEA0] text-[11px]">
            <ShieldCheck className="w-3.5 h-3.5 text-[#7A8B74]" />
            <span>선생님의 모든 소중한 일기와 마음 상담 기록은 철저히 보호됩니다.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
