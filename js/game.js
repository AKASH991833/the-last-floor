/* THE LAST FLOOR - game loop and state. */
(function(global){
'use strict';
var G = {};
var STEP = 1/120, WALK = 152, SNEAK = 78, RADIUS = 13;

function fresh(){
  return {
    map:'floor', t:0, elapsed:0, running:false, paused:false, over:false,
    p:{x:1090, y:330, ang:Math.PI/2, walking:0},
    flags:{hasWater:false, hasMeds:false, trust:0, metYusuf:false, key:false, honest:false, took:false, yusufDone:false},
    seen:{}, clues:[], phase:0, hidden:false, hideProp:null,
    torchOn:true, near:null, dread:0, fade:1, flash:0, shake:0,
    caught:0, yusufVisible:false, snapCam:true, mapName:'SEVENTH FLOOR',
    yusuf:{x:1230, y:900}
  };
}

G.init = function(){
  if(window.CG) CG.loadingStart();
  World.init();
  Render.init(document.getElementById('game'));
  UI.init(G);
  UI.detectTouch();
  G.S = fresh();
  G.S.onCaught = G.onCaught; G.S.onChaseStart = G.onChaseStart;
  Hunt.init(G.S);
  G.S.salim.visible = false;
  G.bindInput();
  UI.show('title');
  UI.setClues(0, 5);
  if(window.CG) CG.systemInfo(function(info){ if(info && info.device) UI.applyDevice(info.device.type); });
  if(window.CG){ CG.loadingStop(); CG.gameplayStop(); }
  UI.bootDone();
  G.last = performance.now(); G.acc = 0;
  requestAnimationFrame(G.loop);
};

G.bindInput = function(){
  G.keys = {};
  window.addEventListener('keydown', function(e){
    var k = e.key.toLowerCase();
    if(['arrowup','arrowdown','arrowleft','arrowright',' '].indexOf(k) >= 0) e.preventDefault();
    if(G.keys[k]) return;
    G.keys[k] = true;
    if(/^[1-9]$/.test(k) && UI.dlg && UI.dlg.choices){ UI.pickChoice(parseInt(k, 10) - 1); return; }
    if(k === 'e' || k === ' ') G.act();
    if(k === 'j') G.openJournal();
    if(k === 'escape' || k === 'p') G.pause();
    if(k === 'f') G.toggleTorch();
    if(k === 'shift') G.S.sneakKey = true;
  });
  window.addEventListener('keyup', function(e){
    var k = e.key.toLowerCase(); G.keys[k] = false;
    if(k === 'shift') G.S.sneakKey = false;
  });
  /* keep the host page from scrolling on wheel, but leave scrollable panels working */
  window.addEventListener('wheel', function(e){
    var el = e.target;
    while(el && el !== document.body){
      if(el.scrollHeight > el.clientHeight + 4) return;
      el = el.parentElement;
    }
    e.preventDefault();
  }, {passive:false});
  document.addEventListener('visibilitychange', function(){
    if(!window.CG) return;
    if(document.hidden) CG.gameplayStop();
    else if(G.S && G.S.running && !G.S.paused && !G.S.over) CG.gameplayStart();
  });
};

G.toggleSound = function(){
  Sound.init(); Sound.resume();
  Sound.setMuted(!Sound.muted);
  UI.setSound(Sound.muted);
};

G.toggleTorch = function(){
  G.S.torchOn = !G.S.torchOn;
  Sound.ui();
  var b = document.getElementById('btn-torch'); if(b) b.classList.toggle('on', G.S.torchOn);
};

G.start = function(cont){
  var S = fresh();
  if(cont){ try{ var raw = localStorage.getItem('lastfloor.save'); if(raw){ var sv = JSON.parse(raw); S.flags = sv.flags; S.seen = sv.seen; S.clues = sv.clues; S.phase = sv.phase || 0; } }catch(e){} }
  G.S = S; Hunt.init(G.S); G.S.salim.visible = false;
  S.onCaught = G.onCaught; S.onChaseStart = G.onChaseStart;
  Sound.init(); Sound.resume(); Sound.ambientStart();
  G.S.running = true; G.S.paused = false; G.S.over = false;
  UI.show(null); UI.closeDialogue();
  if(window.CG) CG.gameplayStart(); UI.setClues(S.clues.length, 5);
  UI.setObjective(Story.OBJECTIVES.start);
  G.refreshTorchButton();
  G.intro();
};

G.intro = function(){
  var S = G.S, i = 0;
  S.fade = 1; S.locked = false;
  function next(){
    if(i >= Story.INTRO.length){ UI.toast('Press E to examine anything that glows.'); G.save(); return; }
    var it = Story.INTRO[i++];
    UI.toast('<b style="display:block;font-style:normal;letter-spacing:.22em;font-size:10px;color:#e2a33c">' + it.t + '</b>' + (it.s ? '<br>' + it.s : ''), 3600);
    setTimeout(next, 3000);
  }
  next();
};

G.save = function(){
  try{ localStorage.setItem('lastfloor.save', JSON.stringify({flags:G.S.flags, seen:G.S.seen, clues:G.S.clues, phase:G.S.phase})); }catch(e){}
};

G.pause = function(){
  if(!G.S.running || G.S.over) return;
  if(UI.screen === 'pause'){ G.resume(); return; }
  G.S.paused = true; UI.show('pause');
  if(window.CG) CG.gameplayStop();
};
G.resume = function(){ G.S.paused = false; UI.show(null); if(window.CG) CG.gameplayStart(); };

G.openJournal = function(){
  if(!G.S.running) return;
  var items = G.S.clues.map(function(id){ return Story.CLUES[id]; });
  UI.journal(items); G.S.paused = true; UI.show('journal');
  if(window.CG) CG.gameplayStop();
};
G.closeJournal = function(){ G.S.paused = false; UI.show(null); if(window.CG) CG.gameplayStart(); };

G.refreshTorchButton = function(){
  var b = document.getElementById('btn-torch'); if(b) b.classList.toggle('on', G.S.torchOn);
};

G.loop = function(now){
  var dt = Math.min(0.05, (now - G.last) / 1000); G.last = now;
  var S = G.S;
  if(S.running && !S.paused && !S.over){
    G.acc += dt; var guard = 0;
    while(G.acc >= STEP && guard++ < 14){ G.update(STEP); G.acc -= STEP; }
  }
  UI.tick(dt);
  Render.frame(S, dt);
  requestAnimationFrame(G.loop);
};

G.update = function(dt){
  var S = G.S, p = S.p;
  S.t += dt;
  if(!S.locked && !UI.dlg) S.elapsed += dt;
  var ix = 0, iy = 0;
  if(!S.locked && !UI.dlg){
    if(G.keys['a'] || G.keys['arrowleft']) ix -= 1;
    if(G.keys['d'] || G.keys['arrowright']) ix += 1;
    if(G.keys['w'] || G.keys['arrowup']) iy -= 1;
    if(G.keys['s'] || G.keys['arrowdown']) iy += 1;
    ix += UI.input.mx; iy += UI.input.my;
  }
  var mag = Math.hypot(ix, iy);
  if(mag > 1){ ix /= mag; iy /= mag; mag = 1; }
  var sneak = (S.sneakKey || UI.input.sneak) && !S.hidden;
  var speed = (sneak ? SNEAK : WALK) * (S.hidden ? 0 : 1);
  if(mag > 0.08 && !S.hidden){
    var nx = p.x + ix * speed * dt, ny = p.y + iy * speed * dt;
    World.move(S.map, p, nx - p.x, ny - p.y, RADIUS);
    p.ang = Math.atan2(iy, ix);
    p.walking += dt * (sneak ? 0.7 : 1.25);
    S.noiseT = (S.noiseT || 0) + dt;
    var stepInt = sneak ? 0.62 : 0.34;
    if(S.noiseT > stepInt){
      S.noiseT = 0; Sound.step(sneak);
      Hunt.noise(S, p.x, p.y, sneak ? 78 : 215);
    }
  } else { p.walking *= 0.92; }
  Hunt.update(S, dt);
  S.dread = Math.max(0, Math.min(1, (S.salim.proximity || 0) * (S.salim.state === 'chase' ? 1.15 : 0.72)));
  Sound.setDread(S.dread);
  if(S.flash > 0) S.flash = Math.max(0, S.flash - dt * 1.6);
  if(S.shake > 0) S.shake = Math.max(0, S.shake - dt * 2.4);
  if(S.fade > 0 && !S.locked) S.fade = Math.max(0, S.fade - dt * 0.9);
  if(!UI.dlg && !S.locked){
    var near = World.propAt(S.map, p.x, p.y, 52);
    S.near = near;
    if(S.hidden) UI.prompt('Leave the cupboard');
    else if(near) UI.prompt(near.kind === 'clue' && S.seen[near.clue] ? 'Look again' : near.prompt);
    else UI.prompt(null);
  } else { S.near = null; UI.prompt(null); }
  if(S.hidden && S.salim.state === 'chase' && Math.random() < dt * 0.25){ UI.toast(Story.HIDE_LINES[Math.floor(Math.random()*Story.HIDE_LINES.length)]); }
};

G.act = function(){
  var S = G.S;
  if(UI.dlg){ UI.advance(); return; }
  if(!S.running || S.locked || S.over || S.paused) return;
  if(S.hidden){ S.hidden = false; Sound.hide(); UI.toast('You slip back out.'); return; }
  var p = S.near; if(!p) return;
  if(p.kind === 'clue') return G.clue(p);
  if(p.kind === 'read'){ Sound.paper(); var rr = Story.READS[p.read]; return UI.say('', (rr && rr.text) || 'Nothing you can use.', null, function(){}); }
  if(p.kind === 'take') return G.take(p);
  if(p.kind === 'hide') return G.hide(p);
  if(p.kind === 'npc') return G.talk();
  if(p.kind === 'door') return G.terraceDoor();
  if(p.kind === 'flare') return G.chooseEnding();
};

G.clue = function(p){
  var S = G.S, c = Story.CLUES[p.clue];
  if(S.seen[p.clue]){ Sound.paper(); return UI.say('', c.text, null, function(){}); }
  S.seen[p.clue] = true; S.clues.push(p.clue);
  UI.setClues(S.clues.length, 5); Sound.paper(); G.save();
  UI.say('', c.text, null, function(){
    UI.toast('CLUE ' + S.clues.length + ' OF 5 \u00b7 ' + c.title);
    if(S.clues.length === 1 && S.phase === 0){
      S.phase = 1; Hunt.wake(S);
      setTimeout(function(){ UI.toast('Somewhere past the stairwell, a torch comes on.', 3800); Sound.scare(); }, 2200);
    } else {
      Hunt.noise(S, S.p.x, S.p.y, 520);
    }
    if(S.clues.length === 2) UI.setObjective('Someone is on this floor. Find the watchman.');
    if(S.clues.length >= 3) UI.setObjective(S.flags.key ? 'The roof key is yours.' : 'Find the man in the watchman\u2019s cabin.');
    if(S.clues.length === 5) UI.setObjective('You know what happened. Get to the roof.');
  });
};

G.take = function(p){
  var S = G.S;
  if(S.flags[p.item]) return;
  S.flags[p.item] = true;
  Sound.paper();
  UI.say('', (Story.READS[p.read] || {}).text || 'Taken.', null, function(){ UI.toast('Taken.'); });
  var arr = World.byMap.floor, i = arr.indexOf(p); if(i >= 0) arr.splice(i, 1);
  S.near = null; UI.prompt(null);
};

G.hide = function(p){
  var S = G.S;
  S.hidden = true; S.hideProp = p; Sound.hide();
  UI.toast('You pull it shut. Through the gap, the room is very quiet.');
};

G.terraceDoor = function(){
  var S = G.S;
  if(!S.flags.key){ Sound.door(); return UI.say('', Story.READS.terrace.text, null, function(){ UI.toast('Padlocked. Somebody on this floor has the key.'); }); }
  Sound.door(); S.locked = true; S.fade = 1;
  setTimeout(function(){
    S.map = 'roof'; S.p.x = 600; S.p.y = 660; S.p.ang = -Math.PI/2; S.snapCam = true; S.mapName = 'TERRACE';
    S.locked = false; S.fade = 1;
    UI.setObjective('Light the flare on the parapet.');
    UI.toast('The terrace. After three weeks, air.');
  }, 700);
};

G.talk = function(){
  var S = G.S;
  var start;
  if(S.flags.key) start = 'again';
  else if(!S.flags.yusufSeen) start = 'first';
  else if(S.seen.kulkarni) start = 'softened';
  else start = 'seen';
  S.flags.yusufSeen = true; S.flags.metYusuf = true;
  G.node(start);
};

G.node = function(id){
  if(id === 'close' || !Story.NPC[id]) return G.endTalk();
  var n = Story.NPC[id];
  if(id === 'honest'){ G.S.flags.honest = true; if(G.S.flags.trust < 1) G.S.flags.trust = 1; }
  if(id === 'lie'){ G.S.flags.trust = -1; }
  if(id === 'confess'){ if(G.S.flags.trust < 1) G.S.flags.trust = 1; }
  var choices = null;
  if(n.choices){
    choices = n.choices.filter(function(c){ return !c.if || G.S.flags[c.if]; });
    if(!choices.length) choices = null;
  }
  UI.say(n.who, n.line, choices, function(i){
    if(i >= 0 && choices){ G.applyEffect(choices[i].effect); G.node(choices[i].goto); return; }
    G.applyEffect(n.effect);
    if(n.next) G.node(n.next); else G.endTalk();
  });
};

G.applyEffect = function(e){
  if(!e) return;
  if(e === 'trust+'){ G.S.flags.trust = 1; Sound.chime(); }
  if(e === 'giveKey'){
    G.S.flags.key = true; Sound.metal();
    UI.toast('THE ROOF KEY');
    UI.setObjective('Seven floors up is the roof.');
    G.save();
  }
};

G.endTalk = function(){
  var S = G.S;
  if(S.flags.key) S.flags.yusufDone = true;
  if(!S.flags.key && S.seen.kulkarni && !S.flags.hintShown){
    S.flags.hintShown = true;
    UI.toast('He will not give a stranger the key. He asked for something first.');
  }
  if(S.flags.key) UI.toast('The key is in your hand. The stairs are behind you.');
};

G.onCaught = function(){
  var S = G.S;
  if(S.locked || S.over) return;
  S.locked = true; S.flash = 1; S.shake = 1; Sound.thud(1.4); Sound.scare();
  var line = Story.CAPTURE_LINES[S.caught % Story.CAPTURE_LINES.length];
  S.caught++;
  setTimeout(function(){
    S.p.x = 1090; S.p.y = 330; S.p.ang = Math.PI/2; S.hidden = false; S.snapCam = true;
    Hunt.reset(S, false); S.dread = 0; S.locked = false; S.fade = 1;
    UI.toast(line, 6000);
  }, 1200);
};

G.onChaseStart = function(){
  Sound.scare(); G.S.shake = 1;
  UI.toast('He has seen you. Get out of the light.');
};

G.chooseEnding = function(){
  var S = G.S;
  var canStay = S.clues.length >= 5 && S.flags.trust > 0;
  var choices = [{text:'[Light the flare] Somebody will see it from Gokhale Road.'}];
  if(canStay) choices.push({text:'[Leave it dark] Go back down. There is a meter room in the basement.'});
  UI.say('', 'The flare is a red cardboard tube with a pull cord, the kind they sell on the beach at Juhu. Below you the city is black and quiet and enormous. Seven floors down, in a cabin by the stairwell, a man with a broken leg is waiting to hear what you decide.', choices, function(i){
    G.finish(i === 1 ? 'lastfloor' : 'dawn');
  });
};

G.finish = function(key){
  var S = G.S;
  S.over = true; S.running = false;
  if(window.CG){ CG.gameplayStop(); CG.happytime(); }
  var e = Story.ENDINGS[key];
  var secs = Math.floor(S.elapsed), mm = Math.floor(secs/60), ss = ('0' + (secs % 60)).slice(-2);
  var stats = {clues:S.clues.length, trust:S.flags.trust, caught:S.caught, timeStr:mm + ':' + ss};
  Sound.ending(key === 'dawn');
  try{ localStorage.removeItem('lastfloor.save'); }catch(err){}
  setTimeout(function(){ UI.ending(e.kicker, e.title, e.body, Story.ENDING_CARDS[key](stats)); }, 600);
};

G.S = fresh();
global.Game = G;
window.addEventListener('load', function(){ G.init(); });
})(window);
