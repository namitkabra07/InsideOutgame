// Main loop, state machine, input and synthesised audio.
let state='menu', keys={}, pressed={}, fold=0, time=0, last=0, paused=false, muted=false, audio, drone, master, found=0;
function initAudio(){
  const AC = window.AudioContext||window.webkitAudioContext;
  if(!AC) return;
  if(audio){ audio.resume(); return; }
  audio=new AC(); master=audio.createGain(); master.gain.value=muted?0:1; master.connect(audio.destination);
  drone=[55,82.5].map(f=>{ const o=audio.createOscillator(), g=audio.createGain(); o.frequency.value=f; g.gain.value=.05; o.connect(g); g.connect(master); o.start(); return o; });
}
const SOUNDS={jump:[300,600,.15],step:[90,60,.05],shard:[700,1400,.2],switch:[200,500,.3],hurt:[220,60,.3],rotate:[160,240,.2],push:[100,50,.3],fold:[600,30,4],win:[400,900,.8]};
function fx(name){
  if(!audio) return;
  const [a,b,len]=SOUNDS[name], o=audio.createOscillator(), g=audio.createGain(), n=audio.currentTime;
  o.type=name==='fold'?'sawtooth':'triangle';
  o.frequency.setValueAtTime(a,n); o.frequency.exponentialRampToValueAtTime(b,n+len);
  g.gain.setValueAtTime(name==='step'?.04:.15,n); g.gain.exponentialRampToValueAtTime(.001,n+len);
  o.connect(g); g.connect(master); o.start(n); o.stop(n+len);
}
function tune(a,b){ if(drone){ drone[0].frequency.value=a; drone[1].frequency.value=b; } }
function start(){ newSide(); state='platform'; tune(55,82.5); }
addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey) return;
  if(/^(Space|Arrow|Enter)/.test(e.code)) e.preventDefault();
  initAudio(); keys[e.code]=true;
  if(!e.repeat) pressed[e.code]=true;
  if(e.code==='KeyM' && !e.repeat){ muted=!muted; if(master) master.gain.value=muted?0:1; }
  if(e.code==='Escape' && (state==='platform'||state==='puzzle')) paused=!paused;
  if(paused) return;
  if(e.code==='Enter' && !e.repeat && (state==='menu'||state==='end')) start();
  else if(state==='puzzle' && !e.repeat){
    if(e.code==='KeyR') newPuzzle(puz.n);
    else if(puzzleKey(e.code,e.shiftKey,fx)==='done'){
      fx('win');
      if(puz.n<INSIDE.length-1) newPuzzle(puz.n+1); else state='end';
    }
  }
});
addEventListener('keyup',e=>{ keys[e.code]=false; });
addEventListener('blur',()=>{ keys={}; });
document.getElementById('game').addEventListener('pointerdown',e=>{ e.target.focus(); initAudio(); });
function update(dt){
  time+=dt;
  if(state==='platform'){
    if(pressed.KeyR) spawn(side.check);
    if(updateSide(dt,keys,pressed.Space,pressed.KeyE,fx)==='fold'){ found=side.got.size; newPuzzle(0); state='transform'; fold=0; fx('fold'); tune(73,110); }
  } else if(state==='transform'){ fold+=dt; if(fold>5) state='puzzle'; }
}
function render(){
  if(state==='menu'){ backdrop('#0a0820',time); panel('INSIDE OUT',['The Other Side','You wake inside an abandoned machine. Find the exit.','Press Enter']); }
  else if(state==='platform') drawSide(time);
  else if(state==='transform') drawFold(fold);
  else if(state==='puzzle') drawPuzzle(time);
  else { backdrop('#06181c',time); panel('The core is awake',['The walls you ran along were the machine’s memory.','Outside and inside were always one shape, and now you carry it.',`Fragments recovered: ${found} of ${SHARDS.length}`,'Press Enter to begin again']); }
  if(paused) panel('Paused',['Press Esc to continue']);
}
function loop(now){
  const dt=Math.min(.033,(now-last)/1000||0); last=now;
  if(!paused) update(dt);
  render(); pressed={};
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
