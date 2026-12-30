// Level data shared by both halves of the structure.
const W = 960, H = 540;
const SOLIDS = [[0,440,420,100],[520,440,780,100],[1640,440,1400,100],[200,370,120,20],[640,365,100,16],[2300,370,90,16],[2440,300,90,16]];
const GATE = {x:1980, y:200, w:24, h:240};
const SWITCH = {x:1760, y:410};
const DOOR = {x:2900, y:340, w:60, h:100};
const SHARDS = [[260,330],[470,340],[690,325],[900,410],[1150,400],[1470,390],[1850,400],[2345,335],[2485,265]];
const MARKS = [[260,300,'▲'],[470,300,'◇'],[1470,300,'●'],[1760,300,'■']];
const ORBS = [1150,1850,2600];
const CHECKS = [40,1040,2200];
// Tile openings as bits: north 1, east 2, south 4, west 8.
// Each cell is [x, y, solved shape, quarter turns of scramble].
const INSIDE = [
 {title:'Level 4: The inside', cols:4, rows:3, start:[0,1], exit:[3,2], nodes:[[2,0]], slabs:[[1,1]], pylons:[],
  path:[[0,1,10,0],[1,1,9,1],[1,0,6,2],[2,0,10,1],[3,0,12,3],[3,1,5,1],[3,2,5,0]]},
 {title:'Level 5: The core', cols:5, rows:3, start:[0,1], exit:[4,1], nodes:[[2,0],[2,2]], slabs:[[1,1],[3,0]],
  pylons:[[1,0,'▲'],[3,2,'◇'],[1,2,'●'],[3,0,'■']],
  path:[[0,1,10,0],[1,1,13,1],[1,0,6,3],[2,0,10,1],[3,0,12,2],[3,1,7,1],[2,2,10,1],[1,2,3,2],[3,2,9,1],[4,1,10,1]]}
];
