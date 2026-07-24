import React, { useState, useEffect } from "react";
import { JournalEntry } from "../types";
import { INITIAL_MOOD_OPTIONS } from "../data/presetData";
import { BookOpen, Calendar, Sparkles, Heart, Trash2, Plus, RefreshCw } from "lucide-react";
import { EmotionTrendChart } from "./EmotionTrendChart";

export const EmotionJournal: React.FC = () => {
  const [journals, setJournals] = useState<JournalEntry[]>([]);
  const [selectedScore, setSelectedScore] = useState<number>(2);
  const [content, setContent] = useState("");
  const [selectedTags, setSelectedTags] = useState<string[]>(["#오늘의학교"]);
  const [tagInput, setTagInput] = useState("");
  const [isGeneratingReflection, setIsGeneratingReflection] = useState(false);
  const [aiReflection, setAiReflection] = useState<string | null>(null);

  const availableTags = ["#학부모상담", "#행정업무", "#수업보람", "#학생생활지도", "#방과후피로", "#퇴근후휴식", "#동료교사"];

  useEffect(() => {
    // Load journals from backend server
    fetch("/api/counseling/journals")
      .then((res) => res.json())
      .then((data) => {
        if (data.journals) {
          setJournals(data.journals);
        } else {
          const saved = localStorage.getItem("teacher_journal_entries");
          if (saved) setJournals(JSON.parse(saved));
        }
      })
      .catch((e) => {
        console.error("Failed to fetch journals from backend:", e);
        const saved = localStorage.getItem("teacher_journal_entries");
        if (saved) setJournals(JSON.parse(saved));
      });
  }, []);

  const handleTagToggle = (tag: string) => {
    if (selectedTags.includes(tag)) {
      setSelectedTags(selectedTags.filter((t) => t !== tag));
    } else {
      setSelectedTags([...selectedTags, tag]);
    }
  };

  const handleSaveJournal = async () => {
    if (!content.trim()) return;

    const currentMood = INITIAL_MOOD_OPTIONS.find((m) => m.score === selectedScore) || INITIAL_MOOD_OPTIONS[1];

    let reflectionText = aiReflection;

    if (!reflectionText) {
      setIsGeneratingReflection(true);
      try {
        const res = await fetch("/api/journal-reflection", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            journalContent: content,
            moodEmoji: currentMood.emoji + " " + currentMood.label,
          }),
        });
        if (res.ok) {
          const data = await res.json();
          reflectionText = data.reflection;
        }
      } catch (e) {
        console.error(e);
      } finally {
        setIsGeneratingReflection(false);
      }
    }

    const newEntry: JournalEntry = {
      id: Date.now().toString(),
      date: new Date().toLocaleDateString("ko-KR", {
        year: "numeric",
        month: "long",
        day: "numeric",
        weekday: "short",
      }),
      moodEmoji: currentMood.emoji,
      moodLabel: currentMood.label,
      moodScore: selectedScore,
      content,
      tags: selectedTags,
      aiReflection: reflectionText || undefined,
    };

    try {
      await fetch("/api/counseling/journals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newEntry),
      });
    } catch (e) {
      console.error("Failed to save journal to backend:", e);
    }

    const updated = [newEntry, ...journals];
    setJournals(updated);
    localStorage.setItem("teacher_journal_entries", JSON.stringify(updated));
    setContent("");
    setAiReflection(null);
  };

  const handleDeleteEntry = async (id: string) => {
    try {
      await fetch(`/api/counseling/journals/${id}`, { method: "DELETE" });
    } catch (e) {
      console.error("Failed to delete journal from backend:", e);
    }
    const filtered = journals.filter((j) => j.id !== id);
    setJournals(filtered);
    localStorage.setItem("teacher_journal_entries", JSON.stringify(filtered));
  };

  const handleFetchAiReflection = async () => {
    if (!content.trim()) return;
    setIsGeneratingReflection(true);
    try {
      const currentMood = INITIAL_MOOD_OPTIONS.find((m) => m.score === selectedScore) || INITIAL_MOOD_OPTIONS[1];
      const res = await fetch("/api/journal-reflection", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          journalContent: content,
          moodEmoji: currentMood.emoji + " " + currentMood.label,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setAiReflection(data.reflection);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsGeneratingReflection(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6 flex flex-col gap-6">
      {/* 7-Day Emotion Trend Chart */}
      <EmotionTrendChart journals={journals} />

      {/* Title Header */}
      <div className="bg-[#F2F4EF] border border-[#E0E6DC] rounded-[32px] p-6 shadow-xs">
        <div className="flex items-center gap-3.5 mb-2">
          <div className="w-10 h-10 rounded-full bg-[#7A8B74] text-white flex items-center justify-center font-serif italic text-lg shadow-xs">
            J
          </div>
          <div>
            <h2 className="text-xl font-serif italic text-[#2D312A]">교사 감정 일기장 & 마음 온도계</h2>
            <p className="text-xs text-[#6B7066] mt-0.5">
              오늘 하루 교실과 업무 속에서 품었던 마음의 소리를 기록하고 따스한 다독임 메시지를 받아보세요.
            </p>
          </div>
        </div>

        {/* Emotion Thermometer Slider / Chips */}
        <div className="mt-5">
          <label className="block text-xs font-bold text-[#4A5043] mb-2.5">
            오늘 선생님의 마음 온도는 어떤가요?
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
            {INITIAL_MOOD_OPTIONS.map((mood) => {
              const isSelected = selectedScore === mood.score;
              return (
                <button
                  key={mood.score}
                  onClick={() => setSelectedScore(mood.score)}
                  className={`p-3.5 rounded-[20px] border text-center transition-all cursor-pointer flex flex-col items-center justify-center gap-1 ${
                    isSelected
                      ? "bg-[#7A8B74] text-white border-[#657361] shadow-xs font-bold"
                      : "bg-white border-[#EBE6DE] text-[#6B7066] hover:bg-[#E9EDDE]"
                  }`}
                >
                  <span className="text-2xl">{mood.emoji}</span>
                  <span className="text-xs font-medium">{mood.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Journal Input Card */}
      <div className="bg-white border border-[#EBE6DE] rounded-[32px] p-6 shadow-xs flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-[#4A5043] flex items-center gap-1.5">
            <Calendar className="w-4 h-4 text-[#7A8B74]" />
            {new Date().toLocaleDateString("ko-KR", { year: "numeric", month: "long", day: "numeric" })} 일기 작성
          </span>

          <button
            onClick={handleFetchAiReflection}
            disabled={!content.trim() || isGeneratingReflection}
            className="text-xs bg-[#F4E8E4] hover:bg-[#E8D4CE] text-[#A67D73] font-bold px-3.5 py-1.5 rounded-full transition-all cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#A67D73]" />
            <span>AI 마음 포옹 답변 미리듣기</span>
          </button>
        </div>

        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="오늘 학교에서 무엇 때문에 마음이 쓰였거나 보람찼나요? 가감 없이 자유롭게 적어주세요..."
          rows={5}
          className="w-full bg-[#FDFBF7] border border-[#EBE6DE] rounded-[24px] p-4 text-sm text-[#2D312A] focus:outline-none focus:ring-2 focus:ring-[#7A8B74] font-sans resize-none leading-relaxed"
        />

        {/* Tags Selection */}
        <div>
          <span className="text-xs font-bold text-[#4A5043] mb-2 block">관련 키워드 태그</span>
          <div className="flex flex-wrap items-center gap-1.5">
            {availableTags.map((tag) => {
              const isSelected = selectedTags.includes(tag);
              return (
                <button
                  key={tag}
                  onClick={() => handleTagToggle(tag)}
                  className={`px-3 py-1 rounded-full text-xs font-medium cursor-pointer transition-colors ${
                    isSelected
                      ? "bg-[#7A8B74] text-white font-bold"
                      : "bg-[#F2F4EF] text-[#6B7066] hover:bg-[#E9EDDE]"
                  }`}
                >
                  {tag}
                </button>
              );
            })}
          </div>
        </div>

        {/* AI Reflection preview if requested */}
        {aiReflection && (
          <div className="p-4 bg-[#F9F7F2] border border-[#EBE6DE] rounded-[24px] text-xs text-[#2D312A] font-serif leading-relaxed relative">
            <div className="font-sans font-bold text-[#A67D73] mb-1 flex items-center gap-1.5">
              <Heart className="w-3.5 h-3.5 text-[#C5A298] fill-[#C5A298]" />
              <span>마음샘의 다독임 답변</span>
            </div>
            <p className="whitespace-pre-wrap">{aiReflection}</p>
          </div>
        )}

        <button
          onClick={handleSaveJournal}
          disabled={!content.trim() || isGeneratingReflection}
          className="w-full py-3.5 bg-[#7A8B74] hover:bg-[#657361] disabled:bg-[#D9E0D5] text-white font-medium text-xs rounded-full transition-all cursor-pointer shadow-xs flex items-center justify-center gap-2"
        >
          {isGeneratingReflection ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin text-[#E9EDDE]" />
              <span>따스한 위로 답장과 함께 저장 중...</span>
            </>
          ) : (
            <>
              <Plus className="w-4 h-4" />
              <span>일기 저장하고 마음 어루만짐 받기</span>
            </>
          )}
        </button>
      </div>

      {/* Past Journal Entries */}
      <div className="mt-2">
        <h3 className="text-base font-serif italic text-[#2D312A] mb-3 flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-[#7A8B74]" />
          <span>선생님의 지난 감정 기록 ({journals.length}개)</span>
        </h3>

        {journals.length === 0 ? (
          <div className="bg-[#FDFBF7] border border-dashed border-[#EBE6DE] rounded-[28px] p-8 text-center text-[#8C8C8C] text-xs">
            아직 기록된 일기가 없습니다. 오늘 선생님의 마음을 첫 일기로 남겨보세요.
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {journals.map((j) => (
              <div key={j.id} className="bg-white border border-[#EBE6DE] rounded-[28px] p-5 shadow-xs flex flex-col gap-3">
                <div className="flex items-center justify-between border-b border-[#F2EDE4] pb-3">
                  <div className="flex items-center gap-2.5">
                    <span className="text-2xl">{j.moodEmoji}</span>
                    <div>
                      <span className="text-xs font-bold text-[#2D312A]">{j.moodLabel}</span>
                      <p className="text-[11px] text-[#8C8C8C]">{j.date}</p>
                    </div>
                  </div>

                  <button
                    onClick={() => handleDeleteEntry(j.id)}
                    className="p-1.5 text-[#8C8C8C] hover:text-[#A67D73] hover:bg-[#F4E8E4] rounded-full transition-colors cursor-pointer"
                    title="일기 삭제"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <p className="text-sm text-[#2D312A] whitespace-pre-wrap leading-relaxed font-sans">{j.content}</p>

                {j.tags && j.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {j.tags.map((t) => (
                      <span key={t} className="text-[10px] bg-[#F2F4EF] text-[#6B7066] px-2.5 py-0.5 rounded-full font-medium">
                        {t}
                      </span>
                    ))}
                  </div>
                )}

                {j.aiReflection && (
                  <div className="mt-2 p-4 bg-[#F9F7F2] border border-[#EBE6DE] rounded-[20px] text-xs text-[#2D312A] font-serif leading-relaxed">
                    <div className="font-sans font-bold text-[#A67D73] mb-1 flex items-center gap-1">
                      <Heart className="w-3 h-3 text-[#A67D73] fill-[#A67D73]" />
                      <span>마음샘의 위로 한마디</span>
                    </div>
                    <p className="whitespace-pre-wrap">{j.aiReflection}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
