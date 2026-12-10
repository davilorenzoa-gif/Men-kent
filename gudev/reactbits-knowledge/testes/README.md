# Testes do kit e do Lab (auditoria de 10/12/2026)

Rodar da raiz do repositório (Playwright já vem instalado no ambiente da nuvem):

```bash
node gudev/reactbits-knowledge/testes/kit.test.js   # 28 testes: os 16 efeitos numa página mínima (mouse, toque, teclado, reduzir movimento, sem WebGL, shader quebrado, contexto WebGL perdido)
cd /tmp && npm pack axe-core@4 && tar xzf axe-core-*.tgz && cd -   # 1ª vez, pro teste de acessibilidade
AXE=/tmp/package/axe.min.js node gudev/reactbits-knowledge/testes/lab.test.js   # 22 testes do Lab: desempenho, painel, links, acessibilidade, teclado, 4 celulares
node gudev/reactbits-knowledge/testes/toque.test.js   # 3 testes de segurar com o dedo (soltar cedo, segurar, arrastar pra rolar)
```

Cada linha sai `PASSA` ou `FALHA` com a evidência entre colchetes. O Lab testado é o `examples/lab/lab-arquivo-unico.html` (regerar com `examples/lab/embutir.py` depois de mexer).

- `harness.html`: página mínima, sem o CSS do Lab, que prova que o kit funciona fora do Lab.
- `png.js`: lê o brilho médio de um print (pra saber se o WebGL desenhou).
- "Rolagem sem tarefa longa" falha aqui por limitação da máquina (Chromium sem placa de vídeo): ver `AUDITORIA-2026-12-10.md`.
