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

CG.systemInfo = function(cb){
  var s = sdk();
  if(!s || !CG.enabled || !s.user || typeof s.user.getSystemInfo !== 'function') return;
  try {
    var r = s.user.getSystemInfo();
    if(r && typeof r.then === 'function') r.then(cb).catch(function(){});
    else if(r) cb(r);
  } catch(e){}
};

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
  /* On a CrazyGames host the SDK is always live, and its QA tool needs the
     loading events immediately, so do not wait for an environment probe there. */
  try {
    if(/(^|\.)crazygames\.com$/.test(location.hostname)){ settle('crazygames'); return; }
  } catch(e){}
  /* The SDK logs its own console errors when it is called on a host it does not
     serve, so read the synchronous environment flag first and never touch a
     disabled SDK. */
  var env = null;
  try { env = s.environment; } catch(e){ env = null; }
  if(typeof env === 'string' && env){ settle(env); return; }
  try {
    if(typeof s.getEnvironment === 'function'){
      var r = s.getEnvironment();
      if(r && typeof r.then === 'function'){
        r.then(function(e){ settle(e); }).catch(function(){ settle('disabled'); });
      } else { settle(r); }
    } else { settle('unknown'); }
  } catch(e){ settle('disabled'); }
};

CG.init();
global.CG = CG;
})(window);
