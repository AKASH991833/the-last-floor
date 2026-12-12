/* THE LAST FLOOR - floor plan, props, navigation. */
(function(global){
'use strict';
var T = 18; // wall thickness

function H(list, x0, x1, y, gaps){
  gaps = (gaps||[]).slice().sort(function(a,b){return a.at-b.at;});
  var cur = x0;
  for(var i=0;i<gaps.length;i++){
    var g = gaps[i], a = g.at - g.w/2, b = g.at + g.w/2;
    if(a > cur) list.push({x:cur, y:y, w:a-cur, h:T});
    cur = b;
  }
  if(cur < x1) list.push({x:cur, y:y, w:x1-cur, h:T});
}
function V(list, y0, y1, x, gaps){
  gaps = (gaps||[]).slice().sort(function(a,b){return a.at-b.at;});
  var cur = y0;
  for(var i=0;i<gaps.length;i++){
    var g = gaps[i], a = g.at - g.w/2, b = g.at + g.w/2;
    if(a > cur) list.push({x:x, y:cur, w:T, h:a-cur});
    cur = b;
  }
  if(cur < y1) list.push({x:x, y:cur, w:T, h:y1-cur});
}

function roomWalls(list, r, doors){
  doors = doors || {};
  H(list, r.x0, r.x1, r.y0, doors.N);
  H(list, r.x0, r.x1, r.y1 - T, doors.S);
  V(list, r.y0, r.y1, r.x0, doors.W);
  V(list, r.y0, r.y1, r.x1 - T, doors.E);
}

var W = {};

/* ---------------- FLOOR SEVEN ---------------- */
function buildFloor(){
  var walls = [], furn = [];
  var flats = {
    r701:{x0:100,y0:120,x1:480,y1:620},
    r702:{x0:500,y0:120,x1:880,y1:620},
    r703:{x0:900,y0:120,x1:1280,y1:620},
    r704:{x0:1300,y0:120,x1:1680,y1:620},
    r705:{x0:100,y0:760,x1:560,y1:1200},
    r706:{x0:580,y0:760,x1:1040,y1:1200},
    cabin:{x0:1060,y0:760,x1:1360,y1:980},
    stair:{x0:1400,y0:760,x1:1800,y1:1200}
  };
  roomWalls(walls, flats.r701, {S:[{at:290,w:84}]});
  roomWalls(walls, flats.r702, {S:[{at:690,w:84}]});
  roomWalls(walls, flats.r703, {S:[{at:1090,w:84}]});
  roomWalls(walls, flats.r704, {S:[{at:1490,w:84}]});
  roomWalls(walls, flats.r705, {N:[{at:330,w:84}]});
  roomWalls(walls, flats.r706, {N:[{at:810,w:84}]});
  roomWalls(walls, flats.cabin, {N:[{at:1210,w:90}]});
  roomWalls(walls, flats.stair, {N:[{at:1500,w:170}], E:[{at:1000,w:88}]});
  // corridor shell
  H(walls, 100, 1800, 620, [{at:290,w:84},{at:690,w:84},{at:1090,w:84},{at:1490,w:84}]);
  H(walls, 100, 1800, 760 - T, [{at:330,w:84},{at:810,w:84},{at:1210,w:90},{at:1500,w:170}]);
  V(walls, 620, 760, 100, []); V(walls, 620, 760, 1800 - T, []);
  // dead end east of 704 (notice board nook)
  H(walls, 1680, 1800, 620, []);
  V(walls, 120, 620, 1680, []);

  // furniture: {x,y,w,h,type}
  function F(x,y,w,h,type){ furn.push({x:x,y:y,w:w,h:h,type:type}); }
  // 703 - start room
  F(940,170,150,90,'bed'); F(1200,150,60,120,'cupboard'); F(1000,430,120,60,'table'); F(930,300,50,50,'chair');
  // 701
  F(150,180,140,80,'bed'); F(400,160,60,110,'cupboard'); F(180,470,120,60,'table');
  // 702 - kitchen with water
  F(560,200,120,60,'counter'); F(760,150,60,110,'cupboard'); F(560,470,100,60,'table');
  // 704 - Mrs Kulkarni
  F(1560,200,90,90,'chairbig'); F(1330,160,60,120,'cupboard'); F(1400,430,140,60,'table'); F(1620,420,50,90,'machine');
  // 705 - Salim's squat
  F(160,1080,180,90,'bed'); F(460,800,120,120,'drums'); F(400,1080,120,60,'table');
  // 706
  F(640,1080,150,90,'bed'); F(960,800,60,110,'cupboard'); F(640,830,110,60,'table');
  // cabin
  F(1085,800,70,120,'counter'); F(1300,880,50,60,'chair');
  // stairwell
  F(1440,1100,200,80,'crate'); F(1700,820,80,120,'stairsdown');
  W.floor = {w:1900, h:1280, walls:walls, furn:furn, rooms:flats,
    spawn:{x:1090,y:330}, name:'SEVENTH FLOOR', indoor:true};
}

/* ---------------- ROOF ---------------- */
function buildRoof(){
  var walls = [], furn = [];
  H(walls, 60, 1140, 60, []); H(walls, 60, 1140, 740 - T, [{at:600,w:100}]);
  V(walls, 60, 740, 60, []); V(walls, 60, 740, 1140 - T, []);
  furn.push({x:250,y:200,w:120,h:120,type:'tank'});
  furn.push({x:820,y:520,w:180,h:70,type:'stairhead'});
  furn.push({x:520,y:140,w:80,h:80,type:'parapetblock'});
  W.roof = {w:1200, h:800, walls:walls, furn:furn, rooms:{}, spawn:{x:600,y:660}, name:'TERRACE', indoor:false};
}

/* ---------------- PROPS ---------------- */
function props(){
  var P = [
    // clues
    {id:'helmet', map:'floor', x:990, y:255, r:44, kind:'clue', clue:'helmet', prompt:'Examine the hard hat'},
    {id:'notice', map:'floor', x:1745, y:690, r:52, kind:'clue', clue:'notice', prompt:'Read the notice'},
    {id:'kulkarni', map:'floor', x:1540, y:250, r:56, kind:'clue', clue:'kulkarni', prompt:'Look at the chair'},
    {id:'badge', map:'floor', x:1590, y:1085, r:50, kind:'clue', clue:'badge', prompt:'Examine the toolbox'},
    {id:'log', map:'floor', x:1125, y:870, r:50, kind:'clue', clue:'log', prompt:'Open the register'},
    // reads
    {id:'chair', map:'floor', x:1600, y:300, r:40, kind:'read', read:'chair', prompt:'Look out of the window'},
    {id:'photo', map:'floor', x:1450, y:300, r:38, kind:'read', read:'photo', prompt:'The photograph'},
    {id:'lift', map:'floor', x:150, y:690, r:56, kind:'read', read:'lift', prompt:'The lift'},
    {id:'fire', map:'floor', x:1770, y:1100, r:50, kind:'read', read:'fire', prompt:'The fire escape'},
    {id:'drum', map:'floor', x:596, y:860, r:52, kind:'read', read:'drum', prompt:'The drums'},
    {id:'bed705', map:'floor', x:280, y:1068, r:50, kind:'read', read:'bed', prompt:'The mattress'},
    {id:'cabin', map:'floor', x:1300, y:830, r:46, kind:'read', read:'cabin', prompt:'The cabin'},
    {id:'stairs', map:'floor', x:1700, y:940, r:54, kind:'read', read:'stairsdown', prompt:'The stairs down'},
    // takes
    {id:'water', map:'floor', x:610, y:230, r:42, kind:'take', read:'water', item:'hasWater', prompt:'Take the water'},
    {id:'medicine', map:'floor', x:700, y:860, r:42, kind:'take', read:'medicine', item:'hasMeds', prompt:'Take the painkillers'},
    // hide spots
    {id:'hide703', map:'floor', x:1200, y:230, r:40, kind:'hide', prompt:'Hide in the cupboard'},
    {id:'hide705', map:'floor', x:210, y:1090, r:44, kind:'hide', prompt:'Hide under the bed'},
    {id:'hide704', map:'floor', x:1315, y:300, r:40, kind:'hide', prompt:'Hide in the cupboard'},
    {id:'hide706', map:'floor', x:980, y:840, r:40, kind:'hide', prompt:'Hide in the cupboard'},
    // npc + doors
    {id:'yusuf', map:'floor', x:1230, y:900, r:60, kind:'npc', prompt:'Talk'},
    {id:'terrace', map:'floor', x:1775, y:1000, r:52, kind:'door', prompt:'The terrace door'},
    // roof
    {id:'flare', map:'roof', x:960, y:150, r:60, kind:'flare', prompt:'Light the flare'}
  ];
  return P;
}

var NAV = {
  floor:[
    {x:200,y:690},{x:500,y:690},{x:800,y:690},{x:1100,y:690},{x:1400,y:690},{x:1720,y:690},
    {x:290,y:690},{x:290,y:520},{x:690,y:690},{x:690,y:480},
    {x:1090,y:690},{x:1090,y:420},{x:1490,y:690},{x:1490,y:420},
    {x:330,y:800},{x:330,y:980},{x:810,y:800},{x:810,y:960},
    {x:1210,y:800},{x:1210,y:890},{x:1500,y:800},{x:1600,y:960},{x:1600,y:1100}
  ],
  route:['c1','c2','c3','c4','c5','c6','c3','r703','c3','c2','r701','c2','c4','r704','c4','c6','c5','r706','c5','c3','c2','r705','c2','c1']
};

var MAPNODES = {
  c1:{x:200,y:690}, c2:{x:500,y:690}, c3:{x:800,y:690}, c4:{x:1100,y:690}, c5:{x:1400,y:690}, c6:{x:1720,y:690},
  r701:{x:290,y:430}, r702:{x:690,y:430}, r703:{x:1090,y:430}, r704:{x:1490,y:430},
  r705:{x:330,y:950}, r706:{x:810,y:950}, rcab:{x:1210,y:860}, rstairs:{x:1600,y:1020}
};

/* ---------------- collision / geometry helpers ---------------- */
function circleRect(cx, cy, r, R){
  var nx = Math.max(R.x, Math.min(cx, R.x + R.w));
  var ny = Math.max(R.y, Math.min(cy, R.y + R.h));
  var dx = cx - nx, dy = cy - ny;
  return (dx*dx + dy*dy) < r*r;
}

W.init = function(){
  buildFloor(); buildRoof();
  W.props = props();
  W.maps = {floor:W.floor, roof:W.roof};
  W.byMap = {floor:[], roof:[]};
  W.props.forEach(function(p){ (W.byMap[p.map] = W.byMap[p.map] || []).push(p); });
  W.floor.nodes = MAPNODES;
  return W;
};

W.solid = function(map, x, y, r){
  var m = W.maps[map]; if(!m) return true;
  if(x < r || y < r || x > m.w - r || y > m.h - r) return true;
  var i, R;
  for(i=0;i<m.walls.length;i++){ R = m.walls[i]; if(circleRect(x,y,r,R)) return true; }
  for(i=0;i<m.furn.length;i++){ R = m.furn[i]; if(R.type==='stairsdown'||R.type==='chairbig') continue; if(circleRect(x,y,r,R)) return true; }
  return false;
};

/* move with axis separation so the player slides along walls */
W.move = function(map, p, dx, dy, r){
  if(dx){ if(!W.solid(map, p.x + dx, p.y, r)) p.x += dx;
          else if(!W.solid(map, p.x + dx*0.4, p.y, r)) p.x += dx*0.4; }
  if(dy){ if(!W.solid(map, p.x, p.y + dy, r)) p.y += dy;
          else if(!W.solid(map, p.x, p.y + dy*0.4, r)) p.y += dy*0.4; }
};

W.los = function(map, x1, y1, x2, y2){
  var m = W.maps[map]; if(!m) return false;
  var walls = m.walls, i;
  for(i=0;i<walls.length;i++){ if(segRect(x1,y1,x2,y2,walls[i])) return false; }
  return true;
};

function segRect(x1,y1,x2,y2,R){
  var dx = x2-x1, dy = y2-y1, t0 = 0, t1 = 1;
  var p = [-dx, dx, -dy, dy], q = [x1-R.x, R.x+R.w-x1, y1-R.y, R.y+R.h-y1];
  for(var i=0;i<4;i++){
    if(p[i] === 0){ if(q[i] < 0) return false; }
    else {
      var t = q[i]/p[i];
      if(p[i] < 0){ if(t > t1) return false; if(t > t0) t0 = t; }
      else { if(t < t0) return false; if(t < t1) t1 = t; }
    }
  }
  return true;
}

W.propAt = function(map, x, y, radius){
  var list = W.byMap[map] || [], best = null, bd = 1e9;
  for(var i=0;i<list.length;i++){
    var p = list[i], d = Math.hypot(p.x - x, p.y - y);
    if(d < (radius || p.r) && d < bd){ bd = d; best = p; }
  }
  return best;
};

global.World = W;
})(window);
