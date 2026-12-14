(() => {
const canvas=document.getElementById('arena'),ctx=canvas.getContext('2d');
const $=id=>document.getElementById(id);
const keys=new Set();let running=false,paused=false,time=99,last=0,toastTimer=0,sound=true;
const floor=378;
const p1={x:250,y:floor,vx:0,vy:0,hp:100,face:1,color:'#16d8e8',dark:'#1162a9',name:'BLAZE',attack:0,cool:0,flash:0,energy:0};
const p2={x:710,y:floor,vx:0,vy:0,hp:100,face:-1,color:'#ff934c',dark:'#b52b66',name:'VORTEX',attack:0,cool:0,flash:0,energy:0,ai:0};
let lastSecond=0;
function roundedRect(x,y,w,h,r,c){ctx.fillStyle=c;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill()}
function background(){
 const g=ctx.createLinearGradient(0,0,0,460);g.addColorStop(0,'#182b4c');g.addColorStop(.58,'#263452');g.addColorStop(1,'#11182b');ctx.fillStyle=g;ctx.fillRect(0,0,960,460);
 // distant city
 for(let i=0;i<18;i++){let x=i*58-10,h=65+(i*37%95);ctx.fillStyle=i%2?'#17243b':'#1d2b45';ctx.fillRect(x,245-h,48,h+135);for(let j=0;j<4;j++){ctx.fillStyle='#67c6d522';ctx.fillRect(x+8+j%2*17,260-h+j*23,7,9)}}
 const sun=ctx.createRadialGradient(480,180,8,480,180,190);sun.addColorStop(0,'#ffb85b66');sun.addColorStop(1,'#ff7a2b00');ctx.fillStyle=sun;ctx.fillRect(250,0,460,360);
 // floor
 ctx.fillStyle='#151d31';ctx.fillRect(0,floor,960,82);
 ctx.strokeStyle='#3d5676';ctx.lineWidth=2;for(let i=0;i<12;i++){ctx.beginPath();ctx.moveTo(i*90-30,floor);ctx.lineTo(i*90-90,460);ctx.stroke()}
 ctx.strokeStyle='#f2b65b55';ctx.beginPath();ctx.moveTo(0,floor+1);ctx.lineTo(960,floor+1);ctx.stroke();
 for(let i=0;i<5;i++){ctx.fillStyle='#7bd9ed12';ctx.fillRect(70+i*190,90,2,280)}
}
function fighter(f){
 ctx.save();ctx.translate(f.x,f.y);ctx.scale(f.face,1);
 // shadow
 ctx.fillStyle='#03071188';ctx.beginPath();ctx.ellipse(0,4,43,9,0,0,Math.PI*2);ctx.fill();
 if(f.flash>0){ctx.globalAlpha=.55+Math.sin(Date.now()/25)*.3}
 // legs
 const moving=Math.abs(f.vx)>1?Math.sin(Date.now()/65)*8:0;
 ctx.strokeStyle=f.dark;ctx.lineWidth=17;ctx.lineCap='round';
 ctx.beginPath();ctx.moveTo(-10,-43);ctx.lineTo(-15+moving,-10);ctx.lineTo(-25+moving,0);ctx.stroke();
 ctx.beginPath();ctx.moveTo(12,-43);ctx.lineTo(19-moving,-11);ctx.lineTo(27-moving,0);ctx.stroke();
 // boots
 roundedRect(-37+moving,-8,22,10,4,'#11182b');roundedRect(17-moving,-8,24,10,4,'#11182b');
 // torso
 const body=ctx.createLinearGradient(-25,-100,25,-30);body.addColorStop(0,f.color);body.addColorStop(1,f.dark);
 ctx.fillStyle=body;ctx.beginPath();ctx.moveTo(-22,-104);ctx.lineTo(21,-104);ctx.lineTo(27,-48);ctx.lineTo(0,-35);ctx.lineTo(-27,-48);ctx.closePath();ctx.fill();
 // chest detail
 ctx.strokeStyle='#ffffff66';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-13,-93);ctx.lineTo(12,-61);ctx.stroke();
 // arms
 ctx.strokeStyle=f.color;ctx.lineWidth=13;ctx.beginPath();ctx.moveTo(-19,-94);ctx.lineTo(-34,-72);ctx.lineTo(-30,-55);ctx.stroke();
 ctx.beginPath();ctx.moveTo(18,-94);ctx.lineTo(34,-78);ctx.lineTo(39,-62);ctx.stroke();
 roundedRect(-39,-61,17,13,5,'#d9e5f0');roundedRect(31,-68,17,13,5,'#d9e5f0');
 // neck and head
 roundedRect(-8,-119,16,19,5,'#d99a76');
 const hg=ctx.createLinearGradient(-18,-154,18,-111);hg.addColorStop(0,'#ffe0bb');hg.addColorStop(1,'#bd765f');ctx.fillStyle=hg;ctx.beginPath();ctx.ellipse(0,-132,18,23,0,0,Math.PI*2);ctx.fill();
 // hair / headband
 ctx.fillStyle=f.dark;ctx.beginPath();ctx.moveTo(-18,-137);ctx.lineTo(-14,-157);ctx.lineTo(4,-162);ctx.lineTo(19,-148);ctx.lineTo(13,-140);ctx.lineTo(0,-147);ctx.closePath();ctx.fill();
 ctx.fillStyle='#fff';ctx.fillRect(5,-134,5,3);
 // sash
 ctx.fillStyle=f.color;ctx.beginPath();ctx.moveTo(-20,-100);ctx.lineTo(-35,-88);ctx.lineTo(-49,-48);ctx.lineTo(-37,-55);ctx.lineTo(-17,-84);ctx.fill();
 if(f.attack>0){
   ctx.globalAlpha=.8;ctx.strokeStyle=f.attack===3?'#d58cff':'#a7faff';ctx.lineWidth=f.attack===3?12:7;ctx.beginPath();ctx.arc(42,-76,35,-.9,.8);ctx.stroke();ctx.globalAlpha=1;
 }
 if(f.energy>0){ctx.globalAlpha=.4;ctx.fillStyle=f.color;ctx.beginPath();ctx.ellipse(0,-78,38,62,0,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1}
 ctx.restore();
}
function draw(){
 background();
 // stage lights
 ctx.fillStyle='#b9edff';ctx.globalAlpha=.14;ctx.beginPath();ctx.moveTo(130,0);ctx.lineTo(300,0);ctx.lineTo(430,378);ctx.lineTo(340,378);ctx.fill();ctx.globalAlpha=1;
 fighter(p1);fighter(p2);
 // sparks
 if(p1.attack>0||p2.attack>0){for(let i=0;i<8;i++){ctx.fillStyle=i%2?'#fff1a8':'#64eaff';ctx.fillRect(480+Math.sin(Date.now()/80+i)*55,280+Math.cos(Date.now()/70+i)*30,3,3)}}
}
function showToast(t){$('toast').textContent=t;$('toast').style.opacity=1;toastTimer=55}
function updateHud(){
 $('p1Health').style.width=Math.max(0,p1.hp)+'%';$('p2Health').style.width=Math.max(0,p2.hp)+'%';$('timer').textContent=time;
}
function hit(att,def,damage){if(att.attack>0&&att.cool<=0&&Math.abs(att.x-def.x)<105&&Math.abs(att.y-def.y)<48){def.hp=Math.max(0,def.hp-damage);def.flash=9;def.vx=att.face*7;att.cool=26;att.energy=Math.max(0,att.energy-1);showToast(damage>=16?'SPECIAL HIT!':'HIT!');}}
function attack(f,type){if(!running||f.cool>0)return;f.attack=type;f.cool=type===3?45:27;if(type===3){f.energy=10;showToast('POWER MOVE!')}}
function playerInput(dt){
 const speed=3.8;
 if(keys.has('ArrowLeft')||keys.has('a')){p1.vx=-speed;p1.face=-1}else if(keys.has('ArrowRight')||keys.has('d')){p1.vx=speed;p1.face=1}else p1.vx*=.72;
 if((keys.has('ArrowUp')||keys.has('w')||keys.has(' '))&&p1.y>=floor){p1.vy=-12}
 if(keys.has('j')){attack(p1,1);keys.delete('j')}
 if(keys.has('k')){attack(p1,2);keys.delete('k')}
 if(keys.has('l')){attack(p1,3);keys.delete('l')}
}
function ai(){
 if(p2.cool>0)return;
 const dist=p1.x-p2.x;p2.face=dist>0?1:-1;
 if(Math.abs(dist)>100)p2.vx=Math.sign(dist)*2.1;else{p2.vx=0;if(Math.random()<.045)attack(p2,Math.random()<.75?1:3)}
 if(Math.random()<.008&&p2.y>=floor)p2.vy=-10;
}
function physics(f){
 f.x+=f.vx;f.x=Math.max(48,Math.min(912,f.x));f.y+=f.vy;f.vy+=.58;
 if(f.y>floor){f.y=floor;f.vy=0}
 if(f.cool>0)f.cool--;if(f.attack>0)f.attack--;if(f.flash>0)f.flash--;if(f.energy>0)f.energy--;
}
function finish(winner){running=false;showToast(winner+' WINS!');$('message').textContent=winner+' gana el combate';setTimeout(()=>$('overlay').classList.remove('hidden'),1100);$('startBtn').textContent='↻ JUGAR OTRA VEZ'}
function loop(ts){
 const dt=Math.min(32,ts-last||16);last=ts;
 if(running){
   playerInput(dt);ai();physics(p1);physics(p2);
   hit(p1,p2,p1.attack===3?18: p1.attack===2?11:7);hit(p2,p1,p2.attack===3?16:8);
   if(ts-lastSecond>1000){time=Math.max(0,time-1);lastSecond=ts;updateHud()}
   if(p1.hp<=0)finish('VORTEX');else if(p2.hp<=0)finish('BLAZE');else if(time<=0)finish(p1.hp>=p2.hp?'BLAZE':'VORTEX');
 }
 draw();if(toastTimer>0){toastTimer--;if(!toastTimer)$('toast').style.opacity=0}
 requestAnimationFrame(loop);
}
function start(){p1.x=250;p2.x=710;p1.hp=p2.hp=100;p1.y=p2.y=floor;p1.vx=p2.vx=p1.vy=p2.vy=0;p1.face=1;p2.face=-1;p1.cool=p2.cool=0;time=99;lastSecond=performance.now();running=true;$('overlay').classList.add('hidden');$('message').textContent='¡Combate en curso!';updateHud()}
$('startBtn').addEventListener('click',start);
$('soundBtn').addEventListener('click',()=>{sound=!sound;$('soundBtn').textContent='SONIDO: '+(sound?'ON':'OFF')});
window.addEventListener('keydown',e=>{const k=e.key.length===1?e.key.toLowerCase():e.key;if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown',' '].includes(k))e.preventDefault();keys.add(k);if(k==='Enter'&&!running)start()});
window.addEventListener('keyup',e=>{const k=e.key.length===1?e.key.toLowerCase():e.key;keys.delete(k)});
document.querySelectorAll('[data-key]').forEach(btn=>{
 const key=btn.dataset.key;
 const down=e=>{e.preventDefault();keys.add(key)};
 const up=e=>{e.preventDefault();keys.delete(key)};
 btn.addEventListener('pointerdown',down);btn.addEventListener('pointerup',up);btn.addEventListener('pointerleave',up);btn.addEventListener('pointercancel',up);
});
updateHud();requestAnimationFrame(loop);
})();