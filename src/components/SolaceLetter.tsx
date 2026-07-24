import React, { useState, useEffect } from "react";
import { SolaceLetterData } from "../types";
import { Mail, Sparkles, Copy, Check, Bookmark, Heart, RefreshCw, Feather, Trash2 } from "lucide-react";

export const SolaceLetter: React.FC = () => {
  const [currentEmotion, setCurrentEmotion] = useState("무거운 책임감과 피로");
  const [teacherType, setTeacherType] = useState("담임 교사");
  const [customConcern, setCustomConcern] = useState("");
  const [letterData, setLetterData] = useState<SolaceLetterData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const [savedLetters, setSavedLetters] = useState<SolaceLetterData[]>([]);

  useEffect(() => {
    fetch("/api/counseling/letters")
      .then((res) => res.json())
      .then((data) => {
        if (data.letters) {
          setSavedLetters(data.letters);
        } else {
          const local = localStorage.getItem("saved_teacher_letters");
          if (local) setSavedLetters(JSON.parse(local));
        }
      })
      .catch((e) => {
        console.error("Failed to load saved letters from backend:", e);
        const local = localStorage.getItem("saved_teacher_letters");
        if (local) setSavedLetters(JSON.parse(local));
      });
  }, []);

  const handleSaveLetter = async () => {
    if (!letterData) return;
    const exists = savedLetters.some((l) => l.id === letterData.id);
    if (exists) return;

    try {
      await fetch("/api/counseling/letters", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(letterData),
      });
    } catch (e) {
      console.error("Failed to save letter to backend:", e);
    }

    const updated = [letterData, ...savedLetters];
    setSavedLetters(updated);
    localStorage.setItem("saved_teacher_letters", JSON.stringify(updated));
  };

  const handleDeleteSavedLetter = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await fetch(`/api/counseling/letters/${id}`, { method: "DELETE" });
    } catch (err) {
      console.error("Failed to delete letter from backend:", err);
    }
    const filtered = savedLetters.filter((l) => l.id !== id);
    setSavedLetters(filtered);
    localStorage.setItem("saved_teacher_letters", JSON.stringify(filtered));
  };

  const generateLetter = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/letter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          emotion: currentEmotion,
          concernText: customConcern || "학교 생활의 피로와 아이들을 향한 진심",
          teacherType: teacherType,
        }),
      });

      if (!res.ok) throw new Error("편지 생성 실패");
      const data = await res.json();

      const newLetter: SolaceLetterData = {
        id: Date.now().toString(),
        date: new Date().toLocaleDateString("ko-KR", {
          year: "numeric",
          month: "long",
          day: "numeric",
        }),
        title: `${teacherType} 선생님께 보내는 따스한 안부`,
        content: data.letter,
        emotionTag: currentEmotion,
      };

      setLetterData(newLetter);
    } catch (err) {
      console.error(err);
      setLetterData({
        id: Date.now().toString(),
        date: new Date().toLocaleDateString("ko-KR"),
        title: "사랑하고 존경하는 선생님께",
        content: `사랑하는 선생님,\n\n오늘 하루도 교실이라는 작은 우주 안에서 얼마나 많은 소음과 마음의 짐을 혼자 견뎌내셨을까요.\n\n때로는 나의 노력이 당연하게 여겨지고, 사소한 오해로 마음이 쓰라릴 때도 있었을 것입니다. 하지만 선생님께서 오늘 내어주신 조용한 온기 하나, 따뜻한 눈빛 한 번은 어떤 아이에게 평생 잊히지 않을 희망의 씨앗이 되었습니다.\n\n완벽하지 않아도 괜찮습니다. 오늘 저녁만큼은 학교 일과 아이들 걱정을 잠시 내려놓고, 세상에서 가장 소중한 '나 자신'을 깊이 안아주세요.\n\n선생님은 이미 충분히 고귀하고 훌륭하십니다.\n\n- 선생님의 마음을 곁에서 응원하는 마음샘 드림`,
        emotionTag: currentEmotion,
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (!letterData) {
      generateLetter();
    }
  }, []);

  const handleCopy = () => {
    if (!letterData) return;
    navigator.clipboard.writeText(letterData.content);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6 flex flex-col gap-6">
      {/* Top Banner */}
      <div className="bg-[#4A5043] text-[#FDFBF7] rounded-[36px] p-6 sm:p-8 shadow-sm relative overflow-hidden">
        <div className="absolute top-[-20px] right-[-20px] w-64 h-64 bg-[#7A8B74] rounded-full blur-[80px] opacity-40 pointer-events-none" />
        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#F4E8E4] text-[#A67D73] text-xs font-bold mb-3 border border-[#E8D4CE]">
            <Sparkles className="w-3.5 h-3.5 text-[#A67D73]" />
            <span>Today's Solace Letter</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-serif italic font-normal tracking-tight mb-2 text-white">
            지친 하루의 끝, 선생님에게 전하는 편지
          </h2>
          <p className="text-[#E9EDDE] text-sm leading-relaxed font-light">
            나의 마음 상태와 교직 상황을 선택하시면, 선생님만을 위한 세상에 하나뿐인 따스한 위로 편지를 정성껏 적어드립니다.
          </p>
        </div>
      </div>

      {/* Control Panel */}
      <div className="bg-[#F2F4EF] border border-[#E0E6DC] rounded-[28px] p-4 sm:p-5 shadow-xs grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-xs font-bold text-[#4A5043] mb-1.5">
            선생님 구분
          </label>
          <select
            value={teacherType}
            onChange={(e) => setTeacherType(e.target.value)}
            className="w-full bg-white border border-[#E0E6DC] rounded-full px-4 py-2 text-xs font-medium text-[#2D312A] focus:outline-none focus:ring-2 focus:ring-[#7A8B74]"
          >
            <option value="초등 담임 교사">초등 담임 선생님</option>
            <option value="중·고등 교과 교사">중·고등 교과 선생님</option>
            <option value="유치원·특수 교사">유치원 · 특수 선생님</option>
            <option value="보건·상담·영양·사서 교사">보건 · 상담 · 영양 · 사서 선생님</option>
            <option value="신규 및 기간제 교사">신규 및 기간제 선생님</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-bold text-[#4A5043] mb-1.5">
            오늘 나의 마음 상태
          </label>
          <select
            value={currentEmotion}
            onChange={(e) => setCurrentEmotion(e.target.value)}
            className="w-full bg-white border border-[#E0E6DC] rounded-full px-4 py-2 text-xs font-medium text-[#2D312A] focus:outline-none focus:ring-2 focus:ring-[#7A8B74]"
          >
            <option value="학부모 상처와 서러움">학부모 민원으로 상처받음</option>
            <option value="무거운 책임감과 피로">과도한 업무와 체력 방전</option>
            <option value="아이들과의 소통 벽">학생 지도 갈등과 자괴감</option>
            <option value="내일 출근의 막막함">일요일/퇴근 후 출근 불안</option>
            <option value="교사로서의 존재 가치 회의">진로 및 휴직 고민</option>
          </select>
        </div>

        <div className="flex items-end">
          <button
            onClick={generateLetter}
            disabled={isLoading}
            className="w-full bg-[#7A8B74] hover:bg-[#657361] disabled:bg-[#D9E0D5] text-white font-medium text-xs py-2.5 px-4 rounded-full transition-all flex items-center justify-center gap-2 cursor-pointer shadow-xs"
          >
            {isLoading ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin text-[#E9EDDE]" />
                <span>편지 쓰는 중...</span>
              </>
            ) : (
              <>
                <Feather className="w-4 h-4 text-[#E9EDDE]" />
                <span>새 위로 편지 받기</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Main Letter Box Paper */}
      <div className="bg-[#FDFBF7] border border-[#F2EDE4] rounded-[36px] p-6 sm:p-10 shadow-sm relative min-h-[380px] flex flex-col justify-between font-serif">
        {/* Paper texture detail line */}
        <div className="border-b border-[#EBE6DE] pb-4 mb-6 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs text-[#6B7066] font-sans font-medium">
            <Mail className="w-4 h-4 text-[#7A8B74]" />
            <span>{letterData?.date || "오늘"}</span>
            <span>•</span>
            <span className="bg-[#F4E8E4] text-[#A67D73] px-2.5 py-0.5 rounded-full text-[11px] font-bold">
              {letterData?.emotionTag}
            </span>
          </div>

          <div className="flex items-center gap-2 font-sans">
            <button
              onClick={handleCopy}
              className="px-3 py-1.5 hover:bg-[#F2F4EF] text-[#4A5043] rounded-full text-xs flex items-center gap-1 transition-colors cursor-pointer border border-[#E0E6DC]"
              title="편지 내용 복사"
            >
              {isCopied ? <Check className="w-3.5 h-3.5 text-[#7A8B74]" /> : <Copy className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{isCopied ? "복사됨" : "복사하기"}</span>
            </button>

            <button
              onClick={handleSaveLetter}
              className="px-3 py-1.5 hover:bg-[#F4E8E4] text-[#A67D73] rounded-full text-xs flex items-center gap-1 transition-colors cursor-pointer border border-[#E8D4CE]"
              title="편지 보관함에 저장"
            >
              <Bookmark className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">보관함에 저장</span>
            </button>
          </div>
        </div>

        {/* Letter Text Content */}
        {isLoading ? (
          <div className="py-20 flex flex-col items-center justify-center gap-3 text-[#6B7066] font-sans">
            <Feather className="w-8 h-8 text-[#7A8B74] animate-bounce" />
            <p className="text-sm font-medium">선생님만을 위한 따스한 정성의 문장을 자아내는 중입니다...</p>
          </div>
        ) : (
          <div className="text-[#2D312A] text-base sm:text-lg leading-relaxed whitespace-pre-wrap font-serif py-2 tracking-wide">
            {letterData?.content}
          </div>
        )}

        {/* Letter Stamp Bottom */}
        <div className="mt-8 pt-4 border-t border-[#EBE6DE] flex items-center justify-between text-xs text-[#6B7066] font-sans">
          <div className="flex items-center gap-1.5">
            <Heart className="w-4 h-4 text-[#C5A298] fill-[#C5A298]/30" />
            <span>선생님의 건강과 마음 평온을 간절히 염원합니다.</span>
          </div>
          <span className="font-bold text-[#4A5043]">마음샘 드림</span>
        </div>
      </div>

      {/* Saved Letters Archive Drawer */}
      {savedLetters.length > 0 && (
        <div className="mt-2 bg-[#F2F4EF] border border-[#E0E6DC] rounded-[28px] p-5">
          <h3 className="text-sm font-bold text-[#2D312A] mb-3 flex items-center gap-2">
            <Bookmark className="w-4 h-4 text-[#7A8B74]" />
            <span>보관한 선생님 위로 편지 ({savedLetters.length}통)</span>
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {savedLetters.map((saved) => (
              <div
                key={saved.id}
                onClick={() => setLetterData(saved)}
                className="bg-white p-4 rounded-[20px] border border-[#EBE6DE] hover:border-[#7A8B74] cursor-pointer transition-all shadow-xs flex flex-col justify-between group relative"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div className="text-[11px] text-[#8C8C8C] mb-1">{saved.date}</div>
                    <button
                      onClick={(e) => handleDeleteSavedLetter(saved.id, e)}
                      className="p-1 text-[#8C8C8C] hover:text-[#A67D73] hover:bg-[#F4E8E4] rounded-full transition-colors cursor-pointer"
                      title="보관함에서 삭제"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="text-xs font-bold text-[#2D312A] line-clamp-1">{saved.title}</div>
                  <div className="text-xs text-[#6B7066] line-clamp-2 mt-1 font-serif">{saved.content}</div>
                </div>
                <div className="mt-2.5 text-[10px] text-[#7A8B74] font-bold">클릭하여 다시 읽기 →</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
