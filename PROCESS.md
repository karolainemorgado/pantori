# Pantori | Diário do processo

Registro de cada sessão, para o case. Atualizado ao fim de cada sessão.

---

## 9 de dezembro de 2026

**Fase 1 (base de pesquisa): feita.** Aconteceu no claude.ai, antes de qualquer código. Saíram dela: base de pesquisa (formulário de 2024 com 23 respostas e desk research), personas, problem statement, how might we, princípios de produto, priorização MoSCoW, arquitetura de informação e fluxos principais. Tudo está resumido no `PANTORI_BRIEF.md`.

**Fase 2 (marca): começa hoje.** O projeto passa para o Claude Code. Primeira sessão: criação do `CLAUDE.md` e deste `PROCESS.md`, e início das perguntas da fase 2.

**Decisões da sessão:**
- O `PANTORI_BRIEF.md` é a fonte principal do projeto e o `CLAUDE.md` aponta para ele.
- O projeto Next.js só será criado na fase 3, depois da marca.

**Tempo por fase:**
- Fase 1: a registrar

---

## 10 e 11 de dezembro de 2026

**Fase 2 (marca): logo, cores, documentação da logo e style guide feitos.** Tudo no Figma (arquivo Pantori), nas páginas Marca, Logo · Documentação, Style guide e Componentes. O brandbook web fica para o futuro.

**Direção inicial (10 dez):**
- Karol trouxe referências de playful branding com adesivos, tipografia display gorda e paletas de 2 cores. Respostas da fase 2: sem mascote, marca divertida mas que passe confiança, origem japonesa pode aparecer com estética moderna, brandbook no Figma.
- Palavras da marca aprovadas: divertida, confiável, organizada, calorosa.

**Logo, explorações e mudanças de rumo:**
- v1: P pote, P etiqueta e adesivo. Karol preferiu a etiqueta e pediu um P com tema.
- v2: P pote, P etiqueta, P broto e P geladeira. Depois veio a v3, juntando pote e etiqueta.
- Teste de 10 fontes Google para o nome. Ficou a Mochiy Pop One, porque tem katakana (パントリー) na mesma família.
- Escolha provisória: P geladeira. O refinamento da geladeira não agradou e a Karol voltou atrás.
- Karol pediu um símbolo independente do wordmark, com vários significados. Saíram 5 conceitos e ela escolheu o Bentô P. Depois pediu um caminho novo (organização, cuidado com comida, pote de conserva), e o Pote bentô juntou as duas ideias.
- Os concorrentes diretos que a Karol trouxe (Pantidy, com pote de conserva preto e nome parecido, e Spiżka, com armário verde) descartaram o pote literal e a despensa. O diferencial que sobrou foram as divisões do bentô formando o P.
- Karol editou o refinamento ela mesma: tampa solta, P diferenciado pela cor, divisões suaves e vãos iguais. Símbolo final: **Pote bentô v2**.

**Cores:**
- Exploramos várias paletas: berinjela, petróleo, oliva, complementares e tríades. Teve também uma escolha provisória de violeta com amarelo limão.
- Análise de mercado (10 dez): verde domina os apps de despensa e laranja/amarelo dominam os de receitas com IA. Azul quase não aparece em despensa, por isso diferencia.
- Karol quis azul e mandou referências de duos de azul. Não gostou do creme. Paleta final **A2.2**: ultramar #1F3FD1, azul pó #A6C4F0, tinta #14205C e fundo cinza névoa #F6F6F6.
- As cores de validade (vermelho, âmbar, verde) ficam fora da marca.

**Documentação da logo (11 dez):** 9 pranchas: capa, conceito, grid, respiro e tamanho mínimo, versões, cores, tipografia, usos corretos e incorretos, e aplicações. A Mochiy Pop One é a fonte do nome e fica só na logo.

