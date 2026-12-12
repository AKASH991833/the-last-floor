/* THE LAST FLOOR - renderer. Top-down, single canvas, procedural everything. */
(function(global){
'use strict';
var R = {cam:{x:0,y:0,z:1}, cw:0, ch:0, dpr:1, dark:null, dctx:null, t:0};

function rnd(seed){ var s = seed; return function(){ s = (s*1664525 + 1013904223) % 4294967296; return s/4294967296; }; }

R.init = function(canvas){
  R.cv = canvas; R.ctx = canvas.getContext('2d');
  R.dark = document.createElement('canvas');
  R.dctx = R.dark.getContext('2d');
  var tc = document.createElement('canvas'); tc.width = tc.height = 180;
  var tx = tc.getContext('2d'), rn = rnd(90210);
  for(var i=0;i<2600;i++){
    var a = rn()*0.05, v = rn() > 0.5 ? 255 : 0;
    tx.fillStyle = 'rgba(' + v + ',' + v + ',' + v + ',' + a.toFixed(3) + ')';
    tx.fillRect(rn()*180, rn()*180, 1 + rn()*2, 1 + rn()*2);
  }
  R.tex = R.ctx.createPattern(tc, 'repeat');
  R.resize();
  window.addEventListener('resize', R.resize);
};

R.resize = function(){
  var dpr = Math.min(window.devicePixelRatio || 1, 2);
  R.dpr = dpr;
  R.cw = window.innerWidth; R.ch = window.innerHeight;
  R.cv.width = Math.floor(R.cw * dpr); R.cv.height = Math.floor(R.ch * dpr);
  R.cv.style.width = R.cw + 'px'; R.cv.style.height = R.ch + 'px';
  R.dark.width = Math.floor(R.cw * dpr); R.dark.height = Math.floor(R.ch * dpr);
  R.zoom = Math.max(0.95, Math.min(1.85, Math.min(R.cw, R.ch) / 500));
  R.ctx.setTransform(dpr,0,0,dpr,0,0);
  R.dctx.setTransform(dpr,0,0,dpr,0,0);
};

R.follow = function(px, py, map, snap){
  var m = World.maps[map], z = R.zoom;
  var vw = R.cw / z, vh = R.ch / z;
  var tx = px - vw/2, ty = py - vh/2;
  tx = Math.max(-40, Math.min(m.w - vw + 40, tx));
  ty = Math.max(-40, Math.min(m.h - vh + 40, ty));
  if(vw > m.w + 80) tx = (m.w - vw)/2;
  if(vh > m.h + 80) ty = (m.h - vh)/2;
  if(snap){ R.cam.x = tx; R.cam.y = ty; }
  else { R.cam.x += (tx - R.cam.x) * 0.12; R.cam.y += (ty - R.cam.y) * 0.12; }
};

function sx(x){ return (x - R.cam.x) * R.zoom; }
function sy(y){ return (y - R.cam.y) * R.zoom; }

/* ---------- palette ---------- */
var PAL = {
  void:'#05060a',
  wallTop:'#2e2b27', wallSide:'#141317', wallEdge:'#7a7268',
  wood:'#3a322b', woodLine:'#463c33',
  tile:'#2f383b', tileLine:'#3a4548',
  stone:'#35383f', stoneLine:'#41454d',
  furn:'#413a33', furnEdge:'#5c5449',
  amber:'#e2a33c', amberHot:'#ffcf7a', bone:'#e8e2d6', rust:'#8c3f2a'
};

var ROOMSTYLE = {r701:'wood',r702:'tile',r703:'wood',r704:'wood',r705:'wood',r706:'wood',cabin:'stone',stair:'stone'};
var CORRIDOR = {x:100,y:620,w:1700,h:140};

function fillRoom(ctx, r, style){
  var base = style === 'tile' ? PAL.tile : style === 'stone' ? PAL.stone : PAL.wood;
  var line = style === 'tile' ? PAL.tileLine : style === 'stone' ? PAL.stoneLine : PAL.woodLine;
  ctx.fillStyle = base; ctx.fillRect(r.x, r.y, r.w, r.h);
  ctx.strokeStyle = line; ctx.lineWidth = 1;
  var step = style === 'tile' ? 46 : 30;
  var seed = Math.floor((r.x*7 + r.y*13) % 997), rn = rnd(seed);
  ctx.beginPath();
  if(style === 'wood'){
    for(var y = r.y + step; y < r.y + r.h; y += step){
      ctx.moveTo(r.x, y + (rn()-0.5)*2); ctx.lineTo(r.x + r.w, y + (rn()-0.5)*2);
    }
    for(var x = r.x + 70; x < r.x + r.w; x += 70 + rn()*40){ ctx.moveTo(x, r.y); ctx.lineTo(x, r.y + r.h); }
  } else {
    for(var yy = r.y + step; yy < r.y + r.h; yy += step){ ctx.moveTo(r.x, yy); ctx.lineTo(r.x + r.w, yy); }
    for(var xx = r.x + step; xx < r.x + r.w; xx += step){ ctx.moveTo(xx, r.y); ctx.lineTo(xx, r.y + r.h); }
  }
  ctx.stroke();
}

function drawWalls(ctx, m){
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,.55)';
  for(var i=0;i<m.walls.length;i++){ var w = m.walls[i]; ctx.fillRect(w.x + 5, w.y + 8, w.w, w.h); }
  ctx.restore();
  for(var j=0;j<m.walls.length;j++){
    var s = m.walls[j];
    ctx.fillStyle = PAL.wallSide; ctx.fillRect(s.x, s.y, s.w, s.h);
    ctx.fillStyle = PAL.wallTop; ctx.fillRect(s.x, s.y, s.w, Math.max(3, s.h * 0.45));
    ctx.strokeStyle = 'rgba(73,69,64,.5)'; ctx.lineWidth = 1;
    ctx.strokeRect(s.x + .5, s.y + .5, s.w - 1, s.h - 1);
  }
}

function drawFurn(ctx, f, t){
  var x = f.x, y = f.y, w = f.w, h = f.h;
  ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.fillRect(x + 4, y + 6, w, h);
  ctx.fillStyle = PAL.furn; ctx.strokeStyle = PAL.furnEdge; ctx.lineWidth = 1.4;
  switch(f.type){
    case 'bed':
      ctx.fillRect(x, y, w, h); ctx.strokeRect(x, y, w, h);
      ctx.fillStyle = '#3a332c'; ctx.fillRect(x + 6, y + 6, w - 12, h * 0.34);
      ctx.strokeStyle = 'rgba(232,226,214,.12)'; ctx.beginPath();
      ctx.moveTo(x + 6, y + h * 0.62); ctx.lineTo(x + w - 6, y + h * 0.62); ctx.stroke();
      break;
    case 'cupboard':
      ctx.fillRect(x, y, w, h); ctx.strokeRect(x, y, w, h);
      ctx.beginPath(); ctx.moveTo(x + w/2, y); ctx.lineTo(x + w/2, y + h); ctx.stroke();
      ctx.fillStyle = 'rgba(226,163,60,.5)'; ctx.fillRect(x + w/2 - 4, y + h/2 - 2, 2, 6); ctx.fillRect(x + w/2 + 2, y + h/2 - 2, 2, 6);
      break;
    case 'table':
      ctx.fillRect(x, y, w, h); ctx.strokeRect(x, y, w, h);
      ctx.strokeStyle = 'rgba(232,226,214,.08)'; ctx.strokeRect(x + 5, y + 5, w - 10, h - 10);
      break;
    case 'chair':
      ctx.fillRect(x, y, w, h); ctx.strokeRect(x, y, w, h); break;
    case 'chairbig':
      ctx.beginPath(); ctx.arc(x + w/2, y + h/2, w/2, 0, 6.283); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#2f2a25'; ctx.beginPath(); ctx.arc(x + w/2, y + h/2, w/2 - 10, 0, 6.283); ctx.fill();
      break;
    case 'machine':
      ctx.fillRect(x, y, w, h); ctx.strokeRect(x, y, w, h);
      ctx.fillStyle = 'rgba(80,120,90,.35)'; ctx.beginPath(); ctx.arc(x + w/2, y + 18, 5, 0, 6.283); ctx.fill();
      break;
    case 'counter':
      ctx.fillRect(x, y, w, h); ctx.strokeRect(x, y, w, h);
      ctx.fillStyle = 'rgba(232,226,214,.06)'; ctx.fillRect(x + 4, y + 4, w - 8, h - 8);
      break;
    case 'drums':
      for(var i=0;i<4;i++){
        var cx = x + (i%2) * (w/2) + w/4, cy = y + Math.floor(i/2) * (h/2) + h/4;
        ctx.beginPath(); ctx.arc(cx, cy, Math.min(w,h)/4 - 2, 0, 6.283); ctx.fill(); ctx.stroke();
      }
      break;
    case 'crate':
      ctx.fillRect(x, y, w, h); ctx.strokeRect(x, y, w, h);
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w, y + h); ctx.moveTo(x + w, y); ctx.lineTo(x, y + h); ctx.stroke();
      break;
    case 'stairsdown':
      ctx.fillStyle = '#141518'; ctx.fillRect(x, y, w, h); ctx.strokeRect(x, y, w, h);
      for(var s=1;s<7;s++){ ctx.strokeStyle = 'rgba(232,226,214,' + (0.16 - s*0.018) + ')'; ctx.beginPath(); ctx.moveTo(x, y + s*(h/7)); ctx.lineTo(x + w, y + s*(h/7)); ctx.stroke(); }
      break;
    case 'tank':
      ctx.beginPath(); ctx.arc(x + w/2, y + h/2, w/2, 0, 6.283); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(232,226,214,.14)'; ctx.beginPath(); ctx.arc(x + w/2, y + h/2, w/2 - 8, 0, 6.283); ctx.stroke();
      break;
    case 'stairhead':
      ctx.fillRect(x, y, w, h); ctx.strokeRect(x, y, w, h);
      ctx.fillStyle = 'rgba(226,163,60,.14)'; ctx.fillRect(x + 10, y + 10, w - 20, h - 20);
      break;
    case 'parapetblock':
      ctx.fillRect(x, y, w, h); ctx.strokeRect(x, y, w, h); break;
    default:
      ctx.fillRect(x, y, w, h); ctx.strokeRect(x, y, w, h);
  }
}

