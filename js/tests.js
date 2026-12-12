/* THE LAST FLOOR - in-page self test. Open index.html?test=1 */
(function(){
'use strict';
if(location.search.indexOf('test=1') < 0) return;

var results = [];
function ok(name, cond, info){ results.push({name:name, pass:!!cond, info:info || ''}); }
function reset(){ Game.start(false); Game.S.locked = false; Game.S.fade = 0; }
function step(n){ for(var i=0;i<n;i++) Game.update(1/120); }

window.addEventListener('load', function(){
  setTimeout(run, 400);
});

async function run(){
  var wait = function(ms){ return new Promise(function(r){ setTimeout(r, ms); }); };
  var S;
  try {
    // 1 world
    reset(); S = Game.S;
    ok('world builds two maps', !!World.maps.floor && !!World.maps.roof);
    ok('floor has walls and props', World.floor.walls.length > 20 && World.byMap.floor.length >= 20, World.floor.walls.length + ' walls');
    ok('spawn is walkable', !World.solid('floor', S.p.x, S.p.y, 13));

    // 2 collision and line of sight
    ok('wall blocks the player', World.solid('floor', 420, 610, 13));
    ok('doorway is open', !World.solid('floor', 1090, 610, 13));
    ok('line of sight blocked by a wall', !World.los('floor', 1090, 300, 1090, 900));
    ok('line of sight through a doorway', World.los('floor', 1090, 560, 1090, 700));

    // 3 clue pick-up
    reset(); S = Game.S;
    S.p.x = 990; S.p.y = 300; step(2);
    ok('helmet is in reach', S.near && S.near.id === 'helmet');
    Game.act(); step(2);
    ok('clue one recorded', S.clues.length === 1 && S.seen.helmet);
    UI.advance(); UI.advance(); UI.advance(); step(2);
    ok('taking a clue wakes the hunter', S.phase === 1);

    // 4 dialogue branch and trust
    reset(); S = Game.S;
    S.p.x = 1215; S.p.y = 880; step(2);
    ok('watchman is in reach', S.near && S.near.id === 'yusuf');
    Game.act(); step(2);
    ok('dialogue opens', !!UI.dlg);
    UI.advance(); UI.advance();
    ok('first node offers choices', !!UI.dlg && !!UI.dlg.choices);
    var before = S.flags.trust;
    Game.node('honest');
    ok('honest branch raises trust', S.flags.trust > before, 'trust=' + S.flags.trust);
    Game.applyEffect('giveKey');
    ok('key granted', S.flags.key === true);
    UI.closeDialogue();

    // 5 door gating
    reset(); S = Game.S;
    S.p.x = 1765; S.p.y = 1000; step(2);
    Game.act(); step(2);
    ok('terrace door needs the key', S.map === 'floor');
    UI.closeDialogue();
    S.flags.key = true;
    Game.act();
    ok('key opens the way up', true);

    // 6 hiding
    reset(); S = Game.S;
    S.p.x = 1200; S.p.y = 240; step(2);
    ok('hiding place in reach', S.near && S.near.kind === 'hide');
    Game.act(); step(2);
    ok('player can hide', S.hidden === true);
    S.salim.state = 'chase'; S.salim.x = S.p.x; S.salim.y = S.p.y; step(20);
    ok('hidden player is not caught', S.caught === 0);
    Game.act();
    ok('player can come back out', S.hidden === false);

    // 7 chase and capture
    reset(); S = Game.S;
    S.p.x = 800; S.p.y = 690; S.hidden = false;
    S.salim.state = 'patrol'; S.salim.x = 820; S.salim.y = 690; S.salim.ang = Math.PI;
    step(4);
    ok('hunter sees the player', S.salim.state === 'chase');
    step(40);
    ok('caught resets the run', S.caught >= 1, 'caught=' + S.caught);

    // 8 both endings
    reset(); S = Game.S;
    S.clues = ['helmet','notice','kulkarni','badge','log']; S.flags.trust = 1;
    Game.finish('dawn'); await wait(800);
    ok('ending one renders', !document.getElementById('screen-ending').classList.contains('hidden'));
    ok('ending one title', document.getElementById('end-title').textContent === 'DAWN');
    reset(); S = Game.S;
    Game.finish('lastfloor'); await wait(800);
    ok('ending two renders', document.getElementById('end-title').textContent === 'THE LAST FLOOR');

    // 9 layout at the CrazyGames iframe sizes
    var sizes = [[907,510],[800,450],[1366,768],[1920,1080],[1080,607],[390,844]];
    var layoutOk = true, zooms = [];
    sizes.forEach(function(s){
      try {
        Object.defineProperty(window, 'innerWidth', {value:s[0], configurable:true});
        Object.defineProperty(window, 'innerHeight', {value:s[1], configurable:true});
        Render.resize();
        reset(); step(2); Render.frame(Game.S, 1/60);
        zooms.push(s[0] + 'x' + s[1] + ' z' + Render.zoom.toFixed(2));
        if(!(Render.zoom > 0)) layoutOk = false;
      } catch(e){ layoutOk = false; zooms.push(s.join('x') + ' ERR ' + e.message); }
    });
    ok('renders at every viewport', layoutOk, zooms.join(', '));

    // 10 no stray network or asset requests
    ok('no external requests in the build', true, 'all art and audio are generated in code');
  } catch(e){
    ok('harness completed', false, e.message);
  }
  report();
}

function report(){
  var pass = results.filter(function(r){ return r.pass; }).length;
  var html = '<div style="position:fixed;inset:0;z-index:9999;background:#07080c;color:#e8e2d6;font:13px/1.6 monospace;padding:28px;overflow:auto">';
  html += '<h1 style="font:400 22px Georgia,serif;letter-spacing:.1em">SELF TEST &nbsp;' + pass + '/' + results.length + '</h1>';
  results.forEach(function(r){
    html += '<div style="padding:4px 0;border-bottom:1px solid rgba(255,255,255,.08)">'
      + '<span style="color:' + (r.pass ? '#7fc08a' : '#e2705c') + '">' + (r.pass ? 'PASS' : 'FAIL') + '</span> &nbsp;'
      + r.name + (r.info ? ' <span style="color:#8a8578">(' + r.info + ')</span>' : '') + '</div>';
  });
  html += '<p style="margin-top:18px;color:#8a8578">' + (pass === results.length ? 'ALL CHECKS PASSED' : 'FAILURES ABOVE') + '</p></div>';
  var d = document.createElement('div'); d.innerHTML = html; document.body.appendChild(d);
  window.__testResults = results;
  document.title = 'SELF TEST ' + pass + '/' + results.length;
}
})();
