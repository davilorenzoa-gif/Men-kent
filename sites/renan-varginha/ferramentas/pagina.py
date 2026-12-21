# Monta src/pagina.html: aproveita da 4.0 (v4/index.html) o JSON-LD, os textos das áreas e a política de privacidade.
import json,re
from bs4 import BeautifulSoup
v=BeautifulSoup(open('v4/index.html').read(),'html.parser')
ld=json.loads(v.find('script',type='application/ld+json').string)
ph=ld['@graph'][0]; ph['hasCredential']={"@type":"EducationalOccupationalCredential","credentialCategory":"Título de especialista","name":"Especialista em Cirurgia do Aparelho Digestivo","recognizedBy":[{"@type":"Organization","name":"Colégio Brasileiro de Cirurgia Digestiva"},{"@type":"Organization","name":"Associação Médica Brasileira"}]}
area={}
for a in v.select('article.area'):
    area[a['data-area']]=(a.h3.text,a.select_one('.rqe').text,a.find('p').text,''.join(str(x) for x in a.select_one('.mais-conteudo').find_all('div',recursive=False)).replace(' class="perg"','').replace('<div>','').replace('</div>',''))
print({k:t[0] for k,t in area.items()})
pol=str(v.select_one('#privacidade .painel-corpo')).replace('Lista da primeira consulta','Lista da primeira consulta').replace(' tabindex="-1"','').replace('Atualizada em 8 de dezembro de 2026','Atualizada em 21 de dezembro de 2026')
FAQ=[("Como agendar uma consulta?","Pelo telefone (24) 3355-2532, pelo WhatsApp (24) 99997-2532 ou pelo formulário desta página, que monta a mensagem para você."),
("Atende plano de saúde?","Confirme no agendamento quais planos são aceitos e o valor da consulta particular."),
("Como funciona a primeira consulta?","É uma conversa sobre o que você sente e o seu histórico, com exame físico e análise dos exames que você levar. Se for preciso, o médico pede novos exames. Quando há indicação de cirurgia, ele explica as opções, os riscos e como é a recuperação."),
("Toda cirurgia pode ser feita por vídeo?","Não. A videolaparoscopia depende do tipo de doença, de cirurgias anteriores e da sua saúde. A técnica mais segura para o seu caso é definida na consulta."),
("Onde o Dr. Renan atende?","No Núcleo IMC: Av. Marcílio Dias, 551, Jardim Jalisco, Resende, RJ, CEP 27510-080."),
("Posso tirar dúvidas sobre o meu caso por aqui?","Por aqui você agenda e tira dúvidas gerais. Sintomas, exames e tratamento precisam de avaliação em consulta. Por isso o formulário não pede dados de saúde.")]
for g in ld['@graph']:
    if g['@type']=='FAQPage': g['mainEntity']=[{"@type":"Question","name":q,"acceptedAnswer":{"@type":"Answer","text":a}} for q,a in FAQ]
