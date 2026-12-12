"use client";

import { useEffect, useRef, useState } from "react";

// onText precisa ser estável (ex.: useUpUI.setText).
// Ditado do próprio navegador (Web Speech API). Chrome e Safari têm; onde não houver, supported = false.
export function useDictation({ onText }) {
  const rec = useRef(null);
  const [supported, setSupported] = useState(true);
  const [listening, setListening] = useState(false);

  useEffect(() => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      setSupported(false); // eslint-disable-line react-hooks/set-state-in-effect
      return;
    }
    const r = new SR();
    r.lang = navigator.language || "en-US";
    r.interimResults = true;
    r.continuous = true;
    r.onresult = (e) => {
      const text = Array.from(e.results, (res) => res[0].transcript).join(" ");
      onText(text.trim());
    };
    r.onend = () => setListening(false);
    r.onerror = () => setListening(false);
    rec.current = r;
    return () => r.abort();
  }, [onText]);

  return {
    supported,
    listening,
    start() {
      if (!rec.current) return false;
      try {
        rec.current.start();
        setListening(true);
        return true;
      } catch {
        return false;
      }
    },
    stop() {
      rec.current?.stop();
      setListening(false);
    },
  };
}
