// Phase 1 (platforming) and Phase 2 (rotation, pushing, power routing).
const DIRS = [[0,-1],[1,0],[0,1],[-1,0]];
const turn = m => ((m<<1)|(m>>3)) & 15;
const same = (a,x,y) => a[0]===x && a[1]===y;
let side, puz;
function newSide(){ side = {t:0, on:false, got:new Set(), check:40, mover:1320, dir:1}; spawn(40); }
function updateSide(dt, keys, jump, use, fx){
  side.t += dt;
  const old = side.mover;
  side.mover += side.dir*90*dt;
  if(side.mover>1520){ side.mover=1520; side.dir=-1; }
  if(side.mover<1320){ side.mover=1320; side.dir=1; }
  if(player.ground && player.y+player.h===440 && player.x+player.w>old && player.x<old+100) player.x += side.mover-old;
  const solids = [...SOLIDS, [side.mover,440,100,16]];
  if(!side.on) solids.push([GATE.x,GATE.y,GATE.w,GATE.h]);
  if(updatePlayer(dt,keys,solids,jump)) fx('jump');
  else if(player.ground && player.vx && Math.floor(player.step*5)!==Math.floor((player.step-dt)*5)) fx('step');
  SHARDS.forEach(([x,y],i)=>{ if(!side.got.has(i) && hit(player,x-10,y-10,20,20)){ side.got.add(i); fx('shard'); } });
  for(const c of CHECKS) if(player.x>c && c>side.check) side.check = c;
  const dead = player.y>H || ORBS.some(x=>hit(player,x-8,orbY(x)-8,16,16));
  if(dead){ spawn(side.check); fx('hurt'); }
  if(use){
    if(!side.on && Math.abs(player.x-SWITCH.x)<45){ side.on = true; fx('switch'); }
    else if(hit(player,DOOR.x,DOOR.y,DOOR.w,DOOR.h)) return 'fold';
  }
}
const orbY = x => 405 + Math.sin(side.t*2+x)*70;
function newPuzzle(n){
  const d = INSIDE[n];
  puz = {n, d, pos:[...d.start], face:1, on:false, seq:0, msg:'', slabs:d.slabs.map(s=>[...s]), tiles:[]};
  for(let y=0;y<d.rows;y++) for(let x=0;x<d.cols;x++) puz.tiles.push([5,6,10,3][(x*3+y*5)%4]);
  for(const [x,y,m,r] of d.path){ let v=m; for(let i=0;i<r;i++) v=turn(v); puz.tiles[y*d.cols+x]=v; }
}
const inGrid = (x,y) => x>=0 && y>=0 && x<puz.d.cols && y<puz.d.rows;
const slabAt = (x,y) => puz.slabs.find(s=>same(s,x,y));
const mask = (x,y) => puz.tiles[y*puz.d.cols+x];
function linked(x,y,d){
  const nx=x+DIRS[d][0], ny=y+DIRS[d][1];
  return inGrid(nx,ny) && !slabAt(nx,ny) && (mask(x,y)>>d&1) && (mask(nx,ny)>>((d+2)%4)&1);
}
function powered(){
  const seen = new Set(); if(!puz.on) return seen;
  const stack = [puz.d.start];
  while(stack.length){
    const [x,y] = stack.pop(), k = x+','+y;
    if(seen.has(k)) continue; seen.add(k);
    for(let d=0;d<4;d++) if(linked(x,y,d)) stack.push([x+DIRS[d][0],y+DIRS[d][1]]);
  }
  return seen;
}
const nodesLit = () => { const p=powered(); return puz.d.nodes.every(n=>p.has(n.join(','))); };
const doorOpen = () => nodesLit() && puz.seq===puz.d.pylons.length;
function target(){
  const x=puz.pos[0]+DIRS[puz.face][0], y=puz.pos[1]+DIRS[puz.face][1];
  return inGrid(x,y) ? [x,y] : puz.pos;
}
function puzzleKey(code, shift, fx){
  const move = {KeyW:0,ArrowUp:0,KeyD:1,ArrowRight:1,KeyS:2,ArrowDown:2,KeyA:3,ArrowLeft:3}[code];
  const [px,py] = puz.pos; puz.msg='';
  if(move!==undefined){
    puz.face = move;
    if(!linked(px,py,move)) return;
    const next=[px+DIRS[move][0], py+DIRS[move][1]];
    if(same(puz.d.exit,...next) && !doorOpen()){ puz.msg = nodesLit() ? 'The core is asleep. Wake the pylons.' : 'The door has no power.'; return; }
    puz.pos = next; fx('step');
    if(same(puz.d.exit,...next)) return 'done';
    return;
  }
  const [x,y] = shift ? puz.pos : target();
  if(code==='KeyQ'){
    if(slabAt(x,y)) puz.msg = 'A slab pins this section. Push it with Space.';
    else { puz.tiles[y*puz.d.cols+x] = turn(mask(x,y)); fx('rotate'); }
  }
  if(code==='Space'){
    const [tx,ty] = target(), slab = slabAt(tx,ty);
    const nx=tx+DIRS[puz.face][0], ny=ty+DIRS[puz.face][1];
    if(slab && inGrid(nx,ny) && !slabAt(nx,ny) && !same(puz.d.exit,nx,ny) && !same(puz.d.start,nx,ny)){
      slab[0]=nx; slab[1]=ny; fx('push');
    } else puz.msg = slab ? 'It cannot slide that way.' : 'Face a slab to push it.';
  }
  if(code==='KeyE'){
    const near = c => same(c,px,py) || same(c,...target());
    if(near(puz.d.start)){ puz.on=!puz.on; fx('switch'); return; }
    const i = puz.d.pylons.findIndex(near);
    if(i<0 || i<puz.seq) return;
    if(i===puz.seq){ puz.seq++; fx('shard'); }
    else { puz.seq=0; fx('hurt'); puz.msg='Wrong order. Think back to your walk outside.'; }
  }
}