MV=[("Dá para viver sem a vesícula.",1,"O fígado continua produzindo a bile, que passa a ir direto para o intestino."),("Pedra na vesícula sempre causa dor.",0,"Muita gente descobre os cálculos num exame de rotina, sem sintomas. O médico avalia se é preciso tratar."),("O fígado consegue se regenerar.",1,"Depois de retirada uma parte, o que fica volta a crescer. Isso torna possíveis algumas cirurgias no fígado."),("O pâncreas só produz insulina.",0,"Ele também produz enzimas que ajudam a digerir os alimentos."),("Toda cirurgia do abdome pode ser feita por vídeo.",0,"Depende da doença, de cirurgias anteriores e da sua saúde. A técnica é definida na consulta.")]
FILME=[("cc-samer.webp",460,"50% 40%","Videolaparoscopia","No centro cirúrgico, ao lado do pai, Dr. Sócrates Varginha.","Equipe de cirurgia operando por vídeo; Dr. Renan segura a câmera e a pinça"),
("cbcd2017.webp",400,"30% 50%","Congresso, 2017","No estande do Colégio Brasileiro de Cirurgia Digestiva.","Dr. Renan no estande do Colégio Brasileiro de Cirurgia Digestiva em 2017"),
("cc-foco.webp",370,"70% 40%","Sob o foco","Equipe em cirurgia, dezembro de 2020.","Dr. Renan de avental verde sob a luz do foco cirúrgico"),
("cc-video.webp",520,"20% 50%","Olhos no monitor","Cirurgia por vídeo em Resende, setembro de 2021.","Dr. Renan e equipe olham o monitor durante uma cirurgia por vídeo"),
("etica.webp",540,"45% 40%","Conselho de ética, 2022","Posse no conselho de ética médica do Hospital de Emergência, no 1º fórum do CREMERJ no Vale do Paraíba.","Dr. Renan recebe certificado na posse do conselho de ética médica"),
("cc-santacasa.webp",560,"60% 40%","Mutirão, 2023","Mutirão de cirurgias na Santa Casa de Resende, em janeiro.","Dr. Renan opera por vídeo no mutirão da Santa Casa de Resende"),
("mocao.webp",400,"50% 25%","Moção de louvor, 2023","Homenagem da Câmara Municipal de Resende, em outubro.","Dr. Renan sorri com a placa da moção de louvor na Câmara Municipal de Resende")]
WA='<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#wa"/></svg>'
wa=lambda t,c='bt bt-f',txt='WhatsApp':f'<a class="{c}" data-wa="{t}" href="https://wa.me/5524999972532" target="_blank" rel="noopener">{WA}{txt}</a>'
OLA='Olá! Vim pelo site do Dr. Renan Varginha e gostaria de informações sobre consulta.'
logo='<svg viewBox="0 0 152 142" aria-hidden="true"><use href="#logo"/></svg>'
rota='Av.%20Marc%C3%ADlio%20Dias%2C%20551%20-%20Jardim%20Jalisco%2C%20Resende%20-%20RJ%2C%2027510-080'
RES={}
ks=list(area); K=dict(zip(['dig','hbp','onc','vid','ger'],ks))
RES[K['dig']]="Do esôfago ao intestino, com fígado, vesícula e pâncreas. É a especialidade registrada dele: RQE&nbsp;31528."
RES[K['hbp']]="Cálculos, inflamações, nódulos e tumores de órgãos vizinhos, que trabalham juntos na digestão."
RES[K['onc']]="Retirada de tumores do aparelho digestivo, planejada em conjunto com a oncologia."
RES[K['ger']]="Doenças do abdome e da parede abdominal, como as hérnias do umbigo e da virilha."
RES[K['vid']]="A câmera entra por uma pequena incisão, geralmente no umbigo. As pinças entram por outras duas. Lá embaixo é a sua vez de usar."
CURTO={'dig':'Estômago e intestino','ger':'Hérnias','hbp':'Fígado, vesícula e pâncreas','onc':'Tumores','vid':'Por vídeo'}
painel=lambda k:f'<div class="painel" data-painel="{k}"{"" if k=="dig" else " hidden"}><p>{RES[K[k]]}</p><button class="lk" type="button" data-gav="g-{K[k]}">Saiba mais<span class="so"> sobre {area[K[k]][0]}</span></button></div>'
SOM='<button class="som" type="button" data-som aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5L12 19V5L7.5 9.5z" fill="currentColor"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg><span>Ligar o som</span></button>'
v5=f'''<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>Dr. Renan S. Varginha | Cirurgião do aparelho digestivo em Resende, RJ</title>
<meta name="description" content="Dr. Renan S. Varginha, cirurgião do aparelho digestivo em Resende, RJ. Cirurgia oncológica, de fígado, vias biliares e pâncreas e videolaparoscopia.">
<meta name="theme-color" content="#1D7069"><meta name="robots" content="noindex">
<link rel="canonical" href="https://proposta-renan-varginha.netlify.app/"><link rel="icon" type="image/svg+xml" href="favicon.svg"><link rel="icon" type="image/png" sizes="32x32" href="favicon-32.png"><link rel="apple-touch-icon" href="apple-touch-icon.png">
<meta property="og:type" content="website"><meta property="og:locale" content="pt_BR"><meta property="og:url" content="https://proposta-renan-varginha.netlify.app/"><meta property="og:title" content="Dr. Renan S. Varginha | Cirurgia do aparelho digestivo em Resende"><meta property="og:description" content="Conheça o aparelho digestivo por dentro e agende sua consulta."><meta property="og:image" content="https://proposta-renan-varginha.netlify.app/img/og.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<link rel="preload" as="font" type="font/woff2" href="fonts/mona-sans.woff2" crossorigin><link rel="preload" as="image" href="img/jaleco.webp" imagesrcset="img/jaleco-760.webp 760w, img/jaleco.webp 1100w" imagesizes="(max-width:819px) 420px, 55vw" fetchpriority="high">
<script>document.documentElement.className='js'</script>
<script type="application/ld+json">{json.dumps(ld,ensure_ascii=False,separators=(',',':'))}</script>
<style>/*CSS*/</style></head><body>
<svg width="0" height="0" style="position:absolute" aria-hidden="true"><symbol id="wa" viewBox="0 0 24 24">{re.search(r'<symbol id="i-wa"[^>]*>(.*?)</symbol>',open('v4/index.html').read()).group(1)}</symbol>
<symbol id="logo" viewBox="-26 -26 152 142" overflow="visible"><circle cx="50" cy="50" r="50" fill="var(--l1,#06213A)"/><path d="M11.5 88.5A54.5 54.5 0 1 1 88.5 88.5" fill="none" stroke="var(--l2,#2A8379)" stroke-width="9"/><path d="M.5 99.5A70 70 0 1 1 99.5 99.5" fill="none" stroke="var(--l3,#7C8286)" stroke-width="8"/><path d="<!--FIGADO-->" fill="#fff" fill-rule="evenodd"/></symbol>
<symbol id="giro" viewBox="0 0 24 24"><path d="M3 12c0-2.8 4-5 9-5s9 2.2 9 5-4 5-9 5m0 0 3-3m-3 3 3 3" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></symbol></svg>
<a class="pular" href="#agendar">Ir para o agendamento</a>
<header class="cab" id="cab"><a class="marca" href="#inicio">{logo}<span>Dr. Renan S. Varginha<small>Cirurgia do aparelho digestivo</small></span></a>
<nav aria-label="Principal"><a href="#corpo" data-ir="area">O que ele opera</a><a href="#medico">O médico</a><a href="#duvidas">Dúvidas</a><a href="#local">Como chegar</a></nav><a class="bt" href="#agendar">Agendar consulta</a></header>
<canvas id="cena" aria-hidden="true"></canvas>
<main>
<section class="topo" id="inicio">
<svg class="anel" viewBox="-26 -26 152 142" aria-hidden="true" overflow="visible"><circle class="d" cx="50" cy="50" r="50"/><path class="a1" pathLength="1" d="M11.5 88.5A54.5 54.5 0 1 1 88.5 88.5" stroke-width="9"/><path class="a2" pathLength="1" d="M.5 99.5A70 70 0 1 1 99.5 99.5" stroke-width="8"/></svg>
<img class="dr" src="img/jaleco.webp" srcset="img/jaleco-760.webp 760w, img/jaleco.webp 1100w" sizes="(max-width:819px) 420px, 55vw" width="1100" height="1050" alt="Dr. Renan Varginha, de jaleco branco e gravata azul" fetchpriority="high">
<img class="fig0" id="fig0" src="img/figado.webp" width="426" height="343" alt="" style="opacity:0">
<div class="topo-t"><h1><span>Cirurgião do aparelho digestivo</span> <span>em Resende.</span></h1>
<p>Dr. Renan S. Varginha. Fígado, vesícula, pâncreas, estômago, intestino e hérnias.</p>
<div class="acoes"><a class="bt bt-c" href="#agendar">Agendar consulta</a>{wa(OLA)}</div>
<div class="reg"><span>Médico, CRM-RJ 934925</span><span>CRM-SP 154214</span><span>RQE 31528</span></div></div>
<p class="dica" id="dica1"><svg aria-hidden="true"><use href="#giro"/></svg>Gire o fígado</p></section>

<section class="corpo" id="corpo" aria-label="O aparelho digestivo em 3D"><div class="palco" id="palco">
<div class="passo" id="p-fig"><h2>O fígado tem oito partes.</h2><p>Dá para operar uma e preservar as outras. Toque para puxar.</p></div>
<div class="passo" id="p-area"><h2>O que ele opera</h2><div class="abas">{''.join(f'<button type="button" data-area="{k}" aria-pressed="{"true" if k=="dig" else "false"}">{n}</button>' for k,n in CURTO.items())}</div>{''.join(painel(k) for k in CURTO)}</div>
<div class="passo" id="p-alm"><div class="linha"><div class="etapas" id="alm-k" style="--n:0" aria-hidden="true"></div>{SOM}</div><h2 id="alm-t" aria-live="polite">Digira um almoço.</h2><p id="alm-p">Você é o aparelho digestivo. Escolha o prato.</p>
<div class="pratos" id="pratos">{''.join(f'<button type="button" data-prato="{k}"><img src="img/{k}.webp" width="320" height="{h}" alt="" loading="lazy">{n}</button>' for k,n,h in [('burger','Hambúrguer',230),('pizza','Pizza',320),('maca','Maçã',283)])}</div>
<div class="acoes"><button class="bt agir" id="alm-b" type="button" hidden><span></span></button><button class="lk" id="alm-vai" type="button" data-ir="camera" hidden>Entrar com a câmera</button></div></div>
<div class="comida" id="comida"><img alt="" src="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=="><div id="bolus"></div></div>
<div class="mira" id="mira"><svg viewBox="0 0 100 100" aria-hidden="true"><circle class="t" cx="50" cy="50" r="50"/><circle class="g" id="mira-g" cx="50" cy="50" r="50" pathLength="1"/><path class="c" d="M50 43v4M50 53v4M43 50h4M53 50h4"/></svg><canvas id="vapor" width="240" height="240"></canvas><div class="seta" id="seta"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 21 17 12 13 3 17z" fill="currentColor"/></svg></div></div>
<div class="toque" id="toque" tabindex="0" role="application" aria-label="Câmera: arraste ou use as setas do teclado para olhar em volta"></div>
<div class="passo" id="p-camera"><div class="cam-a"><h2>A câmera é sua.</h2><p id="pede" aria-live="polite">Quatro órgãos, um relógio. Arraste a imagem para começar.</p></div>
<div class="cam-b"><div class="linha"><div class="pips" id="pips" aria-hidden="true"><i></i><i></i><i></i><i></i></div><b class="tempo" id="tempo">0,0 s</b>{SOM}</div><div class="acoes"><button class="bt bt-c" id="cam-dica" type="button"><span>Valendo</span></button><a class="bt bt-f" id="cam-fim" href="#agendar" hidden>Agendar consulta</a></div></div></div>
<div class="achado" id="achado" role="status"></div><div id="etis" aria-hidden="true"></div>
<nav class="trilho" id="trilho" aria-label="Partes da viagem"><button type="button" data-ir="fig" aria-label="Fígado">Fígado</button><button type="button" data-ir="area" aria-label="O que ele opera">Áreas</button><button type="button" data-ir="alm" aria-label="Digerir um almoço">Almoço</button><button type="button" data-ir="camera" aria-label="Câmera">Câmera</button></nav>
</div></section>

<section class="s med" id="medico"><div class="med-f"><img src="img/sorriso.webp" width="1080" height="1080" loading="lazy" alt="Dr. Renan Varginha sorrindo, de terno azul" id="sorriso"></div>
<div class="med-t"><blockquote class="vai" data-pal>“Cada pessoa possui uma missão e a minha é cuidar.”</blockquote><cite>Dr. Renan, no Dia do Médico de 2022</cite>
<p class="txt">Nasceu em Resende, saiu para estudar e voltou para atender na cidade. A medicina está na família desde o avô, Dr. Jonas Varginha, e ele já operou ao lado do pai, Dr. Sócrates.</p></div></section>

<section class="s escuro" id="titulo"><div class="max tit"><div><h2 class="vai" data-pal>Pode conferir de perto.</h2><p>Título de especialista pelo Colégio Brasileiro de Cirurgia Digestiva e pela AMB. Passe a lupa.</p>
<ul class="nums">{''.join(f'<li><button type="button" data-copia="{n}"><span>{r}</span><b>{n}</b><em>Copiar</em></button></li>' for r,n in [('CRM-RJ','934925'),('CRM-SP','154214'),('RQE','31528')])}</ul><a class="lk" style="margin-top:16px" href="https://portal.cfm.org.br/busca-medicos/" target="_blank" rel="noopener">Conferir no site do CFM</a></div>
<div class="papel" id="papel"><img src="img/titulo-cbcd.webp" width="1440" height="1080" loading="lazy" draggable="false" alt="Certificado do Colégio Brasileiro de Cirurgia Digestiva e da AMB em nome do Dr. Renan Sacramento Varginha, São Paulo, 18 de janeiro de 2022"><div class="lupa" id="lupa" aria-hidden="true"></div></div></div></section>

<section class="s" id="tv"><div class="max"><h2 class="vai" data-pal>O fígado explicado na TV</h2>
<div class="tv-g"><div class="tv"><div class="tela" id="tela"><video id="tv-v" muted loop playsinline preload="none" poster="img/rj1-jun.jpg" aria-label="Trecho sem som da entrevista"></video><canvas id="chuvisco" width="160" height="90"></canvas><span class="canal" id="canal" aria-hidden="true">1</span></div><i class="led"></i></div>
<div><div class="canais" id="canais">{''.join(f'<button type="button" aria-pressed="{"true" if i==0 else "false"}" data-v="{v_}" data-l="{l}"><b>{t}</b><span>{d}</span></button>' for i,(v_,t,d,l) in enumerate([('rj1-jun','Doenças do fígado','RJ1, 29 de junho de 2023','https://www.instagram.com/reel/CuH9v95Ob7-/'),('rj1-ago','Hepatite B','RJ1, 5 de agosto de 2023','https://www.instagram.com/reel/CvmvTDiuzmn/'),('rj1-2022','Hepatite fulminante','RJ1, fevereiro de 2022','https://www.instagram.com/tv/CaFvajEpMAe/')]))}</div>
<a class="lk" id="tv-l" style="margin-top:14px" href="https://www.instagram.com/reel/CuH9v95Ob7-/" target="_blank" rel="noopener">Assistir à entrevista inteira</a><p class="nota">Trechos sem som. Imagens: reprodução RJ1, TV Rio Sul.</p></div></div></div></section>

<section class="s" id="caminho"><div class="max"><div class="filme-c"><h2 class="vai" data-pal>No centro cirúrgico e fora dele</h2><p>Arraste para o lado.</p></div>
<div class="filme" id="filme" tabindex="0" role="group" aria-label="Fotos do Dr. Renan, role para o lado">{''.join(f'<figure style="--l:{l}px;--o:{o}"><div class="q"><img src="img/{f}" alt="{alt}" loading="lazy" draggable="false"></div><figcaption><b>{t}</b>{c}</figcaption></figure>' for f,l,o,t,c,alt in FILME)}</div><div class="reg-b" aria-hidden="true"><i id="filme-b"></i></div></div></section>

<section class="s mv" id="mito"><div class="max mv-g"><div><h2 class="vai" data-pal>Mito ou verdade?</h2><p>Arraste a carta: esquerda é mito, direita é verdade.</p><div class="placar" id="placar" aria-hidden="true">{'<i></i>'*5}</div><p id="mv-fim" aria-live="polite"></p></div>
<div class="pilha" id="pilha">{''.join(f'<article class="carta" data-r="{r}" style="--n:{i}"><span class="quase l">Mito</span><span class="quase r">Verdade</span><h3>{q}</h3><div class="ops"><button class="bt" type="button" data-op="0">Mito</button><button class="bt bt-v" type="button" data-op="1">Verdade</button></div><div class="resp"><b></b>{a}<br><button class="lk" type="button" data-prox>{"Próxima" if i<4 else "Jogar de novo"}</button></div></article>' for i,(q,r,a) in enumerate(MV))}</div></div></section>

<section class="s" id="agendar" style="background:#fff"><div class="max"><h2 class="vai" data-pal>Agende sua consulta</h2><div class="ag"><form id="form" novalidate>
<fieldset class="mot"><legend>Qual é o motivo do contato?</legend>{''.join(f'<label><input type="radio" name="motivo" value="{m}"{" checked" if i==0 else ""}>{m}</label>' for i,m in enumerate(['Agendar consulta','Marcar retorno','Dúvida sobre procedimento','Outro assunto']))}</fieldset>
<div class="cx"><label for="f-nome">Nome completo</label><input id="f-nome" autocomplete="name" aria-describedby="e-nome"><p class="erro" id="e-nome"></p></div>
<div class="cx"><label for="f-tel">Telefone com DDD</label><input id="f-tel" type="tel" inputmode="tel" autocomplete="tel" aria-describedby="e-tel"><p class="erro" id="e-tel"></p></div>
<p class="aviso">Não escreva sintomas, exames ou outros dados de saúde aqui. Isso é conversado com o médico, na consulta.</p>
<label class="ace"><input type="checkbox" id="f-ok" aria-describedby="e-ok"><span>Concordo em enviar estes dados para o atendimento do Dr. Renan, como explica a <button type="button" data-gav="g-pol">política de privacidade</button>.</span></label><p class="erro" id="e-ok"></p>
<button class="bt bt-v" type="submit" style="width:100%">{WA}Enviar pelo WhatsApp</button><p class="aviso" style="margin-top:18px" id="f-st" role="status">Prefere ligar? <a href="tel:+552433552532">(24) 3355-2532</a></p></form>
<aside class="fone" aria-label="Prévia da mensagem"><header><img src="img/sorriso.webp" alt="" loading="lazy"><span>Dr. Renan Varginha<small>É esta mensagem que vai</small></span></header><div class="balao"><span id="previa"></span><small id="hora"></small></div>
<div class="leva"><b>O que levar na primeira consulta</b>{''.join(f'<label><input type="checkbox"><span>{x}</span></label>' for x in ['Documento com foto','Carteirinha do plano, se for usar','Exames e laudos, mesmo antigos','Lista dos remédios que você usa','Encaminhamento, se tiver'])}</div></aside></div></div></section>

<section class="s" id="duvidas"><div class="max duv"><h2 class="vai" data-pal>Dúvidas comuns</h2><div>{''.join(f'<details{" open" if i==0 else ""}><summary>{q}<i></i></summary><p>{a}</p></details>' for i,(q,a) in enumerate(FAQ))}</div></div></section>

<section class="s escuro" id="local"><div class="max loc"><div><h2 class="vai" data-pal>Em Resende, no Jardim Jalisco</h2><address>Núcleo IMC<br>Av. Marcílio Dias, 551<br>Resende, RJ, CEP 27510-080</address><div class="acoes"><a class="bt bt-c" href="https://www.google.com/maps/dir/?api=1&amp;destination={rota}" target="_blank" rel="noopener">Abrir rota no Maps</a><a class="bt bt-f" href="https://waze.com/ul?q=Av.%20Marc%C3%ADlio%20Dias%2C%20551%2C%20Resende%20RJ&amp;navigate=yes" target="_blank" rel="noopener">Abrir no Waze</a><a class="bt bt-f" href="tel:+552433552532">(24) 3355-2532</a></div></div>
<div class="mapa vai" id="mapa">'''+open("src/mapa.svg").read()+f'''<div><button class="bt bt-c" type="button" id="ver-mapa" data-src="https://maps.google.com/maps?q={rota}&amp;z=16&amp;output=embed">Abrir o mapa interativo</button><small>Ruas: © colaboradores do OpenStreetMap. O botão carrega o mapa do Google.</small></div></div></div></section></main>
<footer class="rod"><div class="max"><p><b>Dr. Renan Sacramento Varginha</b><br>Médico. Cirurgião do aparelho digestivo.<br>CRM-RJ 934925, CRM-SP 154214, RQE 31528</p><nav aria-label="Rodapé"><a href="https://www.instagram.com/dr.renanvarginha/" target="_blank" rel="noopener">Instagram</a><button type="button" data-gav="g-pol">Política de privacidade</button><a href="#inicio">Voltar ao topo</a></nav>
<p class="cr">As informações deste site são educativas e não substituem a consulta médica. O modelo 3D é ilustrativo. Anatomia: BodyParts3D, © The Database Center for Life Science, <a href="https://creativecommons.org/licenses/by/4.0/deed.pt-br" target="_blank" rel="noopener">CC BY 4.0</a>, adaptada.</p></div></footer>
<div class="barra" id="barra" role="region" aria-label="Contato rápido"><a class="bt" href="tel:+552433552532" aria-label="Ligar para (24) 3355-2532"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1 11.4 11.4 0 0 0 .57 3.6 1 1 0 0 1-.25 1z" fill="currentColor"/></svg></a>{wa(OLA)}<a class="bt bt-v" href="#agendar">Agendar</a></div>
{''.join(f'<dialog id="g-{k}" aria-labelledby="t-{k}"><div class="gav"><button class="gav-x" type="button" data-fecha aria-label="Fechar">×</button><h2 id="t-{k}">{t[0]}</h2>{t[3]}<div class="acoes"><a class="bt bt-v" href="#agendar" data-fecha>Agendar consulta</a></div></div></dialog>' for k,t in area.items())}
<dialog id="g-pol" aria-labelledby="pol-titulo"><div class="gav"><button class="gav-x" type="button" data-fecha aria-label="Fechar">×</button>{pol}</div></dialog>
<script>/*APP*/</script></body></html>'''
open('src/pagina.html','w').write(v5);print(len(v5))
