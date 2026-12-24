// Grava os 3 sites reais funcionando com toque (receita do porta-aberta, tempos desta música). node capturar.js -> img/telas/<nome>/000.jpg + toques.json
const fs=require('fs');const src=fs.readFileSync(__dirname+'/../../porta-aberta/projeto/capturar-demos.js','utf8')
 .replace(/__dirname \+ '\/\.\.\/\.\.\/\.\.\/\.\.\/sites\/'/,"'"+__dirname+"/../../../../sites/'")
 .replace(/__dirname \+ '\/assets\/demo\/'/,"'"+__dirname+"/img/telas/'")
 .replace(/__dirname \+ '\/node_modules\/gsap\/dist\/'/,"'"+__dirname+"/node_modules/gsap/dist/'")
 .replace('O = 3.0, BP = .61233, B = n => O + .109 + BP * n','O = 0, BP = .41958, B = n => BP * n')
 .replace('deviceScaleFactor: 1.25','deviceScaleFactor: 1.9').replace('PRE = .5, POS = .4','PRE = .2, POS = .6');
module._compile(src,__filename+'.x.js');
