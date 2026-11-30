// ROTEIRO DO FILME (tempos em segundos do vídeo final, 25 qps).
// Narrações (trecho do áudio → início no filme):
//   A  "Olá a todos" (WA0046)         3,15–14,50  → 6,85     abertura sobre o globo
//   B  "Olá a todos" (WA0046)        14,70–101,37 → 29,00    capítulo I
//   C  conflitos (WA0027)             0,75–87,10  → 120,50   capítulo II
//   P  Paulin (AUD-WA0004, editado)   0–116,98    → 208,40   capítulo III (inserido em 30/11; ver INSERCAO no fim)
//   D  Vinnycius (ElevenLabs)         0–78,55     → 212,00 + INSERCAO.delta  capítulo IV
// Os tempos escritos abaixo são os da 1ª versão; tudo a partir de 207 s é empurrado por INSERCAO.delta no fim do arquivo.
// Nomes de quem apresenta cada parte (null = sem nome na tela).
const NOMES = { I: null, II: null, III: 'Paulin Bacana', IV: 'Vinnycius' };
const OFF = { A: 3.70, B: 14.30, C: 119.75, D: 212.0 };

const AFRICA = ['Algeria', 'Angola', 'Benin', 'Botswana', 'Burkina Faso', 'Burundi', 'Cameroon', 'Cabo Verde', 'Central African Rep.', 'Chad', 'Comoros', 'Congo', 'Dem. Rep. Congo', "Côte d'Ivoire", 'Djibouti', 'Egypt', 'Eq. Guinea', 'Eritrea', 'eSwatini', 'Ethiopia', 'Gabon', 'Gambia', 'Ghana', 'Guinea', 'Guinea-Bissau', 'Kenya', 'Lesotho', 'Liberia', 'Libya', 'Madagascar', 'Malawi', 'Mali', 'Mauritania', 'Mauritius', 'Morocco', 'Mozambique', 'Namibia', 'Niger', 'Nigeria', 'Rwanda', 'São Tomé and Principe', 'Senegal', 'Seychelles', 'Sierra Leone', 'Somalia', 'Somaliland', 'South Africa', 'S. Sudan', 'Sudan', 'Tanzania', 'Togo', 'Tunisia', 'Uganda', 'W. Sahara', 'Zambia', 'Zimbabwe'];

// ---------------- legendas (tempo do áudio original + deslocamento) ----------------
const S = (k, a, b, txt) => [a + OFF[k], b + OFF[k], txt];
const SUBS = [
  S('A', 3.30, 5.52, 'Quando falamos sobre a África hoje,'),
  S('A', 5.52, 9.10, 'precisamos olhar para um continente | enorme, diverso e estratégico,'),
  S('A', 9.26, 14.40, 'mas que enfrenta desafios profundos que muitas vezes | não recebem a devida atenção global.'),
  S('B', 14.90, 19.56, 'De um lado, a África concentra reservas essenciais | para a transição energética'),
  S('B', 19.56, 22.82, 'e a economia digital, com *minerais críticos*,'),
  S('B', 22.82, 26.74, 'e tem um papel central nas discussões | sobre *justiça climática*'),
  S('B', 26.74, 30.40, 'e reforma das instituições internacionais.'),
  S('B', 30.48, 35.80, 'Do outro, crises humanitárias e sanitárias | pressionam governos e populações.'),
  S('B', 35.80, 39.70, 'Um exemplo dramático que temos acompanhado recentemente'),
  S('B', 39.70, 43.60, 'é o surto de *ebola* na República Democrática do Congo,'),
  S('B', 43.60, 47.98, 'onde o número de casos já passou de *10 mil*'),
  S('B', 47.98, 51.24, 'e as mortes já ultrapassam *6 mil*,'),
  S('B', 51.24, 53.55, 'segundo dados oficiais,'),
  S('B', 53.55, 60.17, 'além do alerta sobre a chegada do caso na *Nigéria* | após mais de uma década.'),
  S('B', 60.17, 65.03, 'Ao mesmo tempo, organismos internacionais | têm chamado atenção'),
  S('B', 65.03, 73.94, 'para o risco de reversão nos avanços contra o *HIV/aids* | diante de cortes de financiamento,'),
  S('B', 73.94, 79.21, 'e para os impactos econômicos indiretos | de crises fora do continente,'),
  S('B', 79.21, 83.48, 'como tensões no *Oriente Médio* | e gargalos em rotas marítimas'),
  S('B', 83.48, 87.48, 'que encarecem energia, alimentos e fertilizantes.'),
  S('B', 87.48, 91.34, 'Entender esses acontecimentos ajuda a mostrar'),
  S('B', 91.34, 94.95, 'que o que ocorre na África não é isolado:'),
  S('B', 94.95, 101.30, 'afeta cadeias globais, a saúde pública | e o equilíbrio geopolítico mundial.'),

  S('C', 0.80, 4.38, 'Eu vou focar nos conflitos armados | que castigam diferentes regiões da África'),
  S('C', 4.38, 11.27, 'e mostram como disputas internas, identitárias e por recursos | se misturam a interesses externos.'),
  S('C', 11.27, 18.19, 'No nordeste do continente, a *guerra civil no Sudão* | segue como uma das maiores crises humanitárias do mundo,'),
  S('C', 18.19, 21.53, 'com confrontos entre forças armadas e grupos rivais,'),
  S('C', 21.53, 26.64, 'ataques que atingem civis e forte impacto | de armas e apoios vindos de fora,'),
  S('C', 26.64, 33.27, 'o que dificulta acordos de paz e ameaça estender a instabilidade | para o *Mar Vermelho* e o *Chifre da África*.'),
  S('C', 33.27, 37.30, 'Na África Central, o leste da *República Democrática do Congo*'),
  S('C', 37.30, 42.71, 'convive com confrontos recorrentes | envolvendo grupos armados como o *M23*'),
  S('C', 42.71, 49.14, 'e disputas em torno de minerais valiosos, | como cobalto, coltan e ouro,'),
  S('C', 49.14, 52.12, 'além de tensões fronteiriças históricas.'),
  S('C', 52.55, 55.85, 'Já na África Ocidental e no *Sahel*,'),
  S('C', 55.85, 60.59, 'a insegurança é marcada pela atuação de grupos extremistas'),
  S('C', 60.59, 65.59, 'e ataques contra forças de segurança e civis | na Nigéria e em países vizinhos.'),
  S('C', 65.59, 70.69, 'E não podemos esquecer conflitos prolongados | como o de *Camarões*,'),
  S('C', 70.69, 76.47, 'onde uma década de confrontos entre separatistas e forças estatais | já deixou milhares de mortos'),
  S('C', 76.47, 78.58, 'e centenas de milhares de deslocados.'),
  S('C', 78.58, 83.14, 'São conflitos complexos, com raízes históricas profundas,'),
  S('C', 83.14, 87.07, 'que exigem *soluções políticas*, | e não apenas respostas militares.'),

  S('D', 0.07, 4.57, 'Para fechar, eu trago acontecimentos recentes | que mostram o dia a dia,'),
  S('D', 4.57, 8.13, 'a justiça e os contrastes sociais do continente.'),
  S('D', 8.13, 11.28, 'No campo da justiça e da responsabilização criminal,'),
  S('D', 11.28, 16.90, 'o *Quênia* foi notícia recentemente com a condenação | do líder de uma seita ligada ao jejum extremo'),
  S('D', 16.90, 20.24, 'por homicídio culposo de mais de 100 pessoas,'),
  S('D', 20.24, 24.00, 'somando-se a condenações anteriores pelos mortos do grupo.'),
  S('D', 24.00, 29.09, 'Um caso que chocou o mundo pela dimensão da tragédia | e do abuso religioso.'),
  S('D', 29.09, 31.34, 'Na política e na sociedade *sul-africana*,'),
  S('D', 31.34, 37.82, 'houve comoção com a morte da primeira mulher vice-presidente | da África do Sul, aos 71 anos,'),
  S('D', 37.82, 44.00, 'em meio a um cenário de debates internos | sobre segurança, desigualdade e imigração.'),
  S('D', 44.00, 47.95, 'Também registramos episódios graves de acidentes e violência,'),
  S('D', 47.95, 52.63, 'como um grave acidente com um caminhão-tanque de combustível | perto do *Cairo*, no Egito,'),
  S('D', 52.63, 54.69, 'que deixou dezenas de mortos,'),
  S('D', 54.69, 59.33, 'além de relatos que mostram o peso humano | de conflitos antigos e novos.'),
  S('D', 59.33, 66.03, 'Ao mesmo tempo, surgem iniciativas e inovações locais | voltadas à sustentabilidade e à saúde,'),
  S('D', 66.03, 69.65, 'como o trabalho de sobreviventes apoiando crianças doentes'),
  S('D', 69.65, 74.20, 'e soluções de baixo custo para resfriamento | com energia solar e barro.'),
  S('D', 74.20, 78.42, 'É esse conjunto de fatos que compõe a realidade atual da África.'),
];

