import '@fontsource/anton/latin-400.css';
import '@fontsource/archivo-black/latin-400.css';
import '@fontsource/bebas-neue/latin-400.css';
import '@fontsource/montserrat/latin-800.css';
import React from 'react';
import { AbsoluteFill, Audio, Composition, staticFile } from 'remotion';
import { Palco } from './componentes/Palco';
import TR from './transicoes';
import jason from '../configuracoes/jason.json';
// Edição nova: criar configuracoes/<nome>.json, importar aqui e pôr na lista.
const EDICOES: Record<string, any> = { jason };
const Edit: React.FC<any> = ({ edicao, marcas, rastros }) => (
  <AbsoluteFill style={{ background: '#000' }}>{marcas && <Palco edicao={edicao} marcas={marcas} rastros={rastros} />}{edicao.audio && marcas && <Audio src={staticFile(edicao.audio)} />}</AbsoluteFill>
);
const pega = async (e: any) => ({ marcas: await (await fetch(staticFile(e.marcadores))).json(), rastros: await (await fetch(staticFile(`${e.nome}/rastros.json`))).json() });
const FORM: [string, number, number, number][] = [['quadrado', 1080, 1080, 30], ['vertical', 1080, 1920, 30], ['quadrado60', 1080, 1080, 60], ['vertical60', 1080, 1920, 60]];
export const Root: React.FC = () => (
  <>
    {Object.entries(EDICOES).flatMap(([n, e]) => FORM.map(([f, w, h, fps]) => (
      <Composition key={n + f} id={`${n}-${f}`} component={Edit} width={w} height={h} fps={fps} durationInFrames={1} defaultProps={{ edicao: e, marcas: null, rastros: null }} calculateMetadata={async ({ props }: any) => ({ durationInFrames: Math.round(props.edicao.fim * fps), props: { ...props, ...(await pega(props.edicao)) } })} />
    )))}
    {/* catálogo: todas as transições em fila, com os mesmos dois planos */}
    <Composition id="catalogo" component={Edit} width={540} height={540} fps={30} durationInFrames={1} defaultProps={{ edicao: { ...jason, audio: null, textos: [] }, marcas: null, rastros: null } as any}
      calculateMetadata={async ({ props }: any) => { const nomes = Object.keys(TR), d = await pega(jason), a = jason.planos.find((p) => p.id === 'anda')!, b = jason.planos.find((p) => p.id === 'curva')!; const planos = nomes.map((n, i) => { const { b: _b, t: _t, ...r } = (i % 2 ? b : a) as any; return { ...r, t: i, entra: n }; }); return { durationInFrames: nomes.length * 30, props: { ...props, ...d, edicao: { ...props.edicao, planos, fim: nomes.length } } }; }} />
  </>
);