/* ---------- props ---------- */
function drawProp(ctx, p, t, near, seen){
  var x = p.x, y = p.y;
  ctx.save();
  if(p.kind === 'hide'){ ctx.restore(); return; }
  if(p.kind === 'clue' && !seen){
    var pulse = 0.5 + 0.5*Math.sin(t*2.2 + x*0.01);
    ctx.strokeStyle = 'rgba(226,163,60,' + (0.18 + pulse*0.30) + ')'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.arc(x, y, 16 + pulse*3, 0, 6.283); ctx.stroke();
  }
  if(near){
    ctx.strokeStyle = 'rgba(255,207,122,.75)'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(x, y, 21, 0, 6.283); ctx.stroke();
  }
  ctx.translate(x, y);
  switch(p.id){
    case 'helmet':
      ctx.fillStyle = '#c9a227'; ctx.beginPath(); ctx.arc(0,0,9,Math.PI,0); ctx.fill();
      ctx.fillStyle = '#8d7018'; ctx.fillRect(-10,0,20,3); break;
    case 'notice':
      ctx.fillStyle = '#d9d3c4'; ctx.fillRect(-10,-13,20,26);
      ctx.strokeStyle = '#8a8578'; ctx.lineWidth = 1; ctx.strokeRect(-10,-13,20,26);
      ctx.fillStyle = '#6b665c'; for(var i=0;i<4;i++) ctx.fillRect(-7,-8+i*5,14,1.4); break;
    case 'kulkarni':
      ctx.fillStyle = '#4a5560'; ctx.beginPath(); ctx.arc(0,0,13,0,6.283); ctx.fill();
      ctx.strokeStyle = '#7c8894'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(0,0,13,0,6.283); ctx.stroke();
      ctx.fillStyle = '#9aa6b2'; ctx.beginPath(); ctx.arc(0,0,4,0,6.283); ctx.fill(); break;
    case 'badge':
      ctx.fillStyle = '#b23a2a'; ctx.fillRect(-9,-12,18,24);
      ctx.fillStyle = '#e8e2d6'; ctx.fillRect(-6,-8,12,7);
      ctx.strokeStyle = '#3a2a26'; ctx.strokeRect(-9,-12,18,24); break;
    case 'log':
      ctx.fillStyle = '#5d4a2f'; ctx.fillRect(-11,-8,22,16);
      ctx.fillStyle = '#d9d3c4'; ctx.fillRect(-9,-6,18,12);
      ctx.strokeStyle = '#8a8578'; for(var j=0;j<3;j++){ ctx.beginPath(); ctx.moveTo(-7,-3+j*4); ctx.lineTo(7,-3+j*4); ctx.stroke(); } break;
    case 'water':
      ctx.fillStyle = 'rgba(120,170,200,.65)'; ctx.fillRect(-5,-10,10,20);
      ctx.fillStyle = '#3d6b82'; ctx.fillRect(-4,-12,8,3); break;
    case 'medicine':
      ctx.fillStyle = '#d8d2c4'; ctx.fillRect(-8,-5,16,10);
      ctx.fillStyle = '#b23a2a'; ctx.fillRect(-8,-1,16,3); break;
    case 'yusuf':
      drawPerson(ctx, 0, 0, 1, '#4b4335', '#6b5f4a', 0, false); break;
    case 'terrace':
      ctx.fillStyle = '#2a2724'; ctx.fillRect(-18,-26,36,52);
      ctx.strokeStyle = '#5a534a'; ctx.lineWidth = 2; ctx.strokeRect(-18,-26,36,52);
      ctx.fillStyle = '#c9a227'; ctx.beginPath(); ctx.arc(12,-4,3,0,6.283); ctx.fill(); break;
    case 'flare':
      ctx.fillStyle = '#8c2f22'; ctx.fillRect(-6,-16,12,32);
      ctx.fillStyle = '#c9a227'; ctx.fillRect(-6,-16,12,5); break;
    default:
      ctx.fillStyle = '#4b4438'; ctx.fillRect(-7,-7,14,14);
  }
  ctx.restore();
}

