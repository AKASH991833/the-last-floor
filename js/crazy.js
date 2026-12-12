/* CrazyGames SDK bridge.
   Every call is optional and queued until the SDK reports its environment:
   on any host other than CrazyGames or localhost the environment is 'disabled',
   nothing is sent, and the game plays exactly the same. */
(function(global){
'use strict';
var CG = { env:'unknown', known:false, enabled:false, calls:[] };

function sdk(){ return (global.CrazyGames && global.CrazyGames.SDK) || null; }

function invoke(path){
  var s = sdk(); if(!s) return;
  try {
    var parts = path.split('.'), obj = s;
    for(var i = 0; i < parts.length - 1; i++){ obj = obj && obj[parts[i]]; }
    var fn = obj && obj[parts[parts.length - 1]];
    if(typeof fn !== 'function') return;
    var r = fn.call(obj);
    if(r && typeof r.catch === 'function') r.catch(function(){});
  } catch(e){}
}

function call(path){
  if(!CG.known){ CG.calls.push(path); return; }
  if(!CG.enabled) return;
  invoke(path);
}

CG.loadingStart   = function(){ call('game.sdkGameLoadingStart'); };
CG.loadingStop    = function(){ call('game.sdkGameLoadingStop'); };
CG.gameplayStart  = function(){ call('game.gameplayStart'); };
CG.gameplayStop   = function(){ call('game.gameplayStop'); };
CG.happytime      = function(){ call('game.happytime'); };

function settle(env){
  CG.env = env || 'unknown';
  CG.known = true;
  CG.enabled = (env === 'crazygames' || env === 'local');
  var q = CG.calls; CG.calls = [];
  if(CG.enabled){ for(var i = 0; i < q.length; i++) invoke(q[i]); }
}

CG.init = function(){
  var s = sdk();
  if(!s){ settle('none'); return; }
  try {
    if(typeof s.getEnvironment === 'function'){
      var r = s.getEnvironment();
      if(r && typeof r.then === 'function'){
        r.then(function(env){ settle(env); }).catch(function(){ settle('disabled'); });
      } else { settle(r); }
    } else { settle('unknown'); }
  } catch(e){ settle('disabled'); }
};

CG.init();
global.CG = CG;
})(window);
