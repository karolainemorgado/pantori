"use client";

import { useEffect, useRef, useState } from "react";
import { Wordmark } from "@/components/brand/Wordmark";
import { safePath, setView } from "@/lib/demoView";
import { ViewToggle } from "./ViewToggle";

const PHONE = { w: 390, h: 844, bezel: 10 };

// Demo no computador: o app roda dentro de um celular no centro da tela.
// O iframe tem 390 px de largura, então o app mostra o layout de celular.
export function PhonePreview() {
  const frame = useRef(null);
  const [src, setSrc] = useState(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const path = safePath(new URLSearchParams(window.location.search).get("path"));
    setSrc(path); // eslint-disable-line react-hooks/set-state-in-effect
    const fit = () => {
      const h = PHONE.h + PHONE.bezel * 2;
      setScale(Math.min(1, (window.innerHeight - 132) / h));
    };
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);

  function toDesktop() {
    let path = src || "/";
    try {
      const l = frame.current.contentWindow.location;
      path = safePath(l.pathname + l.search);
    } catch {}
    setView("desktop");
    window.location.assign(path);
  }

  const outerW = (PHONE.w + PHONE.bezel * 2) * scale;
  const outerH = (PHONE.h + PHONE.bezel * 2) * scale;

  return (
    <div className="fixed inset-0 z-[200] flex flex-col items-center bg-canvas">
      <header className="flex w-full items-center justify-between px-8 pt-6">
        <div className="flex w-64 items-center gap-3">
          <Wordmark className="h-7 w-auto text-brand" />
          <span className="text-sm font-medium text-neutral-500">Interactive demo</span>
        </div>
        <ViewToggle view="mobile" onChange={toDesktop} />
        <p className="w-80 text-right text-sm text-neutral-500">Sample data, saved only in this browser.</p>
      </header>
      <div className="flex flex-1 items-center justify-center pb-6">
        <div style={{ width: outerW, height: outerH }}>
          <div
            className="overflow-hidden rounded-[56px] bg-ink shadow-[0_30px_80px_-20px_rgba(20,32,92,0.35)]"
            style={{
              width: PHONE.w + PHONE.bezel * 2,
              height: PHONE.h + PHONE.bezel * 2,
              padding: PHONE.bezel,
              transform: `scale(${scale})`,
              transformOrigin: "top left",
            }}
          >
            {src && (
              <iframe
                ref={frame}
                src={src}
                title="Pantori app"
                className="block rounded-[46px] bg-white"
                style={{ width: PHONE.w, height: PHONE.h, border: 0 }}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