// ---------------- câmera do globo ----------------
// lon, lat do centro; R = raio do globo em px (900 ≈ África inteira na tela); ox/oy desloca o centro
const AF = { lon: 18, lat: 2, R: 880 };
const CAM = [
  { t: 0, lon: -38, lat: 6, R: 300 },
  { t: 7.5, lon: -6, lat: 6, R: 360, e: 'sine' },
  { t: 12.4, lon: 19, lat: 2, R: 860, e: 'inOut' },
  { t: 13.6, lon: 36.82, lat: -1.29, R: 5200, e: 'in' },        // mergulho em Nairóbi (vira foto)
  { t: 18.6, lon: 36.82, lat: -1.29, R: 5200 },
  { t: 24.6, lon: 18, lat: 2, R: 880, ox: 330, e: 'sine' },     // fundo do capítulo I
  { t: 29.4, lon: 18, lat: 2, R: 900, ox: 330 },
  { t: 31.0, lon: 20, lat: -2, R: 950, ox: 120, e: 'inOut' },    // minerais
  { t: 37.0, lon: 20, lat: -2, R: 1000, ox: 120, e: 'sine' },
  { t: 53.0, lon: 20, lat: -2, R: 1000, ox: 120 },
  { t: 56.0, lon: 28.6, lat: 0.2, R: 3600, ox: 260, e: 'inOut', hop: .6 }, // ebola: Ituri / Kivu do Norte
  { t: 67.0, lon: 28.9, lat: 0.4, R: 3900, ox: 260, e: 'sine' },
  { t: 69.6, lon: 19, lat: 6, R: 1500, ox: 0, e: 'inOut' },       // até a Nigéria
  { t: 74.4, lon: 18, lat: 6, R: 1560, ox: 0, e: 'sine' },
  { t: 93.0, lon: 18, lat: 6, R: 1560, ox: 0 },
  { t: 95.0, lon: 44, lat: 19, R: 1500, ox: 0, e: 'inOut' },      // Oriente Médio e rotas
  { t: 97.4, lon: 44, lat: 17, R: 1450, ox: 0, e: 'sine' },
  { t: 100.6, lon: 30, lat: 0, R: 640, ox: 0, e: 'inOut' },       // rota pelo Cabo
  { t: 103.0, lon: 25, lat: 6, R: 560, e: 'sine' },
  { t: 115.0, lon: 2, lat: 14, R: 400, e: 'sine' },               // globo, conexões
  { t: 119.6, lon: 18, lat: 4, R: 880, ox: 330, e: 'inOut' },     // capítulo II
  { t: 120.8, lon: 18, lat: 4, R: 880, ox: 300 },
  { t: 131.0, lon: 18, lat: 4, R: 900, ox: 300, e: 'sine' },
  { t: 133.4, lon: 29.5, lat: 14.2, R: 2700, ox: 220, e: 'inOut' }, // Sudão
  { t: 146.4, lon: 29.8, lat: 14.2, R: 2850, ox: 220, e: 'sine' },
  { t: 148.6, lon: 38.5, lat: 13, R: 1750, ox: 120, e: 'inOut' },  // Mar Vermelho e Chifre
  { t: 153.0, lon: 38.8, lat: 12.8, R: 1820, ox: 120, e: 'sine' },
  { t: 155.6, lon: 28.6, lat: -1.4, R: 4300, ox: 250, e: 'inOut', hop: .5 }, // Kivu
  { t: 162.4, lon: 28.8, lat: -1.5, R: 4500, ox: 250, e: 'sine' },
  { t: 164.4, lon: 27.4, lat: -5.6, R: 1900, ox: 250, e: 'inOut' },  // minerais (Kivu → Katanga)
  { t: 168.9, lon: 27.5, lat: -5.4, R: 1950, ox: 250, e: 'sine' },
  { t: 170.4, lon: 29.2, lat: -1.7, R: 5400, ox: 0, e: 'inOut' },   // fronteira com Ruanda
  { t: 172.0, lon: 29.2, lat: -1.7, R: 5500, ox: 0 },
  { t: 174.6, lon: 4, lat: 14, R: 1700, ox: 200, e: 'inOut', hop: .5 }, // Sahel
  { t: 185.2, lon: 5, lat: 13, R: 1760, ox: 200, e: 'sine' },
  { t: 187.6, lon: 11.2, lat: 6.2, R: 3700, ox: 250, e: 'inOut' },  // Camarões
  { t: 198.2, lon: 11.0, lat: 6.0, R: 3900, ox: 250, e: 'sine' },
  { t: 204.0, lon: 18, lat: 2, R: 900, ox: 0, e: 'inOut' },
  { t: 208.6, lon: 22, lat: 2, R: 880, ox: 330, e: 'sine' },        // capítulo III
  { t: 213.0, lon: 22, lat: 2, R: 880, ox: 330 },
  { t: 215.4, lon: 24, lat: 2, R: 900, ox: 0, e: 'inOut' },
  { t: 220.2, lon: 24, lat: 2, R: 920, ox: 0, e: 'sine' },
  { t: 222.8, lon: 38.6, lat: -2.6, R: 3600, ox: 260, e: 'inOut' }, // Quênia
  { t: 230.6, lon: 39.2, lat: -3.2, R: 4400, ox: 260, e: 'sine' },
  { t: 241.2, lon: 39.2, lat: -3.2, R: 4400, ox: 260 },
  { t: 243.4, lon: 26.5, lat: -28.5, R: 2600, ox: 250, e: 'inOut', hop: .4 }, // África do Sul
  { t: 249.8, lon: 27.2, lat: -26.8, R: 2900, ox: 250, e: 'sine' },
  { t: 256.0, lon: 27.2, lat: -26.8, R: 2900, ox: 250 },
  { t: 258.4, lon: 31.0, lat: 29.6, R: 4200, ox: 260, e: 'inOut', hop: .5 }, // Egito
  { t: 266.6, lon: 31.2, lat: 30.0, R: 5200, ox: 260, e: 'sine' },
  { t: 268.4, lon: 18, lat: 4, R: 900, ox: 0, e: 'inOut' },        // peso dos conflitos
  { t: 271.3, lon: 18, lat: 3, R: 920, ox: 0, e: 'sine' },
  { t: 276.8, lon: 18, lat: 3, R: 940, ox: 0, e: 'sine' },
  { t: 278.3, lon: 29.4, lat: 0.9, R: 3900, ox: 260, e: 'inOut' },     // creches ao lado dos centros de ebola
  { t: 281.6, lon: 29.5, lat: 0.8, R: 4200, ox: 260, e: 'sine' },
  { t: 283.6, lon: 18, lat: 2, R: 880, ox: 0, e: 'inOut' },
  { t: 286.0, lon: 18, lat: 2, R: 880, ox: 0 },
  { t: 290.4, lon: 18, lat: 2, R: 880, ox: 0, e: 'sine' },          // mosaico
  { t: 301.0, lon: 14, lat: 4, R: 330, ox: 0, e: 'inOut' },         // afastamento final
  { t: 307.0, lon: 8, lat: 4, R: 300, ox: 0, e: 'sine' },
];

// ---------------- parâmetros do globo ----------------
const GLOBE = {
  alpha: [[0, 0], [2.2, 1, 'out'], [306.3, 1], [306.45, 0]],
  light: [[0, 1], [11.0, 1], [13.0, 0], [100.6, 0], [103.5, .85], [116.5, .85], [119.4, 0], [290.6, 0], [295, 1]],
  night: [[0, 1], [300, 1]],
  cloud: [[0, .55], [11, .3], [13, 0], [101, 0], [104, .35], [117, .35], [119, 0], [290, 0], [296, .45]],
  grade: [[0, 0], [11, 0], [13.5, 1], [101, 1], [104, .3], [116.5, .3], [119.4, 1], [290, 1], [296, 0]],
  desat: [[0, 0], [12, 0], [14, .9], [120, .9], [122, 1.25], [206, 1.25], [209, .9], [290, .9], [296, 0]],
  expo: [[0, 1], [12, 1], [14, .82], [120, .82], [122, .62], [206, .62], [209, .8], [290, .8], [296, 1]],
  stars: [[0, 0], [1.5, 1], [11, .6], [12.6, 0], [101, 0], [104, .8], [116, .8], [119, 0], [292, 0], [298, 1]],
  atmo: [[0, 1], [11, 1], [13, 0], [101, 0], [104, 1], [117, 1], [119.4, 0], [291, 0], [296, 1]],
  // sol: [longitude, latitude] do ponto subsolar — amanhece sobre a África na abertura; anoitece no fim
  sun: [[0, [-95, 6]], [12, [12, 4]], [100, [40, 10]], [104, [60, 12]], [118, [40, 8]], [290, [-20, -8]], [303, [-120, -10]]],
};

