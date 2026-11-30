// Créditos finais (as linhas das fotos vêm de creditos_fotos.js, gerado por prep_fotos.py)
(function () {
  const N = (typeof NOMES_CREDITOS !== 'undefined') ? NOMES_CREDITOS : null;
  const fotos = (window.CREDITOS_FOTOS || []).map(l => `<p class="s">${l}</p>`).join('');
  window.CREDITOS = `
  <div class="big">ÁFRICA</div><p style="font:500 22px/1 Sans;letter-spacing:.5em;color:#e2c88f;margin-top:22px;text-transform:uppercase">entre crises e transformações</p>
  <h3>Apresentação</h3><p>__APRESENTACAO__</p>
  <h3>Dados e manchetes</h3>
  <p class="s">USGS, Mineral Commodity Summaries 2026 · INSP (RD Congo), via Observador, 29/11/2026 · AllAfrica, 22/10/2026</p>
  <p class="s">Euronews, 03/08/2026 · UNAIDS, 2026 · FMI, 30/03/2026 · ONU/OCHA, Plano Humanitário do Sudão 2026</p>
  <p class="s">Al Jazeera, 18/11/2026 · AP, 19/06/2026, 16/06/2026 e novembro de 2026 · International Crisis Group · ONU/OCHA (Camarões)</p>
  <p class="s">The Star e Citizen Digital (Quênia), 27/11/2026 · The Irish Times, 25/11/2026 · Reuters/TimesLIVE, 03/11/2026</p>
  <p class="s">Al Jazeera, 24/11/2026 · Bloomberg via pv magazine, 27/11/2026 · Insider Sport, 25/11/2026 · The National · Carta da ONU · União Africana</p>
  <p class="s">Manchetes estrangeiras em tradução livre.</p>
  <h3>Mapas e satélite</h3>
  <p class="s">NASA Blue Marble e Black Marble (domínio público) · fronteiras: Natural Earth (domínio público)</p>
  <h3>Fotografias · Wikimedia Commons</h3>${fotos}
  <p class="s">Bandeiras: Wikimedia Commons (domínio público)</p>
  <p class="s">Fotos marcadas como "imagem de arquivo" ilustram o tema e não mostram os acontecimentos citados.</p>
  <h3>Trilha e efeitos sonoros</h3><p class="s">compostos por código para este vídeo</p>
  <h3>Narração da parte III</h3><p class="s">voz gerada no ElevenLabs a partir do texto do apresentador</p>
  <p style="margin-top:80px;font:400 18px/1 Mono;letter-spacing:.2em;color:rgba(255,255,255,.5)">TRABALHO ESCOLAR · 2026</p>`;
})();
