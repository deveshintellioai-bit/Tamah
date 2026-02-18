import { useState, useRef, useEffect } from "react";
import {
  Send,
  Bot,
  User,
  Code2,
  Sparkles,
  Zap,
  Bug,
  BookOpen,
  Wand2,
  ChevronDown,
  Check,
  X,
  Loader2,
  FileCode,
  Cpu,
  Globe
} from "lucide-react";
import { chatWithAI, generateCode } from "../services/api.js";
import ReactMarkdown from "react-markdown";

const LANGUAGES = [
  { value: "javascript", label: "JavaScript", icon: FileCode, color: "#f7df1e" },
  { value: "python", label: "Python", icon: Cpu, color: "#3776ab" },
  { value: "html", label: "HTML", icon: Globe, color: "#e34c26" },
  { value: "css", label: "CSS", icon: Code2, color: "#264de4" },
  { value: "typescript", label: "TypeScript", icon: FileCode, color: "#3178c6" },
];

const ACTION_BUTTONS = [
  { id: "optimize", label: "Optimize", icon: Zap, color: "var(--accent-yellow)", desc: "Make code faster" },
  { id: "fix", label: "Fix Bugs", icon: Bug, color: "var(--accent-red)", desc: "Find and fix issues" },
  { id: "explain", label: "Explain", icon: BookOpen, color: "var(--accent-blue)", desc: "Understand code" },
  { id: "improve", label: "Improve", icon: Wand2, color: "var(--accent-green)", desc: "Enhance quality" },
];

