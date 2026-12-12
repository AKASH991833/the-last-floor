/* CrazyGames SDK bridge. Every call is optional: if the SDK is missing or the
   environment is 'disabled' (any host other than CrazyGames or localhost) the
   game plays exactly the same. */
(function(global){
'use strict';
var CG = { env:'unknown', ready:false };

function sdk(){ return (global.CrazyGames && global.CrazyGames.SDK) || null; }

function call(path){
  var s = sdk(); if(!s) return null;
  try {
    var parts = path.split('.'), obj = s;
    for(var i = 0; i < parts.length - 1; i++){ obj = obj && obj[parts[i]]; }
    var fn = obj && obj[parts[parts.length - 1]];
    if(typeof fn !== 'function') return null;
    var r = fn.call(obj);
    if(r && typeof r.catch === 'function') r.catch(function(){});
    return r;
  } catch(e){ return null; }
}

CG.loadingStart   = function(){ call('game.sdkGameLoadingStart'); };
CG.loadingStop    = function(){ call('game.sdkGameLoadingStop'); };
CG.gameplayStart  = function(){ call('game.gameplayStart'); };
CG.gameplayStop   = function(){ call('game.gameplayStop'); };
CG.happytime      = function(){ call('game.happytime'); };

CG.init = function(){
  var s = sdk();
  if(!s){ CG.env = 'none'; return; }
  try {
    if(typeof s.getEnvironment === 'function'){
      var r = s.getEnvironment();
      if(r && typeof r.then === 'function'){
        r.then(function(env){ CG.env = env || 'unknown'; CG.ready = true; })
         .catch(function(){ CG.env = 'disabled'; });
      } else { CG.env = r || 'unknown'; CG.ready = true; }
    } else { CG.env = 'unknown'; CG.ready = true; }
  } catch(e){ CG.env = 'disabled'; }
};

CG.init();
global.CG = CG;
})(window);
