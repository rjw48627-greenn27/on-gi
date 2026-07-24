import React, { useMemo } from "react";
import { JournalEntry } from "../types";
import { INITIAL_MOOD_OPTIONS } from "../data/presetData";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { TrendingUp, Calendar, Heart, Sparkles, Smile, Info } from "lucide-react";

interface EmotionTrendChartProps {
  journals: JournalEntry[];
}

export const EmotionTrendChart: React.FC<EmotionTrendChartProps> = ({ journals }) => {
  // Generate date array for the last 7 days (including today)
  const chartData = useMemo(() => {
    const today = new Date();
    const days = [];

    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(today.getDate() - i);

      const month = d.getMonth() + 1;
      const date = d.getDate();
      const dateStrKey = `${d.getFullYear()}.${month}.${date}`;
      const displayLabel = `${month}/${date}`;
      const dayName = ["일", "월", "화", "수", "목", "금", "토"][d.getDay()];

      // Find journals corresponding to this date
      // Matching formats like "2026년 7월 23일 목" or matching YYYY/MM/DD
      const matched = journals.filter((j) => {
        if (!j.date) return false;
        // Check if journal date contains month and date numbers
        const matchMonthDay = j.date.includes(`${month}월 ${date}일`);
        const matchNumeric = j.date.includes(`${d.getFullYear()}.${month}.${date}`) || j.date.includes(`${month}/${date}`);
        return matchMonthDay || matchNumeric;
      });

      let score = 3; // default neutral
      let emoji = "🌥️";
      let label = "기록 없음";
      let hasEntry = false;
      let count = 0;
      let snippet = "";

      if (matched.length > 0) {
        hasEntry = true;
        count = matched.length;
        const totalScore = matched.reduce((acc, curr) => acc + (curr.moodScore || 3), 0);
        score = Number((totalScore / matched.length).toFixed(1));
        
        // Find nearest mood option for emoji
        const rounded = Math.min(5, Math.max(1, Math.round(score)));
        const moodOpt = INITIAL_MOOD_OPTIONS.find((m) => m.score === rounded) || INITIAL_MOOD_OPTIONS[2];
        emoji = moodOpt.emoji;
        label = moodOpt.label;
        snippet = matched[0].content.slice(0, 45) + (matched[0].content.length > 45 ? "..." : "");
      }

      days.push({
        fullDate: `${month}월 ${date}일(${dayName})`,
        displayLabel: `${displayLabel}(${dayName})`,
        score,
        emoji,
        label,
        hasEntry,
        count,
        snippet,
      });
    }

    return days;
  }, [journals]);

  // Statistics summary
  const stats = useMemo(() => {
    const entriesWithScore = chartData.filter((d) => d.hasEntry);
    if (entriesWithScore.length === 0) {
      return {
        avgScore: "3.0",
        recordedDays: 0,
        dominantMood: "기록 대기 중",
        dominantEmoji: "🌱",
        trendStatus: "오늘 첫 일기를 작성해보세요!",
      };
    }

    const total = entriesWithScore.reduce((sum, d) => sum + d.score, 0);
    const avg = (total / entriesWithScore.length).toFixed(1);
    const avgNum = parseFloat(avg);

    const rounded = Math.min(5, Math.max(1, Math.round(avgNum)));
    const moodOpt = INITIAL_MOOD_OPTIONS.find((m) => m.score === rounded) || INITIAL_MOOD_OPTIONS[2];

    let trendMsg = "안정적인 정서 흐름 유지 중";
    if (avgNum >= 4.0) {
      trendMsg = "마음의 보람과 평온이 높은 주간 🌿";
    } else if (avgNum <= 2.2) {
      trendMsg = "피로와 무거운 짐이 누적된 시기 🫂";
    }

    return {
      avgScore: avg,
      recordedDays: entriesWithScore.length,
      dominantMood: moodOpt.label,
      dominantEmoji: moodOpt.emoji,
      trendStatus: trendMsg,
    };
  }, [chartData]);

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-[#FDFBF7] border border-[#EBE6DE] p-3 rounded-[18px] shadow-md text-xs text-[#2D312A] max-w-xs font-sans">
          <div className="flex items-center justify-between border-b border-[#EBE6DE] pb-1.5 mb-2">
            <span className="font-bold text-[#4A5043] flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-[#7A8B74]" />
              {data.fullDate}
            </span>
            <span className="text-base">{data.emoji}</span>
          </div>

          <div className="flex items-center justify-between mb-1">
            <span className="text-[#6B7066]">마음 온도:</span>
            <span className="font-bold text-[#7A8B74]">
              {data.score}점 <span className="text-[10px] text-[#8C8C8C]">({data.label})</span>
            </span>
          </div>

          {data.hasEntry ? (
            <p className="text-[11px] text-[#4A5043] bg-white border border-[#EBE6DE] p-2 rounded-xl mt-1 font-serif line-clamp-2">
              "{data.snippet}"
            </p>
          ) : (
            <p className="text-[10px] text-[#8C8C8C] italic mt-1">이 날은 일기 기록이 없습니다.</p>
          )}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-white border border-[#EBE6DE] rounded-[32px] p-5 sm:p-6 shadow-xs flex flex-col gap-4">
      {/* Chart Title & Summary Pill */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#F2EDE4] pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-[#7A8B74] text-white flex items-center justify-center shadow-xs shrink-0">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-serif italic text-[#2D312A] font-bold">최근 7일간 마음 온도 변화</h3>
              <span className="bg-[#F2F4EF] text-[#4A5043] border border-[#E0E6DC] text-[10px] font-bold px-2.5 py-0.5 rounded-full">
                7 Days Trend
              </span>
            </div>
            <p className="text-xs text-[#6B7066] mt-0.5">
              지속적인 마음 관리를 위해 선생님의 정서 흐름을 시각적으로 모니터링합니다.
            </p>
          </div>
        </div>

        {/* Quick KPI Badges */}
        <div className="flex items-center gap-2 shrink-0 self-start sm:self-auto text-xs">
          <div className="bg-[#F9F7F2] border border-[#EBE6DE] rounded-2xl px-3.5 py-2 flex items-center gap-2">
            <span className="text-xl">{stats.dominantEmoji}</span>
            <div>
              <div className="text-[10px] text-[#8C8C8C]">7일 평균 온도</div>
              <div className="font-bold text-[#2D312A] text-xs">
                {stats.avgScore} <span className="text-[10px] text-[#7A8B74]">/ 5.0</span>
              </div>
            </div>
          </div>

          <div className="bg-[#F2F4EF] border border-[#E0E6DC] rounded-2xl px-3.5 py-2 hidden md:flex items-center gap-2">
            <Smile className="w-4 h-4 text-[#7A8B74]" />
            <div>
              <div className="text-[10px] text-[#8C8C8C]">기록 횟수</div>
              <div className="font-bold text-[#4A5043] text-xs">{stats.recordedDays}일 작성됨</div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Chart Graphic */}
      <div className="w-full h-52 sm:h-60 pt-2">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="emotionGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#7A8B74" stopOpacity={0.4} />
                <stop offset="95%" stopColor="#7A8B74" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F2EDE4" />
            <XAxis
              dataKey="displayLabel"
              tickLine={false}
              axisLine={{ stroke: "#EBE6DE" }}
              tick={{ fill: "#6B7066", fontSize: 11 }}
            />
            <YAxis
              domain={[1, 5]}
              ticks={[1, 2, 3, 4, 5]}
              tickFormatter={(val) => {
                if (val === 1) return "🌧️ 1";
                if (val === 2) return "🌪️ 2";
                if (val === 3) return "🌥️ 3";
                if (val === 4) return "🌤️ 4";
                if (val === 5) return "🌿 5";
                return val;
              }}
              tickLine={false}
              axisLine={false}
              tick={{ fill: "#8C8C8C", fontSize: 10 }}
            />
            <Tooltip content={<CustomTooltip />} />
            <Area
              type="monotone"
              dataKey="score"
              stroke="#7A8B74"
              strokeWidth={2.5}
              fillOpacity={1}
              fill="url(#emotionGradient)"
              activeDot={{ r: 6, fill: "#7A8B74", stroke: "#FDFBF7", strokeWidth: 2 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Insight Banner Footer */}
      <div className="bg-[#F9F7F2] border border-[#EBE6DE] rounded-[20px] p-3 sm:px-4 sm:py-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-[#4A5043]">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-[#A67D73] shrink-0" />
          <span className="font-semibold text-[#2D312A]">주간 정서 분석:</span>
          <span className="text-[#6B7066]">{stats.trendStatus}</span>
        </div>

        <div className="text-[11px] text-[#8C8C8C] flex items-center gap-1 shrink-0">
          <Info className="w-3.5 h-3.5 text-[#7A8B74]" />
          <span>매일 일기를 남기면 차트에 정밀하게 반영됩니다</span>
        </div>
      </div>
    </div>
  );
};
