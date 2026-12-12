/* THE LAST FLOOR - the man on the floor. */
(function(global){
'use strict';
var H = {};
var ROUTE = ['c1','c2','c3','c4','c5','c6','c3','r703','c3','c2','r701','c2','c4','r704','c4','c6','c5','r706','c5','c3','c2','r705','c2','c1'];

H.init = function(S){
  S.salim = {x:1700, y:690, ang:Math.PI, state:'dormant', timer:0, target:null, visible:false,
             moving:0, routeIdx:0, lastSeen:null, searchT:0, cooldown:0};
};

H.reset = function(S, keepPosition){
  S.salim.state = S.phase >= 1 ? 'patrol' : 'dormant';
  S.salim.timer = 0; S.salim.searchT = 0;
  S.salim.cooldown = 4;
  if(!keepPosition){ S.salim.x = 1700; S.salim.y = 690; S.salim.routeIdx = 0; }
  S.salim.target = null; S.salim.lastSeen = null;
};

H.wake = function(S){ if(S.salim.state === 'dormant'){ S.salim.state = 'patrol'; S.salim.visible = true; } };

H.noise = function(S, x, y, strength){
  var s = S.salim;
  if(s.state === 'dormant' || s.state === 'chase') return;
  var d = Math.hypot(s.x - x, s.y - y);
  if(d < strength){
    s.state = 'investigate'; s.timer = 0;
    s.target = {x:x + (Math.random()-0.5)*40, y:y + (Math.random()-0.5)*40};
  }
};

function step(s, tx, ty, speed, dt){
  var dx = tx - s.x, dy = ty - s.y, d = Math.hypot(dx, dy);
  if(d < 4) return true;
  var vx = dx/d*speed*dt, vy = dy/d*speed*dt;
  var ox = s.x, oy = s.y;
  World.move('floor', s, vx, vy, 13);
  var moved = Math.hypot(s.x-ox, s.y-oy);
  s.moving += dt * (moved > 0.05 ? 1 : 0);
  if(moved > 0.05) s.ang = Math.atan2(s.y-oy, s.x-ox);
  return d < 8;
}

H.update = function(S, dt){
  var s = S.salim, p = S.p, t = S.t;
  if(s.state === 'dormant'){ s.visible = false; return; }
  s.visible = true;
  s.moving *= 0.9;
  s.timer += dt;
  if(s.cooldown > 0) s.cooldown -= dt;
  var dx = p.x - s.x, dy = p.y - s.y, dist = Math.hypot(dx, dy);
  var sees = false;
  if(!S.hidden && S.map === 'floor' && dist < 340 && World.los('floor', s.x, s.y, p.x, p.y)){
    var ang = Math.atan2(dy, dx), da = Math.abs(((ang - s.ang + Math.PI*3) % (Math.PI*2)) - Math.PI);
    if(s.cooldown <= 0 && (dist < 68 || (da < 0.50 && dist < 285 && S.torchOn) || (da < 0.36 && dist < 195))) sees = true;
  }
  if(S.hidden && dist < 60 && Math.random() < dt*0.7) sees = false;
  if(sees && s.state !== 'chase'){
    s.state = 'chase'; s.timer = 0; s.lastSeen = {x:p.x, y:p.y};
    if(S.onChaseStart) S.onChaseStart();
  }
  if(s.state === 'chase'){
    if(sees){ s.lastSeen = {x:p.x, y:p.y}; }
    var tgt = S.hidden ? s.lastSeen : {x:p.x, y:p.y};
    if(tgt) step(s, tgt.x, tgt.y, 118, dt);
    if(!sees && s.timer > 3.8 && S.hidden){ s.state = 'search'; s.searchT = 0; }
    else if(!sees && s.timer > 9){ s.state = 'search'; s.searchT = 0; }
    if(!S.hidden && dist < 27 && S.map === 'floor'){ if(S.onCaught) S.onCaught(); }
  } else if(s.state === 'investigate'){
    if(s.target && step(s, s.target.x, s.target.y, 96, dt)) { s.state = 'search'; s.searchT = 0; }
    if(s.timer > 12){ s.state = 'patrol'; }
  } else if(s.state === 'search'){
    s.searchT += dt;
    if(!s.searchT || !s.searchTarget || s.searchT > 3){
      s.searchT = 0;
      s.searchTarget = {x:s.x + (Math.random()-0.5)*260, y:s.y + (Math.random()-0.5)*200};
    }
    step(s, s.searchTarget.x, s.searchTarget.y, 70, dt);
    if(s.timer > 9){ s.state = 'patrol'; s.timer = 0; }
  } else {
    var node = World.floor.nodes[ROUTE[s.routeIdx % ROUTE.length]];
    if(step(s, node.x, node.y, 62, dt)){ s.routeIdx++; if(Math.random() < 0.25) s.routeIdx++; }
    if(s.timer > 26){ s.routeIdx++; s.timer = 0; }
  }
  if(S.hidden && s.state === 'chase' && s.timer > 3.8){ s.state = 'search'; s.searchT = 0; }
  s.proximity = Math.max(0, 1 - dist/620);
};

global.Hunt = H;
})(window);
