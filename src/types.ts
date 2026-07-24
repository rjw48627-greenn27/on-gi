export type TabType = "chat" | "letter" | "journal" | "boundary" | "breathing";

export type CounselCategory = 
  | "학부모 민원 및 소통 갈등"
  | "행정 업무 및 수업 준비 번아웃"
  | "학생 생활지도 및 관계 스트레스"
  | "교직 회의감 및 진로/휴직 고민"
  | "자유 감정 털어놓기";

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  category?: CounselCategory;
}

export interface JournalEntry {
  id: string;
  date: string;
  moodEmoji: string;
  moodLabel: string;
  moodScore: number; // 1 to 5
  content: string;
  aiReflection?: string;
  tags: string[];
}

export interface SolaceLetterData {
  id: string;
  date: string;
  title: string;
  content: string;
  emotionTag: string;
  isSaved?: boolean;
}

export interface ScenarioScript {
  id: string;
  title: string;
  category: string;
  description: string;
  situation: string;
  scriptNormal: string;
  scriptCushion: string;
  mindsetTip: string;
}
