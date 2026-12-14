# Pantori

Web app de despensa para casas compartilhadas. Next.js 16 (App Router), JavaScript e Tailwind 4.

Demo: https://app-pantori.vercel.app/

## Rodar no computador

Precisa do Node.js 20.9 ou mais novo.

```bash
npm install
npm run dev
```

Depois abra http://localhost:3000.

## Onde fica cada coisa

- `src/styles/tokens.css`: tokens do style guide (exportados do Figma). Não editar à mão sem atualizar o Figma.
- `src/app/globals.css`: liga os tokens às classes do Tailwind (`bg-brand`, `text-fg`, `bg-ultramar-600`...).
- `src/components/ui`: componentes base v4 (botão, chips, busca, linhas, formas com recorte).
- `src/components/nav`: barra flutuante, botão +, barra lateral do desktop.
- `src/app/dev/components`: página de conferência dos componentes (http://localhost:3000/dev/components).
- `src/components/home`, `pantry`, `add`, `list`, `recipes`, `access`, `settings`: as telas.
- `src/lib/store/PantryStore.js`: dados do app guardados no navegador (localStorage), que é o que o modo demo usa.
- `src/lib/ai`: leitura de nota e receitas. Por enquanto devolvem exemplos; a IA de verdade entra numa rota de servidor.
- `src/lib/mode.js`: modo demo (padrão) ou casa (`NEXT_PUBLIC_PANTORI_MODE=home`, para quando houver banco e contas).

## Telas para conferir

- Abertura e contas: splash ao abrir, `/onboarding` (só na primeira vez; revisto em Settings > How Pantori works), `/welcome`, `/signin`, criação de conta em 3 passos (`/signup`, `/signup/account`, `/signup/home`), `/home/setup`, `/home/new`, `/home/invite`, `/home/join`
- Retirar itens: barra "Used something?" na Home e no menu do +; escrever ou falar (ditado do navegador) e conferir em `/use`. O entendimento da frase fica em `src/lib/ai/parseUsage.js` (regras simples por enquanto, depois Gemini)
- Para ver de novo a splash completa e o onboarding: Settings > Demo > Replay app opening
- Abas: `/`, `/pantry`, `/list`, `/recipes`, `/settings`
- Adicionar: `/add/receipt`, `/add/photo`, `/add/manual`
- Estados de erro: `/add/receipt?simulate=unreadable` (ou `nofood`, `limit`) e `/recipes?simulate=limit`
- Home em outros estados: `/dev/home/fresh`, `/dev/home/empty`