**Style guide do app (11 dez):**
- Cores em variáveis do Figma: escalas de 50 a 900 com os tons da marca como âncora, mais tokens com função (fundo, texto, borda, validade, feedback, IA).
- Tipografia: **DM Sans** em todo o app, com 12 estilos de texto.
- Espaços em base 4 com nomes do Tailwind, cantos de 4 a 24 px, sombra só no que flutua e 31 ícones Lucide.
- Componentes: botão, campo de texto, etiqueta de validade (Vencido em vermelho sólido), selo de IA "Estimated", card de item, botão + e barra de navegação.
- Tom de voz com exemplos "em vez de / escreva" e 6 grupos de guidelines.
- Tokens exportados em `style-guide/tokens.css` para a fase de código.
- Karol aprovou o style guide como está.

**Momentos em que a IA errou e a Karol corrigiu:**
- A IA usou a Mochiy nos títulos do app sem isso ter sido combinado. Karol corrigiu: a Mochiy é só da logo, e o style guide nem deve mencioná-la, para não misturar com a documentação da logo.
- A IA escolheu a Figtree sozinha e apresentou o motivo como se tivesse comparado fontes, mas não tinha testado nada. Karol pediu o porquê, e a IA admitiu que era só raciocínio. Ela pediu um teste lado a lado com Figtree, Plus Jakarta Sans, Nunito e DM Sans na mesma tela, em tamanho real, e escolheu a DM Sans (a IA recomendava a Figtree).
- A IA recomendou o creme como fundo, e a Karol preferiu o cinza neutro. Depois, a própria IA passou a recomendar o neutro, porque deixa as cores de validade e as fotos de comida mais fiéis.

**Decisões da sessão:**
- Símbolo: Pote bentô v2. Paleta: A2.2. Nome em Mochiy Pop One, só na logo.
- Fonte do app: DM Sans.
- Brandbook web: adiado para o futuro.
- **Próxima etapa: UI design das telas no Figma, antes de criar o projeto Next.js.** Isso muda a ordem do brief, que previa ir da marca direto ao setup.

**Tempo por fase:**
- Fase 2: a registrar


## 11 dez 2026 (noite): fase 3, app em Next.js

**O que foi feito:** o app inteiro em telas, por partes, cada uma testada no navegador (celular 390 e desktop 1440) antes de mostrar:
1. Componentes base v4 (aprovado pela Karol, rodou no Mac dela).
2. Home v4.3, com a faixa da semana como hoje + 6 dias (decisão dela).
3. Pantry com busca, filtros, detalhe do item, Used some / Finished / Thrown away com Undo.
4. Adicionar: menu do +, scan da nota (dica, câmera, lendo, revisão, pronto, 3 erros), foto do produto e manual.
5. List com Done shopping e a pergunta de escanear a nota.
6. Recipes com detalhe, You have / You need, I cooked this e os estados de IA.
7. Abertura, criar conta, entrar, criar ou entrar numa casa, convite e Settings (só telas, sem conta de verdade).
8. Modo demo: faixa com Reset, nota de exemplo no scan, Settings da demo.

**Decisões:** dados guardados no navegador por enquanto (é o modo demo do brief); câmera nativa do celular em vez de tela de câmera própria; leitura da nota e receitas devolvem exemplos até a Karol confirmar o Gemini Flash e criar a chave; banco SQLite e login próprio também esperam confirmação dela; nada foi commitado.

**Momentos em que a IA errou e corrigiu:** build quebrava com `new Date()` em componente de cliente (Next 16 com cacheComponents), resolvido calculando datas só no navegador; rota `/recipes/[id]` quebrava o build, trocada por `/recipes/view?id=`; rótulos cortados no painel de detalhe e faixa da demo cortada no celular, corrigidos depois de conferir os prints.

**Prints:** em `codigo/prints/` (p4 a p8).

**Tempo por fase:**
- Fase 3: a registrar


## 12 dez 2026: animações

**Pedido da Karol:** cada clique parecia carregar uma imagem nova; ela queria suavidade e fluidez.

**O que foi feito:** troca de telas com a página que sai esmaecendo e a nova subindo (View Transitions do React 19.3, sem biblioteca nova); pílula do menu e da barra lateral deslizando entre as abas; card da receita crescendo até virar o topo do detalhe; sheets e modais subindo e descendo; toast entrando e saindo; itens da lista, da despensa e da revisão saindo, entrando e mudando de lugar com animação; números contando, barras de ingredientes enchendo, cards em cascata e botões que afundam no toque. Quem ativa "reduzir movimento" no sistema vê tudo sem animação.

