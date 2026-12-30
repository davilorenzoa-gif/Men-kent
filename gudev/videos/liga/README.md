# LIGA (30/12/2026)
8 s, 9:16, 1080×1920, 24 q/s, com som. Teste do **cpp-3d-styles** (repo do vídeo do monstro no lago): filme 3D inteiro em C++, sem IA de vídeo, sem Blender e sem placa de vídeo.

**História:** rua molhada, tudo aceso menos uma loja. Um `_` de neon pisca na fachada, digita GUDEV, a porta de aço sobe e a luz escorre pelo asfalto.

- `gudev-liga.mp4`: pronto pra ver. Imagem nossa, sons Mixkit e USC (domínio público): pode anúncio.
- `projeto/`: `main.cpp` é a cena (nossa); `film.hpp`, `city.hpp` e `blocks.hpp` vêm do estudo 503 (MIT, aviso em `LICENCA-cpp-3d-styles.txt`, manter junto). `./render.sh` refaz em ~5 min.
- Tempos: struct `Hora` no topo do `main.cpp`. O nome do letreiro está em `letreiro()` (traço das letras), 5 letras.
- Som: `mapa.json` + `sons/sons.json`. Passou na avaliação da máquina; **falta o Davi ouvir** (`AVALIACAO-AUDITIVA.md`).
- Limites: objetos simples (garrafas, balcão e vasos têm cara de maquete). Texto e chamada não entraram.
