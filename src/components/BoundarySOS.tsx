import React, { useState } from "react";
import { PRESET_SCENARIOS } from "../data/presetData";
import { ShieldAlert, Copy, Check, Sparkles, RefreshCw, Lock, HelpCircle, FileText } from "lucide-react";

export const BoundarySOS: React.FC = () => {
  const [selectedScenarioId, setSelectedScenarioId] = useState(PRESET_SCENARIOS[0].id);
  const [copiedScript, setCopiedScript] = useState<string | null>(null);

  const [customSituationText, setCustomSituationText] = useState("");
  const [customResult, setCustomResult] = useState<string | null>(null);
  const [isLoadingCustom, setIsLoadingCustom] = useState(false);

  const selectedScenario = PRESET_SCENARIOS.find((s) => s.id === selectedScenarioId) || PRESET_SCENARIOS[0];

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedScript(label);
    setTimeout(() => setCopiedScript(null), 2000);
  };

  const handleGenerateCustomBoundary = async () => {
    if (!customSituationText.trim()) return;
    setIsLoadingCustom(true);
    try {
      const res = await fetch("/api/boundary-script", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          scenarioType: "맞춤 교권 및 감정 경계 설정",
          customSituation: customSituationText,
        }),
      });

      if (!res.ok) throw new Error("가이드 생성 실패");
      const data = await res.json();
      setCustomResult(data.result);
    } catch (err) {
      console.error(err);
      setCustomResult("선생님, 지금 잠시 가이드 작성이 지연되었습니다. 기본 시나리오 템플릿을 먼저 참고해주세요.");
    } finally {
      setIsLoadingCustom(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6 flex flex-col gap-6">
      {/* Top Banner */}
      <div className="bg-[#4A5043] text-[#FDFBF7] rounded-[36px] p-6 sm:p-8 shadow-sm relative overflow-hidden">
        <div className="absolute top-[-20px] right-[-20px] w-64 h-64 bg-[#7A8B74] rounded-full blur-[80px] opacity-40 pointer-events-none" />
        <div className="flex items-center gap-3.5 relative z-10">
          <div className="p-3 rounded-full bg-[#7A8B74] text-white">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-serif italic text-white font-normal tracking-tight">
              나를 지키는 마음 방어 SOS 스크립트
            </h2>
            <p className="text-xs sm:text-sm text-[#E9EDDE] font-light mt-0.5">
              학부모 민원, 과도한 요구, 악성 발언 앞에서도 상처받지 않고 나를 지키는 명확하고 품격 있는 소통 가이드
            </p>
          </div>
        </div>
      </div>

      {/* Preset Scenario Selector Tabs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
        {PRESET_SCENARIOS.map((sc) => {
          const isSelected = sc.id === selectedScenarioId;
          return (
            <button
              key={sc.id}
              onClick={() => setSelectedScenarioId(sc.id)}
              className={`p-4 rounded-[20px] border text-left transition-all cursor-pointer flex flex-col justify-between ${
                isSelected
                  ? "bg-[#7A8B74] text-white border-[#657361] shadow-xs font-bold"
                  : "bg-white border-[#EBE6DE] text-[#6B7066] hover:bg-[#E9EDDE]"
              }`}
            >
              <div>
                <span className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold mb-2 inline-block ${
                  isSelected ? "bg-white/20 text-white" : "bg-[#F2F4EF] text-[#6B7066]"
                }`}>
                  {sc.category}
                </span>
                <h4 className="text-xs font-bold leading-snug line-clamp-2">{sc.title}</h4>
              </div>
              <p className={`text-[11px] mt-2 line-clamp-2 ${isSelected ? "text-[#E9EDDE]" : "text-[#8C8C8C]"}`}>
                {sc.description}
              </p>
            </button>
          );
        })}
      </div>

      {/* Selected Scenario Display */}
      <div className="bg-[#FDFBF7] border border-[#EBE6DE] rounded-[32px] p-6 shadow-xs flex flex-col gap-5">
        <div className="border-b border-[#EBE6DE] pb-4">
          <div className="flex items-center gap-2 text-xs text-[#7A8B74] font-bold mb-1.5">
            <HelpCircle className="w-4 h-4" />
            <span>상황 요약</span>
          </div>
          <p className="text-sm font-semibold text-[#2D312A] bg-white p-4 rounded-[20px] border border-[#EBE6DE]">
            "{selectedScenario.situation}"
          </p>
        </div>

        {/* Script Option A: Normal / Clear */}
        <div className="bg-white border border-[#EBE6DE] rounded-[24px] p-5 shadow-xs">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-[#4A5043] bg-[#E9EDDE] px-3 py-1 rounded-full">
              옵션 A: 정석형 스크립트 (명확하고 예의 바른 단호함)
            </span>
            <button
              onClick={() => handleCopy(selectedScenario.scriptNormal, "normal")}
              className="px-3 py-1 bg-[#F2F4EF] hover:bg-[#E9EDDE] text-[#4A5043] text-xs font-semibold rounded-full flex items-center gap-1 transition-colors cursor-pointer border border-[#E0E6DC]"
            >
              {copiedScript === "normal" ? <Check className="w-3.5 h-3.5 text-[#7A8B74]" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedScript === "normal" ? "복사완료" : "문구 복사"}</span>
            </button>
          </div>
          <p className="text-xs sm:text-sm text-[#2D312A] leading-relaxed font-sans bg-[#FDFBF7] p-4 rounded-[18px] border border-[#EBE6DE] whitespace-pre-wrap">
            {selectedScenario.scriptNormal}
          </p>
        </div>

        {/* Script Option B: Cushion / Empathetic */}
        <div className="bg-white border border-[#EBE6DE] rounded-[24px] p-5 shadow-xs">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-[#A67D73] bg-[#F4E8E4] px-3 py-1 rounded-full">
              옵션 B: 쿠션형 스크립트 (상대 감정 안심 + 부드러운 유연성)
            </span>
            <button
              onClick={() => handleCopy(selectedScenario.scriptCushion, "cushion")}
              className="px-3 py-1 bg-[#F2F4EF] hover:bg-[#E9EDDE] text-[#4A5043] text-xs font-semibold rounded-full flex items-center gap-1 transition-colors cursor-pointer border border-[#E0E6DC]"
            >
              {copiedScript === "cushion" ? <Check className="w-3.5 h-3.5 text-[#7A8B74]" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedScript === "cushion" ? "복사완료" : "문구 복사"}</span>
            </button>
          </div>
          <p className="text-xs sm:text-sm text-[#2D312A] leading-relaxed font-sans bg-[#FDFBF7] p-4 rounded-[18px] border border-[#EBE6DE] whitespace-pre-wrap">
            {selectedScenario.scriptCushion}
          </p>
        </div>

        {/* Mindset Tip */}
        <div className="p-4 bg-[#F2F4EF] border border-[#E0E6DC] rounded-[24px] text-xs text-[#2D312A] font-medium flex items-start gap-2.5">
          <Lock className="w-4 h-4 text-[#7A8B74] shrink-0 mt-0.5" />
          <div>
            <strong className="block text-[#4A5043] font-bold mb-0.5">선생님을 위한 셀프 케어 처방:</strong>
            {selectedScenario.mindsetTip}
          </div>
        </div>
      </div>

      {/* AI Custom Situation Script Generator */}
      <div className="bg-white border border-[#EBE6DE] rounded-[32px] p-6 shadow-xs flex flex-col gap-4">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-[#7A8B74]" />
          <h3 className="text-base font-serif italic text-[#2D312A]">
            나만의 맞춤 대응 가이드 생성기
          </h3>
        </div>
        <p className="text-xs text-[#6B7066]">
          현재 겪고 계신 난감하거나 상처받은 특정 소통 상황을 적어주시면, AI가 맞춤형 스크립트를 작성해 드립니다.
        </p>

        <textarea
          value={customSituationText}
          onChange={(e) => setCustomSituationText(e.target.value)}
          placeholder="예: 학부모님이 아이의 성적표를 보고 선생님이 평가기준을 자의적으로 적용했다고 화를 내며 전화를 걸어왔습니다..."
          rows={3}
          className="w-full bg-[#FDFBF7] border border-[#EBE6DE] rounded-[24px] p-4 text-xs text-[#2D312A] focus:outline-none focus:ring-2 focus:ring-[#7A8B74] resize-none font-sans"
        />

        <button
          onClick={handleGenerateCustomBoundary}
          disabled={!customSituationText.trim() || isLoadingCustom}
          className="py-3 px-5 bg-[#7A8B74] hover:bg-[#657361] disabled:bg-[#D9E0D5] text-white font-medium text-xs rounded-full transition-all cursor-pointer flex items-center justify-center gap-2 shadow-xs"
        >
          {isLoadingCustom ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin text-[#E9EDDE]" />
              <span>맞춤 스크립트 작성 중...</span>
            </>
          ) : (
            <>
              <FileText className="w-4 h-4" />
              <span>맞춤 대응 스크립트 만들기</span>
            </>
          )}
        </button>

        {customResult && (
          <div className="mt-2 p-5 bg-[#F9F7F2] border border-[#EBE6DE] rounded-[24px] text-xs text-[#2D312A] whitespace-pre-wrap leading-relaxed font-sans">
            {customResult}
          </div>
        )}
      </div>
    </div>
  );
};
