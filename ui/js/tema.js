/* Aplica a cor (Padrão, Azul, Vinho, Verde) e o modo (claro/escuro) antes de desenhar a página
   (evita piscar). Igual ao site da ARC-1911 (assets/js/site.js).
   Ordem: ?cor=... e ?tema=... na URL (só capturas) > escolha guardada > padrão / preferência do aparelho. */
(function () {
  "use strict";
  var CORES = ["padrao", "azul", "vinho", "verde"];
  function ler(k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } }
  var raiz = document.documentElement;

  var modo = null;
  var m = /[?&]tema=(claro|escuro)/.exec(location.search);
  if (m) modo = m[1];
  if (!modo) modo = ler("quiz-arc1911-tema");
  if (modo !== "claro" && modo !== "escuro") {
    modo = (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) ? "escuro" : "claro";
  }

  var cor = null;
  var c = /[?&]cor=(padrao|azul|vinho|verde)/.exec(location.search);
  if (c) cor = c[1];
  if (!cor) cor = ler("quiz-arc1911-cor");
  if (CORES.indexOf(cor) < 0) cor = "padrao";

  raiz.setAttribute("data-modo", modo);
  raiz.setAttribute("data-cor", cor);
  raiz.className += " js";
})();
