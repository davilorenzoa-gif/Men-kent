# Tutoriais de realismo no Blender (30/12/2026)

Primeiro estudo de YouTube com o Gemini assistindo (`gemini_ver`). O Gemini assistiu e contou; número que ele não conseguiu ler está fora daqui. O que está em "Testado" foi renderizado no copo da Péçaí (`gudev/videos/pecai-copo-3d/antes-depois.jpg`).

| Vídeo | Assistido? | O que fica |
|---|---|---|
| [The Key to Realism in Blender](https://www.youtube.com/watch?v=0OVEJVbklV0) (Kaizen, 14 min) | Sim | Realismo = sujeito + luz + câmera. Uma luz só quase nunca convence. Objeto limpo demais denuncia. Distorção de lente: valor mínimo, exagero fica falso |
| [7 Tips to Conquer Photorealism](https://www.youtube.com/watch?v=SaZOuHQROIg) (Blender Breakdown, 5 min) | Sim | Quina chanfrada (aplicar a escala antes), mancha na aspereza, luz em kelvin (quente < 4000, fria > 6000), PBR |
| [Lighting Products in Blender](https://www.youtube.com/watch?v=WI7eUwbi0Qo) (Taimur Ali, 4 min) | Sim | Luz de área esticada na vertical = risco contínuo no produto; `Spread` baixo segura a luz no produto; luz atrás separa do fundo; HDRI só enchendo (0,3); gobo de folha dentro do Spot (`Spot Size` 180°) |
| [Beer Render Walkthrough](https://www.youtube.com/watch?v=hG1Ldv-hT80) (Andy M Visuals) | **Não**, cota do dia acabou | Fazer: é bebida em vidro |
| [A New way to Approach Photorealism](https://www.youtube.com/watch?v=zIUCoFPjJ2A) (stache, 21 min) | **Não**, só descrição e capítulos | Fazer: 3D dentro de foto ou vídeo real |

**Não seguir:** `Filmic Log` como saída final (dica do 7 Tips, de versão antiga). No nosso 4.5 usamos AgX, que já segura o estouro.

## Testado no copo da Péçaí
| Antes | Depois | Resultado |
|---|---|---|
| Luzes de recorte rosa e lilás | Kelvin (4800 a 6500) | Comida com cor de comida |
| Luz de frente enchendo tudo (22 W) | Tira fina de 9 W | Volume e sombra de verdade no copo e na mesa |
| Chave larga, espalhando | Menor, de lado, `Spread` 80° | Textura no açaí e na fruta |
| Abertura 1,2 | **0,56** | Nossa cena tem 1 unidade = 10 cm: 1,2 valia f/12. **Dividir o f/ real por 10 nessa escala** |
| Fundo roxo neon | Roxo escuro com clarão menor | O que mais tirou a cara de 3D |
| Mesa lisa | Aspereza variando de 0,27 a 0,40 | Reflexo irregular. Acima disso vira mancha |
| Imagem limpa | `camera_pos.py`: brilho, vinheta 15%, franja ~1 px, grão | Grão no dobro disso já ficou feio |

**Erro no caminho:** subir a exposição junto com as luzes novas (0,9) lavou tudo. Primeiro a luz, depois a exposição (ficou 0,1).
**Ainda denuncia 3D:** granola toda do mesmo formato e tom, banana puxando pro laranja, corte do morango liso, rótulo perfeito demais. A cor máxima não baixou (C99 ~77, contra 26 da filmagem real do `26`).

## Cota
20 pedidos por dia por modelo; **os testes contam, e trocar de chave não zerou a conta**. Tentativa que dá erro parece contar também. Um pedido por vídeo, com todas as perguntas juntas; nada de teste "OK" antes. O modelo reserva estava lotado (503).
