// Marcas de "primeira vez" guardadas no navegador: splash completo e onboarding.
const SPLASH = "pantori:splash-seen";
const ONBOARDED = "pantori:onboarded";

const read = (k) => {
  try {
    return localStorage.getItem(k) === "1";
  } catch {
    return false;
  }
};
const write = (k) => {
  try {
    localStorage.setItem(k, "1");
  } catch {}
};

export const splashSeen = () => read(SPLASH);
export const markSplashSeen = () => write(SPLASH);
export const onboarded = () => read(ONBOARDED);
export const markOnboarded = () => write(ONBOARDED);

// Telas que não pedem onboarding antes (as de acesso já vêm depois dele).
const NO_ONBOARDING = ["/onboarding", "/welcome", "/signin", "/signup", "/home/", "/dev"];
export const needsOnboarding = (path) => !onboarded() && !NO_ONBOARDING.some((p) => path.startsWith(p));

// Volta ao estado de primeira abertura e recarrega: splash completa e onboarding de novo.
export function replayFirstRun() {
  try {
    localStorage.removeItem(SPLASH);
    localStorage.removeItem(ONBOARDED);
  } catch {}
  window.location.assign("/"); // eslint-disable-line @next/next/no-location-assign-relative-destination -- recarregar de verdade para a splash aparecer
}
