/* The silk painting has its own score. Two chamber arrangements plus
   the shared music box. Leave the other tree pages' player untouched. */
(() => {
  'use strict';
  const bells=window.XMusic;
  const byId=id=>document.getElementById(id);
  const all=[...document.querySelectorAll('#more [data-score]')];
  const key='xtree.chinese.score';
  const catalog={sparkle:'sparkling-shop-window.mp3',year:'may-the-coming-year.mp3',firelight:'stay-here-by-the-fire.mp3'};
  const parts=new Map();
  let selected='sparkle', on=false, context, mix, bellFeed, serial=0, notice;
  // Every visit opens on the first song in the list; a song picked last time is not restored.
  const english=()=>document.documentElement.lang==='en';
  function update(){
    for(const b of all){
      const active=b.dataset.score===selected;
      b.setAttribute('aria-pressed',String(active));
      b.classList.toggle('on',active);
    }
    const btn=byId('musicBtn');
    btn.setAttribute('aria-pressed',String(on));
    btn.classList.toggle('on',on);
    btn.textContent=english()?(on?'Mute':'Music'):(on?'关音乐':'开音乐');
  }
  function error(id){
    if(serial!==id || !on)return;
    stop();update();
    const el=byId('toast');
    el.textContent=english()?'Music unavailable. Tap Music to retry.':'音乐暂时无法播放，请轻点「开音乐」重试。';
    el.classList.add('show');clearTimeout(notice);
    notice=setTimeout(()=>el.classList.remove('show'),3400);
  }
  function unlock(){
    try{if(navigator.audioSession)navigator.audioSession.type='playback';}catch(e){}
    if(context && context.state!=='running')context.resume().catch(()=>{});
    if(!on)return;
    if(selected==='bells')bells.unlock();
    else{
      const part=parts.get(selected), id=serial;
      if(part?.audio.paused && !part.pending)playFile(part,id);
    }
  }
  function makeBus(){
    const AC=window.AudioContext || window.webkitAudioContext;
    if(AC && !context){
      try{
        context=new AC();
        if(context.createMediaStreamDestination)mix=context.createMediaStreamDestination();
      }catch(e){}
    }
  }
  function load(name){
    if(!parts.has(name)){
      const audio=document.createElement('audio');
      audio.loop=true;audio.preload='auto';audio.setAttribute('playsinline','');
      audio.src=catalog[name];
      const part={audio};
      audio.addEventListener('error',()=>{if(name===selected)error(serial);});
      parts.set(name,part);
    }
    return parts.get(name);
  }
  function sweep(part,target,duration){
    if(!part.gain)return;
    const param=part.gain.gain,t=context.currentTime;
    param.cancelScheduledValues(t);
    param.setValueAtTime(param.value,t);
    param.linearRampToValueAtTime(target,t+duration);
  }
  function playFile(part,id){
    const {audio}=part;
    clearTimeout(part.pause);
    if(context && !part.gain && context.createMediaElementSource){
      try{
        const gain=context.createGain();
        gain.gain.value=0;
        gain.connect(context.destination);
        if(mix)gain.connect(mix);
        const source=context.createMediaElementSource(audio);
        source.connect(gain);
        Object.assign(part,{source,gain});
      }catch(e){ /* Native element playback remains available. */ }
    }
    if(audio.error)audio.load();
    sweep(part,.86,.13);
    part.pending=id;
    Promise.resolve(audio.play()).then(()=>{
      if(part.pending===id)part.pending=0;
    },()=>{if(part.pending===id)part.pending=0;error(id);});
  }
  function start(){
    if(on){unlock();return true;}
    const id=++serial;
    makeBus();unlock();on=true;
    try{
      if(selected==='bells'){
        if(!bells.start()){error(id);return false;}
        // Keep a single live audio track for video capture across song changes.
        const track=bells.track();
        if(mix && track && !bellFeed && context.createMediaStreamSource){
          try{
            bellFeed=context.createMediaStreamSource(new MediaStream([track]));
            bellFeed.connect(mix);
          }catch(e){}
        }
      }else playFile(load(selected),id);
    }catch(e){error(id);}
    return on;
  }
  function stop(){
    if(!on)return;
    serial++;on=false;
    if(selected==='bells'){bells.stop();return;}
    const p=parts.get(selected);
    if(!p)return;
    p.pending=0;
    sweep(p,0,.16);
    clearTimeout(p.pause);
    p.pause=setTimeout(()=>p.audio.pause(),p.gain?170:0);
  }
  function track(){
    if(!on)return null;
    if(selected==='bells' && !bellFeed)return bells.track();
    return mix?.stream.getAudioTracks()[0] || null;
  }
  for(const b of all)b.addEventListener('click',()=>{
    const name=b.dataset.score;
    if(name!==selected){
      stop();selected=name;
      const next=parts.get(name);
      if(next?.audio.readyState)next.audio.currentTime=0;
    }
    try{localStorage.setItem(key,selected);localStorage.setItem('xtree.music','on');}catch(e){}
    start();update();
  });
  window.XMusic={start,stop,unlock,track,get on(){return on;}};
  if(selected!=='bells')load(selected);
  update();
})();
