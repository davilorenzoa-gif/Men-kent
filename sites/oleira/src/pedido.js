// Encomenda: o que a pessoa fez no torno e no esmalte vira a mensagem do WhatsApp.
// TROQUE AQUI: número do ateliê (no conceito, vai pro WhatsApp da GuDev)
const WHATSAPP = '5511964650141';

export function montaPedido() {
  const $ = s => document.querySelector(s);
  const s = { tipo: 'um vaso', H: 25, D: 16, boca: 9, esmalte: null, modelo: null, qtd: 1, uso: 'Pra casa', aula: null, nome: '' };
  const msg = $('#msg'), enviar = $('#enviar');
  const semArtigo = t => t.replace(/^(um|uma) /, '');
  const cap = t => t.charAt(0).toUpperCase() + t.slice(1);
  function texto() {
    const oi = `Oi, Oleira!${s.nome ? ` Aqui é ${s.nome}.` : ''}`;
    if (s.aula) return `${oi} Vi no site a turma "${s.aula}". Quando abre a próxima e qual o valor?`;
    const peca = s.modelo ? `${s.modelo.toLowerCase()} de porcelana da prateleira` : `${s.tipo} que modelei no site (${Math.round(s.H)} cm de altura, ${Math.round(s.D)} cm de largura, boca de ${Math.round(s.boca)} cm)`;
    const esm = s.esmalte ? `, esmalte ${s.esmalte}` : '';
    const qtd = s.qtd > 1 ? `${s.qtd} peças` : '1 peça';
    return `${oi} Queria encomendar ${qtd}: ${peca}${esm}. É ${s.uso.toLowerCase()}. Dá pra fazer? Qual valor e prazo?`;
  }
  function atualiza() {
    const t = texto();
    msg.textContent = t;
    enviar.href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(t)}`;
    $('#cPeca').textContent = s.modelo ? s.modelo : cap(semArtigo(s.tipo));
    $('#cMed').textContent = s.modelo ? 'da prateleira' : `${Math.round(s.H)} × ${Math.round(s.D)} cm`;
    $('#cEsm').textContent = s.esmalte || 'a escolher';
    $('#qtd').textContent = s.qtd;
  }
  $('#nome').addEventListener('input', e => { s.nome = e.target.value.trim().slice(0, 40); atualiza(); });
  $('#menos').addEventListener('click', () => { s.qtd = Math.max(1, s.qtd - 1); atualiza(); });
  $('#mais').addEventListener('click', () => { s.qtd = Math.min(24, s.qtd + 1); atualiza(); });
  document.querySelectorAll('#usos .chip').forEach(b => b.addEventListener('click', () => {
    document.querySelectorAll('#usos .chip').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    s.uso = b.textContent.trim(); s.aula = null; atualiza();
  }));
  // tirar o modo "aula" quando a pessoa mexe na peça de novo
  const limpaAula = () => { s.aula = null; };
  atualiza();
  return {
    peca(m) { Object.assign(s, { tipo: m.tipo, H: m.H, D: m.D, boca: m.boca }); limpaAula(); atualiza(); },
    pecaPronta(nome) { s.modelo = nome; limpaAula(); atualiza(); },
    esmalte(nome) { s.esmalte = nome; limpaAula(); atualiza(); },
    aula(nome) {
      s.aula = nome; atualiza();
      window.open(enviar.href, '_blank', 'noopener');
    },
    foto(url) {
      if (!url) return;
      const f = $('#fotoPeca'); f.innerHTML = '';
      const img = new Image(); img.alt = 'Sua peça, renderizada no site'; img.src = url; f.appendChild(img);
      if (!s.esmalte) s.esmalte = document.querySelector('.amostra[aria-pressed="true"]')?.textContent.trim() || null;
      atualiza();
    },
  };
}
