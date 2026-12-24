import {getProject} from '@theatre/core';
import Stats from 'stats-gl';
import * as THREE from 'three';

const canvas = document.querySelector('canvas');
const label = document.querySelector('#status');
const slider = document.querySelector('input');
const renderer = new THREE.WebGLRenderer({canvas,antialias:true,alpha:true});
const stats = new Stats({trackGPU:true});
stats.init(renderer);
document.body.appendChild(stats.dom);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(45,1,0.05,20);
const ring = new THREE.Mesh(new THREE.TorusGeometry(1,.14,24,80),
  new THREE.MeshStandardMaterial({color:0x143ebb}));
const ball = new THREE.Mesh(new THREE.SphereGeometry(.45,40,32),
  new THREE.MeshStandardMaterial({color:0xff692e}));
ball.position.z=-2;
const sun = new THREE.DirectionalLight(0xffffff,3);
sun.position.set(1,2,3);
scene.add(ring,ball,sun,new THREE.AmbientLight(0xffffff,1));

const project = getProject('GuDev', {state: {
  definitionVersion: '0.4.0', revisionHistory: ['lab1'],
  sheetsById: {Percurso: {staticOverrides: {byObject: {Lente: {inicio:4, fim:-0.25}}}}}
}});
const sheet = project.sheet('Percurso');
const size = sheet.object('Lente',{inicio:3,fim:0});
function position() {
  const n=Number(slider.value);
  sheet.sequence.position=n/100;
  const t=sheet.sequence.position;
  camera.position.z=THREE.MathUtils.lerp(size.value.inicio,size.value.fim,t);
  document.querySelector('output').value=n+'%';
}
function resize() {
  const side=Math.min(960,canvas.clientWidth*devicePixelRatio);
  renderer.setSize(side,side,false);
}
project.ready.then(()=>{
  resize();
  position();
  window.addEventListener('resize',resize);
  slider.addEventListener('input',position);
  renderer.setAnimationLoop(()=>{
    renderer.render(scene,camera);
    stats.update();
  });
  label.textContent='Teste ativo. Feche a página ao terminar.';
});
