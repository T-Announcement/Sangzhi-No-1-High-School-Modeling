'use strict';
const timeline={playing:false,rate:300,pending:null,stamp:-1,bar:null,lastNow:0};
function paintTimeline(d){
 const ui=timeline.bar;
 if(!ui||timeline.stamp===Math.floor(d.m))return;
 timeline.stamp=Math.floor(d.m);
 const stamp=schoolDay.stamp(d.m);
 ui.digits.textContent=stamp;ui.range.value=timeline.stamp;
 ui.range.setAttribute('aria-valuetext',stamp+' '+d.title);
 ui.title.textContent=d.title;
 ui.root.dataset.sky=['day','dusk','night'][d.phase];
}
function refreshPlayer(){
 const ui=timeline.bar;if(!ui)return;
 ui.play.setAttribute('aria-pressed',String(timeline.playing));
 ui.play.title=timeline.playing?'暂停时间 (P)':'播放全天 (P)';
 ui.play.setAttribute('aria-label',ui.play.title);
 ui.speed.textContent=timeline.rate+'×';
 ui.speed.title=timeline.rate===1?'实速，点击更换倍速':'每秒经过 '+(timeline.rate/60)+' 分钟，点击更换倍速';
}
function toggleTime(){
 timeline.playing=!timeline.playing;timeline.lastNow=0;
 refreshPlayer();requestView();
}
function seekTime(t){
 timeline.playing=false;timeline.pending=(t%1440+1440)%1440;
 paintTimeline(schoolDay.sample(timeline.pending));
 refreshPlayer();requestView();
}
function timeFrame(now){
 let t=timeline.pending;
 const prev=timeline.lastNow;
 timeline.lastNow=now;
 if(t!=null){timeline.pending=null;setCampusTime(t,true);return true}
 if(!timeline.playing||prev===0)return false;
 const dt=Math.min(420,Math.max(0,now-prev));
 setCampusTime(campusMinute+dt*timeline.rate/60000);
 return true;
}
function showKeys(set){
 const {root,help,tips}=timeline.bar;
 root.hidden=false;
 const open=set??tips.hidden;
 help.setAttribute('aria-expanded',String(open));tips.hidden=!open;
}
function wireTime(){
 const el=k=>document.getElementById(k);
 const ui=timeline.bar={root:el('controls'),digits:el('digits'),title:el('period'),range:el('minute'),play:el('play'),speed:el('speed'),help:el('help'),tips:el('keycard')};
 ui.range.addEventListener('input',()=>seekTime(Number(ui.range.value)));
 ui.range.addEventListener('pointerup',()=>ui.range.blur());
 ui.range.addEventListener('change',()=>requestView());
 ui.play.addEventListener('click',toggleTime);
 ui.speed.addEventListener('click',()=>{
  const list=[1,60,300,1440];
  timeline.rate=list[(list.indexOf(timeline.rate)+1)%list.length];refreshPlayer();
 });
 ui.help.addEventListener('click',()=>showKeys());el('closeKeys').addEventListener('click',()=>showKeys(false));
 for(const b of ui.root.querySelectorAll('[data-minute]'))b.addEventListener('click',()=>seekTime(+b.dataset.minute));
 ui.root.addEventListener('click',e=>{if(e.detail&&e.target.closest('button'))e.target.closest('button').blur()});
 addEventListener('keydown',e=>{
  if(e.metaKey||e.altKey||e.ctrlKey||e.repeat)return;
  if(e.code==='KeyP')toggleTime();
  else if(e.code==='KeyH')showKeys();
  else if(e.code==='Escape'&&!ui.tips.hidden)showKeys(false);
  else if(e.code==='KeyI'){const hidden=ui.root.hidden;showKeys(false);ui.root.hidden=!hidden}
  else if(e.code==='BracketLeft'||e.code==='BracketRight')seekTime(campusMinute+(e.code==='BracketRight'?15:-15));
  else return;
  e.preventDefault();
 });
 document.addEventListener('visibilitychange',()=>{timeline.lastNow=0});
 ui.root.classList.add('shown');ui.root.hidden=false;
 paintTimeline(currentDay);refreshPlayer();
}
