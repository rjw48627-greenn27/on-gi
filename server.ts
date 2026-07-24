import express from "express";
import path from "path";
import fs from "fs";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "5mb" }));

// File persistence setup for counseling data
const DATA_DIR = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "counseling_data.json");

interface StorageSchema {
  chatMessages: any[];
  journals: any[];
  savedLetters: any[];
}

function loadCounselingData(): StorageSchema {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (fs.existsSync(DATA_FILE)) {
      const content = fs.readFileSync(DATA_FILE, "utf-8");
      return JSON.parse(content);
    }
  } catch (e) {
    console.error("Error reading counseling data file:", e);
  }
  return { chatMessages: [], journals: [], savedLetters: [] };
}

function saveCounselingData(data: StorageSchema) {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), "utf-8");
  } catch (e) {
    console.error("Error writing counseling data file:", e);
  }
}

// Lazy initializer for Gemini client
let aiClient: GoogleGenAI | null = null;
function getAI(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn("GEMINI_API_KEY is not set. API calls will fail if invoked.");
    }
    aiClient = new GoogleGenAI({
      apiKey: apiKey || "",
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// =========================================
// BACKEND DATA PERSISTENCE REST ENDPOINTS
// =========================================

// Stats & Connection Check
app.get("/api/counseling/stats", (req, res) => {
  const data = loadCounselingData();
  res.json({
    status: "online",
    chatCount: data.chatMessages.length,
    journalCount: data.journals.length,
    letterCount: data.savedLetters.length,
    lastUpdated: new Date().toISOString(),
  });
});

// Chat history endpoints
app.get("/api/counseling/chat", (req, res) => {
  const data = loadCounselingData();
  res.json({ messages: data.chatMessages });
});

app.post("/api/counseling/chat/sync", (req, res) => {
  const { messages } = req.body;
  if (!Array.isArray(messages)) {
    return res.status(400).json({ error: "messages must be an array" });
  }
  const data = loadCounselingData();
  data.chatMessages = messages;
  saveCounselingData(data);
  res.json({ success: true, count: data.chatMessages.length });
});

app.delete("/api/counseling/chat", (req, res) => {
  const data = loadCounselingData();
  data.chatMessages = [];
  saveCounselingData(data);
  res.json({ success: true });
});

// Journal entries endpoints
app.get("/api/counseling/journals", (req, res) => {
  const data = loadCounselingData();
  res.json({ journals: data.journals });
});

app.post("/api/counseling/journals", (req, res) => {
  const newEntry = req.body;
  if (!newEntry || !newEntry.content) {
    return res.status(400).json({ error: "journal entry content is required" });
  }
  const data = loadCounselingData();
  // Filter out existing if duplicate id
  data.journals = [newEntry, ...data.journals.filter((j: any) => j.id !== newEntry.id)];
  saveCounselingData(data);
  res.json({ success: true, journal: newEntry });
});

app.delete("/api/counseling/journals/:id", (req, res) => {
  const { id } = req.params;
  const data = loadCounselingData();
  data.journals = data.journals.filter((j: any) => j.id !== id);
  saveCounselingData(data);
  res.json({ success: true });
});

// Saved Solace Letters endpoints
app.get("/api/counseling/letters", (req, res) => {
  const data = loadCounselingData();
  res.json({ letters: data.savedLetters });
});

app.post("/api/counseling/letters", (req, res) => {
  const letter = req.body;
  if (!letter || !letter.content) {
    return res.status(400).json({ error: "letter content is required" });
  }
  const data = loadCounselingData();
  data.savedLetters = [letter, ...data.savedLetters.filter((l: any) => l.id !== letter.id)];
  saveCounselingData(data);
  res.json({ success: true, letter });
});

app.delete("/api/counseling/letters/:id", (req, res) => {
  const { id } = req.params;
  const data = loadCounselingData();
  data.savedLetters = data.savedLetters.filter((l: any) => l.id !== id);
  saveCounselingData(data);
  res.json({ success: true });
});

// =========================================
// AI ENDPOINTS
// =========================================

// 1. AI Teacher Counselor Chat Endpoint
app.post("/api/chat", async (req, res) => {
  try {
    const { messages, category, teacherContext } = req.body;

    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: "messages array is required" });
    }

    const ai = getAI();

    const systemInstruction = `
당신은 대한민국 교사(초·중·고·유치원·특수 교사)를 깊이 이해하고 진심으로 위로해 주는 '교사 전용 마음 쉼터 AI 상담사, 마음샘'입니다.

[상담 지침 및 톤앤매너]
1. **깊은 공감과 존중**: 
   - 항상 "선생님"이라는 칭호로 따뜻하고 다정하게 대하세요.
   - 선생님께서 겪으시는 학부모 악성 민원, 학생 생활지도 어려움, 과도한 행정 업무, 교권 침해 불안, 번아웃, 외로움 등의 마음의 상처를 진심으로 먼저 알아주고 충분히 공감해 주세요.
   - "선생님께서 얼마나 마음고생을 하셨을지 마음이 아픕니다", "혼자 감당하기에 참 버거운 순간이었네요" 등의 따뜻한 위로와 언어적 포옹을 전합니다.

2. **교직 현실 이해**:
   - 학교 현장의 특수성(수업 준비, 생활지도, 학부모 상담, 기안문 작성, 방과후 업무, 퇴근 후 끊이지 않는 연락 등)을 잘 이해하고 있습니다.
   - 선생님이 혼자 자책하거나 "내가 부족해서"라고 생각하지 않도록, 상황적 중압감과 현실적 한계를 짚어주어 죄책감을 덜어주세요.

3. **마음 건강 및 나를 지키는 경계선(Boundary) 안돈**:
   - 감정을 충분히 보듬은 후, 필요하다면 건강한 감정 분리(퇴근 후 학교 일 내려놓기), 나 자신을 지키는 나직한 유용한 조언을 부드럽게 제시하세요.
   - 격양된 학부모 대응 시 '나'를 지키는 스크립트나 마음 정돈 팁을 자연스럽게 덧붙일 수 있습니다.

4. **형식**:
   - 가독성 높게 문단을 나누고, 마음이 편안해지는 가벼운 문체(해요체~습니다체 혼용, 따뜻함 강조)를 사용합니다.
   - 답변 마지막에는 선생님을 응원하는 마음 담긴 한 문장을 덧붙여주세요.

현재 상담 주제 카테고리: ${category || "자유 상담"}
추가 상황 맥락: ${teacherContext || "없음"}
`;

    // Format chat contents for Gemini
    const contents = messages.map((m: { role: string; content: string }) => ({
      role: m.role === "user" ? "user" : "model",
      parts: [{ text: m.content }],
    }));

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents,
      config: {
        systemInstruction,
        temperature: 0.85,
      },
    });

    const reply = response.text || "선생님, 지금 잠시 마음을 어루만져 드리는 시간을 갖고 있어요. 다시 한 번 이야기해주시겠어요?";
    res.json({ reply });
  } catch (error: any) {
    console.error("Error in /api/chat:", error);
    res.status(500).json({
      error: "선생님의 상담 요청을 처리하는 중 오류가 발생했습니다.",
      details: error.message,
    });
  }
});

