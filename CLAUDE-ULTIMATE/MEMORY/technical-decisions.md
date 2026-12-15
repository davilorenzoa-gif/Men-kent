# Decisões técnicas (ponteiro)

| Decisão | Por quê | Onde está o detalhe |
|---|---|---|
| Entrega = **HTML único** (fotos e vídeo dentro) | Davi abre no celular; Gu sobe no Netlify | `gudev/ferramentas/arquivo_unico.py`, `previa_embutida.py` |
| JS puro por padrão; React só quando o projeto pede | Menos peso, HTML único | `gudev/06` |
| **GSAP** (grátis desde 04/2025) + ScrollTrigger; Lenis opcional | Padrão de motion | skill `motion-gudev`, `gsap-*` |
| **Three.js / WebGL2 puro** pra 3D | Controle e peso | skills `threejs-*`, `shader-dev` |
| **Blender 4.5 sem tela** pra render/quadros | Produto que se monta na rolagem sem vídeo de IA | PRENSA, GuDev Experience; `gudev/14` |
| HDRI e 3D do **Poly Haven** (CC0) | Licença limpa | `gudev/03`, `gudev/efeitos/hdri/` |
| Efeitos de terceiros (Profitize, MotionSites, Originkit, React Bits): **recriar do zero, nunca copiar código** | Licença; repo é público | `gudev/10`, `15`, `16`, `gudev/reactbits-knowledge/` |
| Hospedagem Netlify; domínio no nome do cliente | Processo comercial | `gudev/01` |
| Vídeo: HyperFrames / Three.js quadro a quadro + ffmpeg | Sem crédito de IA, controle total | `gudev/08`, `gudev/videos/` |
| Chaves só como segredo de rede do ambiente | Repo público | `gudev/13` |
