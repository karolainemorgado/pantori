"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { IS_DEMO } from "@/lib/mode";
import { WIDE, setView } from "@/lib/demoView";
import { ViewToggle } from "./ViewToggle";

// Na versão desktop da demo, um seletor no canto para voltar à moldura de celular.
// Some no celular de verdade, dentro da moldura e nas telas de desenvolvimento.
export function DesktopViewSwitch() {
  const pathname = usePathname();
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (!IS_DEMO || window.self !== window.top) return;
    const check = () => setShow(window.innerWidth >= WIDE);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  if (!show || pathname.startsWith("/preview") || pathname.startsWith("/dev")) return null;
  return (
    <ViewToggle
      view="desktop"
      onChange={() => {
        setView("mobile");
        window.location.assign(`/preview?path=${encodeURIComponent(window.location.pathname + window.location.search)}`);
      }}
      className="fixed right-6 bottom-6 z-50"
    />
  );
}