// ---------------- vetores (mapa) ----------------
const P = (o) => o;
const VEC = [
  // abertura
  { type: 'grat', t0: 3, t1: 13.2, fin: 2, fout: .8 },
  { type: 'africa', t0: 8.6, t1: 13.0, draw: 2.6, fout: .6 },
  { type: 'borders', t0: 10.2, t1: 13.0, africaOnly: true, color: 'rgba(255,255,255,.22)', fout: .5 },
  // cap. I (fundo do título do capítulo)
  { type: 'africa', t0: 24.8, t1: 31.6, draw: 2.2, color: 'rgba(201,164,92,.9)' },
  { type: 'borders', t0: 25.4, t1: 53.4, africaOnly: true, color: 'rgba(255,255,255,.2)' },
  // minerais
  { type: 'country', t0: 30.4, t1: 33.9, name: 'Dem. Rep. Congo', label: 'RD CONGO', sub: 'cobalto', fout: .5 },
  { type: 'pin', t0: 30.9, t1: 33.9, at: [-12.0, 10.6], label: 'GUINÉ', sub: 'bauxita', dx: -50, dy: -36, align: 'right', fout: .5 },
  { type: 'pin', t0: 31.3, t1: 33.9, at: [29.8, -19.0], label: 'ZIMBÁBUE', sub: 'lítio', dx: 60, dy: 10, fout: .5 },
  { type: 'pin', t0: 31.7, t1: 33.9, at: [27.3, -25.6], label: 'ÁFRICA DO SUL', sub: 'platina', dx: 60, dy: 30, fout: .5 },
  // ebola na RD Congo
  { type: 'country', t0: 54.2, t1: 69.0, name: 'Dem. Rep. Congo', fill: 'rgba(194,65,47,.10)', stroke: 'rgba(226,90,70,.9)', glow: 'rgba(226,90,70,.6)', w: 2 },
  { type: 'borders', t0: 54.2, t1: 93.4, africaOnly: true, color: 'rgba(255,255,255,.22)' },
  { type: 'zone', t0: 55.4, t1: 69.0, at: [30.2, 1.7], r: 90, label: 'ITURI', sub: 'epicentro · Bunia', scaleWithZoom: false },
  { type: 'zone', t0: 56.0, t1: 69.0, at: [29.3, 0.1], r: 60, label: 'KIVU DO NORTE', sub: 'Beni · Butembo', dx: -84, dy: 44, align: 'right', scaleWithZoom: false },
  { type: 'label', t0: 56.4, t1: 68.6, at: [32.6, 2.6], text: 'UGANDA', font: '600 15px Sans', color: 'rgba(255,255,255,.6)' },
  { type: 'label', t0: 56.4, t1: 68.6, at: [29.9, -2.0], text: 'RUANDA', font: '600 15px Sans', color: 'rgba(255,255,255,.6)' },
  // Nigéria
  { type: 'route', t0: 69.4, t1: 74.4, pts: [[30.25, 1.56], [32.58, 0.35], [7.49, 9.06]], draw: 2.6, color: 'rgba(226,90,70,.95)', glow: 'rgba(226,90,70,.8)', fout: .6 },
  { type: 'country', t0: 70.6, t1: 74.4, name: 'Nigeria', fill: 'rgba(194,65,47,.16)', stroke: 'rgba(226,90,70,.9)', glow: 'rgba(226,90,70,.6)', fout: .6 },
  { type: 'pin', t0: 71.6, t1: 74.4, at: [7.49, 9.06], label: 'ABUJA', sub: '20/10/2026 · 1º caso em 12 anos', dx: -60, dy: -60, align: 'right', color: '#e25a46', fout: .6 },
  { type: 'pin', t0: 70.0, t1: 74.4, at: [32.58, 0.35], label: 'UGANDA', sub: 'trânsito da paciente', dx: 50, dy: 50, fout: .6 },
  // rotas marítimas
  { type: 'borders', t0: 93.4, t1: 101.6, color: 'rgba(255,255,255,.2)' },
  { type: 'label', t0: 94.6, t1: 101.0, at: [56.3, 26.6], text: 'ESTREITO DE HORMUZ', dx: 0, dy: -26, font: '600 15px Sans', color: '#e2c88f' },
  { type: 'label', t0: 95.0, t1: 101.0, at: [43.4, 12.6], text: 'BAB EL-MANDEB', dx: 96, dy: 18, font: '600 15px Sans', color: '#e2c88f' },
  { type: 'label', t0: 95.4, t1: 101.0, at: [32.35, 30.6], text: 'CANAL DE SUEZ', dx: -10, dy: -26, font: '600 15px Sans', color: '#e2c88f' },
  { type: 'route', t0: 93.8, t1: 101.4, pts: [[72, 7], [52, 12.5], [43.4, 12.6], [38.6, 20.0], [32.5, 29.6], [28.5, 33.6], [12, 36.6]], draw: 2.4, dash: [10, 8], blocked: 95.6, blockAt: [43.4, 12.6], fout: .5 },
  { type: 'route', t0: 93.8, t1: 101.4, pts: [[56.4, 26.5], [58.8, 22.5], [62, 18]], draw: 1.2, blocked: 95.2, blockAt: [56.6, 26.2], dot: false, fout: .5 },
  { type: 'route', t0: 97.4, t1: 103.0, pts: [[72, 7], [58, -6], [44, -24], [20, -36.5], [10, -24], [-8, 2], [-14, 20], [-8, 35.8]], draw: 3.4, color: 'rgba(226,200,143,.95)', fout: .8 },
  // conexões globais
  { type: 'arcs', t0: 103.6, t1: 116.4, from: [20, 4], to: [[116.4, 39.9], [4.35, 50.85], [-77.0, 38.9], [-46.6, -23.5], [72.9, 19.1], [55.3, 25.2], [37.6, 55.75], [-0.13, 51.5]], stagger: .5, draw: 1.8 },
  // cap. II: zonas de conflito
  { type: 'borders', t0: 117.2, t1: 207, africaOnly: true, color: 'rgba(255,255,255,.18)' },
  { type: 'africa', t0: 116.8, t1: 131.6, draw: 2, color: 'rgba(194,65,47,.75)' },
  { type: 'zone', t0: 121.4, t1: 131.6, at: [30, 15], r: 70, label: 'SUDÃO', scaleWithZoom: false },
  { type: 'zone', t0: 122.2, t1: 131.6, at: [28.8, -1.0], r: 52, label: 'LESTE DA RD CONGO', scaleWithZoom: false },
  { type: 'zone', t0: 123.0, t1: 131.6, at: [0, 15], r: 74, label: 'SAHEL', dx: -90, align: 'right', scaleWithZoom: false },
  { type: 'zone', t0: 123.8, t1: 131.6, at: [13, 11.5], r: 44, label: 'NIGÉRIA', dy: -40, dx: 50, scaleWithZoom: false },
  { type: 'zone', t0: 124.6, t1: 131.6, at: [10.2, 5.8], r: 36, label: 'CAMARÕES', dx: -50, dy: 40, align: 'right', scaleWithZoom: false },
  // Sudão
  { type: 'country', t0: 132.0, t1: 147.2, name: 'Sudan', hatch: true, fill: 'rgba(194,65,47,.12)', stroke: 'rgba(226,90,70,.95)', glow: 'rgba(226,90,70,.6)' },
  { type: 'pin', t0: 133.6, t1: 138.4, at: [32.53, 15.59], label: 'CARTUM', dx: 60, dy: -40, color: '#e25a46' },
  { type: 'pin', t0: 134.2, t1: 138.4, at: [25.35, 13.63], label: 'EL FASHER', sub: 'Darfur do Norte', dx: -60, dy: -40, align: 'right', color: '#e25a46' },
  { type: 'pin', t0: 134.8, t1: 138.4, at: [30.22, 13.18], label: 'EL OBEID', dx: 50, dy: 50, color: '#e25a46' },
  { type: 'label', t0: 133.4, t1: 147.0, at: [30.5, 7.5], text: 'SUDÃO DO SUL', font: '600 14px Sans', color: 'rgba(255,255,255,.55)' },
  { type: 'label', t0: 133.4, t1: 147.0, at: [18.8, 14.5], text: 'CHADE', font: '600 14px Sans', color: 'rgba(255,255,255,.55)' },
  { type: 'country', t0: 147.4, t1: 153.4, names: ['Eritrea', 'Ethiopia', 'Djibouti', 'Somalia', 'Somaliland'], fill: 'rgba(194,65,47,.10)', stroke: 'rgba(226,90,70,.7)', glow: 'rgba(226,90,70,.4)', w: 1.5 },
  { type: 'country', t0: 146.6, t1: 153.4, name: 'Sudan', hatch: true, fill: 'rgba(194,65,47,.12)', stroke: 'rgba(226,90,70,.95)' },
  { type: 'label', t0: 148.6, t1: 153.2, at: [38.6, 20.4], text: 'MAR VERMELHO', font: 'italic 400 24px Serif', ls: '3px', color: 'rgba(226,200,143,.95)' },
  { type: 'label', t0: 149.4, t1: 153.2, at: [46.5, 7.2], text: 'CHIFRE DA ÁFRICA', font: 'italic 400 24px Serif', ls: '3px', color: 'rgba(226,200,143,.95)' },
  { type: 'arcs', t0: 148.0, t1: 153.2, from: [31, 15], to: [[38.4, 19.6], [42.5, 13.2], [40.5, 8.5]], stagger: .35, draw: 1.2, color: 'rgba(226,90,70,.85)' },
  // RD Congo (leste)
  { type: 'country', t0: 154.0, t1: 172.0, name: 'Dem. Rep. Congo', fill: 'rgba(194,65,47,.06)', stroke: 'rgba(226,90,70,.8)', glow: 'rgba(226,90,70,.4)', w: 1.6 },
  { type: 'zone', t0: 156.0, t1: 162.0, at: [29.25, -1.15], r: 80, label: 'M23', sub: 'Rutshuru · Masisi', dx: 96, scaleWithZoom: false },
  { type: 'pin', t0: 156.4, t1: 162.2, at: [29.22, -1.68], label: 'GOMA', dx: -60, dy: 36, align: 'right' },
  { type: 'pin', t0: 156.8, t1: 162.2, at: [28.86, -2.51], label: 'BUKAVU', dx: -60, dy: 30, align: 'right' },
  { type: 'label', t0: 156.4, t1: 162.2, at: [30.0, -2.0], text: 'RUANDA', font: '600 16px Sans', color: 'rgba(255,255,255,.65)' },
  { type: 'label', t0: 156.4, t1: 162.2, at: [31.0, 0.4], text: 'UGANDA', font: '600 16px Sans', color: 'rgba(255,255,255,.65)' },
  { type: 'pin', t0: 164.6, t1: 169.4, at: [28.9, -1.55], label: 'COLTAN', sub: 'Rubaya · Kivu do Norte', dx: 70, dy: -30 },
  { type: 'pin', t0: 165.2, t1: 169.4, at: [30.04, 1.95], label: 'OURO', sub: 'Ituri', dx: 70, dy: -20 },
  { type: 'pin', t0: 165.8, t1: 169.4, at: [25.47, -10.72], label: 'COBALTO', sub: 'Kolwezi · Katanga', dx: -70, dy: 20, align: 'right' },
  { type: 'country', t0: 170.0, t1: 172.4, name: 'Rwanda', fill: 'rgba(255,255,255,.04)', stroke: 'rgba(226,200,143,.95)', w: 2.4, label: 'RUANDA', fout: .5 },
  // Sahel
  { type: 'borders', t0: 172.6, t1: 186, color: 'rgba(255,255,255,.18)' },
  { type: 'country', t0: 173.4, t1: 185.6, names: ['Mali', 'Burkina Faso', 'Niger'], hatch: true, fill: 'rgba(194,65,47,.1)', stroke: 'rgba(226,90,70,.85)' },
  { type: 'country', t0: 174.4, t1: 185.6, name: 'Nigeria', fill: 'rgba(194,65,47,.05)', stroke: 'rgba(226,90,70,.6)', w: 1.5 },
  { type: 'label', t0: 174.2, t1: 185.4, at: [-2.0, 17.5], text: 'MALI', font: '600 17px Sans' },
  { type: 'label', t0: 174.6, t1: 185.4, at: [-1.6, 12.2], text: 'BURKINA FASO', font: '600 15px Sans' },
  { type: 'label', t0: 175.0, t1: 185.4, at: [9.5, 17.0], text: 'NÍGER', font: '600 17px Sans' },
  { type: 'label', t0: 175.4, t1: 185.4, at: [8.0, 9.4], text: 'NIGÉRIA', font: '600 17px Sans' },
  { type: 'zone', t0: 181.0, t1: 185.4, at: [14.0, 12.8], r: 46, label: 'LAGO CHADE', sub: 'Boko Haram · ISWAP', scaleWithZoom: false },
  { type: 'pin', t0: 180.6, t1: 185.4, at: [2.11, 13.51], label: 'NIAMEY', dx: -50, dy: 40, align: 'right', color: '#e25a46' },
  // Camarões
  { type: 'country', t0: 186.4, t1: 198.6, name: 'Cameroon', fill: 'rgba(201,164,92,.10)' },
  { type: 'zone', t0: 188.0, t1: 198.6, at: [10.0, 5.4], r: 110, label: 'NOROESTE E SUDOESTE', sub: 'regiões anglófonas', dx: -130, align: 'right', scaleWithZoom: false },
  { type: 'pin', t0: 188.6, t1: 198.6, at: [10.15, 5.96], label: 'BAMENDA', dx: 60, dy: -36 },
  { type: 'pin', t0: 189.0, t1: 198.6, at: [9.24, 4.15], label: 'BUEA', dx: 60, dy: 30 },
  { type: 'pin', t0: 189.4, t1: 198.6, at: [11.5, 3.87], label: 'IAUNDÊ', sub: 'capital', dx: 60, dy: 20 },
  { type: 'label', t0: 188.0, t1: 198.4, at: [8.0, 8.2], text: 'NIGÉRIA', font: '600 15px Sans', color: 'rgba(255,255,255,.55)' },
  // cap. III
  { type: 'borders', t0: 207.4, t1: 290.6, africaOnly: true, color: 'rgba(255,255,255,.2)' },
  { type: 'africa', t0: 207.2, t1: 221, draw: 2, color: 'rgba(201,164,92,.85)' },
  { type: 'pin', t0: 214.0, t1: 220.8, at: [39.7, -3.0], label: 'QUÊNIA', sub: 'justiça', dx: 60, dy: -30 },
  { type: 'pin', t0: 215.0, t1: 220.8, at: [28.19, -25.75], label: 'ÁFRICA DO SUL', sub: 'política', dx: 60, dy: 30 },
  { type: 'pin', t0: 216.0, t1: 220.8, at: [31.24, 30.04], label: 'EGITO', sub: 'acidente', dx: 60, dy: -30 },
  { type: 'country', t0: 221.4, t1: 241.6, name: 'Kenya', fill: 'rgba(201,164,92,.10)', label: 'QUÊNIA', at: [37.8, 0.8] },
  { type: 'pin', t0: 223.4, t1: 241.4, at: [39.62, -3.02], label: 'SHAKAHOLA', sub: 'condado de Kilifi', dx: -70, dy: -50, align: 'right' },
  { type: 'pin', t0: 224.2, t1: 241.4, at: [39.67, -4.04], label: 'MOMBASA', sub: 'Tribunal Superior', dx: -70, dy: 40, align: 'right' },
  { type: 'country', t0: 242.0, t1: 256.4, name: 'South Africa', fill: 'rgba(201,164,92,.10)' },
  { type: 'pin', t0: 243.4, t1: 256.2, at: [28.19, -25.75], label: 'PRETÓRIA', dx: 60, dy: -36 },
  { type: 'pin', t0: 243.8, t1: 256.2, at: [28.05, -26.2], label: 'JOANESBURGO', dx: -60, dy: 36, align: 'right' },
  { type: 'country', t0: 256.8, t1: 267.2, name: 'Egypt', fill: 'rgba(201,164,92,.08)' },
  { type: 'pin', t0: 257.6, t1: 267.0, at: [31.21, 30.07], label: 'CAIRO', sub: 'Anel Viário · Warraq, Gizé', dx: -70, dy: -40, align: 'right', color: '#e25a46' },
  // peso humano dos conflitos (retorno às zonas do cap. II)
  { type: 'zone', t0: 267.4, t1: 271.6, at: [30, 15], r: 60, scaleWithZoom: false },
  { type: 'zone', t0: 267.6, t1: 271.6, at: [28.8, -1.0], r: 46, scaleWithZoom: false },
  { type: 'zone', t0: 267.8, t1: 271.6, at: [0, 15], r: 64, scaleWithZoom: false },
  { type: 'zone', t0: 268.0, t1: 271.6, at: [13, 11.5], r: 40, scaleWithZoom: false },
  { type: 'zone', t0: 268.2, t1: 271.6, at: [10.2, 5.8], r: 32, scaleWithZoom: false },
  // sobreviventes do ebola cuidando de crianças (Beni, Butembo, Bunia)
  { type: 'country', t0: 277.8, t1: 282.0, name: 'Dem. Rep. Congo', fill: 'rgba(201,164,92,.06)', fout: .4 },
  { type: 'pin', t0: 278.6, t1: 281.9, at: [30.25, 1.56], label: 'BUNIA', dx: 60, dy: -36, fout: .4 },
  { type: 'pin', t0: 278.9, t1: 281.9, at: [29.47, 0.49], label: 'BENI', dx: 60, dy: 10, fout: .4 },
  { type: 'pin', t0: 279.2, t1: 281.9, at: [29.29, 0.14], label: 'BUTEMBO', sub: 'creches ao lado dos centros de tratamento', dx: -60, dy: 40, align: 'right', fout: .4 },
  // mosaico
  { type: 'mosaic', t0: 286.0, t1: 292.6, cell: 62, spread: 1.6, fout: 1.6, keys: [] },
  // final
  { type: 'africa', t0: 291.0, t1: 306, draw: 3, color: 'rgba(226,200,143,.8)', fin: 1.2 },
];

