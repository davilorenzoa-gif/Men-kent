import '@fontsource/anton/latin-400.css';
import '@fontsource/archivo-black/latin-400.css';
import '@fontsource/bebas-neue/latin-400.css';
import '@fontsource/montserrat/latin-800.css';
import React from 'react';
import { AbsoluteFill, Audio, Composition, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { Palco } from './componentes/Palco';
import TR from './transicoes';
import jason from '../configuracoes/jason.json';
import previa from '../configuracoes/previa.json';
import clark from '../configuracoes/clark.json';
// Edição nova: criar configuracoes/<nome>.json, importar aqui e pôr na lista.
const EDICOES: Record<string, any> = { jason, previa, clark };
// catálogo: número e nome na tela, pra aprovar pelo número (TRANSITIONS-LIBRARY.md)
const Rotulo: React.FC<{ nomes: string[] }> = ({ nomes }) => { const i = Math.floor(useCurrentFrame() / useVideoConfig().fps + 0.25); return nomes[i] ? <div style={{ position: 'absolute', left: 18, bottom: 16, font: '800 26px Montserrat', color: '#fff', background: 'rgba(0,0,0,.72)', padding: '7px 13px' }}>{i} · {nomes[i]}</div> : null; };
const Edit: React.FC<any> = ({ edicao, marcas, rastros }) => (
  <AbsoluteFill style={{ background: '#000' }}>{marcas && <Palco edicao={edicao} marcas={marcas} rastros={rastros} />}{edicao.audio && marcas && <Audio src={staticFile(edicao.audio)} />}{edicao.rotulos && <Rotulo nomes={edicao.rotulos} />}</AbsoluteFill>
);
const pega = async (e: any) => ({ marcas: await (await fetch(staticFile(e.marcadores))).json(), rastros: await (await fetch(staticFile(`${e.nome}/rastros.json`))).json() });
const FORM: [string, number, number, number][] = [['quadrado', 1080, 1080, 30], ['vertical', 1080, 1920, 30], ['quadrado60', 1080, 1080, 60], ['vertical60', 1080, 1920, 60]];
export const Root: React.FC = () => (
  <>
    {Object.entries(EDICOES).flatMap(([n, e]) => FORM.map(([f, w, h, fps]) => (
      <Composition key={n + f} id={`${n}-${f}`} component={Edit} width={w} height={h} fps={fps} durationInFrames={1} defaultProps={{ edicao: e, marcas: null, rastros: null }} calculateMetadata={async ({ props }: any) => ({ durationInFrames: Math.round(props.edicao.fim * fps), props: { ...props, ...(await pega(props.edicao)) } })} />
    )))}
    {/* catálogo: todas as transições em fila, com os mesmos dois planos da prévia (material nosso: roda em qualquer sessão) */}
    <Composition id="catalogo" component={Edit} width={540} height={540} fps={30} durationInFrames={1} defaultProps={{ edicao: { ...previa, audio: null, textos: [] }, marcas: null, rastros: null } as any}
      calculateMetadata={async ({ props }: any) => { const nomes = Object.keys(TR), d = await pega(previa), a = previa.planos[0], b = previa.planos[2]; const planos = nomes.map((n, i) => { const { b: _b, t: _t, golpes: _g, ...r } = (i % 2 ? b : a) as any; return { ...r, t: i, entra: n }; }); return { durationInFrames: nomes.length * 30, props: { ...props, ...d, edicao: { ...props.edicao, planos, rotulos: nomes, fim: nomes.length } } }; }} />
  </>
);
