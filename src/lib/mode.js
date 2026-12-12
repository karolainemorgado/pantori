// Modo do app. "demo" (padrão por enquanto): dados de exemplo guardados no navegador de quem visita.
// "home": versão de casa, com banco e contas (entra depois, quando a Karol confirmar).
export const IS_DEMO = process.env.NEXT_PUBLIC_PANTORI_MODE !== "home";
