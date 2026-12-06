#!/usr/bin/env python3
"""Gera ui/dados/perguntas.js a partir de perguntas/livros/NN-XXX.json.

O arquivo é um script comum (window.QUIZ_DADOS = {...}), para a tela funcionar
abrindo o index.html direto do disco (file://) e dentro de WebView, sem servidor
e sem internet (um .json solto não carrega por file:// em vários navegadores).
Só usa pastas deste repositório.

Uso (WSL ou Linux, na raiz do repositório):
    python3 ferramentas/gerar_dados_ui.py
Depois confira com:
    python3 ferramentas/conferir_dados_ui.py
"""
import glob
import json
import os
import re
import sys

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ENTRADA = os.path.join(RAIZ, "perguntas", "livros")
SAIDA = os.path.join(RAIZ, "ui", "dados", "perguntas.js")
CAMPOS = ["id", "livro", "pergunta", "opcoes", "correta", "dica", "versiculo", "texto", "aprendizado"]


def carregar():
    arquivos = sorted(glob.glob(os.path.join(ENTRADA, "[0-9][0-9]-*.json")))
    if len(arquivos) != 66:
        sys.exit(f"ERRO: esperava 66 arquivos em {ENTRADA}, achei {len(arquivos)}")
    livros = []
    ids = set()
    for caminho in arquivos:
        nome_arq = os.path.basename(caminho)
        m = re.match(r"^(\d\d)-([0-9A-Z]{3})\.json$", nome_arq)
        if not m:
            sys.exit(f"ERRO: nome de arquivo inesperado: {nome_arq}")
        num = int(m.group(1))
        with open(caminho, encoding="utf-8") as f:
            perguntas = json.load(f)
        if not perguntas:
            sys.exit(f"ERRO: {nome_arq} está vazio")
        lista = []
        for q in perguntas:
            falta = [c for c in CAMPOS if c not in q]
            if falta:
                sys.exit(f"ERRO: {nome_arq} {q.get('id')}: faltam {falta}")
            if len(q["opcoes"]) != 3 or q["correta"] not in ("A", "B", "C"):
                sys.exit(f"ERRO: {nome_arq} {q['id']}: precisa de 3 opções e correta A, B ou C")
            if q["id"] in ids:
                sys.exit(f"ERRO: id repetido {q['id']}")
            ids.add(q["id"])
            lista.append({c: q[c] for c in CAMPOS})
        livros.append({
            "num": num,
            "sigla": m.group(2),
            "nome": perguntas[0]["livro"],
            "testamento": "AT" if num <= 39 else "NT",
            "perguntas": lista,
        })
    return livros


def main():
    livros = carregar()
    total = sum(len(l["perguntas"]) for l in livros)
    dados = {"edicao": "Bíblia Almeida ARC-1911 · Versão 11/2026", "total": total, "livros": livros}
    os.makedirs(os.path.dirname(SAIDA), exist_ok=True)
    corpo = json.dumps(dados, ensure_ascii=False, separators=(",", ":"))
    with open(SAIDA, "w", encoding="utf-8", newline="\n") as f:
        f.write("/* Gerado por scripts/gerar_dados_ui.py a partir de perguntas/livros/*.json. Não edite à mão. */\n")
        f.write("window.QUIZ_DADOS = " + corpo + ";\n")
    print(f"OK: {len(livros)} livros, {total} perguntas -> {SAIDA}")


if __name__ == "__main__":
    main()
