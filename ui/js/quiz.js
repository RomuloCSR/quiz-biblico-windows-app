/* Quiz Bíblico ARC-1911 - tela única (Início, Por livro, Pergunta e Resposta).
   Rotas pelo endereço (#inicio, #livros, #quiz/geral, #quiz/at, #quiz/nt, #quiz/livro-40),
   para o botão Voltar do celular funcionar dentro do WebView.
   Progresso guardado no localStorage; se não existir, fica só na memória.
   Parâmetros só para capturas e testes (não usados pelos apps):
     ?q=MAT-002   mostra essa pergunta    ?resp=certa|errada   já responde
     ?dica=1      abre a dica             ?tema=claro|escuro   (ver tema.js)
   Com qualquer um deles, nada é salvo. */
(function () {
  "use strict";

  var D = window.QUIZ_DADOS;
  var S = window.QuizSorteio;
  var LETRAS = ["A", "B", "C"];
  var CHAVE = "quiz-arc1911-progresso-v1";
  var CHAVE_TEMA = "quiz-arc1911-tema";
  var CHAVE_COR = "quiz-arc1911-cor";

  function $(id) { return document.getElementById(id); }

  /* Foco visível só para quem usa teclado: no toque ou no mouse a moldura não aparece
     (o foco continua indo para o lugar certo, para leitores de tela). */
  var raiz = document.documentElement;
  function marcarToque() { raiz.classList.add("toque"); }
  document.addEventListener("pointerdown", marcarToque, true);
  document.addEventListener("touchstart", marcarToque, true);
  document.addEventListener("keydown", function (ev) {
    if (ev.key === "Tab" || ev.key.indexOf("Arrow") === 0 || ev.key === "Enter" || ev.key === " ") raiz.classList.remove("toque");
  }, true);

  /* ---------- Parâmetros de captura ---------- */
  var params = {};
  location.search.replace(/^\?/, "").split("&").forEach(function (par) {
    if (!par) return;
    var kv = par.split("=");
    params[decodeURIComponent(kv[0])] = decodeURIComponent(kv[1] || "");
  });
  var demo = !!(params.q || params.resp || params.dica || params.tema || params.cor || params.sobre || params.fim || params.indicar || params.feitos);

  /* ---------- Armazenamento (com reserva em memória) ---------- */
  var memoria = {};
  var armazem = {
    ler: function (k) {
      if (demo) return memoria[k] || null;
      try { return window.localStorage.getItem(k); } catch (e) { return memoria[k] || null; }
    },
    gravar: function (k, v) {
      memoria[k] = v;
      if (demo) return;
      try { window.localStorage.setItem(k, v); } catch (e) { /* sem localStorage: fica na memória */ }
    }
  };

  /* ---------- Dados ---------- */
  var porId = {};
  var livroDe = {};
  var modos = { geral: [], at: [], nt: [] };
  D.livros.forEach(function (l) {
    modos["livro-" + l.num] = [];
    l.perguntas.forEach(function (q) {
      porId[q.id] = q;
      livroDe[q.id] = l;
      modos.geral.push(q.id);
      modos[l.testamento === "AT" ? "at" : "nt"].push(q.id);
      modos["livro-" + l.num].push(q.id);
    });
  });

  function milhar(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, "."); }
  function plural(n, um, varios) { return milhar(n) + " " + (n === 1 ? um : varios); }

  function nomeModo(m) {
    if (m === "geral") return "Geral";
    if (m === "at") return "Antigo Testamento";
    if (m === "nt") return "Novo Testamento";
    var l = D.livros[parseInt(m.slice(6), 10) - 1];
    return l ? l.nome : "";
  }

  /* ---------- Progresso ---------- */
  var progresso = {};
  try { progresso = JSON.parse(armazem.ler(CHAVE) || "{}") || {}; } catch (e) { progresso = {}; }
  function salvar() { armazem.gravar(CHAVE, JSON.stringify(progresso)); }

  /* ---------- Livros terminados (melhor placar de cada) ----------
     { "65": 6, "40": 24 } = Judas terminado com 6 certas, Mateus com 24.
     ?feitos=65:6,40:24 na URL só para capturas e testes. */
  var CHAVE_FEITOS = "quiz-arc1911-feitos-v1";
  var feitos = {};
  try { feitos = JSON.parse(armazem.ler(CHAVE_FEITOS) || "{}") || {}; } catch (e) { feitos = {}; }
  if (params.feitos) params.feitos.split(",").forEach(function (p) {
    var kv = p.split(":");
    if (kv[0]) feitos[kv[0]] = parseInt(kv[1], 10) || 0;
  });
  function salvarFeitos() { armazem.gravar(CHAVE_FEITOS, JSON.stringify(feitos)); }

  /* ---------- Início e lista de livros ---------- */
  $("subGeral").textContent = "Bíblia toda · " + plural(modos.geral.length, "pergunta", "perguntas");
  $("subAT").textContent = "Gênesis a Malaquias · " + plural(modos.at.length, "pergunta", "perguntas");
  $("subNT").textContent = "Mateus a Apocalipse · " + plural(modos.nt.length, "pergunta", "perguntas");
  $("sobreTotal").textContent = milhar(D.total) + " perguntas dos 66 livros, com dica e versículo.";

  $("qtdAT").textContent = "39 livros";
  $("qtdNT").textContent = "27 livros";
  D.livros.forEach(function (l) {
    var a = document.createElement("a");
    a.className = "livro";
    a.href = "#quiz/livro-" + l.num;
    var n = document.createElement("span");
    n.className = "livro-nome";
    n.textContent = l.nome;
    var c = document.createElement("span");
    c.className = "livro-qtd";
    c.textContent = plural(l.perguntas.length, "pergunta", "perguntas");
    var f = document.createElement("span");
    f.className = "livro-feito";
    f.id = "feito-" + l.num;
    f.hidden = true;
    a.appendChild(n);
    a.appendChild(c);
    a.appendChild(f);
    $(l.testamento === "AT" ? "livrosAT" : "livrosNT").appendChild(a);
  });

  /* Marca discreta nos livros já terminados: "✓ 6/6" (melhor placar). */
  function marcarFeitos() {
    D.livros.forEach(function (l) {
      var el = $("feito-" + l.num);
      var melhor = feitos[l.num];
      if (melhor === undefined) { el.hidden = true; return; }
      el.textContent = "✓ " + melhor + "/" + l.perguntas.length;
      el.setAttribute("aria-label", "terminado, melhor placar " + melhor + " de " + l.perguntas.length);
      el.hidden = false;
    });
  }
  marcarFeitos();

  /* ---------- Próximo desafio (sempre maior) ----------
     Depois de um livro: um livro de 30 perguntas do mesmo Testamento, ainda não terminado,
     sorteado (varia). Se todos os de 30 do Testamento já foram terminados: o Testamento inteiro.
     Depois de AT ou NT: o Geral. Depois do Geral: parabéns e jogar o Geral de novo. */
  function sugerirDesafio(m) {
    if (m === "geral") {
      return { texto: "Parabéns! Você respondeu a Bíblia toda. Que tal ir mais longe e acertar ainda mais?", botao: "Jogar o Geral de novo ›", modo: "geral" };
    }
    if (m === "at" || m === "nt") {
      return { texto: "Próximo desafio: que tal o Geral, com " + milhar(modos.geral.length) + " perguntas da Bíblia toda?", botao: "Aceitar o desafio ›", modo: "geral" };
    }
    var atual = D.livros[parseInt(m.slice(6), 10) - 1];
    var opcoes = D.livros.filter(function (b) {
      return b.num !== atual.num && b.testamento === atual.testamento &&
        b.perguntas.length === 30 && feitos[b.num] === undefined;
    });
    if (opcoes.length) {
      var b = opcoes[Math.floor(Math.random() * opcoes.length)];
      return { texto: "Próximo desafio: que tal " + b.nome + ", com " + b.perguntas.length + " perguntas?", botao: "Aceitar o desafio ›", modo: "livro-" + b.num };
    }
    var t = atual.testamento === "AT" ? "at" : "nt";
    return { texto: "Próximo desafio: que tal o " + nomeModo(t) + " inteiro, com " + milhar(modos[t].length) + " perguntas?", botao: "Aceitar o desafio ›", modo: t };
  }
  window.QuizTeste = { sugerir: sugerirDesafio, feitos: feitos };

  /* ---------- Telas ---------- */
  var telas = ["telaInicio", "telaLivros", "telaQuiz", "telaFim"];
  function mostrar(id, onde) {
    telas.forEach(function (t) { $(t).hidden = (t !== id); });
    $("onde").textContent = onde;
    if (id !== "telaQuiz") $("barraProxima").hidden = true;
    window.scrollTo(0, 0);
  }

  /* ---------- Números dos versículos ----------
     Quando o texto tem mais de um versículo (ex.: "Gênesis 13:8-9"), o número de cada um
     ("8 E disse... 9 Não está...") vira um número pequeno, sobrescrito, na cor do tema.
     Só os números esperados pela referência, na ordem, são marcados; o texto não muda. */
  function numerosDaRef(ref) {
    var m = /:([\d,\s\-–]+)\s*$/.exec(ref || "");
    if (!m) return [];
    var lista = [];
    m[1].split(",").forEach(function (parte) {
      var ab = parte.split(/[-–]/);
      var a = parseInt(ab[0], 10), b = parseInt(ab[ab.length - 1], 10);
      if (isNaN(a)) return;
      if (isNaN(b) || b < a || b - a > 60) b = a;
      for (var n = a; n <= b; n++) lista.push(n);
    });
    return lista;
  }
  function montarVersos(el, texto, ref) {
    el.innerHTML = "";
    var nums = numerosDaRef(ref);
    if (nums.length < 2) { el.textContent = texto; return; }
    var pos = 0, partes = [];
    nums.forEach(function (n) {
      var re = new RegExp("(^|\\s)(" + n + ")\\s", "g");
      re.lastIndex = pos;
      var achou = re.exec(texto);
      if (!achou) return;
      var ini = achou.index + achou[1].length;
      partes.push({ ini: ini, fim: re.lastIndex, n: n });
      pos = re.lastIndex;
    });
    if (partes.length < 2) { el.textContent = texto; return; }
    var cursor = 0;
    partes.forEach(function (p) {
      if (p.ini > cursor) el.appendChild(document.createTextNode(texto.slice(cursor, p.ini)));
      var sup = document.createElement("sup");
      sup.className = "vn";
      sup.textContent = String(p.n);
      el.appendChild(sup);
      cursor = p.fim;
    });
    el.appendChild(document.createTextNode(texto.slice(cursor)));
  }

  /* ---------- Quiz ---------- */
  var modoAtual = null;
  var sorteio = null;
  var perguntaAtual = null;
  var respondida = false;
  var recomecar = false;
  var desafio = null;

  function abrirModo(m) {
    if (!modos[m]) { location.hash = "#inicio"; return; }
    modoAtual = m;
    sorteio = new S.Sorteio(modos[m], progresso[m]);
    if (params.fim) {
      /* só capturas: finge que a volta acabou com esse número de acertos */
      sorteio.estado.pos = sorteio.estado.ordem.length;
      sorteio.estado.aberta = false;
      sorteio.estado.acertos = Math.min(parseInt(params.fim, 10) || 0, sorteio.estado.ordem.length);
    }
    if (sorteio.acabou() && !params.q) {
      if (!recomecar) { mostrarFim(); return; }
      sorteio.proximo(); /* desafio aceito num modo já terminado: começa de novo */
      sorteio.estado.aberta = false;
      sorteio.estado.pos = 0;
    }
    recomecar = false;
    mostrar("telaQuiz", "Sabedoria e Conhecimento");
    var id;
    if (sorteio.estado.aberta && sorteio.atual()) {
      id = sorteio.atual();
    } else {
      id = sorteio.proximo();
    }
    if (params.q && porId[params.q]) id = params.q;
    guardar();
    desenharPergunta(id);
    if (params.resp) {
      var certa = LETRAS.indexOf(porId[id].correta);
      var escolha = params.resp === "certa" ? certa : (certa + 1) % 3;
      var botoes = $("opcoes").children;
      for (var i = 0; i < botoes.length; i++) {
        if (parseInt(botoes[i].getAttribute("data-original"), 10) === escolha) { responder(botoes[i], false); break; }
      }
    } else if (params.dica) {
      alternarDica();
    }
  }

  function guardar() { progresso[modoAtual] = sorteio.estado; salvar(); }

  function desenharPergunta(id) {
    var q = porId[id];
    var l = livroDe[id];
    perguntaAtual = q;
    respondida = false;
    var e = sorteio.estado;
    $("indicador").textContent = nomeModo(modoAtual) + " · " + milhar(e.pos) + " de " + milhar(e.ordem.length);
    atualizarPlacar();
    var aviso = $("aviso");
    if (sorteio.recomecou) {
      aviso.textContent = "Você já viu todas as " + milhar(e.ordem.length) + " perguntas deste modo. Elas foram embaralhadas de novo.";
      aviso.hidden = false;
    } else {
      aviso.hidden = true;
    }
    var lp = $("livroDaPergunta");
    if (modoAtual.indexOf("livro-") === 0) { lp.hidden = true; } else { lp.textContent = "Livro: " + l.nome; lp.hidden = false; }
    $("pergunta").textContent = q.pergunta;

    var caixa = $("opcoes");
    caixa.innerHTML = "";
    var ordem = S.embaralhar([0, 1, 2]);
    ordem.forEach(function (original, pos) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "opcao";
      b.setAttribute("data-original", String(original));
      var letra = document.createElement("span");
      letra.className = "letra";
      letra.setAttribute("aria-hidden", "true");
      letra.textContent = LETRAS[pos];
      var texto = document.createElement("span");
      texto.className = "opcao-texto";
      texto.textContent = q.opcoes[original];
      var marca = document.createElement("span");
      marca.className = "marca-resp";
      marca.setAttribute("aria-hidden", "true");
      b.setAttribute("aria-label", LETRAS[pos] + ": " + q.opcoes[original]);
      b.appendChild(letra);
      b.appendChild(texto);
      b.appendChild(marca);
      b.addEventListener("click", function () { responder(b, true); });
      caixa.appendChild(b);
    });

    $("textoDica").textContent = q.dica;
    $("btnDica").hidden = false;
    $("btnDica").setAttribute("aria-expanded", "false");
    $("caixaDica").hidden = true;
    $("dicaRef").textContent = q.versiculo;
    montarVersos($("dicaTexto"), q.texto, q.versiculo);
    $("resultado").hidden = true;
    $("barraProxima").hidden = true;
  }

  function atualizarPlacar() {
    $("placar").textContent = "Acertos: " + milhar(sorteio.estado.acertos) + " de " + milhar(sorteio.respondidas());
  }

  /* ---------- Placar final ---------- */
  function mostrarFim() {
    var e = sorteio.estado;
    var nome = nomeModo(modoAtual);
    var livro = modoAtual.indexOf("livro-") === 0;
    mostrar("telaFim", "Sabedoria e Conhecimento");
    $("fimModo").textContent = nome;
    $("fimAcertos").textContent = milhar(e.acertos);
    $("fimTotal").textContent = milhar(e.ordem.length);
    $("fimFrase").textContent = nome + ": você acertou " + milhar(e.acertos) + " de " + milhar(e.ordem.length) + ".";
    var parte = e.ordem.length ? e.acertos / e.ordem.length : 0;
    $("fimMsg").textContent = parte >= 0.9 ? "Excelente! Continue lendo a Bíblia." :
      parte >= 0.6 ? "Muito bem! A leitura faz crescer no conhecimento." :
      "Bom começo! Leia os versículos das dicas e jogue de novo.";
    var outro = $("btnOutro");
    if (livro) { outro.textContent = "Escolher outro livro"; outro.href = "#livros"; }
    else { outro.textContent = "Voltar ao início"; outro.href = "#inicio"; }
    if (livro) {
      var num = modoAtual.slice(6);
      if (feitos[num] === undefined || e.acertos > feitos[num]) feitos[num] = e.acertos;
      salvarFeitos();
      marcarFeitos();
    }
    desafio = sugerirDesafio(modoAtual);
    $("fimDesafio").textContent = desafio.texto;
    $("btnDesafio").textContent = desafio.botao;
    /* no Geral o desafio já é "Jogar o Geral de novo": não repete o botão */
    $("btnDeNovo").hidden = (desafio.modo === modoAtual);
    $("fimTitulo").focus();
  }

  $("btnDesafio").addEventListener("click", function () {
    if (!desafio) return;
    if (desafio.modo === modoAtual) { $("btnDeNovo").click(); return; }
    recomecar = true;
    location.hash = "#quiz/" + desafio.modo;
  });

  $("btnDeNovo").addEventListener("click", function () {
    params.q = params.resp = params.dica = params.fim = "";
    var id = sorteio.proximo(); /* a volta acabou: embaralha de novo e zera o placar */
    guardar();
    mostrar("telaQuiz", "Sabedoria e Conhecimento");
    desenharPergunta(id);
    $("pergunta").focus();
  });

  function alternarDica() {
    var cx = $("caixaDica");
    cx.hidden = !cx.hidden;
    $("btnDica").setAttribute("aria-expanded", cx.hidden ? "false" : "true");
  }

  function responder(botao, focar) {
    if (respondida) return;
    respondida = true;
    var q = perguntaAtual;
    var certa = LETRAS.indexOf(q.correta);
    var escolha = parseInt(botao.getAttribute("data-original"), 10);
    var acertou = escolha === certa;
    var letraCerta = "";
    var botoes = $("opcoes").children;
    for (var i = 0; i < botoes.length; i++) {
      var b = botoes[i];
      var orig = parseInt(b.getAttribute("data-original"), 10);
      b.disabled = true;
      if (orig === certa) {
        b.className += " certa";
        b.lastChild.textContent = "✓";
        letraCerta = LETRAS[i];
      } else if (b === botao) {
        b.className += " errada";
        b.lastChild.textContent = "✗";
      }
    }
    sorteio.estado.aberta = false;
    if (acertou) sorteio.estado.acertos += 1;
    atualizarPlacar();
    guardar();

    var v = $("veredito");
    v.className = "veredito " + (acertou ? "ok" : "erro");
    v.textContent = acertou ? "✓ Muito bem! Resposta certa." : "✗ Não foi dessa vez. A resposta certa é a letra " + letraCerta + ".";
    $("respRef").textContent = "\uD83D\uDCD6 " + q.versiculo;
    montarVersos($("respTexto"), q.texto, q.versiculo);
    $("respAprendizado").textContent = q.aprendizado;
    $("btnDica").hidden = true;
    $("caixaDica").hidden = true;
    $("resultado").hidden = false;
    $("btnProxima").innerHTML = sorteio.acabou() ? "Ver resultado &#8250;" : "Próxima pergunta &#8250;";
    $("barraProxima").hidden = false;
    if (focar) v.focus({ preventScroll: true });
  }

  $("btnDica").addEventListener("click", alternarDica);
  $("btnProxima").addEventListener("click", function () {
    params.q = params.resp = params.dica = "";
    if (sorteio.acabou()) { mostrarFim(); return; }
    var id = sorteio.proximo();
    guardar();
    desenharPergunta(id);
    window.scrollTo(0, 0);
    $("pergunta").focus();
  });

  /* ---------- Rotas ---------- */
  function rota() {
    var h = location.hash.replace(/^#/, "");
    if (h === "livros") { modoAtual = null; marcarFeitos(); mostrar("telaLivros", "Sabedoria e Conhecimento"); return; }
    if (h.indexOf("quiz/") === 0) { abrirModo(h.slice(5)); return; }
    modoAtual = null;
    mostrar("telaInicio", "Sabedoria e Conhecimento");
  }
  window.addEventListener("hashchange", rota);

  /* Botão Voltar do Android (o app chama QuizVoltar()): fecha o Sobre; da pergunta de um livro
     volta à lista de livros; das outras telas volta ao Início; no Início devolve "sair". */
  window.QuizVoltar = function () {
    if (!$("sobre").hidden) { fecharSobre(); return "ok"; }
    var h = location.hash.replace(/^#/, "");
    if (h === "" || h === "inicio") return "sair";
    var destino = h.indexOf("quiz/livro-") === 0 ? "#livros" : "#inicio";
    location.replace(location.href.split("#")[0] + destino);
    return "ok";
  };
  $("btnInicio").addEventListener("click", function () {
    if (location.hash && location.hash !== "#inicio") location.hash = "#inicio"; else rota();
  });

  /* ---------- Modo claro/escuro ---------- */
  var LUA = '<svg class="simbolo" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M20.6 14.9A8.8 8.8 0 0 1 9.1 3.4a9 9 0 1 0 11.5 11.5Z"/></svg>';
  var SOL = '<svg class="simbolo" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.6" fill="currentColor"/>' +
    '<path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" d="M12 1.8v2.6M12 19.6v2.6M1.8 12h2.6M19.6 12h2.6M4.8 4.8l1.8 1.8M17.4 17.4l1.8 1.8M4.8 19.2l1.8-1.8M17.4 6.6l1.8-1.8"/></svg>';
  function rotuloTema() {
    var escuro = document.documentElement.getAttribute("data-modo") === "escuro";
    var b = $("btnTema");
    b.innerHTML = escuro ? SOL : LUA;
    b.setAttribute("aria-label", escuro ? "Modo claro" : "Modo escuro");
  }
  $("btnTema").addEventListener("click", function () {
    var novo = document.documentElement.getAttribute("data-modo") === "escuro" ? "claro" : "escuro";
    document.documentElement.setAttribute("data-modo", novo);
    armazem.gravar(CHAVE_TEMA, novo);
    rotuloTema();
  });
  rotuloTema();

  /* ---------- Cor (Padrão, Azul, Vinho, Verde), como no site da ARC-1911 ---------- */
  var CORES = ["padrao", "azul", "vinho", "verde"];
  var NOMES_COR = { padrao: "Padrão", azul: "Azul", vinho: "Vinho", verde: "Verde" };
  function rotuloCor() {
    var cor = document.documentElement.getAttribute("data-cor") || "padrao";
    $("btnCor").setAttribute("aria-label", "Trocar a cor (agora: " + NOMES_COR[cor] + ")");
  }
  $("btnCor").addEventListener("click", function () {
    var atual = document.documentElement.getAttribute("data-cor");
    var nova = CORES[(CORES.indexOf(atual) + 1) % CORES.length];
    document.documentElement.setAttribute("data-cor", nova);
    armazem.gravar(CHAVE_COR, nova);
    rotuloCor();
  });
  rotuloCor();

  /* ---------- Sobre ---------- */
  var antesDoSobre = null;
  function abrirSobre() {
    antesDoSobre = document.activeElement;
    $("sobre").hidden = false;
    $("btnFecharSobre").focus();
  }
  function fecharSobre() {
    $("sobre").hidden = true;
    if (antesDoSobre && antesDoSobre.focus) antesDoSobre.focus();
  }
  $("btnSobre").addEventListener("click", abrirSobre);
  $("btnFecharSobre").addEventListener("click", fecharSobre);
  $("sobre").addEventListener("click", function (ev) { if (ev.target === $("sobre")) fecharSobre(); });
  document.addEventListener("keydown", function (ev) {
    if ((ev.key === "Escape" || ev.key === "Esc") && !$("sobre").hidden) fecharSobre();
  });
  if (params.sobre) abrirSobre();

  /* ---------- Indicar o app ----------
     No APK: ponte QuizApp.compartilhar (abre o compartilhar do Android: WhatsApp, Telegram, e-mail).
     Navegador com navigator.share (celular): compartilhar do sistema.
     PC: copia o texto e avisa "Copiado". */
  function textoIndicar() {
    return "Quiz Bíblico - Passatempo Bíblico\n" +
      "Sabedoria e Conhecimento com " + milhar(D.total) + " perguntas dos 66 livros.\n" +
      "Base: Bíblia Almeida ARC-1911 · Ver. 11/26\n" +
      "Grátis, sem anúncios e funciona sem internet.\n\n" +
      "Baixe aqui:\n" +
      "Android (celular): https://github.com/RomuloCSR/quiz-biblico-celular-android-apk\n" +
      "Windows (computador): https://github.com/RomuloCSR/quiz-biblico-windows-app\n" +
      "Linux (computador): https://github.com/RomuloCSR/quiz-biblico-aplicativo-linux\n" +
      "Site: https://www.biblialivre.app.br/quiz-biblico/\n\n" +
      "Doação espontânea para a obra via PIX: 21980934118";
  }
  var tempoAviso = null;
  function avisar(msg) {
    var a = $("aviso-copiado");
    a.textContent = msg;
    a.hidden = false;
    clearTimeout(tempoAviso);
    tempoAviso = setTimeout(function () { a.hidden = true; }, 2600);
  }
  function copiarTexto(t) {
    function reserva() {
      var area = document.createElement("textarea");
      area.value = t;
      area.setAttribute("readonly", "");
      area.style.position = "fixed"; area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      var ok = false;
      try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
      document.body.removeChild(area);
      avisar(ok ? "Copiado! Cole no WhatsApp, e-mail ou onde quiser." : "Não deu para copiar.");
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(t).then(function () {
        avisar("Copiado! Cole no WhatsApp, e-mail ou onde quiser.");
      }, reserva);
    } else {
      reserva();
    }
  }
  function indicar() {
    var t = textoIndicar();
    if (window.QuizApp && window.QuizApp.compartilhar) { window.QuizApp.compartilhar(t); return; }
    if (navigator.share && /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent)) {
      navigator.share({ title: "Quiz Bíblico", text: t }).catch(function () { /* cancelado */ });
      return;
    }
    copiarTexto(t);
  }
  Array.prototype.forEach.call(document.querySelectorAll(".js-indicar"), function (b) {
    b.addEventListener("click", indicar);
  });
  if (params.indicar) avisar("Copiado! Cole no WhatsApp, e-mail ou onde quiser.");

  rota();
})();
