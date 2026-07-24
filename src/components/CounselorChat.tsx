import React, { useState, useRef, useEffect } from "react";
import { ChatMessage, CounselCategory } from "../types";
import { COUNSEL_CATEGORIES } from "../data/presetData";
import { Send, Bot, User, Heart, Sparkles, RefreshCw, Bookmark, BookmarkCheck, Volume2, VolumeX, ShieldCheck, History } from "lucide-react";
import { ChatHistorySidebar } from "./ChatHistorySidebar";

export const CounselorChat: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<CounselCategory>("학부모 민원 및 소통 갈등");
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "init-1",
      role: "assistant",
      content: `선생님, 참 고생 많으셨습니다.\n\n학교 문을 나서서까지 무거운 마음의 짐을 끌고 오시느라 얼마나 마음 졸이고 외로우셨을까요. 오늘 있었던 그 어떤 답답함이나 상처도 이곳에서는 자유롭게 털어놓으셔도 괜찮습니다.\n\n선생님의 이야기를 진심으로 경청하고 마음을 따뜻하게 보듬어 드릴게요. 어떤 이야기를 나누고 싶으신가요?`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    }
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [savedMessages, setSavedMessages] = useState<string[]>([]);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Load chat history from backend on mount
  useEffect(() => {
    fetch("/api/counseling/chat")
      .then((res) => res.json())
      .then((data) => {
        if (data.messages && data.messages.length > 0) {
          setMessages(data.messages);
        }
      })
      .catch((err) => console.error("Failed to load chat history from backend:", err));
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const handleSelectMessage = (id: string) => {
    const el = document.getElementById(`chat-msg-${id}`);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
      el.classList.add("ring-2", "ring-[#7A8B74]");
      setTimeout(() => {
        el.classList.remove("ring-2", "ring-[#7A8B74]");
      }, 2500);
    }
  };

  const syncMessagesToBackend = async (newMessages: ChatMessage[]) => {
    try {
      await fetch("/api/counseling/chat/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: newMessages }),
      });
    } catch (e) {
      console.error("Failed to sync chat to backend:", e);
    }
  };

  const handleClearChat = async () => {
    if (window.confirm("서버에 저장된 모든 상담 대화 기록을 삭제하시겠습니까?")) {
      try {
        await fetch("/api/counseling/chat", { method: "DELETE" });
        const initMsg: ChatMessage = {
          id: Date.now().toString(),
          role: "assistant",
          content: `선생님, 참 고생 많으셨습니다.\n\n학교 문을 나서서까지 무거운 마음의 짐을 끌고 오시느라 얼마나 마음 졸이고 외로우셨을까요. 오늘 있었던 그 어떤 답답함이나 상처도 이곳에서는 자유롭게 털어놓으셔도 괜찮습니다.\n\n선생님의 이야기를 진심으로 경청하고 마음을 따뜻하게 보듬어 드릴게요. 어떤 이야기를 나누고 싶으신가요?`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };
        setMessages([initMsg]);
        syncMessagesToBackend([initMsg]);
      } catch (e) {
        console.error("Failed to clear chat:", e);
      }
    }
  };

  const handleCategorySelect = (category: CounselCategory, examplePrompt: string) => {
    setSelectedCategory(category);
    setInput(examplePrompt);
  };

  const handleSendMessage = async (textToSend?: string) => {
    const queryText = textToSend || input;
    if (!queryText.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: "user",
      content: queryText.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      category: selectedCategory,
    };

    const updatedWithUser = [...messages, userMsg];
    setMessages(updatedWithUser);
    setInput("");
    setIsLoading(true);

    try {
      const payloadMessages = updatedWithUser.map((m) => ({
        role: m.role,
        content: m.content,
      }));

      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: payloadMessages,
          category: selectedCategory,
          teacherContext: "선생님의 마음 치유 및 지지",
        }),
      });

      if (!res.ok) {
        throw new Error("서버 응답 실패");
      }

      const data = await res.json();

      const assistantMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: data.reply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      const finalMessages = [...updatedWithUser, assistantMsg];
      setMessages(finalMessages);
      syncMessagesToBackend(finalMessages);
    } catch (err) {
      console.error(err);
      const errorMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: "선생님, 잠시 연결이 원활하지 못했습니다. 하지만 선생님의 마음은 항상 유효합니다. 다시 한 번 말씀해 주시겠어요?",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      const finalMessages = [...updatedWithUser, errorMsg];
      setMessages(finalMessages);
      syncMessagesToBackend(finalMessages);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleBookmark = (id: string) => {
    if (savedMessages.includes(id)) {
      setSavedMessages(savedMessages.filter((mId) => mId !== id));
    } else {
      setSavedMessages([...savedMessages, id]);
    }
  };

  const handleSpeech = (id: string, text: string) => {
    if (!("speechSynthesis" in window)) return;

    if (speakingId === id) {
      window.speechSynthesis.cancel();
      setSpeakingId(null);
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "ko-KR";
    utterance.rate = 0.95;
    utterance.pitch = 1.0;

    utterance.onend = () => setSpeakingId(null);
    utterance.onerror = () => setSpeakingId(null);

    setSpeakingId(id);
    window.speechSynthesis.speak(utterance);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-175px)] min-h-[600px] max-w-6xl mx-auto p-3 sm:p-5">
      {/* Category & Sidebar Controls Bar */}
      <div className="bg-[#F2F4EF] border border-[#E0E6DC] rounded-[24px] p-3 mb-3 shadow-xs flex items-center justify-between gap-3">
        <div className="flex-1 overflow-hidden">
          <div className="flex items-center gap-2 mb-1.5">
            <Sparkles className="w-4 h-4 text-[#7A8B74]" />
            <span className="text-xs font-bold text-[#4A5043] tracking-wide">
              상담받고 싶은 선생님의 상황을 선택해보세요
            </span>
          </div>
          <div className="flex items-center gap-2 overflow-x-auto pb-0.5 scrollbar-none">
            {COUNSEL_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                onClick={() => handleCategorySelect(cat.id, cat.promptExample)}
                className={`px-3 py-1 rounded-full text-xs font-medium transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                  selectedCategory === cat.id
                    ? "bg-[#7A8B74] text-white font-bold shadow-xs ring-1 ring-[#657361]"
                    : "bg-white/80 border border-[#EBE6DE] text-[#6B7066] hover:bg-[#E9EDDE] hover:text-[#2D312A]"
                }`}
              >
                <span>{cat.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Sidebar Toggle Button */}
        <button
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          className={`px-3 py-2 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer shrink-0 border ${
            isSidebarOpen
              ? "bg-[#7A8B74] text-white border-[#657361]"
              : "bg-white border-[#E0E6DC] text-[#4A5043] hover:bg-[#E9EDDE]"
          }`}
          title="상담 히스토리 검색 열기/닫기"
        >
          <History className="w-4 h-4" />
          <span>기록 검색 ({messages.length})</span>
        </button>
      </div>

      {/* Main Content Area: Sidebar + Chat Box */}
      <div className="flex-1 flex flex-col md:flex-row gap-3.5 min-h-0 overflow-hidden">
        {/* Left History Sidebar */}
        <ChatHistorySidebar
          messages={messages}
          savedMessages={savedMessages}
          onSelectMessage={handleSelectMessage}
          onClearHistory={handleClearChat}
          isOpen={isSidebarOpen}
          onToggle={() => setIsSidebarOpen(!isSidebarOpen)}
        />

        {/* Right Main Chat Window */}
        <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
          {/* Chat Messages Container */}
          <div className="flex-1 bg-white border border-[#EBE6DE] rounded-[28px] p-4 sm:p-5 overflow-y-auto flex flex-col gap-4 shadow-xs">
            {messages.map((msg) => {
              const isUser = msg.role === "user";
              const isBookmarked = savedMessages.includes(msg.id);
              const isSpeaking = speakingId === msg.id;

              return (
                <div
                  key={msg.id}
                  id={`chat-msg-${msg.id}`}
                  className={`flex gap-3 max-w-[92%] sm:max-w-[85%] transition-all p-1.5 rounded-[22px] ${
                    isUser ? "ml-auto flex-row-reverse" : "mr-auto"
                  }`}
                >
                  {/* Avatar */}
                  <div
                    className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 shadow-xs ${
                      isUser
                        ? "bg-[#4A5043] text-white"
                        : "bg-[#7A8B74] text-white ring-2 ring-[#E9EDDE]"
                    }`}
                  >
                    {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                  </div>

                  {/* Message Content */}
                  <div className="flex flex-col gap-1">
                    <div className={`flex items-center gap-2 text-[11px] text-[#8C8C8C] ${isUser ? "justify-end" : ""}`}>
                      <span className="font-medium">{isUser ? "선생님" : "마음샘 AI 상담사"}</span>
                      <span>•</span>
                      <span>{msg.timestamp}</span>
                    </div>

                    <div
                      className={`p-4 sm:p-5 rounded-[24px] text-sm leading-relaxed whitespace-pre-wrap shadow-xs relative group ${
                        isUser
                          ? "bg-[#4A5043] text-[#FDFBF7] rounded-tr-xs font-sans"
                          : "bg-[#F9F7F2] border border-[#EBE6DE] text-[#2D312A] rounded-tl-xs font-serif"
                      }`}
                    >
                      {msg.content}

                      {/* Actions for assistant message */}
                      {!isUser && (
                        <div className="flex items-center justify-end gap-2 mt-3 pt-2.5 border-t border-[#EBE6DE] text-xs text-[#6B7066] font-sans">
                          <button
                            onClick={() => handleSpeech(msg.id, msg.content)}
                            className={`px-2 py-1 rounded-full transition-colors flex items-center gap-1 text-[11px] cursor-pointer ${
                              isSpeaking ? "text-[#7A8B74] bg-[#E9EDDE] font-bold" : "hover:text-[#2D312A] hover:bg-[#F0F2EF]"
                            }`}
                            title="음성으로 들어보기"
                          >
                            {isSpeaking ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                            <span>{isSpeaking ? "음성 중단" : "읽어주기"}</span>
                          </button>

                          <button
                            onClick={() => toggleBookmark(msg.id)}
                            className={`px-2 py-1 rounded-full transition-colors flex items-center gap-1 text-[11px] cursor-pointer ${
                              isBookmarked ? "text-[#A67D73] font-bold bg-[#F4E8E4]" : "hover:text-[#2D312A] hover:bg-[#F0F2EF]"
                            }`}
                            title="위로 문구 간직하기"
                          >
                            {isBookmarked ? (
                              <>
                                <BookmarkCheck className="w-3.5 h-3.5 text-[#A67D73]" />
                                <span>간직됨</span>
                              </>
                            ) : (
                              <>
                                <Bookmark className="w-3.5 h-3.5" />
                                <span>문구 보관</span>
                              </>
                            )}
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}

            {isLoading && (
              <div className="flex gap-3 max-w-[80%] mr-auto items-center">
                <div className="w-9 h-9 rounded-full bg-[#7A8B74] text-white flex items-center justify-center animate-pulse">
                  <Bot className="w-4 h-4" />
                </div>
                <div className="p-4 rounded-[24px] bg-[#F9F7F2] border border-[#EBE6DE] text-[#6B7066] text-xs flex items-center gap-2">
                  <RefreshCw className="w-4 h-4 animate-spin text-[#7A8B74]" />
                  <span>선생님의 마음 이야기를 가슴 깊이 헤아리는 중입니다...</span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Preset Quick Prompt Suggestions */}
          <div className="mt-2.5 flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none text-xs">
            <span className="text-[#8C8C8C] whitespace-nowrap text-[11px] font-semibold flex items-center gap-1">
              <Heart className="w-3 h-3 text-[#C5A298]" /> 추천 질문:
            </span>
            <button
              onClick={() => handleSendMessage("오늘 학부모님과의 전화 통화 후 잔상이 남아 자꾸 가슴이 무겁고 눈물이 납니다.")}
              className="px-3 py-1 bg-[#F2F4EF] hover:bg-[#E9EDDE] text-[#4A5043] rounded-full whitespace-nowrap cursor-pointer transition-colors border border-[#E0E6DC] text-[11px]"
            >
              학부모 통화 후 잔상 회복
            </button>
            <button
              onClick={() => handleSendMessage("내일 또 학교에 가야 한다는 사실에 숨이 가쁘고 막막합니다.")}
              className="px-3 py-1 bg-[#F2F4EF] hover:bg-[#E9EDDE] text-[#4A5043] rounded-full whitespace-nowrap cursor-pointer transition-colors border border-[#E0E6DC] text-[11px]"
            >
              출근 전 불안감 완화
            </button>
            <button
              onClick={() => handleSendMessage("아이들에게 최선을 다해도 돌아오는 것은 차가운 불평뿐인 것 같아 회의감이 들어요.")}
              className="px-3 py-1 bg-[#F2F4EF] hover:bg-[#E9EDDE] text-[#4A5043] rounded-full whitespace-nowrap cursor-pointer transition-colors border border-[#E0E6DC] text-[11px]"
            >
              교직 회의감 달래기
            </button>
          </div>

          {/* Input Box */}
          <div className="mt-2 bg-[#F9F7F2] border border-[#EBE6DE] rounded-full p-2 flex items-center gap-2 shadow-xs focus-within:ring-2 focus-within:ring-[#7A8B74]/50">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSendMessage();
                }
              }}
              placeholder="선생님의 마음을 자유롭게 적어주세요... (Shift+Enter로 줄바꿈)"
              rows={1}
              className="flex-1 bg-transparent border-none outline-none text-sm text-[#2D312A] placeholder-[#8C8C8C] resize-none px-4 py-1 max-h-24 font-sans"
            />

            <button
              onClick={() => handleSendMessage()}
              disabled={!input.trim() || isLoading}
              className="p-3 bg-[#7A8B74] hover:bg-[#657361] disabled:bg-[#D9E0D5] text-white rounded-full transition-all cursor-pointer shadow-xs disabled:cursor-not-allowed shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>

          <div className="mt-1.5 text-center text-[11px] text-[#8C8C8C] flex items-center justify-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-[#7A8B74]" />
            <span>상담 내용 및 히스토리는 서버에 안전하게 관리되며 오롯이 선생님의 마음 회복을 지원합니다.</span>
          </div>
        </div>
      </div>
    </div>
  );
};