function drawPerson(ctx, x, y, s, coat, skin, ang, walking, torch){
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang || 0); ctx.scale(s, s);
  if(torch){
    var g = ctx.createLinearGradient(0,0,150,0);
    g.addColorStop(0,'rgba(255,231,180,.20)'); g.addColorStop(1,'rgba(255,231,180,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(0,-4); ctx.lineTo(170,-70); ctx.lineTo(170,70); ctx.lineTo(0,4); ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.beginPath(); ctx.ellipse(2, 4, 13, 12, 0, 0, 6.283); ctx.fill();
  ctx.fillStyle = coat; ctx.beginPath(); ctx.ellipse(0, 0, 12, 10.5, 0, 0, 6.283); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,.45)'; ctx.lineWidth = 1; ctx.stroke();
  ctx.fillStyle = skin; ctx.beginPath(); ctx.arc(5, 0, 5.4, 0, 6.283); ctx.fill();
  if(walking){
    var b = Math.sin(walking * 9) * 2.2;
    ctx.fillStyle = 'rgba(0,0,0,.35)';
    ctx.beginPath(); ctx.arc(-6, -7 + b, 2.6, 0, 6.283); ctx.fill();
    ctx.beginPath(); ctx.arc(-6, 7 - b, 2.6, 0, 6.283); ctx.fill();
  }
  ctx.restore();
}