**Erros corrigidos no caminho:** a pílula do menu cobria o ícone durante o deslize (ordem das camadas); a página passava por cima da barra flutuante durante a troca; o resto da tela piscava ao marcar um item da lista.

## 12 dez 2026: splash, onboarding e criação de conta

- Desenhados primeiro no Figma (página Telas, linha y=16100; movimento da splash em 5 quadros na linha y=17200). Karol pediu: pensar o movimento da splash, centralizar as bolinhas do carrossel e fazer as telas de criação de conta. Depois corrigimos o Set up your home (card com a altura da forma, recorte do + dentro do card). Aprovado.
- Splash (`src/components/splash/Splash.js`): na primeira abertura o bentô se monta peça por peça (tampa cai, haste, compartimentos, nome sobe) e sai ampliando as formas, cerca de 1,5 s. Nas próximas aberturas, cerca de 0,5 s. Navegar dentro do app não mostra de novo. O nome "Pantori" é o logo em curvas (`Wordmark.js`), não texto do app.
- Onboarding (`/onboarding`): 3 passos (scan, o que vence primeiro, receitas), troca deslizando ou arrastando, bolinhas centralizadas. Só aparece na primeira vez, antes do Welcome. Settings ganhou "How Pantori works" para rever.
- Criação de conta: nome, email e senha (regras ao vivo; o email da demo conta como já usado e oferece "Sign in instead"), e Set up your home como passo 3, com barra de progresso. Ainda sem conta de verdade: o nome fica salvo no navegador e aparece em Settings.

## 12 dez 2026: ajustes depois do teste da Karol

- Validade no cadastro manual: o campo Expires tem "Change", abre o calendário do aparelho e guarda a data exata (ex.: Aug 30, 2027). A sugestão continua como padrão, com "Use the suggested date" para voltar. O mesmo vale para a data na revisão do scan.
- Retirar itens ("Used something?"): desenhado no Figma (linha y=18400) e aprovado. Barra na Home e linha no menu do +. Escrever ou falar (ditado do próprio navegador, Chrome e Safari). O app mostra o que entendeu (quantidade ajustável, Finished com "Add to shopping list", itens que não estão na despensa), e só muda ao tocar em Update pantry, com Undo. Por enquanto entende frases simples em inglês ou português; depois passa para o Gemini.
- Settings > Demo > Replay app opening: refaz a splash e o onboarding sem precisar de console.

## 12 dez 2026 (noite): teste completo

- Rodei cerca de 50 passos no celular e no desktop (abertura, conta, casa, Home, Pantry, adicionar, List, Recipes, Settings, Used something?). Nenhum erro de página.
- Corrigido: "Used some" e "I cooked this" tiravam 1 grama ("500 g" virava "499 g"), agora peso e volume viram "Some left"; o nome e o email da conta criada aparecem na Home, em Settings e em "added by"; a lista não aceita item repetido (avisa "already on the list"); Join a home só aceita o código da casa de exemplo; página 404 com o visual do app; Delete no celular não abre por cima do detalhe; contorno duplo nos campos ao focar.

## 12 dez 2026 (noite): GitHub e demo na Vercel

- Repositório público: https://github.com/karolainemorgado/pantori. Criado e enviado pelo Claude, com o GitHub já conectado no Mac.
- Decisão da Karol: público, mas sem nada pessoal. Brief, CLAUDE.md e AGENTS.md ficaram fora (no `.gitignore`) e continuam só no Mac. Antes de enviar, busca no conteúdo por email, sobrenome, família e busca de emprego: nada encontrado.
- Demo: https://pantori-rho.vercel.app, publicada pela Karol na Vercel (importando o repositório). Conferida no celular e no desktop: splash, onboarding, Welcome, Home, Pantry, List, Recipes, Settings, adicionar e Used something? carregam; página 404 funciona.
