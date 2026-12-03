import { useState, useRef, useEffect } from "react";
import { useNavigate } from "@tanstack/react-router";
import {
  Sparkles,
  Mic,
  MicOff,
  Send,
  AlertCircle,
  CheckCircle2,
  Volume2,
} from "lucide-react";

const EXAMPLES = [
  "Spent ₹200 on pizza",
  "Paid ₹1,500 electricity bill",
  "₹500 groceries and ₹250 Uber yesterday",
];

export type SpeechState =
  | "idle"
  | "listening"
  | "processing"
  | "transcribed"
  | "permission-denied"
  | "unsupported"
  | "recognition-error";

export function NLExpenseInput() {
  const navigate = useNavigate();
  const [value, setValue] = useState("");
  const [speechState, setSpeechState] = useState<SpeechState>("idle");
  const [interimTranscript, setInterimTranscript] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const recognitionRef = useRef<any>(null);

  // Feature detection for Web Speech API
  useEffect(() => {
    const SpeechRecognition =
      typeof window !== "undefined"
        ? (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
        : null;

    if (!SpeechRecognition) {
      setSpeechState("unsupported");
    }

    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          // ignore cleanup abort errors
        }
      }
    };
  }, []);

  // Auto-grow textarea height
  const adjustTextareaHeight = () => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      const newHeight = Math.min(Math.max(textareaRef.current.scrollHeight, 76), 220);
      textareaRef.current.style.height = `${newHeight}px`;
    }
  };

  useEffect(() => {
    adjustTextareaHeight();
  }, [value]);

  // Start or toggle Speech Recognition
  const toggleSpeechRecognition = () => {
    if (speechState === "unsupported") return;

    if (speechState === "listening") {
      try {
        recognitionRef.current?.stop();
      } catch {
        // ignore
      }
      setSpeechState("idle");
      return;
    }

    const SpeechRecognitionAPI =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognitionAPI) {
      setSpeechState("unsupported");
      return;
    }

    try {
      const recognition = new SpeechRecognitionAPI();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = "en-IN"; // Default to Indian English context with fallback

      recognition.onstart = () => {
        setSpeechState("listening");
        setInterimTranscript("");
        setErrorMessage(null);
      };

      recognition.onresult = (event: any) => {
        let interim = "";
        let final = "";

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          const transcriptChunk = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            final += transcriptChunk;
          } else {
            interim += transcriptChunk;
          }
        }

        if (interim) {
          setInterimTranscript(interim);
        }

        if (final) {
          setInterimTranscript("");
          setValue((prev) => {
            const trimmed = prev.trim();
            const combined = trimmed ? `${trimmed} ${final.trim()}` : final.trim();
            return combined;
          });
          setSpeechState("transcribed");
          // Revert feedback badge to listening or idle after 2.5s
          setTimeout(() => {
            setSpeechState((curr) => (curr === "transcribed" ? "listening" : curr));
          }, 2500);
        }
      };

      recognition.onerror = (event: any) => {
        console.warn("Speech recognition error:", event.error);
        if (event.error === "not-allowed" || event.error === "service-not-allowed") {
          setSpeechState("permission-denied");
          setErrorMessage(
            "Microphone permission was denied. Please allow microphone access in your browser settings to use voice input."
          );
        } else if (event.error === "no-speech") {
          // If no speech detected for a while, keep listening or go idle
          setSpeechState("idle");
        } else {
          setSpeechState("recognition-error");
          setErrorMessage(
            `Voice recognition encountered an issue (${event.error}). Click the mic to try again.`
          );
        }
      };

      recognition.onend = () => {
        setSpeechState((curr) => (curr === "listening" ? "idle" : curr));
        setInterimTranscript("");
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (err: any) {
      console.error("Failed to start speech recognition:", err);
      setSpeechState("recognition-error");
      setErrorMessage("Could not initialize microphone. Please check browser permissions.");
    }
  };

  // Connect Composer to AI Assistant (Phase 4)
  const handleTransferToAssistant = (textToSubmit?: string) => {
    const text = (textToSubmit ?? value).trim();
    if (!text || isSubmitting) return;

    setIsSubmitting(true);

    // Stop active speech recognition before navigation
    if (speechState === "listening") {
      try {
        recognitionRef.current?.stop();
      } catch {
        // ignore
      }
    }

    // Preserve the original submitted text in sessionStorage under buddy_draft_prompt
    try {
      sessionStorage.setItem("buddy_draft_prompt", text);
    } catch {
      // ignore storage errors
    }

    // Navigate cleanly to /assistant WITHOUT exposing financial prompt text in the URL
    navigate({
      to: "/assistant",
    });
  };

  const handleChipClick = (chipText: string) => {
    setValue((prev) => {
      const trimmed = prev.trim();
      return trimmed ? `${trimmed}\n${chipText}` : chipText;
    });
    if (textareaRef.current) {
      textareaRef.current.focus();
    }
  };

  return (
    <div
      className="rounded-[16px] bg-card border border-border p-5 sm:p-6 relative overflow-hidden transition-all focus-within:border-emerald/50 shadow-sm"
      data-name="AI Expense Composer"
      data-node-id="composer:card"
    >
      {/* Subtle background glow */}
      <div
        className="absolute -top-24 -right-24 size-64 rounded-full opacity-15 blur-3xl pointer-events-none bg-emerald"
        aria-hidden="true"
      />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2.5">
          <div className="size-8 rounded-[10px] bg-surface-accent text-emerald grid place-items-center shrink-0">
            <Sparkles className="size-4" />
          </div>
          <div>
            <h3 className="text-[16px] font-semibold text-foreground tracking-tight">
              Log expenses with Buddy
            </h3>
            <p className="text-[12px] text-text-secondary">
              Describe your spending naturally or speak — multiple transactions supported.
            </p>
          </div>
        </div>

        {/* Speech Recognition Status Indicator */}
        <div className="flex items-center gap-2">
          {speechState === "listening" && (
            <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-emerald/15 border border-emerald/40 text-emerald text-[11px] font-medium animate-pulse">
              <span className="size-2 rounded-full bg-emerald" />
              <span>Listening... Speak now</span>
            </div>
          )}

          {speechState === "transcribed" && (
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-accent border border-emerald/30 text-emerald text-[11px] font-medium">
              <CheckCircle2 className="size-3.5" />
              <span>Speech captured</span>
            </div>
          )}

          {speechState === "unsupported" && (
            <div
              className="text-[11px] text-text-muted hidden sm:block"
              title="Web Speech API is not supported in this browser environment."
            >
              Voice input unavailable in this browser
            </div>
          )}
        </div>
      </div>

      {/* Permission Denied or Recognition Error Alert Banner */}
      {errorMessage && (
        <div className="mb-3.5 p-3 rounded-[12px] bg-destructive/10 border border-destructive/30 flex items-start gap-2.5 text-[12px] text-destructive">
          <AlertCircle className="size-4 shrink-0 mt-0.5" />
          <div className="flex-1">
            <p>{errorMessage}</p>
          </div>
          <button
            type="button"
            onClick={() => setErrorMessage(null)}
            className="text-text-secondary hover:text-foreground text-xs ml-1 cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}

      {/* Multiline Input Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleTransferToAssistant();
        }}
        className="relative"
      >
        <div className="relative rounded-[14px] bg-surface-elevated/60 border border-border focus-within:border-emerald/70 focus-within:ring-1 focus-within:ring-emerald/40 transition-all">
          <textarea
            ref={textareaRef}
            id="nl-expense-input"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={(e) => {
              // Submit on Enter without Shift (or Cmd/Ctrl + Enter)
              if ((e.key === "Enter" && !e.shiftKey) || (e.key === "Enter" && (e.metaKey || e.ctrlKey))) {
                e.preventDefault();
                handleTransferToAssistant();
              }
            }}
            placeholder="Tell Buddy what you spent... You can describe multiple transactions too."
            rows={2}
            className="w-full bg-transparent px-4 py-3 text-[13px] text-foreground placeholder:text-text-secondary outline-none resize-none leading-relaxed min-h-[76px] max-h-[220px]"
          />

          {/* Live Interim Transcript Display */}
          {interimTranscript && (
            <div className="px-4 pb-2 text-[12px] text-emerald/90 flex items-center gap-1.5 italic">
              <Volume2 className="size-3.5 animate-pulse" />
              <span>&ldquo;{interimTranscript}&rdquo;</span>
            </div>
          )}

          {/* Action Toolbar */}
          <div className="flex items-center justify-between px-3.5 py-2.5 border-t border-border/40 bg-surface-elevated/30">
            <div className="flex items-center gap-2">
              {/* Microphone Button */}
              <button
                type="button"
                onClick={toggleSpeechRecognition}
                disabled={speechState === "unsupported"}
                aria-label={
                  speechState === "listening"
                    ? "Stop voice recording"
                    : speechState === "unsupported"
                    ? "Voice recognition unsupported"
                    : "Start voice input"
                }
                title={
                  speechState === "unsupported"
                    ? "Voice recognition is unsupported in your current browser"
                    : speechState === "listening"
                    ? "Click to stop listening"
                    : "Click to speak your expenses"
                }
                className={[
                  "size-10 rounded-[10px] grid place-items-center transition-all cursor-pointer select-none",
                  speechState === "listening"
                    ? "bg-emerald text-canvas shadow-md animate-pulse ring-4 ring-emerald/25"
                    : speechState === "unsupported"
                    ? "bg-surface-elevated text-text-muted opacity-40 cursor-not-allowed"
                    : "bg-card border border-border text-text-secondary hover:text-emerald hover:border-emerald/40 hover:bg-surface-accent",
                ].join(" ")}
              >
                {speechState === "unsupported" ? (
                  <MicOff className="size-4" />
                ) : (
                  <Mic className="size-4" />
                )}
              </button>

              <span className="text-[11px] text-text-secondary hidden sm:inline">
                {speechState === "listening"
                  ? "Click mic when done"
                  : speechState === "unsupported"
                  ? "Voice unsupported"
                  : "Press mic to speak"}
              </span>
            </div>

            {/* Send Button */}
            <div className="flex items-center gap-2">
              <span className="text-[11px] text-text-muted hidden md:inline">
                Enter ↵ to chat with Buddy
              </span>
              <button
                type="submit"
                disabled={isSubmitting || !value.trim()}
                className="h-10 px-4 rounded-[10px] bg-emerald text-canvas font-semibold text-[13px] flex items-center gap-2 hover:bg-emerald/90 transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer shadow-xs"
              >
                <span>Send to Buddy</span>
                <Send className="size-3.5" />
              </button>
            </div>
          </div>
        </div>
      </form>

      {/* Example Prompt Chips */}
      <div className="flex flex-wrap items-center gap-2 mt-3.5">
        <span className="text-[11px] text-text-secondary font-medium mr-0.5">Try asking:</span>
        {EXAMPLES.map((ex) => (
          <button
            key={ex}
            type="button"
            onClick={() => handleChipClick(ex)}
            className="text-[11px] px-3 py-1.5 rounded-[8px] border border-border bg-surface-elevated/50 text-text-secondary hover:text-foreground hover:border-emerald/40 transition-colors cursor-pointer select-none"
          >
            {ex}
          </button>
        ))}
      </div>
    </div>
  );
}