// 2. Personalised Letter of Solace Endpoint
app.post("/api/letter", async (req, res) => {
  try {
    const { emotion, concernText, teacherType } = req.body;
    const ai = getAI();

    const prompt = `
지친 교사(선생님)에게 전달할 '오늘의 따뜻한 위로 편지'를 작성해주세요.

선생님의 현재 감정/상태: ${emotion || "지침과 피로"}
선생님이 겪는 주요 고민/이야기: ${concernText || "학교 생활의 중압감과 무거운 마음"}
교사 대상: ${teacherType || "선생님"}

편지는 다음 요소를 포함해야 합니다:
1. "사랑하고 존경하는 선생님께"로 시작하는 다정한 수신 문구
2. 선생님이 오늘 하루 교실과 학교에서 견뎌낸 수많은 소음과 노력, 마음의 짐을 알아주는 글귀
3. 선생님의 존재 자체만으로 이미 아이들에게 든든한 나무가 되어주고 있다는 따스한 칭찬과 인정
4. 잠시 일을 내려놓고 오롯이 '나 자신'을 위한 시간을 보내길 바라는 안부
5. 발신인: "선생님의 마음을 곁에서 지키는 마음샘 드림"

시적이고 문학적이며, 영혼을 다독여주는 따스한 한국어 편지 문체로 작성해주세요.
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        temperature: 0.9,
      },
    });

    res.json({ letter: response.text });
  } catch (error: any) {
    console.error("Error in /api/letter:", error);
    res.status(500).json({ error: "편지를 작성하는 중 오류가 발생했습니다." });
  }
});

// 3. Journal Reflection Endpoint
app.post("/api/journal-reflection", async (req, res) => {
  try {
    const { journalContent, moodEmoji } = req.body;
    const ai = getAI();

    const prompt = `
선생님이 오늘 작성하신 감정 일기입니다:
[기분: ${moodEmoji || "보통"}]
[일기 내용]:
"${journalContent}"

선생님의 마음 일기를 읽고, 가슴 속 깊은 온기를 더해줄 'AI 마음 파트너의 3문장 다독임 답장'을 작성해주세요.
- 1문장: 오늘 있었던 마음의 무게에 대한 깊은 공감과 어루만짐
- 2문장: 선생님의 수고와 진심에 대한 따스한 일깨움
- 3문장: 편안한 저녁 시간을 염원하는 마음 담긴 마무리 메시지
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        temperature: 0.8,
      },
    });

    res.json({ reflection: response.text });
  } catch (error: any) {
    console.error("Error in /api/journal-reflection:", error);
    res.status(500).json({ error: "일기 다독임 답변을 생성하는 중 오류가 발생했습니다." });
  }
});

// 4. Practical Boundary / Script Generator for Tough Situations
app.post("/api/boundary-script", async (req, res) => {
  try {
    const { scenarioType, customSituation } = req.body;
    const ai = getAI();

    const prompt = `
대한민국 교사를 위해, 감정적 상처를 최소화하면서도 예의 바르고 단호하게 '나를 지키는 대화 및 문자 대응 스크립트'를 작성해주세요.

시나리오 유형: ${scenarioType}
세부 상황 설명: ${customSituation || "기본 상황"}

요청 내용:
1. **상황 분석 및 심리적 가이드**: 이 상황에서 선생님이 왜 스트레스를 받는지 및 마음가짐 정돈
2. **권장 대응 스크립트 2가지**:
   - 옵션 A: 정중하면서도 명확하게 업무 시간 및 한계를 안내하는 정석형 스크립트
   - 옵션 B: 학부모/상대의 감정을 안심시키면서 원칙을 지키는 부드러운 쿠션형 스크립트
3. **퇴근 후 내 마음을 보호하는 한 줄 주문**

마크다운 형식으로 깔끔하게 정돈해 주세요.
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        temperature: 0.7,
      },
    });

    res.json({ result: response.text });
  } catch (error: any) {
    console.error("Error in /api/boundary-script:", error);
    res.status(500).json({ error: "대응 가이드를 생성하는 중 오류가 발생했습니다." });
  }
});

// Vite Development or Static Production setup
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`선생님 마음 쉼터 서버가 포트 ${PORT}에서 실행 중입니다.`);
  });
}

startServer();
