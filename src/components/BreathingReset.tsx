import React, { useState, useEffect, useRef } from "react";
import { TEACHER_AFFIRMATIONS } from "../data/presetData";
import { Wind, Play, Pause, RotateCcw, Volume2, VolumeX, Sparkles, CheckCircle2, Moon, Sun } from "lucide-react";

export const BreathingReset: React.FC = () => {
  const [isRunning, setIsRunning] = useState(false);
  const [phase, setPhase] = useState<"Inhale" | "Hold1" | "Exhale" | "Hold2">("Inhale");
  const [secondsLeft, setSecondsLeft] = useState(4);
  const [completedCycles, setCompletedCycles] = useState(0);

  const [isOffTheClock, setIsOffTheClock] = useState(false);

  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const oscillatorRef = useRef<OscillatorNode | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);

  const [affirmation, setAffirmation] = useState(TEACHER_AFFIRMATIONS[0]);

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;

    if (isRunning) {
      interval = setInterval(() => {
        setSecondsLeft((prev) => {
          if (prev > 1) return prev - 1;

          if (phase === "Inhale") {
            setPhase("Hold1");
            return 4;
          } else if (phase === "Hold1") {
            setPhase("Exhale");
            return 4;
          } else if (phase === "Exhale") {
            setPhase("Hold2");
            return 4;
          } else {
            setPhase("Inhale");
            setCompletedCycles((c) => c + 1);
            return 4;
          }
        });
      }, 1000);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isRunning, phase]);

  const handleToggleBreathing = () => {
    setIsRunning(!isRunning);
  };

  const handleResetBreathing = () => {
    setIsRunning(false);
    setPhase("Inhale");
    setSecondsLeft(4);
    setCompletedCycles(0);
  };

  const getPhasePrompt = () => {
    switch (phase) {
      case "Inhale":
        return "숨을 깊고 천천히 마십니다 (4초)";
      case "Hold1":
        return "마음을 가만히 멈춥니다 (4초)";
      case "Exhale":
        return "교실의 모든 무거운 짐을 길게 뱉어냅니다 (4초)";
      case "Hold2":
        return "고요함 속에 편안히 머뭅니다 (4초)";
    }
  };

  const getCircleScale = () => {
    switch (phase) {
      case "Inhale":
        return "scale-125 bg-[#E9EDDE] border-[#7A8B74]";
      case "Hold1":
        return "scale-125 bg-[#E0E6DC] border-[#657361]";
      case "Exhale":
        return "scale-90 bg-[#F4E8E4] border-[#C5A298]";
      case "Hold2":
        return "scale-90 bg-[#F2F4EF] border-[#E0E6DC]";
    }
  };

  const toggleAmbientAudio = () => {
    if (isAudioPlaying) {
      if (gainNodeRef.current) {
        gainNodeRef.current.gain.setTargetAtTime(0, audioCtxRef.current?.currentTime || 0, 0.1);
      }
      setTimeout(() => {
        audioCtxRef.current?.suspend();
        setIsAudioPlaying(false);
      }, 200);
    } else {
      if (!audioCtxRef.current) {
        const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
        audioCtxRef.current = new AudioCtx();
      }

      if (audioCtxRef.current.state === "suspended") {
        audioCtxRef.current.resume();
      }

      const ctx = audioCtxRef.current;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(174, ctx.currentTime);

      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(300, ctx.currentTime);

      gain.gain.setValueAtTime(0.01, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.08, ctx.currentTime + 2);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      oscillatorRef.current = osc;
      gainNodeRef.current = gain;

      setIsAudioPlaying(true);
    }
  };

  const nextAffirmation = () => {
    const nextIdx = Math.floor(Math.random() * TEACHER_AFFIRMATIONS.length);
    setAffirmation(TEACHER_AFFIRMATIONS[nextIdx]);
  };

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6 flex flex-col gap-6">
      {/* Off-the-clock Leave School Ritual Switch */}
      <div className={`p-6 sm:p-8 rounded-[36px] border transition-all shadow-xs flex flex-col sm:flex-row items-center justify-between gap-6 ${
        isOffTheClock
          ? "bg-[#4A5043] text-white border-[#7A8B74]"
          : "bg-[#2D312A] text-[#FDFBF7] border-[#4A5043]"
      }`}>
        <div className="flex items-center gap-4">
          <div className={`w-14 h-14 rounded-full flex items-center justify-center shrink-0 shadow-xs ${
            isOffTheClock ? "bg-[#7A8B74] text-white" : "bg-[#4A5043] text-[#E9EDDE]"
          }`}>
            {isOffTheClock ? <Moon className="w-7 h-7" /> : <Sun className="w-7 h-7" />}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider px-3 py-0.5 rounded-full bg-white/10 text-white">
                의식적 교문 스위치
              </span>
              {isOffTheClock && (
                <span className="text-xs bg-[#7A8B74] text-white font-bold px-3 py-0.5 rounded-full flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" /> 퇴근 모드 ON
                </span>
              )}
            </div>
            <h2 className="text-xl sm:text-2xl font-serif italic font-normal mt-1 text-white">
              {isOffTheClock ? "선생님, 이제 온전히 '나의 시간'입니다." : "퇴근 교문 스위치를 켜주세요"}
            </h2>
            <p className="text-xs sm:text-sm text-[#E9EDDE] mt-1 max-w-lg font-light">
              {isOffTheClock
                ? "학교에서 일어난 모든 걱정, 민원, 기안은 교문 밖에 두고 왔습니다. 오늘 저녁은 나 자신만을 위하세요."
                : "퇴근길 교문을 나설 때 스위치를 눌러 학교 일과의 연결고리를 끊는 심리적 선언을 해보세요."}
            </p>
          </div>
        </div>

        <button
          onClick={() => setIsOffTheClock(!isOffTheClock)}
          className={`px-6 py-3.5 rounded-full font-medium text-xs sm:text-sm transition-all cursor-pointer shadow-xs flex items-center gap-2 whitespace-nowrap ${
            isOffTheClock
              ? "bg-[#E9EDDE] hover:bg-[#D5DDD0] text-[#2D312A] font-bold"
              : "bg-[#7A8B74] hover:bg-[#657361] text-white"
          }`}
        >
          <span>{isOffTheClock ? "내일 아침까지 학교 일 내려놓기 완료" : "퇴근 교문 스위치 켜기"}</span>
        </button>
      </div>

      {/* Box Breathing Circle Section */}
      <div className="bg-white border border-[#EBE6DE] rounded-[36px] p-6 sm:p-10 shadow-xs flex flex-col items-center justify-center text-center relative overflow-hidden">
        <div className="flex items-center justify-between w-full mb-6">
          <div className="flex items-center gap-2">
            <Wind className="w-5 h-5 text-[#7A8B74]" />
            <h3 className="text-base font-serif italic text-[#2D312A]">5분 박스 브리딩 (Box Breathing)</h3>
          </div>

          <button
            onClick={toggleAmbientAudio}
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium flex items-center gap-1.5 transition-all cursor-pointer border ${
              isAudioPlaying
                ? "bg-[#E9EDDE] text-[#2D312A] border-[#7A8B74]"
                : "bg-[#F2F4EF] border-[#E0E6DC] text-[#6B7066] hover:bg-[#E9EDDE]"
            }`}
          >
            {isAudioPlaying ? <Volume2 className="w-4 h-4 text-[#7A8B74]" /> : <VolumeX className="w-4 h-4" />}
            <span>{isAudioPlaying ? "힐링 사운드 켜짐 (174Hz)" : "힐링 사운드 듣기"}</span>
          </button>
        </div>

        {/* Breathing Animated Visual Circle */}
        <div className="relative my-8 w-64 h-64 flex items-center justify-center">
          <div className="absolute inset-0 rounded-full border border-[#7A8B74]/30 animate-ping opacity-25" />
          <div className="absolute inset-4 rounded-full border-2 border-[#E9EDDE]" />

          {/* Core Animated Breathing Circle */}
          <div
            className={`w-44 h-44 rounded-full border-4 flex flex-col items-center justify-center transition-all duration-1000 ease-in-out shadow-xs ${getCircleScale()}`}
          >
            <span className="text-4xl font-extrabold text-[#2D312A] font-mono">{secondsLeft}</span>
            <span className="text-xs font-bold text-[#4A5043] mt-1 uppercase tracking-widest">{phase}</span>
          </div>
        </div>

        {/* Phase Prompt Message */}
        <p className="text-sm font-bold text-[#2D312A] font-serif my-2 h-6">{getPhasePrompt()}</p>
        <p className="text-xs text-[#8C8C8C] mb-6">완료한 호흡 사이클: {completedCycles}회</p>

        {/* Controls */}
        <div className="flex items-center gap-3">
          <button
            onClick={handleToggleBreathing}
            className="px-6 py-3 rounded-full font-medium text-xs sm:text-sm text-white bg-[#7A8B74] hover:bg-[#657361] shadow-xs transition-all flex items-center gap-2 cursor-pointer"
          >
            {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            <span>{isRunning ? "호흡 일시정지" : "호흡 시작하기"}</span>
          </button>

          <button
            onClick={handleResetBreathing}
            className="p-3 bg-[#F2F4EF] hover:bg-[#E9EDDE] text-[#4A5043] rounded-full transition-colors cursor-pointer border border-[#E0E6DC]"
            title="초기화"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Teacher Heart Affirmation Card */}
      <div className="bg-[#F9F7F2] border border-[#EBE6DE] rounded-[32px] p-6 shadow-xs flex flex-col items-center text-center gap-3">
        <div className="flex items-center gap-2 text-xs font-bold text-[#A67D73]">
          <Sparkles className="w-4 h-4 text-[#A67D73]" />
          <span>오늘의 마음 다독임 문장</span>
        </div>

        <p className="text-sm sm:text-base font-serif italic text-[#2D312A] max-w-xl leading-relaxed py-2">
          "{affirmation}"
        </p>

        <button
          onClick={nextAffirmation}
          className="text-xs text-[#7A8B74] hover:text-[#4A5043] font-bold underline cursor-pointer"
        >
          다른 문구 보기 →
        </button>
      </div>
    </div>
  );
};
