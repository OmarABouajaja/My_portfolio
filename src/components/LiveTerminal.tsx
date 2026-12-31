import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

// Each "session" is a sequence of terminal lines
const SESSIONS = [
  [
    { text: "whoami", type: "cmd" as const },
    { text: "omar.abouajaja — full-stack engineer", type: "out" as const },
    { text: "uptime --human", type: "cmd" as const },
    { text: "active since 2018 · 6+ years in production", type: "out" as const },
    { text: "skills --top 5", type: "cmd" as const },
    { text: "react · typescript · python · ros2 · three.js", type: "out" as const },
  ],
  [
    { text: "status --check", type: "cmd" as const },
    { text: "● open to new opportunities", type: "out" as const, accent: "success" },
    { text: "ping --latency", type: "cmd" as const },
    { text: "response time: <24h", type: "out" as const },
    { text: "deploy --count", type: "cmd" as const },
    { text: "42 systems deployed · 99.9% uptime", type: "out" as const },
  ],
  [
    { text: "cat interests.txt", type: "cmd" as const },
    { text: "robotics · edge computing · creative coding", type: "out" as const },
    { text: "git log --oneline -3", type: "cmd" as const },
    { text: "feat: neural flow v2 — real-time AI", type: "out" as const },
    { text: "feat: portfolio OS — full PWA", type: "out" as const },
    { text: "fix: 99.9% uptime maintained", type: "out" as const },
  ],
];

type Line = { text: string; type: "cmd" | "out"; accent?: string };

const TYPING_SPEED = 35; // ms per char
const LINE_PAUSE = 500; // pause between lines
const SESSION_PAUSE = 2500; // pause before restarting

export const LiveTerminal = () => {
  const [sessionIdx, setSessionIdx] = useState(0);
  const [lines, setLines] = useState<(Line & { typed: string; done: boolean })[]>([]);
  const [currentLine, setCurrentLine] = useState(0);
  const [charIdx, setCharIdx] = useState(0);
  const [blinking, setBlinking] = useState(true);
  const bodyRef = useRef<HTMLDivElement>(null);

  const session = SESSIONS[sessionIdx];

  // Reset when session changes
  useEffect(() => {
    setLines(session.map((l) => ({ ...l, typed: "", done: false })));
    setCurrentLine(0);
    setCharIdx(0);
  }, [sessionIdx]);

  // Typing animation
  useEffect(() => {
    if (currentLine >= session.length) {
      // Session done — pause then cycle
      const t = setTimeout(() => {
        setSessionIdx((i) => (i + 1) % SESSIONS.length);
      }, SESSION_PAUSE);
      return () => clearTimeout(t);
    }

    const fullText = session[currentLine].text;
    if (charIdx < fullText.length) {
      const t = setTimeout(() => {
        setLines((prev) => {
          const next = [...prev];
          next[currentLine] = {
            ...next[currentLine],
            typed: fullText.slice(0, charIdx + 1),
          };
          return next;
        });
        setCharIdx((c) => c + 1);
      }, TYPING_SPEED);
      return () => clearTimeout(t);
    } else {
      // Line complete — move to next after pause
      setLines((prev) => {
        const next = [...prev];
        next[currentLine] = { ...next[currentLine], done: true };
        return next;
      });
      const t = setTimeout(() => {
        setCurrentLine((l) => l + 1);
        setCharIdx(0);
      }, LINE_PAUSE);
      return () => clearTimeout(t);
    }
  }, [charIdx, currentLine, session, sessionIdx]);

  // Scroll terminal body internally (never scroll document/window)
  useEffect(() => {
    if (bodyRef.current) {
      bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
    }
  }, [lines]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3, duration: 0.6 }}
      className="h-full w-full flex flex-col font-mono text-xs overflow-hidden"
    >
      {/* Terminal titlebar */}
      <div className="flex items-center gap-2 px-4 py-2.5 border-b border-border/40 bg-background-elevated/60 shrink-0">
        <span className="h-3 w-3 rounded-full bg-red-500/70" />
        <span className="h-3 w-3 rounded-full bg-yellow-500/70" />
        <span className="h-3 w-3 rounded-full bg-green-500/70" />
        <span className="ml-auto terminal-text text-[10px] uppercase tracking-widest text-muted-foreground/60">
          omar@portfolio ~ 
        </span>
      </div>

      {/* Terminal body */}
      <div ref={bodyRef} className="flex-1 overflow-y-auto px-4 py-3 space-y-1 scrollbar-none">
        <AnimatePresence>
          {lines.map((line, i) => {
            const isTyping = i === currentLine && !line.done;
            const shouldShow = i <= currentLine;
            if (!shouldShow) return null;

            return (
              <motion.div
                key={`${sessionIdx}-${i}`}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.15 }}
                className="leading-relaxed"
              >
                {line.type === "cmd" ? (
                  <div className="flex items-baseline gap-2">
                    <span className="text-primary shrink-0 select-none">❯</span>
                    <span className="text-foreground/90 break-all">
                      {line.typed}
                      {isTyping && (
                        <span className="inline-block w-[2px] h-[1em] bg-primary align-text-bottom ml-0.5 animate-pulse" />
                      )}
                    </span>
                  </div>
                ) : (
                  <div
                    className={`pl-5 break-all ${
                      line.accent === "success"
                        ? "text-success"
                        : "text-muted-foreground"
                    }`}
                  >
                    {line.typed}
                    {isTyping && (
                      <span className="inline-block w-[2px] h-[1em] bg-muted-foreground/60 align-text-bottom ml-0.5 animate-pulse" />
                    )}
                  </div>
                )}
              </motion.div>
            );
          })}
        </AnimatePresence>

        {/* Idle blinking cursor after session */}
        {currentLine >= session.length && (
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-primary select-none">❯</span>
            <span className="inline-block w-[2px] h-[1em] bg-primary align-text-bottom animate-pulse" />
          </div>
        )}
      </div>
    </motion.div>
  );
};