export default function ChatPanel({
  onInsertCode,
  onOptimize,
  onFix,
  onExplain,
  onImprove,
  loading
}) {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content: "👋 Hi! I'm your AI coding assistant. I can help you:\n\n• Generate code in multiple languages\n• Optimize and fix your code\n• Explain how code works\n• Answer programming questions\n\nSelect a language and start chatting!"
    }
  ]);
  const [input, setInput] = useState("");
  const [selectedLanguage, setSelectedLanguage] = useState("javascript");
  const [showLangDropdown, setShowLangDropdown] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage = input.trim();
    setInput("");
    setMessages(prev => [...prev, { role: "user", content: userMessage }]);
    setIsTyping(true);

    try {
      // Use the generate endpoint for code generation requests
      const isCodeRequest = userMessage.toLowerCase().includes('generate') ||
        userMessage.toLowerCase().includes('create') ||
        userMessage.toLowerCase().includes('write');

      let res;
      if (isCodeRequest) {
        res = await generateCode(userMessage, selectedLanguage);
      } else {
        res = await chatWithAI(userMessage, []);
      }

      const data = res.data;

      setMessages(prev => [...prev, {
        role: "assistant",
        content: data.response || data.explanation || "Here's the code you requested:",
        code: data.code,
        language: data.language || selectedLanguage
      }]);
    } catch (err) {
      console.error("Chat error:", err);
      setMessages(prev => [...prev, {
        role: "assistant",
        content: "Sorry, I encountered an error. Please try again."
      }]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleActionClick = (actionId) => {
    const actionMap = {
      optimize: onOptimize,
      fix: onFix,
      explain: onExplain,
      improve: onImprove,
    };

    if (actionMap[actionId]) {
      actionMap[actionId]();
    }
  };

  const handleInsertCode = (code, lang) => {
    if (onInsertCode) {
      onInsertCode(code, lang);
    }
  };

  const selectedLangData = LANGUAGES.find(l => l.value === selectedLanguage);
  const SelectedLangIcon = selectedLangData?.icon || FileCode;

  return (
    <div style={{
      height: "100%",
      display: "flex",
      flexDirection: "column",
      background: "var(--bg-secondary)",
    }}>
      {/* Header */}
      <div style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "14px 16px",
        background: "var(--bg-tertiary)",
        borderBottom: "1px solid var(--border-color)",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <div style={{
            width: "32px",
            height: "32px",
            borderRadius: "8px",
            background: "linear-gradient(135deg, var(--accent-blue), var(--accent-purple))",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}>
            <Bot size={18} style={{ color: "white" }} />
          </div>
          <div>
            <div style={{ fontSize: "14px", fontWeight: 600, color: "var(--text-primary)" }}>
              AI Assistant
            </div>
            <div style={{ fontSize: "11px", color: "var(--text-muted)" }}>
              Powered by Gemini
            </div>
          </div>
        </div>
      </div>

      {/* Language Selector */}
      <div style={{
        padding: "10px 14px",
        borderBottom: "1px solid var(--border-color)",
        background: "var(--bg-secondary)",
      }}>
        <div style={{ fontSize: "11px", color: "var(--text-muted)", marginBottom: "8px", fontWeight: 500 }}>
          SELECT LANGUAGE
        </div>
        <button
          type="button"
          onClick={() => setShowLangDropdown(!showLangDropdown)}
          style={{
            width: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "10px 12px",
            background: "var(--bg-tertiary)",
            border: "1px solid var(--border-color)",
            borderRadius: "8px",
            color: "var(--text-primary)",
            cursor: "pointer",
            fontSize: "13px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <SelectedLangIcon size={16} style={{ color: selectedLangData?.color || "var(--text-muted)" }} />
            <span>{selectedLangData?.label || "JavaScript"}</span>
          </div>
          <ChevronDown
            size={16}
            style={{
              color: "var(--text-muted)",
              transform: showLangDropdown ? "rotate(180deg)" : "rotate(0)",
              transition: "transform 0.2s ease"
            }}
          />
        </button>

        {showLangDropdown && (
          <div style={{
            marginTop: "6px",
            background: "var(--bg-tertiary)",
            border: "1px solid var(--border-color)",
            borderRadius: "8px",
            overflow: "hidden",
            boxShadow: "0 4px 12px rgba(0,0,0,0.3)",
            maxHeight: "200px",
            overflowY: "auto",
          }}>
            {LANGUAGES.map((lang) => {
              const LangIcon = lang.icon;
              return (
                <button
                  key={lang.value}
                  type="button"
                  onClick={() => {
                    setSelectedLanguage(lang.value);
                    setShowLangDropdown(false);
                  }}
                  style={{
                    width: "100%",
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                    padding: "10px 12px",
                    background: selectedLanguage === lang.value ? "var(--bg-hover)" : "transparent",
                    border: "none",
                    color: "var(--text-primary)",
                    cursor: "pointer",
                    fontSize: "13px",
                    textAlign: "left",
                  }}
                >
                  <LangIcon size={16} style={{ color: lang.color }} />
                  <span style={{ flex: 1 }}>{lang.label}</span>
                  {selectedLanguage === lang.value && (
                    <Check size={14} style={{ color: "var(--accent-green)" }} />
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div style={{
        padding: "12px 14px",
        borderBottom: "1px solid var(--border-color)",
        background: "var(--bg-secondary)",
      }}>
        <div style={{ fontSize: "11px", color: "var(--text-muted)", marginBottom: "10px", fontWeight: 500 }}>
          QUICK ACTIONS
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" }}>
          {ACTION_BUTTONS.map((action) => {
            const ActionIcon = action.icon;
            const isLoading = loading === action.id;
            return (
              <button
                key={action.id}
                type="button"
                onClick={() => handleActionClick(action.id)}
                disabled={isLoading}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "flex-start",
                  gap: "4px",
                  padding: "12px",
                  background: "var(--bg-tertiary)",
                  border: "1px solid var(--border-color)",
                  borderRadius: "10px",
                  cursor: isLoading ? "not-allowed" : "pointer",
                  opacity: isLoading ? 0.7 : 1,
                  transition: "all 0.15s ease",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  {isLoading ? (
                    <Loader2 size={18} style={{ color: action.color, animation: "spin 1s linear infinite" }} />
                  ) : (
                    <ActionIcon size={18} style={{ color: action.color }} />
                  )}
                  <span style={{
                    fontSize: "13px",
                    fontWeight: 600,
                    color: "var(--text-primary)"
                  }}>
                    {action.label}
                  </span>
                </div>
                <span style={{ fontSize: "11px", color: "var(--text-muted)" }}>
                  {action.desc}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Messages */}
      <div style={{
        flex: 1,
        overflow: "auto",
        padding: "16px",
        display: "flex",
        flexDirection: "column",
        gap: "16px",
      }}>
        {messages.map((msg, idx) => (
          <div
            key={idx}
            style={{
              display: "flex",
              gap: "10px",
              alignItems: "flex-start",
            }}
          >
            <div style={{
              width: "28px",
              height: "28px",
              borderRadius: "6px",
              background: msg.role === "assistant"
                ? "linear-gradient(135deg, var(--accent-blue), var(--accent-purple))"
                : "var(--bg-tertiary)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}>
              {msg.role === "assistant" ? (
                <Bot size={16} style={{ color: "white" }} />
              ) : (
                <User size={16} style={{ color: "var(--text-secondary)" }} />
              )}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{
                background: msg.role === "assistant" ? "var(--bg-tertiary)" : "var(--accent-blue)",
                color: msg.role === "assistant" ? "var(--text-primary)" : "white",
                padding: "12px 14px",
                borderRadius: "12px",
                borderTopLeftRadius: msg.role === "assistant" ? "4px" : "12px",
                borderTopRightRadius: msg.role === "user" ? "4px" : "12px",
                fontSize: "13px",
                lineHeight: 1.6,
              }}>
                <ReactMarkdown
                  components={{
                    code({ node, inline, className, children, ...props }) {
                      return inline ? (
                        <code
                          style={{
                            background: "rgba(0,0,0,0.2)",
                            padding: "2px 6px",
                            borderRadius: "4px",
                            fontFamily: "'JetBrains Mono', monospace",
                            fontSize: "12px",
                          }}
                          {...props}
                        >
                          {children}
                        </code>
                      ) : (
                        <div style={{ position: "relative", marginTop: "8px" }}>
                          <div style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            padding: "8px 12px",
                            background: "var(--bg-primary)",
                            borderRadius: "8px 8px 0 0",
                            borderBottom: "1px solid var(--border-color)",
                          }}>
                            <span style={{ fontSize: "11px", color: "var(--text-muted)" }}>
                              {msg.language || "javascript"}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleInsertCode(String(children), msg.language || "javascript")}
                              style={{
                                padding: "4px 10px",
                                background: "var(--accent-green)",
                                border: "none",
                                borderRadius: "4px",
                                color: "var(--bg-primary)",
                                fontSize: "11px",
                                fontWeight: 600,
                                cursor: "pointer",
                              }}
                            >
                              Insert
                            </button>
                          </div>
                          <pre style={{
                            background: "var(--bg-primary)",
                            padding: "12px",
                            borderRadius: "0 0 8px 8px",
                            overflow: "auto",
                            fontFamily: "'JetBrains Mono', monospace",
                            fontSize: "12px",
                            margin: 0,
                          }}>
                            <code {...props}>{children}</code>
                          </pre>
                        </div>
                      );
                    }
                  }}
                >
                  {msg.content}
                </ReactMarkdown>
              </div>
            </div>
          </div>
        ))}
        {isTyping && (
          <div style={{ display: "flex", gap: "10px", alignItems: "flex-start" }}>
            <div style={{
              width: "28px",
              height: "28px",
              borderRadius: "6px",
              background: "linear-gradient(135deg, var(--accent-blue), var(--accent-purple))",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}>
              <Bot size={16} style={{ color: "white" }} />
            </div>
            <div style={{
              background: "var(--bg-tertiary)",
              padding: "12px 16px",
              borderRadius: "12px",
              borderTopLeftRadius: "4px",
              display: "flex",
              gap: "4px",
            }}>
              <span style={{
                width: "8px",
                height: "8px",
                background: "var(--text-muted)",
                borderRadius: "50%",
                animation: "bounce 1.4s infinite ease-in-out both",
                animationDelay: "-0.32s",
              }} />
              <span style={{
                width: "8px",
                height: "8px",
                background: "var(--text-muted)",
                borderRadius: "50%",
                animation: "bounce 1.4s infinite ease-in-out both",
                animationDelay: "-0.16s",
              }} />
              <span style={{
                width: "8px",
                height: "8px",
                background: "var(--text-muted)",
                borderRadius: "50%",
                animation: "bounce 1.4s infinite ease-in-out both",
              }} />
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div style={{
        padding: "14px",
        borderTop: "1px solid var(--border-color)",
        background: "var(--bg-tertiary)",
      }}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          style={{
            display: "flex",
            gap: "10px",
            alignItems: "flex-end",
          }}
        >
          <div style={{
            flex: 1,
            display: "flex",
            alignItems: "center",
            gap: "10px",
            padding: "10px 14px",
            background: "var(--bg-primary)",
            border: "1px solid var(--border-color)",
            borderRadius: "10px",
          }}>
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask me anything..."
              style={{
                flex: 1,
                background: "transparent",
                border: "none",
                color: "var(--text-primary)",
                fontSize: "13px",
                outline: "none",
              }}
            />
          </div>
          <button
            type="submit"
            disabled={!input.trim() || isTyping}
            style={{
              padding: "10px",
              background: input.trim() && !isTyping ? "var(--accent-blue)" : "var(--bg-primary)",
              border: "none",
              borderRadius: "10px",
              color: "white",
              cursor: input.trim() && !isTyping ? "pointer" : "not-allowed",
              opacity: input.trim() && !isTyping ? 1 : 0.5,
              transition: "all 0.15s ease",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Send size={18} />
          </button>
        </form>
      </div>

      <style>{`
        @keyframes bounce {
          0%, 80%, 100% { transform: scale(0); }
          40% { transform: scale(1); }
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
