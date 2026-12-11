// Pedido: o rótulo do pacote se preenche com as escolhas (lote, moagem, peso)
// e vira a mensagem do WhatsApp. Estado de "obrigado": o carimbo sela o pacote.
import { gsap } from 'gsap';
import { LOTES } from './prova.js';
import { METODOS } from './moedor.js';

const PESOS = ['250 g', '500 g', '1 kg'];
const WHATS = '5511964650141'; // conceito: vai pro WhatsApp da GuDev

export function montaPedido({ secao, reduzido, aoMoagem }) {
  const st = { lote: null, moagem: null, peso: null };
  const rot = { lote: secao.querySelector('[data-r-lote]'), moagem: secao.querySelector('[data-r-moagem]'), peso: secao.querySelector('[data-r-peso]') };
  const enviar = secao.querySelector('[data-enviar]');
  const passos = secao.querySelector('[data-passos]');
  const barras = [...secao.querySelectorAll('.passos i b')];
  const carimbo = secao.querySelector('[data-carimbo]');
  let uid = 0;
  function chips(nome, itens) {
    const caixa = secao.querySelector(`[data-chips="${nome}"]`);
    itens.forEach((txt, i) => {
      const id = `op-${nome}-${uid++}`;
      const d = document.createElement('div'); d.className = 'chip';
      const inp = document.createElement('input'); inp.type = 'radio'; inp.name = nome; inp.id = id; inp.value = i;
      const lb = document.createElement('label'); lb.htmlFor = id; lb.textContent = txt;
      inp.addEventListener('change', () => escolhe(nome, i, true));
      d.append(inp, lb); caixa.appendChild(d);
    });
  }
  chips('lote', LOTES.map(l => l.nome));
  chips('moagem', METODOS.map(m => m.nome));
  chips('peso', PESOS);

  function texto(nome, i) { return nome === 'lote' ? LOTES[i].nome : nome === 'moagem' ? METODOS[i].nome : PESOS[i]; }
  function escolhe(nome, i, doForm) {
    const mudou = st[nome] !== i;
    st[nome] = i;
    const r = secao.querySelector(`input[name="${nome}"][value="${i}"]`);
    if (r && !r.checked) r.checked = true;
    const b = rot[nome]; b.textContent = texto(nome, i); b.classList.remove('vazio');
    if (mudou && !reduzido) gsap.fromTo(b, { scale: 1.6, rotate: -6, opacity: 0 }, { scale: 1, rotate: 0, opacity: 1, duration: 0.45, ease: 'back.out(2.5)' });
    if (doForm && nome === 'moagem' && aoMoagem) aoMoagem(i);
    atualiza();
  }
  function atualiza() {
    const n = ['lote', 'moagem', 'peso'].filter(k => st[k] !== null).length;
    passos.textContent = `${n} de 3 escolhidos`;
    barras.forEach((b, i) => b.classList.toggle('ok', i < n));
    const pronto = n === 3;
    enviar.setAttribute('aria-disabled', String(!pronto));
    if (pronto) {
      const L = LOTES[st.lote], M = METODOS[st.moagem];
      const msg = `Oi! Quero um pacote CURVA:\n- Lote: ${L.nome} (${L.regiao})\n- Moagem: ${M.curto}\n- Peso: ${PESOS[st.peso]}\nPode me passar o preço e o frete?`;
      enviar.href = `https://wa.me/${WHATS}?text=${encodeURIComponent(msg)}`;
    } else enviar.href = `https://wa.me/${WHATS}`;
  }
  enviar.addEventListener('click', e => {
    if (enviar.getAttribute('aria-disabled') === 'true') { e.preventDefault(); return; }
    secao.classList.add('is-enviado');
    gsap.fromTo(carimbo, { scale: 2.2, opacity: 0, rotate: -30 }, { scale: 1, opacity: 1, rotate: -14, duration: reduzido ? 0.2 : 0.5, ease: 'power4.in' });
    if (!reduzido) gsap.fromTo(secao.querySelector('.pacote'), { y: 0 }, { y: 6, duration: 0.08, delay: 0.45, yoyo: true, repeat: 1 });
  });
  atualiza();
  return { escolhe };
}
