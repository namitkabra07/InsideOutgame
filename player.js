const player = {x:40,y:408,w:22,h:32,vx:0,vy:0,ground:false,face:1,step:0};
const hit = (a,x,y,w,h) => a.x < x+w && a.x+a.w > x && a.y < y+h && a.y+a.h > y;
function spawn(x){ Object.assign(player,{x,y:408,vx:0,vy:0,ground:true}); }
function updatePlayer(dt, keys, solids, jump){
  const dir = (keys.KeyD||keys.ArrowRight?1:0) - (keys.KeyA||keys.ArrowLeft?1:0);
  player.vx = dir * (keys.ShiftLeft||keys.ShiftRight ? 330 : 220);
  if(dir) player.face = dir;
  let jumped = false;
  if(jump && player.ground){ player.vy = -620; jumped = true; }
  player.x = Math.max(0, player.x + player.vx*dt);
  for(const [x,y,w,h] of solids) if(hit(player,x,y,w,h)) player.x = player.vx>0 ? x-player.w : x+w;
  player.vy = Math.min(900, player.vy + 1700*dt);
  player.y += player.vy*dt;
  player.ground = false;
  for(const [x,y,w,h] of solids) if(hit(player,x,y,w,h)){
    if(player.vy>0){ player.y = y-player.h; player.ground = true; } else player.y = y+h;
    player.vy = 0;
  }
  if(dir && player.ground) player.step += dt;
  return jumped;
}
