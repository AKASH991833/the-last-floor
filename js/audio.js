/* THE LAST FLOOR - procedural audio. No files, no network. */
(function(global){
'use strict';
var A = {
  ctx:null, master:null, ambient:null, muted:false, started:false, noiseBuf:null,
  init:function(){
    if(A.ctx) return;
    var AC = global.AudioContext || global.webkitAudioContext; if(!AC) return;
    A.ctx = new AC();
    A.master = A.ctx.createGain(); A.master.gain.value = 0.9; A.master.connect(A.ctx.destination);
    var n = A.ctx.sampleRate * 2, buf = A.ctx.createBuffer(1, n, A.ctx.sampleRate), d = buf.getChannelData(0);
    for(var i=0;i<n;i++) d[i] = Math.random()*2-1;
    A.noiseBuf = buf;
  },
  resume:function(){ if(A.ctx && A.ctx.state === 'suspended') A.ctx.resume(); },
  setMuted:function(m){ A.muted = m; if(A.master) A.master.gain.value = m ? 0 : 0.9; },
  now:function(){ return A.ctx ? A.ctx.currentTime : 0; },
  noise:function(dur, type, freq, q, gain){
    if(!A.ctx || A.muted) return;
    var s = A.ctx.createBufferSource(); s.buffer = A.noiseBuf; s.loop = true;
    var f = A.ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q || 1;
    var g = A.ctx.createGain(); var t = A.now();
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + dur*0.18);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(A.master); s.start(t); s.stop(t + dur + 0.05);
  },
  tone:function(freq, dur, gain, type, slideTo){
    if(!A.ctx || A.muted) return;
    var o = A.ctx.createOscillator(), g = A.ctx.createGain(), t = A.now();
    o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t);
    if(slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(20,slideTo), t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(A.master); o.start(t); o.stop(t + dur + 0.05);
  },
  step:function(sneak){ A.noise(sneak?0.09:0.13,'bandpass',sneak?260:420,1.4,sneak?0.045:0.13); },
  paper:function(){ A.noise(0.42,'highpass',1500,0.7,0.10); A.noise(0.3,'bandpass',900,2,0.05); },
  metal:function(){ A.tone(1180,0.5,0.06,'triangle'); A.tone(1720,0.42,0.035,'sine'); A.tone(590,0.7,0.05,'sine'); },
  thud:function(v){ A.tone(74,0.42,0.16*(v||1),'sine',38); A.noise(0.16,'lowpass',180,1,0.09*(v||1)); },
  scare:function(){ A.noise(0.9,'bandpass',320,0.8,0.16); A.tone(180,0.9,0.10,'sawtooth',60); },
  hide:function(){ A.noise(0.34,'lowpass',300,1,0.10); },
  door:function(){ A.noise(0.55,'lowpass',240,0.9,0.14); A.tone(120,0.5,0.05,'sine',70); },
  ui:function(){ A.tone(660,0.06,0.03,'square'); },
  chime:function(){ A.tone(523,1.2,0.05,'sine'); A.tone(784,1.0,0.03,'sine'); },
  ending:function(win){ if(win){ A.tone(196,3.4,0.09,'sine'); A.tone(294,3.0,0.06,'sine'); A.tone(392,2.6,0.045,'sine'); }
                        else { A.tone(146,3.6,0.09,'sine'); A.tone(110,3.2,0.07,'sine'); A.tone(87,2.8,0.05,'sine'); } },
  /* continuous bed: wind + hum + proximity drone */
  ambientStart:function(){
    if(!A.ctx || A.started || A.muted) return; A.started = true;
    var t = A.now(), g = A.ctx.createGain(); g.gain.value = 0; g.connect(A.master);
    var n = A.ctx.createBufferSource(); n.buffer = A.noiseBuf; n.loop = true;
    var lp = A.ctx.createBiquadFilter(); lp.type='lowpass'; lp.frequency.value = 420; lp.Q.value = 0.6;
    var lfo = A.ctx.createOscillator(), lg = A.ctx.createGain(); lfo.frequency.value = 0.07; lg.gain.value = 150;
    lfo.connect(lg); lg.connect(lp.frequency); lfo.start(t);
    n.connect(lp); lp.connect(g); n.start(t);
    var o1 = A.ctx.createOscillator(); o1.type='sine'; o1.frequency.value = 55;
    var o2 = A.ctx.createOscillator(); o2.type='sine'; o2.frequency.value = 55.7;
    var hg = A.ctx.createGain(); hg.gain.value = 0.035; o1.connect(hg); o2.connect(hg); hg.connect(A.master);
    o1.start(t); o2.start(t);
    g.gain.linearRampToValueAtTime(0.09, t + 4);
    var dg = A.ctx.createGain(); dg.gain.value = 0; dg.connect(A.master);
    var d1 = A.ctx.createOscillator(); d1.type='sawtooth'; d1.frequency.value = 38;
    var d2 = A.ctx.createOscillator(); d2.type='sine'; d2.frequency.value = 41.5;
    var dlp = A.ctx.createBiquadFilter(); dlp.type='lowpass'; dlp.frequency.value = 220;
    d1.connect(dlp); d2.connect(dlp); dlp.connect(dg); d1.start(t); d2.start(t);
    A.ambient = {gain:g, drone:dg, droneOsc:[d1,d2]};
  },
  setDread:function(v){
    if(!A.ambient || !A.ctx) return;
    var t = A.now(), d = Math.max(0, Math.min(1, v));
    A.ambient.drone.gain.cancelScheduledValues(t);
    A.ambient.drone.gain.linearRampToValueAtTime(0.13 * d, t + 0.5);
    A.ambient.droneOsc[0].frequency.setTargetAtTime(38 + d*22, t, 0.8);
    A.ambient.droneOsc[1].frequency.setTargetAtTime(41.5 + d*17, t, 0.8);
  }
};
global.Sound = A;
})(window);