// ---------------- fotos ----------------
// key = assets/fotos/<key>.jpg (+ .depth.png). zoom [ini, fim]; focus = centro [x,y] (0–1); shift = paralaxe [ini],[fim]
const FOTOS = [
  // abertura: satélite → cidades, paisagens e gente
  { key: 'nairobi', t0: 12.9, t1: 14.9, fin: .9, fout: 0, zoom: [1.55, 1.2], ease: 'out', focus: [[.5, .55]], shift: [[-.02, 0], [.02, 0]], mask: { x: 960, y: 540, r0: 20, r1: 1300, t0: 12.9, t1: 13.9 } },
  { key: 'kinshasa', t0: 14.8, t1: 15.8, fin: 0, fout: 0, whipIn: .3, zoom: [1.12, 1.2], shift: [[.02, 0], [-.02, 0]] },
  { key: 'lagos', t0: 15.7, t1: 16.6, fin: 0, fout: 0, whipIn: .3, zoom: [1.1, 1.18], shift: [[-.02, 0], [.02, 0]] },
  { key: 'sahara', t0: 16.5, t1: 25.2, fin: 0, fout: 1.2, whipIn: .35, zoom: [1.1, 1.3], shift: [[-.025, -.006], [.025, .006]], dim: .32, dimAt: 18.2 },
  // cap. I
  { key: 'mina', t0: 33.8, t1: 38.4, fin: .3, mask: { at: [25.47, -10.72] }, fout: .4, zoom: [1.12, 1.28], shift: [[-.03, 0], [.03, 0]] },
  { key: 'g20', t0: 38.0, t1: 42.2, fin: .4, fout: .4, zoom: [1.1, 1.22], shift: [[.02, 0], [-.02, 0]] },
  { key: 'ua', t0: 41.8, t1: 45.4, fin: .4, fout: .4, zoom: [1.12, 1.24], shift: [[0, .02], [0, -.02]] },
  { key: 'ebola', t0: 45.0, t1: 54.6, fin: .5, fout: 1.0, zoom: [1.08, 1.32], ease: 'sine', focus: [[.5, .42]], shift: [[-.015, 0], [.015, 0]] },
  { key: 'hiv', t0: 74.4, t1: 88.6, fin: .8, fout: .6, zoom: [1.08, 1.3], ease: 'sine', shift: [[-.02, 0], [.02, 0]] },
  { key: 'navio', t0: 88.2, t1: 94.0, fin: .5, fout: 1.0, zoom: [1.1, 1.26], shift: [[.025, 0], [-.025, 0]] },
  // cap. II
  { key: 'cartum', t0: 137.8, t1: 142.2, fin: .3, mask: { at: [32.53, 15.59] }, fout: .4, zoom: [1.1, 1.22], shift: [[-.02, 0], [.02, 0]] },
  { key: 'refugiados', t0: 141.8, t1: 147.2, fin: .4, fout: .8, zoom: [1.1, 1.26], shift: [[.02, 0], [-.02, 0]] },
  { key: 'goma', t0: 157.0, t1: 162.6, fin: .3, mask: { at: [29.22, -1.68] }, fout: .7, zoom: [1.1, 1.24], shift: [[-.03, 0], [.03, 0]] },
  { key: 'coltan', t0: 165.6, t1: 169.6, fin: .5, fout: .6, zoom: [1.1, 1.24], shift: [[.025, 0], [-.025, 0]] },
  { key: 'sahel', t0: 175.8, t1: 181.0, fin: .3, mask: { at: [2.11, 13.51] }, fout: .6, zoom: [1.1, 1.22], shift: [[-.025, 0], [.025, 0]] },
  { key: 'bamenda', t0: 190.4, t1: 198.6, fin: .3, mask: { at: [10.15, 5.96] }, fout: .8, zoom: [1.08, 1.3], ease: 'sine', shift: [[-.02, 0], [.02, 0]] },
  { key: 'ua', t0: 198.4, t1: 205.4, fin: .8, fout: 1.2, zoom: [1.24, 1.1], ease: 'sine', shift: [[.02, 0], [-.02, 0]], dim: .55, dimAt: 202.4 },
  // cap. III
  { key: 'shakahola', t0: 230.4, t1: 241.6, fin: .3, mask: { at: [39.62, -3.02], t1: 231.9 }, fout: .8, zoom: [1.06, 1.26], ease: 'sine', focus: [[.5, .45], [.5, .55]], shift: [[0, -.02], [0, .02]], dim: .62, dimAt: 235.4 },
  { key: 'phumzile', t0: 243.2, t1: 250.2, fin: .7, fout: .4, zoom: [1.06, 1.2], focus: [[.5, .38]], shift: [[-.02, 0], [.02, 0]] },
  { key: 'joburg', t0: 249.8, t1: 253.4, fin: .4, fout: .4, zoom: [1.1, 1.2], shift: [[.025, 0], [-.025, 0]], dim: .75, dimAt: 251 },
  { key: 'union', t0: 253.0, t1: 256.6, fin: .4, fout: .7, zoom: [1.1, 1.2], shift: [[0, -.02], [0, .02]], dim: .75, dimAt: 253 },
  { key: 'cairo', t0: 258.6, t1: 267.0, fin: .3, mask: { at: [31.21, 30.07] }, fout: .8, zoom: [1.08, 1.26], ease: 'sine', shift: [[-.025, 0], [.025, 0]] },
  { key: 'solar', t0: 271.2, t1: 278.4, fin: .8, fout: .4, zoom: [1.1, 1.28], ease: 'sine', shift: [[-.025, 0], [.025, 0]] },
  { key: 'barro', t0: 281.6, t1: 286.6, fin: .4, fout: .8, zoom: [1.1, 1.24], focus: [[.5, .55]], shift: [[-.02, 0], [.02, 0]] },
];

