"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Wordmark } from "@/components/brand/Wordmark";
import { markSplashSeen, needsOnboarding, splashSeen } from "@/lib/firstRun";

// Splash ao abrir o app. Na primeira vez o bentô se monta peça por peça (cerca de 1,5 s);
// nas próximas aberturas só aparece e sai (cerca de 0,5 s). Navegar dentro do app não mostra de novo.
const DURATION = { full: 1650, quick: 600 };

export function Splash() {
  const router = useRouter();
  const [mode, setMode] = useState(null); // null = só o fundo, antes de saber qual versão
  const [done, setDone] = useState(false);

  useEffect(() => {
    const path = window.location.pathname;
    if (path.startsWith("/dev") || path.startsWith("/preview")) {
      setDone(true); // eslint-disable-line react-hooks/set-state-in-effect
      return;
    }
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const next = splashSeen() || reduced ? "quick" : "full";
    markSplashSeen();
    if (needsOnboarding(path)) router.replace("/onboarding");
    setMode(next);
    const t = setTimeout(() => setDone(true), DURATION[next]);
    return () => clearTimeout(t);
  }, [router]);

  if (done) return null;
  return (
    <div className="splash fixed inset-0 z-[100] overflow-hidden bg-brand" data-mode={mode ?? undefined} aria-hidden>
      <span className="sp-e sp-e1 absolute -top-[150px] -left-[170px] size-[440px] rounded-full bg-ultramar-500" />
      <span className="sp-e sp-e2 absolute -right-[140px] -bottom-[126px] size-[360px] rounded-full bg-ultramar-700" />
      <span className="sp-e sp-e3 absolute -right-[60px] bottom-[214px] size-[160px] rounded-full bg-ultramar-400" />
      <div className="sp-logo absolute inset-0 flex flex-col items-center justify-center pb-12">
        <svg viewBox="0 0 26.2169 34" className="h-[120px] w-auto overflow-visible">
          <path className="sp-p sp-lid" fill="#fff" d="M6.96384 0H19.253C20.0135 0 20.7429 0.302108 21.2806 0.839863C21.8184 1.37762 22.1205 2.10697 22.1205 2.86747V5.73494C22.1205 6.06087 21.991 6.37345 21.7605 6.60391C21.5301 6.83438 21.2175 6.96386 20.8916 6.96386H5.32529C4.99936 6.96386 4.68678 6.83438 4.45632 6.60391C4.22585 6.37345 4.09637 6.06087 4.09637 5.73494V2.86747C4.09637 2.10697 4.39848 1.37762 4.93624 0.839863C5.47399 0.302108 6.20334 0 6.96384 0Z" />
          <path className="sp-p sp-stem" fill="#fff" d="M4.91566 8.19263H8.39759C8.72352 8.19263 9.0361 8.3221 9.26656 8.55257C9.49703 8.78303 9.62651 9.09561 9.62651 9.42154V32.7709C9.62651 33.0969 9.49703 33.4095 9.26656 33.6399C9.0361 33.8704 8.72352 33.9999 8.39759 33.9999H8.19277C6.01991 33.9999 3.93605 33.1367 2.39961 31.6003C0.863164 30.0638 0 27.9799 0 25.8071V13.1083C0 11.8046 0.517899 10.5543 1.43976 9.63239C2.36163 8.71053 3.61195 8.19263 4.91566 8.19263Z" />
          <path className="sp-p sp-bowl" fill="#fff" d="M12.0843 8.19263H21.3012C22.6049 8.19263 23.8552 8.71053 24.7771 9.63239C25.699 10.5543 26.2169 11.8046 26.2169 13.1083V14.3372C26.2169 15.9668 25.5695 17.5297 24.4171 18.6821C23.2648 19.8344 21.7019 20.4818 20.0723 20.4818H12.0843C11.7584 20.4818 11.4458 20.3523 11.2153 20.1218C10.9849 19.8914 10.8554 19.5788 10.8554 19.2529V9.42154C10.8554 9.09561 10.9849 8.78303 11.2153 8.55257C11.4458 8.3221 11.7584 8.19263 12.0843 8.19263Z" />
          <path className="sp-p sp-base" fill="var(--powder-300)" d="M12.0843 21.7109H24.9879C25.3139 21.7109 25.6264 21.8404 25.8569 22.0709C26.0874 22.3013 26.2169 22.6139 26.2169 22.9399V25.8073C26.2169 26.8832 26.0049 27.9486 25.5932 28.9426C25.1815 29.9366 24.578 30.8397 23.8172 31.6005C23.0565 32.3613 22.1533 32.9647 21.1593 33.3765C20.1653 33.7882 19.1 34.0001 18.0241 34.0001H12.0843C11.7584 34.0001 11.4458 33.8706 11.2153 33.6402C10.9849 33.4097 10.8554 33.0971 10.8554 32.7712V22.9399C10.8554 22.6139 10.9849 22.3013 11.2153 22.0709C11.4458 21.8404 11.7584 21.7109 12.0843 21.7109Z" />
        </svg>
        <Wordmark className="sp-word mt-[36px] h-10 w-auto text-white" />
      </div>
    </div>
  );
}
