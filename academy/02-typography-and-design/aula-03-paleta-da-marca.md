# Aula 3 · A paleta da marca

**Em uma frase:** a cor sai da fachada, do logo e do produto, uma domina, e o acento fica guardado pro botão.

## De onde vem
1. **Logo e fachada** (o vermelho do velocímetro da Drive Burguer, o ouro e o esmalte da medalha da Oliveira)
2. **O produto** (grão, massa, açúcar, couro, concreto: CURVA tem o fundo que torra junto)
3. **Fotos reais** do lugar
4. Sem marca forte: a sensação do nicho cria uma (Renan 4.0 inventou marfim, carvão, verde floresta, bronze)

## A estrutura
- **4 a 6 cores**, cada uma com nome e hex no plano.
- **Uma domina** (fundo ou campo principal).
- **Acento da marca** reservado pro botão de ação (lei de Von Restorff, módulo 05 aula 1).
- Neutros pro texto e linhas.
- Exemplo Renan 4.0: marfim (fundo), carvão (texto), verde floresta (seções escuras), **bronze só em filete e número**, pedra nos filetes.

## Paletas batidas (evitar)
Do filtro anti-IA (`gudev/03`):
- Fundo creme + serifa + terracota
- Fundo quase preto + um acento só (vermelho ou verde-limão)
- Gradiente roxo-azul (a cara do site de IA)
- Barbearia preta e dourada; doceria rosa-claro
- Joia com dourado em gradiente

Note: preto + acento **pode** dar certo no automotivo (Lando Norris, `gudev/17` §7.1), mas só se o acento for da marca e o resto do sistema tiver identidade. A paleta batida é a que vem sem motivo.

## Gradiente e vidro
- **Gradiente:** só se vier da marca (fachada, embalagem, logo).
- **Glassmorphism:** só com imagem ou vídeo atrás e quando o vidro resolve legibilidade. Nunca em grade de cards. Sempre com fallback sólido (`@supports not (backdrop-filter: blur(1px))`) (`gudev/06`).

## Contraste
- Texto com **4.5:1** no mínimo (AA).
- **Texto na cor da marca sobre fundo da mesma família some:** o nome roxo do açaí sobre a prévia roxa (`gudev/05`). Teste sempre.
- Cor nunca é a única informação (estado, erro, selecionado): junte ícone ou texto.

## Variáveis
Paleta vira variável CSS no topo, com o nome e o papel de cada uma comentado:
```css
:root{
  /* valores reais do Renan 4.0 (sites/renan-varginha/index.html) */
  --marfim:#F3F0E9;   /* fundo, domina */
  --carvao:#242923;   /* texto */
  --floresta:#344C43; /* seções escuras */
  --bronze:#B19A78;   /* acento: filete e número */
  --pedra:#D8D3C8;    /* filetes */
}
```
Trocar de cliente = trocar 4 linhas.
