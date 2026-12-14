// Modo do app. "demo" (padrão por enquanto): dados de exemplo guardados no navegador de quem visita.
// "home": versão de casa, com banco e contas (entra depois, quando a Karol confirmar).
export const IS_DEMO = process.env.NEXT_PUBLIC_PANTORI_MODE !== "home";

// Na demo, os campos de conta já vêm preenchidos para ninguém precisar digitar nada.
// Entrar usa a conta de exemplo (Ana); criar conta usa outro email, porque o da Ana conta como "já usado".
export const DEMO_SIGNIN = { email: "ana@example.com", password: "pantori123" };
export const DEMO_SIGNUP = { name: "Ana", email: "demo@example.com", password: "pantori123" };