// ---------------- textos na tela ----------------
const CR = (t0, t1, text) => ({ type: 'cred', t0, t1, text, fin: .4, fout: .3 });
const OV = [
  // abertura
  { type: 'kw', t0: 10.6, t1: 13.0, text: '54 países &nbsp;·&nbsp; 30 milhões de km²', x: 96, y: 186, cls: 'g', fout: .4 },
  { type: 'place', t0: 13.4, t1: 14.8, p: 'Nairóbi · Quênia', c: '1,29°S  36,82°L', y: 170, fout: .3 },
  { type: 'place', t0: 15.0, t1: 15.75, p: 'Kinshasa · RD Congo', c: '4,32°S  15,31°L', y: 170, fout: .15 },
  { type: 'place', t0: 15.85, t1: 16.5, p: 'Lagos · Nigéria', c: '6,45°N  3,39°L', y: 170, fout: .15 },
  { type: 'place', t0: 16.7, t1: 18.2, p: 'Saara · Marrocos', c: 'deserto do Saara', y: 170, fout: .3 },
  { type: 'title', t0: 18.6, t1: 24.6, a: 'ÁFRICA', b: 'entre crises e transformações', fin: .2, fout: 1.0 },
  // capítulo I
  { type: 'cap', t0: 24.8, t1: 29.6, num: 'I', title: 'Um continente estratégico', sub: 'Minerais · saúde · economia', fout: .7 },
  NOMES.I && { type: 'lt', t0: 29.6, t1: 35.2, k: 'Parte I · apresentação', n: NOMES.I },
  { type: 'data', t0: 30.6, t1: 33.8, num: '73', unit: '%', lab: 'do cobalto extraído no mundo em 2025 veio da RD Congo', fonte: 'USGS · Mineral Commodity Summaries 2026', x: 110, y: 380, fout: .4 },
  { type: 'place', t0: 34.2, t1: 38.0, p: 'Mina de cobre e cobalto · Katanga', c: 'RD Congo · imagem de arquivo', fout: .3 },
  { type: 'place', t0: 38.4, t1: 41.8, p: 'Joanesburgo · novembro de 2025', c: 'Cúpula do G20, a primeira na África', fout: .3 },
  { type: 'place', t0: 42.0, t1: 45.0, p: 'Adis Abeba · Etiópia', c: 'sede da União Africana', fout: .3 },
  { type: 'kw', t0: 39.0, t1: 42.0, text: 'justiça climática', cls: 'serif', x: 96, y: 720, fout: .3 },
  { type: 'kw', t0: 42.4, t1: 45.0, text: 'reforma das instituições internacionais', cls: 'serif', x: 96, y: 720, fout: .3 },
  { type: 'place', t0: 45.4, t1: 53.8, p: 'Imagem de arquivo · Libéria, 2015', c: 'equipe de saúde em roupa de proteção contra o ebola', fout: .4 },
  { type: 'kw', t0: 46.0, t1: 50.4, text: 'crises humanitárias e sanitárias', cls: 'serif', x: 96, y: 720, fout: .4 },
  { type: 'data', t0: 58.0, t1: 62.4, num: '12.254', count: 12254, lab: 'casos confirmados de ebola na RD Congo (cepa Bundibugyo)', fonte: 'INSP-RDC · dados até 27/11/2026', x: 110, y: 420, fout: .3 },
  { type: 'data', t0: 62.5, t1: 67.6, num: '6.025', count: 6025, lab: 'mortes · o 2º maior surto de ebola já registrado', fonte: 'INSP-RDC · dados até 27/11/2026', x: 110, y: 420, fout: .4 },
  { type: 'news', t0: 63.6, t1: 68.4, src: 'Observador', date: '29/11/2026', hl: 'Novo balanço conta mais de 6 mil mortes pelo surto de ébola na RDCongo', r: 96, y: 140, fromRight: 1 },
  { type: 'news', t0: 71.0, t1: 74.4, src: 'AllAfrica', date: '22/10/2026', hl: 'Nigéria confirma o primeiro caso de ebola em 12 anos enquanto o surto se espalha', tr: 'Tradução livre', r: 96, y: 140, fromRight: 1, fout: .4 },
  { type: 'place', t0: 75.0, t1: 88.0, p: 'Imagem de arquivo', c: 'teste de HIV em comunidade', fout: .4 },
  { type: 'news', t0: 79.8, t1: 87.8, src: 'Euronews', date: '03/08/2026', hl: 'Cortes no financiamento do HIV ameaçam desfazer décadas de progresso, alertam especialistas', tr: 'Tradução livre', r: 96, y: 140, fromRight: 1 },
  { type: 'place', t0: 88.6, t1: 93.4, p: 'Canal de Suez · Egito', c: 'rota entre a Ásia e a Europa', fout: .3 },
  { type: 'news', t0: 95.8, t1: 101.0, src: 'FMI', date: '30/03/2026', hl: 'Como a guerra no Oriente Médio está afetando energia, comércio e finanças', tr: 'Tradução livre', x: 96, y: 140, fout: .4 },
  { type: 'kw', t0: 99.4, t1: 103.4, text: 'energia', cls: 'serif', x: 96, y: 560, fout: .5 },
  { type: 'kw', t0: 100.3, t1: 103.4, text: 'alimentos', cls: 'serif', x: 96, y: 640, fout: .5 },
  { type: 'kw', t0: 101.1, t1: 103.4, text: 'fertilizantes', cls: 'serif', x: 96, y: 720, fout: .5 },
  { type: 'kw', t0: 109.4, t1: 116.0, text: 'cadeias globais', cls: 'serif g', x: 96, y: 560, fout: .6 },
  { type: 'kw', t0: 111.8, t1: 116.0, text: 'saúde pública', cls: 'serif g', x: 96, y: 640, fout: .6 },
  { type: 'kw', t0: 113.5, t1: 116.0, text: 'equilíbrio geopolítico', cls: 'serif g', x: 96, y: 720, fout: .6 },
  // capítulo II
  { type: 'cap', t0: 116.2, t1: 120.6, num: 'II', title: 'Conflitos armados', sub: 'Sudão · RD Congo · Sahel · Camarões', fout: .6 },
  NOMES.II && { type: 'lt', t0: 120.6, t1: 126.0, k: 'Parte II · apresentação', n: NOMES.II },
  { type: 'kw', t0: 124.8, t1: 131.2, text: 'disputas internas', x: 96, y: 560, fout: .5 },
  { type: 'kw', t0: 126.4, t1: 131.2, text: 'identitárias', x: 96, y: 610, fout: .5 },
  { type: 'kw', t0: 128.0, t1: 131.2, text: 'por recursos', x: 96, y: 660, fout: .5 },
  { type: 'kw', t0: 129.4, t1: 131.2, text: 'interesses externos', x: 96, y: 710, cls: 'g', fout: .5 },
  { type: 'data', t0: 133.6, t1: 137.8, num: '15/04/2023', lab: 'início da guerra entre as Forças Armadas do Sudão e as Forças de Apoio Rápido (RSF)', x: 110, y: 420, fout: .4 },
  { type: 'place', t0: 138.2, t1: 141.8, p: 'Cartum · Sudão', c: 'a capital antes da guerra · imagem de arquivo', fout: .3 },
  { type: 'place', t0: 142.2, t1: 146.8, p: 'Adré · Chade, janeiro de 2025', c: 'refugiados sudaneses na fronteira', fout: .4 },
  { type: 'data', t0: 142.6, t1: 146.8, num: '33,7', unit: 'milhões', lab: 'de pessoas precisam de ajuda humanitária no Sudão em 2026, o maior número do mundo', fonte: 'ONU/OCHA · plano humanitário 2026', r: 110, y: 380, fout: .4 },
  { type: 'place', t0: 157.4, t1: 162.2, p: 'Goma · Kivu do Norte', c: 'à direita, Gisenyi (Ruanda), do outro lado da fronteira', fout: .4 },
  { type: 'place', t0: 166.0, t1: 169.2, p: 'Mina artesanal de tântalo (coltan)', c: 'RD Congo · imagem de arquivo', fout: .3 },
  { type: 'news', t0: 168.4, t1: 172.2, src: 'Al Jazeera', date: '18/11/2026', hl: 'Esforços de paz rivais na RD Congo não conseguem conter a violência no leste', tr: 'Tradução livre', r: 96, y: 140, fromRight: 1, fout: .4 },
  { type: 'place', t0: 176.2, t1: 180.6, p: 'Guesselbodi · Níger', c: 'aldeia no Sahel · imagem de arquivo', fout: .3 },
  { type: 'news', t0: 181.0, t1: 185.4, src: 'AP', date: '19/06/2026', hl: 'Ataque ao aeroporto do Níger mostra que jihadistas avançam para as cidades do Sahel', tr: 'Tradução livre', r: 96, y: 140, fromRight: 1, fout: .4 },
  { type: 'place', t0: 190.8, t1: 198.2, p: 'Bamenda · Camarões', c: 'capital da região Noroeste · imagem de arquivo', fout: .4 },
  { type: 'data', t0: 191.0, t1: 195.6, num: '6.000', unit: '+', lab: 'mortos desde o início da crise anglófona, em 2016', fonte: 'International Crisis Group', r: 110, y: 380, fout: .3 },
  { type: 'data', t0: 195.8, t1: 198.6, num: '580', unit: 'mil', lab: 'deslocados internos no Noroeste e no Sudoeste', fonte: 'ONU/OCHA', r: 110, y: 380, fout: .4 },
  { type: 'kw', t0: 203.0, t1: 206.4, text: 'soluções políticas', cls: 'serif g', x: 96, y: 640, fout: .6 },
  { type: 'kw', t0: 204.6, t1: 206.4, text: 'e não apenas respostas militares', x: 100, y: 720, fout: .6 },
  // capítulo III
  { type: 'cap', t0: 207.4, t1: 212.0, num: 'IV', title: 'Justiça, perdas e inovação', sub: 'Quênia · África do Sul · Egito', fout: .6 },
  NOMES.IV && { type: 'lt', t0: 212.0, t1: 217.4, k: 'Parte IV · apresentação', n: NOMES.IV },
  { type: 'kw', t0: 217.2, t1: 220.6, text: 'o dia a dia &nbsp;·&nbsp; a justiça &nbsp;·&nbsp; os contrastes sociais', x: 96, y: 170, cls: 'g', fout: .4 },
  { type: 'data', t0: 228.6, t1: 234.6, num: '123', lab: 'acusações de homicídio culposo: Paul Mackenzie é condenado pela 4ª vez, em 27/11/2026', fonte: 'The Star · Citizen Digital (Quênia)', x: 110, y: 420, fout: .4 },
  { type: 'place', t0: 231.0, t1: 241.0, p: 'Rio Galana · Shakahola', c: 'condado de Kilifi, Quênia · 2026', fout: .4 },
  { type: 'news', t0: 235.2, t1: 241.0, src: 'The Star · Quênia', date: '27/11/2026', hl: 'Massacre de Shakahola: Mackenzie e 29 seguidores são condenados por homicídio culposo', tr: 'Tradução livre', x: 96, y: 210 },
  { type: 'data', t0: 244.4, t1: 250.0, num: 'Phumzile Mlambo-Ngcuka', lab: '1955–2026 · primeira mulher vice-presidente da África do Sul (2005–2008) · dirigiu a ONU Mulheres (2013–2021)', fonte: 'morreu em 20/11/2026, aos 71 anos', x: 110, y: 560, w: 760, fout: .4, cls: 'nome' },
  { type: 'news', t0: 245.6, t1: 249.8, src: 'AP', date: 'novembro de 2026', hl: 'Phumzile Mlambo-Ngcuka, ex-vice-presidente da África do Sul e ex-chefe da ONU Mulheres, morre aos 71 anos', tr: 'Tradução livre', x: 96, y: 150, fout: .4 },
  { type: 'kw', t0: 252.6, t1: 256.2, text: 'segurança', cls: 'serif', x: 96, y: 560, fout: .5 },
  { type: 'kw', t0: 253.8, t1: 256.2, text: 'desigualdade', cls: 'serif', x: 96, y: 640, fout: .5 },
  { type: 'kw', t0: 254.9, t1: 256.2, text: 'imigração', cls: 'serif', x: 96, y: 720, fout: .5 },
  { type: 'place', t0: 250.2, t1: 253.2, p: 'Joanesburgo · África do Sul', c: 'imagem de arquivo', fout: .3 },
  { type: 'place', t0: 253.4, t1: 256.2, p: 'Union Buildings · Pretória', c: 'sede do governo sul-africano', fout: .3 },
  { type: 'place', t0: 259.0, t1: 266.6, p: 'Anel Viário do Cairo · Gizé', c: 'imagem de arquivo', fout: .4 },
  { type: 'news', t0: 260.4, t1: 266.6, src: 'The Irish Times', date: '25/11/2026', hl: 'Ao menos 31 mortos no Egito após acidente com caminhão-tanque provocar grande incêndio perto do Cairo', tr: 'Tradução livre', r: 96, y: 140, fromRight: 1 },
  { type: 'kw', t0: 274.2, t1: 278.2, text: 'sustentabilidade', cls: 'serif g', x: 96, y: 640, fout: .4 },
  { type: 'kw', t0: 276.0, t1: 278.2, text: 'saúde', cls: 'serif g', x: 96, y: 720, fout: .4 },
  { type: 'place', t0: 271.8, t1: 278.0, p: 'Energia solar', c: 'imagem de arquivo', fout: .3 },
  { type: 'news', t0: 278.4, t1: 282.0, src: 'Reuters · TimesLIVE', date: '03/11/2026', hl: 'Sobreviventes do ebola confortam crianças doentes nas alas de isolamento da RD Congo', tr: 'Tradução livre', r: 96, y: 140, fromRight: 1, fout: .3 },
  { type: 'place', t0: 282.0, t1: 286.2, p: 'Ouahigouya · Burkina Faso', c: 'refrigerador de barro: resfria pela evaporação da água, sem eletricidade', fout: .4 },
  { type: 'news', t0: 282.2, t1: 286.4, src: 'AP', date: '16/06/2026', hl: 'Armazenamento refrigerado com energia solar ajuda agricultores africanos a reduzir perdas', tr: 'Tradução livre', x: 96, y: 210, fout: .4 },
  // final
  { type: 'fim', t0: 294.6, t1: 304.6, l1: 'Compreender a África é compreender', l2: 'uma parte fundamental do futuro do mundo.', gap: 2.0, fin: .1, fout: 1.6 },
];

