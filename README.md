# Quiz Bíblico — Computador Windows

Passatempo Bíblico: perguntas dos 66 livros da Bíblia para jogar no computador, com o versículo e o aprendizado de cada resposta.

[![🪟 Baixar para Windows](https://img.shields.io/badge/%F0%9F%AA%9F%20Baixar%20para%20Windows-QuizBiblico--Windows.zip-6200EE?style=for-the-badge)](https://github.com/RomuloCSR/quiz-biblico-windows-app/releases/latest/download/QuizBiblico-Windows.zip)

## 🪟 [Baixar para Windows (clique aqui)](https://github.com/RomuloCSR/quiz-biblico-windows-app/releases/latest/download/QuizBiblico-Windows.zip)

**Grátis • Sem anúncios • Funciona sem internet • Sem instalar**

## Usar em 3 passos

1. Clique em **Baixar para Windows** acima. O arquivo `QuizBiblico-Windows.zip` é baixado.
2. Na pasta *Downloads*, clique com o botão direito no arquivo → **Extrair tudo...** → **Extrair**.
3. Abra a pasta `QuizBiblico` e dê **dois cliques** em **`QuizBiblico.exe`**.

> **Aviso de segurança:** se aparecer a tela azul **"O Windows protegeu o computador"**, clique em **Mais informações**
> e depois em **Executar assim mesmo**. O Windows mostra esse aviso para todo programa novo que não é de uma
> grande empresa. Não quer dizer que o programa tenha problema: ele não usa internet, não coleta dados
> e todo o código está aberto nesta página.

Não precisa instalar. Funciona no Windows 11 ou no Windows 10 atualizado.
Para levar no pendrive, copie a pasta `QuizBiblico` inteira. Mantenha juntos `QuizBiblico.exe`,
`WebView2Loader.dll` e a pasta `ui`: sem eles o app não abre.

## O que o app faz

- **1.338 perguntas** dos 66 livros da Bíblia.
- Jogue no **Geral**, no **Antigo Testamento**, no **Novo Testamento** ou **por livro**.
- 3 respostas e uma certa. Na dúvida, a **dica** mostra o versículo.
- Depois de responder, leia o **versículo** e o **aprendizado**.
- As perguntas não se repetem até saírem todas.
- **Placar** no fim de cada rodada e um próximo desafio, sempre um pouco maior.
- Cores e modo **claro ou escuro**. Botão **Indicar o app** copia o convite para colar no WhatsApp.
- Base: **Bíblia Almeida ARC-1911 · Versão 11/2026**.
- Grátis, sem anúncios, sem cadastro, sem coleta de dados e funciona sem internet.

## Links

- Site do projeto: [biblialivre.app.br/quiz-biblico](https://www.biblialivre.app.br/quiz-biblico/)
- Quiz Bíblico para celular Android: [quiz-biblico-celular-android-apk](https://github.com/RomuloCSR/quiz-biblico-celular-android-apk)
- Quiz Bíblico para computador Linux: [quiz-biblico-aplicativo-linux](https://github.com/RomuloCSR/quiz-biblico-aplicativo-linux)
- Versões anteriores: aba [Releases](https://github.com/RomuloCSR/quiz-biblico-windows-app/releases)

Doação espontânea para a obra via PIX: `21980934118`

---

## Para o desenvolvedor

Tudo o que o app precisa está neste repositório:

| Pasta | O que é |
|---|---|
| `ui/` | a tela do quiz (HTML, CSS, JS); `ui/dados/perguntas.js` é gerado |
| `perguntas/livros/` | as perguntas, um JSON por livro (fonte dos dados) |
| `windows/` | o app Windows (C++ + WebView2), scripts de montar e testar |
| `ferramentas/` | gerar e conferir os dados, gerar o ícone, teste do sorteio |

Precisa: MinGW-w64 (`g++` e `windres` no PATH) e Python 3 (no WSL ou no Windows).

Na raiz do repositório, no PowerShell:

```
wsl -e sh -c "python3 -B ferramentas/gerar_dados_ui.py && python3 -B ferramentas/conferir_dados_ui.py"
powershell -ExecutionPolicy Bypass -File windows\compilar.ps1
powershell -ExecutionPolicy Bypass -File windows\empacotar.ps1
```

O primeiro comando tem que terminar com `RESULTADO: OK, iguais`. O último gera `release-1.1\QuizBiblico-Windows.zip`
(fora do git) e mostra o SHA-256.

Testes (com a pasta do zip extraída):

```
powershell -ExecutionPolicy Bypass -File windows\capturar-janela.ps1 <caminho>\QuizBiblico.exe release-1.1\_capturas\inicio.png
powershell -ExecutionPolicy Bypass -File windows\testar-indicar.ps1 <caminho>\QuizBiblico.exe
```

- Ícone: `powershell -ExecutionPolicy Bypass -File ferramentas\gerar-icone-windows.ps1` (desenho em `ui/icone.svg`, precisa do Edge).
- Teste do sorteio: abra `ferramentas/teste-sorteio.html` no navegador.

Licença: [LICENSE](LICENSE).
