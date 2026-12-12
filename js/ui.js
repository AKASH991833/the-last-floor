/* THE LAST FLOOR - DOM layer: screens, dialogue, journal, touch. */
(function(global){
'use strict';
var UI = {screen:'title', dlg:null, input:{mx:0,my:0,sneak:false,act:false}};
var $ = function(id){ return document.getElementById(id); };

function el(id){ return $(id); }

UI.init = function(G){
  UI.G = G;
  el('btn-start').onclick = function(){ G.start(false); };
  el('btn-continue').onclick = function(){ G.start(true); };
  el('btn-how').onclick = function(){ UI.show('how'); };
  el('btn-how-back').onclick = function(){ UI.show('title'); };
  el('btn-sound').onclick = function(){ G.toggleSound(); };
  el('btn-pause-sound').onclick = function(){ G.toggleSound(); };
  el('btn-resume').onclick = function(){ G.resume(); };
  el('btn-restart').onclick = function(){ G.start(false); };
  el('btn-journal').onclick = function(){ G.openJournal(); };
  el('btn-journal-back').onclick = function(){ G.closeJournal(); };
  el('btn-again').onclick = function(){ G.start(false); };
  el('dialogue').onclick = function(){ UI.advance(); };
  el('btn-act').onclick = function(){ G.act(); };
  el('btn-pause').onclick = function(){ G.pause(); };
  el('btn-sneak').onclick = function(){ UI.input.sneak = !UI.input.sneak; el('btn-sneak').classList.toggle('on', UI.input.sneak); };
  el('btn-torch').onclick = function(){ G.toggleTorch(); };
  UI.bindStick();
};

UI.bindStick = function(){
  var stick = el('stick'), knob = el('stick-knob'), active = false, id = null, cx = 0, cy = 0;
  function start(e){
    var t = e.changedTouches ? e.changedTouches[0] : e;
    active = true; id = t.identifier === undefined ? 'm' : t.identifier;
    cx = t.clientX; cy = t.clientY;
    stick.classList.add('active');
    knob.style.left = cx + 'px'; knob.style.top = cy + 'px';
    UI.input.mx = 0; UI.input.my = 0;
    e.preventDefault();
  }
  function move(e){
    if(!active) return;
    var list = e.changedTouches || [e], t = null;
    for(var i=0;i<list.length;i++){ if((list[i].identifier === undefined ? 'm' : list[i].identifier) === id) t = list[i]; }
    if(!t) return;
    var dx = t.clientX - cx, dy = t.clientY - cy, d = Math.hypot(dx, dy), max = 52;
    var k = d > max ? max/d : 1;
    UI.input.mx = (dx*k)/max; UI.input.my = (dy*k)/max;
    var t = el('touch'); if(t) t.classList.add('moved');
    knob.style.left = (cx + dx*k) + 'px'; knob.style.top = (cy + dy*k) + 'px';
    e.preventDefault();
  }
  function end(e){ active = false; UI.input.mx = 0; UI.input.my = 0; stick.classList.remove('active'); }
  stick.addEventListener('touchstart', start, {passive:false});
  stick.addEventListener('touchmove', move, {passive:false});
  stick.addEventListener('touchend', end); stick.addEventListener('touchcancel', end);
  stick.addEventListener('mousedown', start); window.addEventListener('mousemove', move); window.addEventListener('mouseup', end);
};

UI.show = function(name){
  UI.screen = name;
  ['title','how','pause','journal','ending'].forEach(function(s){
    el('screen-' + s).classList.toggle('hidden', s !== name);
  });
  var inGame = (name === null);
  el('hud').classList.toggle('hidden', !inGame);
  el('touch').classList.toggle('hidden', !inGame || !UI.touchMode);
  if(name !== null){ el('prompt').classList.add('hidden'); }
  if(name === 'title'){
    var has = false;
    try { has = !!localStorage.getItem('lastfloor.save'); } catch(e){}
    el('btn-continue').classList.toggle('hidden', !has);
  }
};

UI.detectTouch = function(){
  /* Primary pointer plus screen size, never touch capability alone: touchscreen laptops keep
     desktop controls, phones and tablets always get the on-screen ones. */
  var coarse = false, fine = false;
  try {
    if(window.matchMedia){
      coarse = window.matchMedia('(pointer: coarse)').matches;
      fine = window.matchMedia('(any-pointer: fine)').matches;
    }
  } catch(e){}
  var touchCapable = ('ontouchstart' in window) || (navigator.maxTouchPoints || 0) > 0;
  var small = Math.min(window.innerWidth, window.innerHeight) < 820;
  UI.touchMode = coarse || (touchCapable && (small || !fine));
  return UI.touchMode;
};

/* Called with the device type from the CrazyGames system info, which is the
   device check their requirements ask for. */
UI.applyDevice = function(type){
  if(type !== 'mobile' && type !== 'tablet') return;
  if(UI.touchMode) return;
  UI.touchMode = true;
  UI.show(UI.screen);
};

UI.bootDone = function(){
  var b = document.getElementById('boot');
  if(!b || b.className.indexOf('gone') >= 0) return;
  b.className += ' gone';
  setTimeout(function(){ if(b.parentNode) b.parentNode.removeChild(b); }, 650);
};

UI.setObjective = function(text){ el('objective').textContent = text; };
UI.setClues = function(n, total){
  var h = '';
  for(var i=0;i<total;i++) h += '<i class="' + (i < n ? 'on' : '') + '"></i>';
  el('cluedots').innerHTML = h;
};
UI.prompt = function(text){
  if(!text){ el('prompt').classList.add('hidden'); return; }
  el('prompt-text').textContent = text;
  el('prompt').classList.remove('hidden');
};
UI.toast = function(text, ms){
  var t = el('toast');
  t.innerHTML = text; t.classList.remove('hidden');
  t.style.animation = 'none'; void t.offsetWidth; t.style.animation = '';
  clearTimeout(UI._toastT);
  UI._toastT = setTimeout(function(){ t.classList.add('hidden'); }, ms || 4200);
};
UI.setSound = function(muted){
  var s = 'SOUND: ' + (muted ? 'OFF' : 'ON');
  el('btn-sound').textContent = s; el('btn-pause-sound').textContent = s;
};

/* ---------- dialogue with typewriter ---------- */
function tokenize(s){
  var parts = s.split(/(<em>|<\/em>|<br>)/), out = [];
  for(var i=0;i<parts.length;i++){
    var p = parts[i];
    if(p === '<em>' || p === '</em>' || p === '<br>') out.push({tag:p});
    else if(p) out.push({text:p});
  }
  return out;
}
function renderTokens(tokens, n){
  var out = '', c = 0;
  for(var i=0;i<tokens.length;i++){
    var t = tokens[i];
    if(t.tag){ out += t.tag; continue; }
    if(c >= n) break;
    var take = Math.min(t.text.length, n - c);
    out += t.text.slice(0, take).replace(/\n/g, '<br>');
    c += take;
  }
  return out;
}

UI.say = function(who, line, choices, cb){
  var d = el('dialogue');
  if(typeof line !== 'string') line = (line && line.text) ? line.text : String(line == null ? '' : line);
  UI.dlg = {tokens:tokenize(line), total:0, shown:0, choices:choices || null, cb:cb, ready:false};
  for(var i=0;i<UI.dlg.tokens.length;i++) if(UI.dlg.tokens[i].text) UI.dlg.total += UI.dlg.tokens[i].text.length;
  el('dlg-who').textContent = who || '';
  el('dlg-who').style.display = who ? 'block' : 'none';
  el('dlg-line').innerHTML = '';
  el('dlg-choices').innerHTML = '';
  el('dlg-hint').style.visibility = 'hidden';
  d.classList.remove('hidden');
  Sound.ui();
};

UI.choiceButtons = function(choices, cb){
  var box = el('dlg-choices'); box.innerHTML = '';
  choices.forEach(function(c, i){
    var b = document.createElement('button');
    b.type = 'button'; b.textContent = (i + 1) + '.  ' + c.text;
    b.onclick = function(ev){ ev.stopPropagation(); box.innerHTML = ''; Sound.ui(); cb(i); };
    box.appendChild(b);
  });
  el('dlg-hint').style.visibility = 'hidden';
};

UI.advance = function(){
  var d = UI.dlg; if(!d) return;
  if(!d.ready){
    d.shown = d.total; d.ready = true;
    el('dlg-line').innerHTML = renderTokens(d.tokens, d.total);
    el('dlg-hint').style.visibility = 'visible';
    if(d.choices) UI.choiceButtons(d.choices, d.cb);
    return;
  }
  if(d.choices) return;
  UI.closeDialogue();
  if(d.cb) d.cb(-1);
};

UI.pickChoice = function(i){
  var d = UI.dlg; if(!d || !d.ready || !d.choices) return false;
  var btns = el('dlg-choices').querySelectorAll('button');
  if(!btns[i]) return false;
  btns[i].click(); return true;
};

UI.closeDialogue = function(){ el('dialogue').classList.add('hidden'); UI.dlg = null; };

UI.tick = function(dt){
  var d = UI.dlg; if(!d || d.ready) return;
  d.shown += dt * 92;
  if(d.shown >= d.total){
    d.shown = d.total; d.ready = true;
    el('dlg-line').innerHTML = renderTokens(d.tokens, d.total);
    el('dlg-hint').style.visibility = 'visible';
    if(d.choices) UI.choiceButtons(d.choices, d.cb);
    return;
  }
  el('dlg-line').innerHTML = renderTokens(d.tokens, Math.floor(d.shown));
};

/* ---------- journal / ending ---------- */
UI.journal = function(items){
  var box = el('journal-list');
  if(!items.length){ box.innerHTML = '<p class="jempty">Nothing yet. Five things on this floor do not belong here.</p>'; return; }
  box.innerHTML = items.map(function(it){
    return '<div class="jitem"><h3>' + it.title + '</h3><p>' + it.journal + '</p></div>';
  }).join('');
};

UI.ending = function(kicker, title, body, card){
  el('end-kicker').textContent = kicker;
  el('end-title').textContent = title;
  el('end-body').innerHTML = body;
  el('end-card').innerHTML = card.map(function(r){ return '<div><b>' + r[0] + '</b> &nbsp; ' + r[1] + '</div>'; }).join('');
  UI.show('ending');
  UI.closeDialogue();
};

global.UI = UI;
})(window);