/* ---------- scenes ---------- */
function drawFloorScene(ctx, S){
  var m = World.floor, t = S.t, i;
  ctx.fillStyle = PAL.void; ctx.fillRect(0, 0, m.w, m.h);
  for(var k in m.rooms){ var r = m.rooms[k]; fillRoom(ctx, {x:r.x0, y:r.y0, w:r.x1-r.x0, h:r.y1-r.y0}, ROOMSTYLE[k] || 'wood'); }
  fillRoom(ctx, CORRIDOR, 'stone');
  ctx.save(); ctx.globalAlpha = 0.55; ctx.fillStyle = R.tex;
  for(var kk in m.rooms){ var rr2 = m.rooms[kk]; ctx.fillRect(rr2.x0, rr2.y0, rr2.x1-rr2.x0, rr2.y1-rr2.y0); }
  ctx.fillRect(CORRIDOR.x, CORRIDOR.y, CORRIDOR.w, CORRIDOR.h);
  ctx.restore();
  // window light shafts in 704 and 702 (cold night blue)
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  var wg = ctx.createLinearGradient(1620, 130, 1620, 560);
  wg.addColorStop(0, 'rgba(70,110,150,.16)'); wg.addColorStop(1, 'rgba(70,110,150,0)');
  ctx.fillStyle = wg; ctx.fillRect(1580, 130, 100, 430);
  var wg2 = ctx.createLinearGradient(820, 130, 820, 520);
  wg2.addColorStop(0, 'rgba(70,110,150,.09)'); wg2.addColorStop(1, 'rgba(70,110,150,0)');
  ctx.fillStyle = wg2; ctx.fillRect(790, 130, 80, 390);
  ctx.restore();
  for(i=0;i<m.furn.length;i++) drawFurn(ctx, m.furn[i], t);
  var list = World.byMap.floor;
  for(i=0;i<list.length;i++){
    var p = list[i];
    drawProp(ctx, p, t, S.near === p, S.seen[p.clue] || p.kind !== 'clue');
  }
  // yusuf candle
  if(!S.flags.leftCabin){ }
  if(S.yusufVisible){
    var lg = ctx.createRadialGradient(S.yusuf.x - 22, S.yusuf.y - 10, 2, S.yusuf.x - 22, S.yusuf.y - 10, 78);
    lg.addColorStop(0, 'rgba(255,196,110,.30)'); lg.addColorStop(1, 'rgba(255,196,110,0)');
    ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(S.yusuf.x - 22, S.yusuf.y - 10, 78, 0, 6.283); ctx.fill();
    drawPerson(ctx, S.yusuf.x, S.yusuf.y, 1.05, '#4b4335', '#7a6a55', -1.2, 0, false);
  }
  if(S.salim.visible) drawPerson(ctx, S.salim.x, S.salim.y, 1.08, '#20262b', '#5e5648', S.salim.ang, S.salim.moving, true);
  drawPerson(ctx, S.p.x, S.p.y, 1, '#3b3a36', '#8a7660', S.p.ang, S.p.walking, S.torchOn);
  drawWalls(ctx, m);
}