const TIMELINE = {
  fps: 25, dur: 323,
  africa: AFRICA, subs: SUBS, cam: CAM, globe: GLOBE, vectors: VEC, photos: FOTOS,
  overlays: OV.filter(Boolean),
  hud: [[0, 0], [3.5, 0], [5, 1], [12.4, 1], [13.0, 0], [24.8, 0], [25.6, 1], [289, 1], [290.6, 0]],
  hudLabels: [[0, 'Terra'], [8.5, 'África'], [24.8, 'África'], [30.4, 'Minerais críticos'], [37.2, 'Diplomacia'], [44.8, 'Saúde pública'], [54, 'RD Congo · ebola'], [69.6, 'Nigéria'], [74.4, 'HIV/aids'], [88.2, 'Rotas marítimas'], [101.8, 'Conexões globais'],
    [116.2, 'África'], [131, 'Sudão'], [146.4, 'Mar Vermelho'], [153, 'Leste da RD Congo'], [172.3, 'Sahel'], [185.3, 'Camarões'], [198.3, 'África'],
    [207.4, 'África'], [220.1, 'Quênia'], [241.1, 'África do Sul'], [256, 'Egito'], [266.7, 'África'], [271.3, 'Inovação local'], [286.2, 'África']],
  chapters: [[24.8, 'I', 'Um continente estratégico'], [116.2, 'II', 'Conflitos armados'], [207.4, 'IV', 'Justiça, perdas e inovação']],
  letterbox: [[0, 1], [24.4, 1], [25.6, 0, 'inOut'], [290.6, 0], [292.6, 1, 'inOut'], [323, 1]],
  vignette: [[0, .7], [25, .55], [290, .55], [295, .75]],
  fade: [[0, 1], [2.4, 0, 'out'], [304.4, 0], [306.4, 1, 'in'], [306.5, 0, 'lin'], [321.4, 0], [323, 1]],
};
// ================= INSERÇÃO DO CAPÍTULO III (Paulin) =================
// Tudo que estava a partir de 207 s anda INSERCAO.delta segundos; o capítulo III ocupa esse espaço.
const INSERCAO = { corte: 207.0, delta: 119.0, p0: 208.4 };   // p0 = início da fala do Paulin
(function () {
  const { corte, delta, p0 } = INSERCAO, T = TIMELINE;
  const sh = t => (t >= corte ? t + delta : t);
  T.cam.forEach(k => { k.t = sh(k.t); });
  for (const lst of [T.vectors, T.photos, T.overlays]) lst.forEach(o => {
    if (o.t0 >= corte) { o.t0 += delta; o.t1 += delta; if (o.blocked) o.blocked += delta; if (o.dimAt) o.dimAt += delta;
      if (o.mask) { if (o.mask.t0 != null) o.mask.t0 += delta; if (o.mask.t1 != null) o.mask.t1 += delta; } }
  });
  T.subs.forEach(c => { if (c[0] >= corte) { c[0] += delta; c[1] += delta; } });
  const trk = k => { k[0] = sh(k[0]); };
  Object.values(T.globe).forEach(arr => arr.forEach(trk));
  ['hud', 'hudLabels', 'chapters', 'letterbox', 'vignette', 'fade'].forEach(n => T[n].forEach(trk));
  T.dur += delta;
  const L = t => p0 + t;   // tempo da fala editada → tempo do filme

  // legendas (tempo do áudio editado)
  [[0.00, 3.20, 'Decisões políticas, diplomacia e economia.'],
   [3.20, 9.95, 'Na minha parte, quero destacar que as decisões políticas, | diplomáticas e econômicas que estão redesenhando'],
   [9.95, 16.24, 'o tabuleiro na África. No campo diplomático e multilateral, | há uma pressão crescente na *União Africana*'],
   [16.24, 22.76, 'de lideranças globais por meio de representatividade africana | em espaços de decisões,'],
   [22.76, 28.46, 'como o *Conselho de Segurança* | e instituições financeiras internacionais,'],
   [28.46, 33.05, 'e além de cobranças por *reparação* | e reconhecimento do legado histórico,'],
   [33.05, 37.01, 'como o *colonialismo*.'],
   [37.01, 42.02, 'Também vemos o movimento diplomático | de potências externas'],
   [42.02, 46.89, 'para evitar que as tensões regionais | virem guerra aberta.'],
   [46.89, 53.77, 'Como articulações da *China* | para tentar conter a escalada'],
   [53.77, 57.33, 'entre a *Etiópia* e a *Eritreia*,'],
   [57.33, 64.02, 'buscando proteger investimentos | e estabilidade no *Chifre da África*.'],
   [64.02, 68.49, 'Na economia e na transição energética,'],
   [68.49, 75.78, 'chama a atenção como países africanos | vêm se inserindo em novas cadeias produtivas.'],
   [75.78, 79.14, 'O *Quênia*, por exemplo, ganhou destaque'],
   [79.14, 83.20, 'como destino de componentes solares chineses'],
   [83.20, 86.77, 'e na ampliação de exportações | ligadas à energia limpa.'],
   [86.77, 90.25, 'Além disso, decisões judiciais'],
   [90.25, 95.21, 'e esportivas também ganham repercussão internacional.'],
   [95.21, 101.01, 'O recurso no *Tribunal Arbitral do Esporte*'],
   [101.01, 105.83, 'devolveu ao *Senegal* o título da Copa Africana'],
   [105.83, 108.70, 'após a disputa contra o *Marrocos*.'],
   [108.70, 116.98, 'Essas decisões mostram um continente ativo, | negociando espaços e interesses.'],
  ].forEach(([a, b, txt]) => T.subs.push([L(a), L(b), txt]));
  T.subs.sort((a, b) => a[0] - b[0]);

  // câmera (entre a chave de 204 s e a do capítulo IV)
  T.cam.push(
    { t: 207.8, lon: 20, lat: 6, R: 880, ox: 330, e: 'sine' },
    { t: 212.2, lon: 20, lat: 6, R: 890, ox: 330 },
    { t: 214.0, lon: 10, lat: 10, R: 930, ox: 0, e: 'inOut' },         // o tabuleiro
    { t: 221.2, lon: 12, lat: 9, R: 960, ox: 0, e: 'sine' },
    { t: 236.8, lon: 12, lat: 9, R: 960, ox: 0 },
    { t: 246.8, lon: 40.5, lat: 12.8, R: 2300, ox: 150, e: 'inOut' },  // Chifre da África (sob a foto)
    { t: 255.0, lon: 40.0, lat: 13.2, R: 2450, ox: 150, e: 'sine' },
    { t: 257.4, lon: 76, lat: 22, R: 620, ox: 0, e: 'inOut' },          // China ↔ Chifre
    { t: 261.8, lon: 72, lat: 21, R: 640, ox: 0, e: 'sine' },
    { t: 264.0, lon: 41.6, lat: 11.2, R: 2700, ox: 200, e: 'inOut' },   // ferrovia, acesso ao mar
    { t: 272.4, lon: 41.8, lat: 11.4, R: 2850, ox: 200, e: 'sine' },
    { t: 274.4, lon: 78, lat: 16, R: 600, ox: 0, e: 'inOut' },          // China → Quênia
    { t: 277.0, lon: 75, lat: 14, R: 620, ox: 0, e: 'sine' },
    { t: 284.4, lon: 37.8, lat: -0.6, R: 2800, ox: 260, e: 'inOut' },  // Quênia (sob a foto)
    { t: 291.4, lon: 37.9, lat: -0.6, R: 2950, ox: 260, e: 'sine' },
    { t: 293.0, lon: 30, lat: 12, R: 440, ox: 0, e: 'inOut' },          // exportações
    { t: 295.2, lon: 28, lat: 13, R: 450, ox: 0, e: 'sine' },
    { t: 297.2, lon: -2, lat: 28, R: 1150, ox: 0, e: 'inOut' },         // Senegal, Marrocos, Lausanne
    { t: 317.0, lon: -1.5, lat: 28, R: 1190, ox: 0, e: 'sine' },
    { t: 319.2, lon: 12, lat: 6, R: 900, ox: 300, e: 'inOut' },         // continente ativo
    { t: 325.6, lon: 14, lat: 5, R: 880, ox: 300, e: 'sine' },
  );
  T.cam.sort((a, b) => a.t - b.t);

  // aparência do globo nas vistas largas (China, exportações) + grade do capítulo
  const add = (n, keys) => { T.globe[n].push(...keys); T.globe[n].sort((a, b) => a[0] - b[0]); };
  const larg = (a, b, on, off) => [[a, off], [a + 1.4, on], [b - 1.0, on], [b, off]];
  for (const [n, on, off] of [['light', .85, 0], ['cloud', .35, 0], ['grade', .3, 1], ['stars', .8, 0], ['atmo', 1, 0]]) {
    add(n, [...larg(255.6, 263.2, on, off), ...larg(273.0, 278.0, on, off), ...larg(291.8, 296.6, on, off)]);
  }
  add('desat', [[207.6, 1.25], [209.6, .9], [325.6, .9]]);
  add('expo', [[207.6, .62], [209.6, .8], [325.6, .8]]);
  add('sun', [[250, [60, 14]], [300, [40, 10]]]);

  const V = T.vectors, F = T.photos, O = T.overlays;
  // o tabuleiro: capitais com bandeira
  const capitais = (t0, t1, st = .3) => [
    { type: 'pin', t0: t0, t1, at: [38.75, 9.03], label: 'ADIS ABEBA', sub: 'Etiópia · sede da UA', flag: 'et', dx: 60, dy: 30 },
    { type: 'pin', t0: t0 + st, t1, at: [38.93, 15.32], label: 'ASMARA', sub: 'Eritreia', flag: 'er', dx: 60, dy: -40 },
    { type: 'pin', t0: t0 + 2 * st, t1, at: [36.82, -1.29], label: 'NAIRÓBI', sub: 'Quênia', flag: 'ke', dx: 60, dy: 40 },
    { type: 'pin', t0: t0 + 3 * st, t1, at: [-17.45, 14.69], label: 'DACAR', sub: 'Senegal', flag: 'sn', dx: -60, dy: 40, align: 'right' },
    { type: 'pin', t0: t0 + 4 * st, t1, at: [-6.84, 34.02], label: 'RABAT', sub: 'Marrocos', flag: 'ma', dx: -60, dy: -40, align: 'right' },
  ];
  V.push(
    { type: 'africa', t0: 207.6, t1: 222.0, draw: 2.2, color: 'rgba(201,164,92,.9)' },
    { type: 'borders', t0: 207.8, t1: 296.8, africaOnly: true, color: 'rgba(255,255,255,.2)' },
    { type: 'grat', t0: 213.0, t1: 221.8, fin: 1.2 },
    ...capitais(213.4, 221.8),
    // Chifre da África: tensão Etiópia × Eritreia
    { type: 'country', t0: 246.0, t1: 255.6, names: ['Ethiopia', 'Eritrea'], fill: 'rgba(194,65,47,.12)', stroke: 'rgba(226,90,70,.9)', glow: 'rgba(226,90,70,.6)' },
    { type: 'zone', t0: 247.6, t1: 255.6, at: [39.2, 14.6], r: 70, label: 'FRONTEIRA', sub: 'Etiópia × Eritreia', dx: 90, scaleWithZoom: false },
    { type: 'pin', t0: 247.0, t1: 255.6, at: [38.75, 9.03], label: 'ADIS ABEBA', flag: 'et', dx: -60, dy: 30, align: 'right' },
    { type: 'pin', t0: 247.3, t1: 255.6, at: [38.93, 15.32], label: 'ASMARA', flag: 'er', dx: -60, dy: -36, align: 'right' },
    { type: 'label', t0: 247.6, t1: 255.4, at: [39.6, 18.6], text: 'MAR VERMELHO', font: 'italic 400 24px Serif', ls: '3px', color: 'rgba(226,200,143,.95)' },
    { type: 'label', t0: 248.0, t1: 255.4, at: [43.2, 11.7], text: 'DJIBOUTI', font: '600 14px Sans', color: 'rgba(255,255,255,.6)' },
    // China
    { type: 'pin', t0: 256.6, t1: 262.8, at: [116.4, 39.9], label: 'PEQUIM', sub: 'enviados especiais · nov. 2026', flag: 'cn', dx: -60, dy: -36, align: 'right' },
    { type: 'arcs', t0: 257.0, t1: 262.8, from: [116.4, 39.9], to: [[38.75, 9.03], [38.93, 15.32], [43.15, 11.59], [31.24, 30.04]], stagger: .45, draw: 1.6 },
    { type: 'label', t0: 258.4, t1: 262.6, at: [36.0, 12.0], text: 'ETIÓPIA · ERITREIA · DJIBOUTI · EGITO', font: '600 13px Sans', color: 'rgba(226,200,143,.95)', dy: 40 },
    // ferrovia e acesso ao mar
    { type: 'country', t0: 263.6, t1: 272.8, names: ['Ethiopia', 'Eritrea'], fill: 'rgba(201,164,92,.08)' },
    { type: 'route', t0: 264.4, t1: 272.8, pts: [[38.75, 9.03], [39.9, 8.9], [41.86, 9.6], [42.8, 11.1], [43.15, 11.59]], draw: 2.2 },
    { type: 'label', t0: 265.6, t1: 272.6, at: [41.2, 9.1], text: 'FERROVIA ADIS ABEBA–DJIBOUTI', sub: 'construída por empresas chinesas', font: '600 14px Sans', dy: 46, color: 'rgba(226,200,143,.95)' },
    { type: 'label', t0: 266.4, t1: 272.6, at: [41.4, 14.8], text: 'Etiópia busca acesso ao Mar Vermelho', font: 'italic 400 22px Serif', ls: '0px', color: 'rgba(255,255,255,.9)' },
    { type: 'pin', t0: 264.0, t1: 272.8, at: [38.75, 9.03], label: 'ADIS ABEBA', flag: 'et', dx: -60, dy: -30, align: 'right' },
    { type: 'pin', t0: 264.3, t1: 272.8, at: [38.93, 15.32], label: 'ASMARA', flag: 'er', dx: -60, dy: -36, align: 'right' },
    // China → Quênia: componentes solares
    { type: 'pin', t0: 273.6, t1: 278.2, at: [116.4, 39.9], label: 'CHINA', flag: 'cn', dx: -60, dy: -36, align: 'right' },
    { type: 'arcs', t0: 274.2, t1: 278.2, from: [116.4, 39.9], to: [[39.67, -4.04]], draw: 1.8 },
    { type: 'pin', t0: 275.4, t1: 278.2, at: [39.67, -4.04], label: 'QUÊNIA', sub: 'células solares', flag: 'ke', dx: -60, dy: 40, align: 'right' },
    { type: 'country', t0: 284.2, t1: 292.0, name: 'Kenya', fill: 'rgba(201,164,92,.12)', label: 'QUÊNIA', at: [37.8, 0.8] },
    { type: 'pin', t0: 285.0, t1: 292.0, at: [36.82, -1.29], label: 'NAIRÓBI', flag: 'ke', dx: -60, dy: -40, align: 'right' },
    { type: 'pin', t0: 285.4, t1: 292.0, at: [39.67, -4.04], label: 'MOMBAÇA', sub: 'porto', dx: -60, dy: 40, align: 'right' },
    // exportações ligadas à energia limpa
    { type: 'arcs', t0: 292.6, t1: 296.8, from: [36.82, -1.29], to: [[31.24, 30.04], [106.85, -6.2], [-77.04, 38.9]], stagger: .4, draw: 1.6 },
    { type: 'label', t0: 293.4, t1: 296.6, at: [31.24, 30.04], text: 'EGITO', font: '600 14px Sans', dy: -22 },
    { type: 'label', t0: 293.8, t1: 296.6, at: [106.85, -6.2], text: 'INDONÉSIA', font: '600 14px Sans', dy: -22 },
    { type: 'label', t0: 294.2, t1: 296.6, at: [-25, 22], text: '→ EUA', font: '600 14px Sans', dy: -22 },
    // Senegal × Marrocos e o TAS
    { type: 'country', t0: 297.0, t1: 317.4, names: ['Senegal', 'Morocco'], fill: 'rgba(201,164,92,.14)' },
    { type: 'pin', t0: 297.6, t1: 317.4, at: [-17.45, 14.69], label: 'SENEGAL', flag: 'sn', dx: 60, dy: 30 },
    { type: 'pin', t0: 298.0, t1: 317.4, at: [-6.84, 34.02], label: 'MARROCOS', flag: 'ma', dx: -60, dy: 40, align: 'right' },
    { type: 'pin', t0: 303.6, t1: 317.4, at: [6.63, 46.52], label: 'LAUSANNE', sub: 'Tribunal Arbitral do Esporte (TAS)', dx: -60, dy: -30, align: 'right' },
    { type: 'arcs', t0: 303.9, t1: 317.4, from: [-17.45, 14.69], to: [[6.63, 46.52]], draw: 1.6 },
    { type: 'arcs', t0: 304.3, t1: 317.4, from: [-6.84, 34.02], to: [[6.63, 46.52]], draw: 1.4, color: 'rgba(255,255,255,.55)' },
    // um continente ativo
    { type: 'africa', t0: 318.6, t1: 326.6, draw: 2, color: 'rgba(226,200,143,.9)' },
    { type: 'borders', t0: 318.8, t1: 326.6, africaOnly: true, color: 'rgba(255,255,255,.2)' },
    ...capitais(319.6, 326.6, .25),
  );

  F.push(
    { key: 'ua', t0: 221.3, t1: 225.6, fin: .3, fout: .4, mask: { at: [38.75, 9.03] }, zoom: [1.12, 1.2], shift: [[.02, 0], [-.02, 0]] },
    { key: 'unsc', t0: 225.4, t1: 237.0, fin: .4, fout: .4, zoom: [1.06, 1.24], ease: 'sine', focus: [[.5, .45]], shift: [[-.02, 0], [.02, 0]] },
    { key: 'berlim', t0: 236.8, t1: 246.0, fin: .4, fout: .8, zoom: [1.06, 1.24], ease: 'sine', focus: [[.5, .45], [.42, .4]], shift: [[-.015, 0], [.015, 0]], grade: { sat: 0, con: 1.08, warm: 1.2, expo: .92 } },
    { key: 'solar2', t0: 276.8, t1: 284.6, fin: .6, fout: .8, zoom: [1.06, 1.2], ease: 'sine', shift: [[-.015, 0], [.015, 0]] },
    { key: 'tas', t0: 305.0, t1: 309.8, fin: .5, fout: .5, mask: { at: [6.63, 46.52] }, zoom: [1.1, 1.22], shift: [[-.02, 0], [.02, 0]] },
  );

  O.push(
    { type: 'cap', t0: 207.6, t1: 212.2, num: 'III', title: 'Decisões, diplomacia e economia', sub: 'Etiópia · Eritreia · Quênia · Senegal · Marrocos', fout: .6 },
    NOMES.III && { type: 'lt', t0: 212.2, t1: 217.8, k: 'Parte III · apresentação', n: NOMES.III },
    { type: 'place', t0: 221.8, t1: 225.4, p: 'Adis Abeba · Etiópia', c: 'sede da União Africana', fout: .3 },
    { type: 'place', t0: 225.8, t1: 236.6, p: 'Conselho de Segurança da ONU · Nova York', c: 'imagem de arquivo', fout: .4 },
    { type: 'data', t0: 230.8, t1: 236.6, num: '0', lab: 'assentos permanentes da África no Conselho de Segurança; a União Africana pede pelo menos 2', fonte: 'Carta da ONU · Consenso de Ezulwini (UA, 2005)', x: 110, y: 420, fout: .4 },
    { type: 'place', t0: 237.2, t1: 245.6, p: 'Conferência de Berlim · 1884–1885', c: 'potências europeias dividem a África · ilustração da época', fout: .4 },
    { type: 'data', t0: 238.4, t1: 245.4, num: '2025', lab: 'tema do ano da União Africana: justiça para africanos e afrodescendentes por meio de reparações', fonte: 'União Africana', r: 110, y: 560, w: 560, fout: .4 },
    { type: 'kw', t0: 257.6, t1: 262.6, text: 'enviados especiais da China &nbsp;·&nbsp; novembro de 2026', x: 96, y: 186, cls: 'g', fout: .4 },
    { type: 'news', t0: 266.2, t1: 272.6, src: 'Al Jazeera', date: '24/11/2026', hl: 'China caminha sobre uma “linha tênue” para evitar outra guerra no Chifre da África', tr: 'Tradução livre', x: 96, y: 150, fout: .4 },
    { type: 'place', t0: 277.2, t1: 284.2, p: 'Sistema solar com baterias · Quênia', c: 'imagem de arquivo', fout: .4 },
    { type: 'data', t0: 285.4, t1: 291.8, num: 'US$ 576', unit: 'milhões', lab: 'em células solares chinesas importadas pelo Quênia de janeiro a outubro de 2026; no mesmo período de 2025, cerca de US$ 5 milhões', fonte: 'Bloomberg, via pv magazine · 27/11/2026', x: 110, y: 420, w: 640, fout: .4 },
    { type: 'kw', t0: 293.0, t1: 296.6, text: 'exportações de painéis solares', x: 96, y: 186, cls: 'g', fout: .4 },
    { type: 'place', t0: 305.4, t1: 309.6, p: 'Tribunal Arbitral do Esporte · Lausanne', c: 'Château de Béthusy, Suíça · imagem de arquivo', fout: .3 },
    { type: 'news', t0: 309.8, t1: 316.8, src: 'Insider Sport', date: '25/11/2026', hl: 'Senegal volta a ser campeão da Copa Africana de 2025 após decisão do TAS', tr: 'Tradução livre', r: 96, y: 150, fromRight: 1, fout: .4 },
    { type: 'data', t0: 310.4, t1: 316.8, num: '1 × 0', lab: 'Senegal × Marrocos, final da Copa Africana 2025. Em março de 2026 a CAF deu a vitória ao Marrocos (3 × 0); em novembro, o TAS restabeleceu o 1 × 0', fonte: 'TAS · Insider Sport · The National', x: 110, y: 430, w: 620, fout: .4 },
    { type: 'kw', t0: 318.8, t1: 325.8, text: 'um continente ativo', cls: 'serif g', x: 96, y: 740, fout: .6 },
    { type: 'kw', t0: 320.6, t1: 325.8, text: 'negociando espaços e interesses', x: 100, y: 822, fout: .6 },
  );
  T.overlays = O.filter(Boolean);
  T.hudLabels.push([207.6, 'África'], [213.6, 'O tabuleiro'], [221.2, 'União Africana'], [225.4, 'Conselho de Segurança'], [236.8, 'Reparações'], [245.8, 'Chifre da África'], [256.6, 'China'], [263.8, 'Chifre da África'], [273.0, 'Transição energética'], [284.4, 'Quênia'], [292.8, 'Exportações'], [297.0, 'Senegal × Marrocos'], [303.6, 'Lausanne'], [317.2, 'África']);
  T.hudLabels.sort((a, b) => a[0] - b[0]);
  T.chapters.push([207.6, 'III', 'Decisões, diplomacia e economia']); T.chapters.sort((a, b) => a[0] - b[0]);
})();

// mosaico usa todas as fotos
TIMELINE.vectors.find(v => v.type === 'mosaic').keys = [...new Set(TIMELINE.photos.map(f => f.key))];
// créditos (gerados em creditos.js)
if (window.CREDITOS) {
  const ap = [NOMES.I, NOMES.II, NOMES.III, NOMES.IV].map((n, i) => n ? `${n} <span style="color:rgba(255,255,255,.5);font-size:.8em">· parte ${['I', 'II', 'III', 'IV'][i]}</span>` : null).filter(Boolean).join('<br>');
  TIMELINE.overlays.push({ type: 'creds', t0: 306.6 + INSERCAO.delta, t1: 323 + INSERCAO.delta, html: window.CREDITOS.replace('__APRESENTACAO__', ap), y0: 560, fin: .01, fout: .01 });
}
