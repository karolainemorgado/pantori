// Como a demo aparece num navegador de computador: dentro de um celular ("mobile", padrão)
// ou ocupando a tela ("desktop"). A escolha fica guardada no navegador de quem visita.
export const VIEW_KEY = "pantori:view";
export const WIDE = 1024;

// Roda no <head>, antes do app carregar: em tela larga, abre a moldura de celular.
// Não roda dentro da própria moldura (iframe) nem no celular de verdade.
export const VIEW_SCRIPT = `(function(){try{
if(window.self!==window.top)return;
var p=location.pathname;
if(p.indexOf('/preview')===0||p.indexOf('/dev')===0)return;
if(window.innerWidth<${WIDE})return;
if(localStorage.getItem('${VIEW_KEY}')==='desktop')return;
location.replace('/preview?path='+encodeURIComponent(p+location.search));
}catch(e){}})();`;

// Só caminhos internos do app (nada de outro site).
export function safePath(p) {
  return typeof p === "string" && p.startsWith("/") && !p.startsWith("//") && !p.startsWith("/preview") ? p : "/";
}

export function setView(view) {
  try {
    localStorage.setItem(VIEW_KEY, view);
  } catch {}
}