function drawRoofScene(ctx, S){
  var m = World.roof, i;
  var sky = ctx.createLinearGradient(0, -200, 0, 700);
  sky.addColorStop(0, '#0a1020'); sky.addColorStop(0.55, '#1d2333'); sky.addColorStop(1, '#4a3a35');
  ctx.fillStyle = sky; ctx.fillRect(0, -400, m.w, m.h + 400);
  // skyline
  var rn = rnd(4242);
  for(i=0;i<26;i++){
    var bw = 40 + rn()*70, bh = 90 + rn()*230, bx = i*46 - 30 + rn()*10;
    ctx.fillStyle = '#0b0f18'; ctx.fillRect(bx, 700 - bh, bw, bh + 10);
    for(var wy = 700 - bh + 12; wy < 690; wy += 18){
      for(var wx = bx + 6; wx < bx + bw - 6; wx += 13){
        if(rn() > 0.72){ ctx.fillStyle = rn() > 0.5 ? 'rgba(226,163,60,.35)' : 'rgba(150,180,210,.20)'; ctx.fillRect(wx, wy, 4, 6); }
      }
    }
  }
  ctx.fillStyle = '#1a1c22'; ctx.fillRect(0, 700, m.w, 120);
  fillRoom(ctx, {x:60, y:60, w:m.w - 120, h:620}, 'stone');
  for(i=0;i<m.furn.length;i++) drawFurn(ctx, m.furn[i], S.t);
  var list = World.byMap.roof;
  for(i=0;i<list.length;i++) drawProp(ctx, list[i], S.t, S.near === list[i], true);
  drawPerson(ctx, S.p.x, S.p.y, 1, '#3b3a36', '#8a7660', S.p.ang, S.p.walking, false);
  drawWalls(ctx, m);
}

