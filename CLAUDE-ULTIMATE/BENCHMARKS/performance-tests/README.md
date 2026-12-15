# Performance tests

**Rodar:** `gudev/ferramentas/lighthouse.sh` (celular e computador).

## Metas
| Métrica | Meta | Referência já atingida |
|---|---|---|
| Lighthouse celular (performance) | ≥ 90 | GuDev Experience 2.0: 98 (LCP 2,1 s) |
| Lighthouse computador | ≥ 95 | GuDev Experience 2.0: 100 |
| LCP celular | ≤ 2,5 s | `gudev/17` §12 |
| WOW principal no celular | 60 fps | `quality-control/README.md` |
| Arquivo único | < ~2 MB (o que o app abre) | `CLAUDE.md` raiz |
| Acessibilidade / Boas práticas / SEO | 100 | GuDev Experience 2.0 |

Evidência de exemplo: `sites/gudev-experience/qa/` e `AUDITORIA.md`. Truques que levaram ao 98 (3D só no 1º gesto, JS depois da 1ª pintura, pôster do Blender como LCP) no `gudev/05`.
