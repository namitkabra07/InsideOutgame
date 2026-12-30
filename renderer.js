const ctx = document.getElementById('game').getContext('2d');
function box(x,y,w,h,fill,glow){ ctx.shadowColor=glow||fill; ctx.shadowBlur=glow?16:0; ctx.fillStyle=fill; ctx.fillRect(x,y,w,h); ctx.shadowBlur=0; }
function dot(x,y,r,c){ ctx.shadowColor=c; ctx.shadowBlur=14; ctx.fillStyle=c; ctx.beginPath(); ctx.arc(x,y,r,0,7); ctx.fill(); ctx.shadowBlur=0; }
function text(s,x,y,size=16,c='#e8e6ff',align='center'){ ctx.fillStyle=c; ctx.textAlign=align; ctx.font=`${size}px "Trebuchet MS",system-ui,sans-serif`; ctx.fillText(s,x,y); }
function hero(x,y,face,bob){
  box(x,y+8+bob,22,24-bob,'#e9e4ff','#a78bfa');
  dot(x+11,y+8+bob,9,'#e9e4ff'); box(x+11+face*3-2,y+6+bob,4,4,'#211a45');
}
function backdrop(c,t){
  box(0,0,W,H,c);
  for(let i=0;i<40;i++) box((i*137+t*(5+i%7))%W,(i*89)%H,2,2,'rgba(170,160,255,.35)');
}
function drawSide(t,fold=0){
  backdrop('#0a0820',t);
  const cam = Math.max(0,Math.min(3040-W,player.x-380));
  for(let i=0;i<14;i++){ const s=i>8?Math.sin(t+i)*30*(i-8)/5:0; box(i*260-cam*.4,90+s,60,450,'#15113a'); }
  ctx.save(); ctx.translate(-cam,0);
  const slab = ([x,y,w,h],c,g) => { ctx.save(); ctx.translate(x+w/2,y); ctx.rotate(fold*(x%200<100?1:-1)*1.5); box(-w/2,0,w,h*(1-fold*.6),c); box(-w/2,0,w,3,g,g); ctx.restore(); };
  SOLIDS.forEach(s=>slab(s,'#201a52','#7c6cff'));
  slab([side.mover,440,100,16],'#3a2470','#d06cff');
  MARKS.forEach(([x,y,s])=>text(s,x,y,30,'#8f82ff'));
  if(!side.on) box(GATE.x,GATE.y,GATE.w,GATE.h,'#4a2d8a','#d06cff');
  box(SWITCH.x-10,SWITCH.y,20,30,side.on?'#5ef2c8':'#ff6c9c',side.on?'#5ef2c8':'#ff6c9c');
  box(DOOR.x,DOOR.y,DOOR.w,DOOR.h,'#120d30','#6cc8ff'); box(DOOR.x+28,DOOR.y+8,4,84,'#6cc8ff');
  SHARDS.forEach(([x,y],i)=>{ if(!side.got.has(i)) dot(x,y+Math.sin(t*3+i)*4,6,'#6cf0ff'); });
  ORBS.forEach(x=>dot(x,orbY(x),11,'#ff4f87'));
  hero(player.x,player.y,player.face,player.ground&&player.vx?Math.abs(Math.sin(player.step*15))*3:0);
  if(!side.on && Math.abs(player.x-SWITCH.x)<60) text('E: flip switch',SWITCH.x,385);
  if(hit(player,DOOR.x,DOOR.y,DOOR.w,DOOR.h)) text('E: open the exit',DOOR.x+30,320);
  if(player.x<420){ text('A / D or arrows to move. Space jumps.',210,200); text('Hold Shift to sprint.',210,224); }
  ctx.restore();
  const lv = player.x<1000?'Level 1: Awakening':player.x<2200?'Level 2: The structure':'Level 3: The fold';
  text(lv,20,30,18,'#e8e6ff','left'); text(`Fragments ${side.got.size} / ${SHARDS.length}`,W-20,30,18,'#6cf0ff','right');
}
const TILE = 120;
function drawPuzzle(t){
  const d=puz.d, ox=(W-d.cols*TILE)/2, oy=70+(3*TILE-d.rows*TILE)/2, lit=powered(), open=doorOpen();
  backdrop('#06181c',t);
  for(let y=0;y<d.rows;y++) for(let x=0;x<d.cols;x++){
    const X=ox+x*TILE, Y=oy+y*TILE, cx=X+60, cy=Y+60, c=lit.has(x+','+y)?'#ffc45c':'#3f8a8c';
    box(X+3,Y+3,114,114,'#0d2c32');
    for(let k=0;k<4;k++) if(mask(x,y)>>k&1){ const [a,b]=DIRS[k]; box(cx-9+Math.min(0,a*51),cy-9+Math.min(0,b*51),18+Math.abs(a)*51,18+Math.abs(b)*51,c); }
    if(d.nodes.some(n=>same(n,x,y))) dot(cx,cy,18,lit.has(x+','+y)?'#fff0b0':'#27575c');
    if(same(d.start,x,y)){ box(X+10,Y+10,26,26,puz.on?'#ffc45c':'#ff6c9c',puz.on?'#ffc45c':'#ff6c9c'); text('E',X+23,Y+29,16,'#06181c'); }
    if(same(d.exit,x,y)){ box(X+78,Y+10,32,42,open?'#5ef2c8':'#6b2f55',open?'#5ef2c8':null); text('exit',X+94,Y+66,14); }
    const p=d.pylons.findIndex(q=>same(q,x,y));
    if(p>=0) text(d.pylons[p][2],X+25,Y+102,28,p<puz.seq?'#ffc45c':'#9fd8d8');
    if(slabAt(x,y)){ box(X+10,Y+34,100,52,'#201a52','#7c6cff'); box(X+10,Y+34,100,4,'#7c6cff'); }
  }
  const [tx,ty]=target(); ctx.strokeStyle='#fff'; ctx.lineWidth=2; ctx.strokeRect(ox+tx*TILE+5,oy+ty*TILE+5,110,110);
  hero(ox+puz.pos[0]*TILE+49,oy+puz.pos[1]*TILE+40,puz.face===3?-1:1,0);
  text(d.title,20,30,18,'#e8e6ff','left');
  text(d.pylons.length?'Power both nodes. Wake the pylons in the order you met them outside.':'E on the old switch for power. Route it to the node.',W/2,56);
  text(puz.msg||'WASD move   Q rotate marked tile   Shift+Q rotate yours   Space push   E use   R reset',W/2,H-30,15,puz.msg?'#ffc45c':'#9fd8d8');
}
function drawFold(t){
  if(t<2.8){
    const k=Math.max(0,(t-1)/1.8);
    box(0,0,W,H,'#000'); ctx.save();
    ctx.translate(W/2+Math.sin(t*70)*7,H/2+Math.cos(t*53)*5); ctx.rotate(k*k*1.57); ctx.scale(1-k*.6,1-k*.6); ctx.translate(-W/2,-H/2);
    drawSide(t,k); ctx.restore();
  } else {
    const k=Math.min(1,(t-2.8)/2), e=1-Math.pow(1-k,3);
    box(0,0,W,H,'#06181c'); ctx.save(); ctx.translate(W/2,H/2); ctx.rotate((e-1)*1.57); ctx.scale(.4+e*.6,.4+e*.6); ctx.translate(-W/2,-H/2);
    drawPuzzle(t); ctx.restore();
    text('The world was only the outer surface.',W/2,H-8,18);
  }
  if(t>.5 && t<3.4) for(let i=0;i<5;i++){ const y=Math.random()*H; ctx.drawImage(ctx.canvas,0,y,W,14,Math.random()*60-30,y,W,14); }
  if(Math.abs(t-2.8)<.2) box(0,0,W,H,`rgba(230,240,255,${1-Math.abs(t-2.8)*5})`);
}
function panel(title,lines){
  box(0,0,W,H,'rgba(6,5,20,.82)'); text(title,W/2,180,44);
  lines.forEach((s,i)=>text(s,W/2,250+i*34,18,'#b9b4e8'));
}