/* ---------- lighting ---------- */
function punch(cx, cy, r, a){
  var d = R.dctx, x = sx(cx), y = sy(cy), rr = r * R.zoom;
  var g = d.createRadialGradient(x, y, rr*0.10, x, y, rr);
  g.addColorStop(0, 'rgba(0,0,0,' + a + ')');
  g.addColorStop(0.55, 'rgba(0,0,0,' + (a*0.72) + ')');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  d.fillStyle = g; d.beginPath(); d.arc(x, y, rr, 0, 6.283); d.fill();
}

function punchCone(cx, cy, ang, len, half, a){
  var d = R.dctx, x = sx(cx), y = sy(cy), L = len * R.zoom;
  d.save();
  d.beginPath(); d.moveTo(x, y);
  d.arc(x, y, L, ang - half, ang + half); d.closePath(); d.clip();
  var g = d.createRadialGradient(x, y, 4, x, y, L);
  g.addColorStop(0, 'rgba(0,0,0,' + a + ')'); g.addColorStop(0.6, 'rgba(0,0,0,' + a*0.65 + ')'); g.addColorStop(1, 'rgba(0,0,0,0)');
  d.fillStyle = g; d.fillRect(x - L, y - L, L*2, L*2);
  d.restore();
}

R.light = function(S){
  var d = R.dctx, m = World.maps[S.map];
  d.setTransform(R.dpr,0,0,R.dpr,0,0);
  d.globalCompositeOperation = 'source-over';
  var dark = S.map === 'roof' ? 0.70 : 0.94;
  d.fillStyle = 'rgba(3,4,8,' + dark + ')';
  d.fillRect(0, 0, R.cw, R.ch);
  d.globalCompositeOperation = 'destination-out';
  try { d.filter = 'blur(7px)'; } catch(e){}
  var p = S.p;
  if(S.map === 'floor'){
    punch(p.x, p.y, 470, 0.34);
    punch(p.x, p.y, S.torchOn ? 165 : 84, S.torchOn ? 0.96 : 0.82);
    if(S.torchOn) punchCone(p.x, p.y, p.ang, 480, 0.40, 0.97);
    punch(1600, 260, 190, 0.55);            // 704 window
    punch(1740, 1000, 150, 0.40);           // stairwell exit light
    if(S.yusufVisible) punch(S.yusuf.x, S.yusuf.y, 120, 0.62);
    if(S.salim.visible) punch(S.salim.x, S.salim.y, 150, 0.70);
    punchCone(S.salim.x, S.salim.y, S.salim.ang, 320, 0.34, 0.55);
  } else {
    punch(p.x, p.y, 420, 0.55);
  }
  try { d.filter = 'none'; } catch(e){}
  d.globalCompositeOperation = 'source-over';
  R.ctx.drawImage(R.dark, 0, 0, R.cw, R.ch);
  var c = R.ctx;
  c.save(); c.globalCompositeOperation = 'lighter';
  var x = sx(p.x), y = sy(p.y), rr = (S.torchOn ? 300 : 170) * R.zoom;
  var g2 = c.createRadialGradient(x, y, 0, x, y, rr);
  g2.addColorStop(0, 'rgba(255,206,140,' + (S.torchOn ? 0.16 : 0.09) + ')');
  g2.addColorStop(0.5, 'rgba(255,180,110,0.05)');
  g2.addColorStop(1, 'rgba(255,180,110,0)');
  c.fillStyle = g2; c.beginPath(); c.arc(x, y, rr, 0, 6.283); c.fill();
  if(S.map === 'floor'){
    var wx = sx(1610), wy = sy(300), wr = 260 * R.zoom;
    var g3 = c.createRadialGradient(wx, wy, 0, wx, wy, wr);
    g3.addColorStop(0, 'rgba(120,170,220,0.14)'); g3.addColorStop(1, 'rgba(120,170,220,0)');
    c.fillStyle = g3; c.beginPath(); c.arc(wx, wy, wr, 0, 6.283); c.fill();
  }
  c.restore();
};

