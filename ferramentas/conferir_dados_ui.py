#!/usr/bin/env python3
"""Confere que ui/dados/perguntas.js tem as mesmas perguntas dos JSON em perguntas/livros/.

Compara campo a campo, livro a livro, na mesma ordem. Sai com código 1 se algo diferir.
Uso (WSL ou Linux, na raiz do repositório): python3 ferramentas/conferir_dados_ui.py
"""
import glob
import json
import os
import sys

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
JS = os.path.join(RAIZ, "ui", "dados", "perguntas.js")
PREFIXO = "window.QUIZ_DADOS = "


def main():
    with open(JS, encoding="utf-8") as f:
        linhas = f.read().splitlines()
    linha = next(l for l in linhas if l.startswith(PREFIXO))
    dados = json.loads(linha[len(PREFIXO):].rstrip(";"))

    arquivos = sorted(glob.glob(os.path.join(RAIZ, "perguntas", "livros", "[0-9][0-9]-*.json")))
    erros = 0
    total_json = 0
    if len(arquivos) != len(dados["livros"]):
        print(f"ERRO: {len(arquivos)} arquivos JSON e {len(dados['livros'])} livros na tela")
        erros += 1
    for caminho, livro in zip(arquivos, dados["livros"]):
        with open(caminho, encoding="utf-8") as f:
            originais = json.load(f)
        total_json += len(originais)
        nome = os.path.basename(caminho)
        if not nome.startswith(f"{livro['num']:02d}-{livro['sigla']}"):
            print(f"ERRO: ordem dos livros: {nome} x {livro['num']}-{livro['sigla']}")
            erros += 1
        if originais != livro["perguntas"]:
            print(f"ERRO: {nome}: perguntas diferentes ({len(originais)} no JSON, {len(livro['perguntas'])} na tela)")
            erros += 1
    total_tela = sum(len(l["perguntas"]) for l in dados["livros"])
    print(f"JSON: {len(arquivos)} livros, {total_json} perguntas")
    print(f"Tela: {len(dados['livros'])} livros, {total_tela} perguntas (campo total = {dados['total']})")
    if total_tela != dados["total"] or total_tela != total_json:
        print("ERRO: totais diferentes")
        erros += 1
    print("RESULTADO: " + ("OK, iguais" if erros == 0 else f"{erros} ERRO(S)"))
    sys.exit(1 if erros else 0)


if __name__ == "__main__":
    main()