var dust = [];
for(var di=0; di<70; di++) dust.push({x:Math.random()*2400, y:Math.random()*1400, s:Math.random()*0.7+0.25, vx:(Math.random()-0.5)*7, vy:(Math.random()-0.5)*5, ph:Math.random()*6.28});

R.frame = function(S, dt){
  R.t += dt;
  var ctx = R.ctx, z = R.zoom;
  R.follow(S.p.x, S.p.y, S.map, S.snapCam); S.snapCam = false;
  ctx.setTransform(R.dpr,0,0,R.dpr,0,0);
  ctx.clearRect(0, 0, R.cw, R.ch);
  var shake = S.shake || 0;
  ctx.save();
  if(shake > 0.01){ ctx.translate((Math.random()-0.5)*shake*10, (Math.random()-0.5)*shake*10); }
  ctx.translate(-R.cam.x * z, -R.cam.y * z); ctx.scale(z, z);
  if(S.map === 'roof') drawRoofScene(ctx, S); else drawFloorScene(ctx, S);
  ctx.restore();
  R.light(S);
  // dust in the torch beam
  if(S.map === 'floor'){
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for(var i=0;i<dust.length;i++){
      var d = dust[i];
      d.x += d.vx * dt; d.y += d.vy * dt;
      if(d.x < 0) d.x = 2400; if(d.x > 2400) d.x = 0;
      if(d.y < 0) d.y = 1400; if(d.y > 1400) d.y = 0;
      var dx = d.x - S.p.x, dy = d.y - S.p.y, dist = Math.hypot(dx, dy);
      if(dist < 300){
        var ang = Math.atan2(dy, dx), da = Math.abs(((ang - S.p.ang + Math.PI*3) % (Math.PI*2)) - Math.PI);
        var inCone = S.torchOn && da < 0.42 && dist < 420;
        var a = (inCone ? 0.22 : 0.05) * (1 - dist/320) * (0.6 + 0.4*Math.sin(R.t*2 + d.ph));
        if(a > 0.004){ ctx.fillStyle = 'rgba(255,226,170,' + a.toFixed(3) + ')'; ctx.fillRect(sx(d.x), sy(d.y), d.s*2.2, d.s*2.2); }
      }
    }
    ctx.restore();
  }
  // dread vignette
  if(S.dread > 0.01){
    var pulse = 0.5 + 0.5*Math.sin(R.t*3.4);
    var g = ctx.createRadialGradient(R.cw/2, R.ch/2, Math.min(R.cw,R.ch)*0.28, R.cw/2, R.ch/2, Math.max(R.cw,R.ch)*0.72);
    g.addColorStop(0, 'rgba(90,10,6,0)');
    g.addColorStop(1, 'rgba(110,14,8,' + (0.30 * S.dread * (0.7 + pulse*0.5)).toFixed(3) + ')');
    ctx.fillStyle = g; ctx.fillRect(0, 0, R.cw, R.ch);
  }
  if(S.flash > 0.01){ ctx.fillStyle = 'rgba(240,235,225,' + (S.flash*0.75).toFixed(3) + ')'; ctx.fillRect(0,0,R.cw,R.ch); }
  if(S.fade > 0.01){ ctx.fillStyle = 'rgba(2,3,5,' + S.fade.toFixed(3) + ')'; ctx.fillRect(0,0,R.cw,R.ch); }
};

R.screenPos = function(x, y){ return {x:sx(x), y:sy(y)}; };
global.Render = R;
})(window);
