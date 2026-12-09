'use client';
/* eslint-disable @next/next/no-img-element -- original image must remain underneath both video layers */
import {useEffect,useRef} from 'react';
import {ASSETS} from '@/lib/hiven/assets';
import styles from '../HivenStage.module.css';

export default function Hero(){
 const section=useRef<HTMLElement>(null),a=useRef<HTMLVideoElement>(null),b=useRef<HTMLVideoElement>(null);
 useEffect(()=>{
  const root=section.current,v0=a.current,v1=b.current;
  if(!root||!v0||!v1)return;
  const videos=[v0,v1],media=window.matchMedia('(prefers-reduced-motion: reduce)');
  let active=false,disposed=false,index=0,raf=0,serial=0,fadeStart=0,starting=false,retryAt=0;
  const reset=(v:HTMLVideoElement)=>{v.pause();v.style.transition='none';v.style.opacity='0';try{v.currentTime=0;}catch{/* metadata pending */}};
  const stop=()=>{active=false;serial++;cancelAnimationFrame(raf);starting=false;fadeStart=0;videos.forEach(reset);};
  const play=async(v:HTMLVideoElement)=>{v.muted=true;try{await v.play();return true;}catch{return false;}};
  const reveal=async()=>{
   const ticket=serial;starting=true;const v=videos[index];const ok=await play(v);
   if(disposed||ticket!==serial)return;
   starting=false;if(ok){v.style.zIndex='1';v.style.transition='none';v.style.opacity='1';}else retryAt=performance.now()+1500;
  };
  const crossfade=async()=>{
   const ticket=serial;starting=true;const front=videos[1-index];reset(front);front.style.zIndex='2';
   const ok=await play(front);if(disposed||ticket!==serial)return;
   starting=false;if(!ok){retryAt=performance.now()+1000;return;}
   // The still remains underneath. Start the fade only after the next video plays.
   front.style.transition='opacity 600ms linear';front.style.opacity='1';fadeStart=performance.now();
  };
  const tick=(now:number)=>{
   if(!active||disposed)return;
   const v=videos[index];
   if(fadeStart&&now-fadeStart>=600){reset(v);index=1-index;videos[index].style.zIndex='1';fadeStart=0;}
   else if(!starting&&!fadeStart&&now>=retryAt){
    if(v.paused&&!v.ended)void reveal();
    else if(Number.isFinite(v.duration)&&v.duration-v.currentTime<=.6)void crossfade();
   }
   raf=requestAnimationFrame(tick);
  };
  const sync=()=>{
   const next=root.dataset.videoActive==='true'&&!media.matches&&!document.hidden;
   if(next===active)return;
   if(!next){stop();return;}
   active=true;index=0;retryAt=0;void reveal();raf=requestAnimationFrame(tick);
  };
  const onError=(e:Event)=>{const v=e.currentTarget as HTMLVideoElement;v.style.opacity='0';};
  const observer=new MutationObserver(sync);observer.observe(root,{attributes:true,attributeFilter:['data-video-active']});
  media.addEventListener('change',sync);document.addEventListener('visibilitychange',sync);videos.forEach(v=>v.addEventListener('error',onError));sync();
  return()=>{disposed=true;stop();observer.disconnect();media.removeEventListener('change',sync);document.removeEventListener('visibilitychange',sync);videos.forEach(v=>v.removeEventListener('error',onError));};
 },[]);
 return <section ref={section} className={`${styles.layer} ${styles.hero}`} data-layer="hero" data-video-active="false" aria-label="HIVEN">
  <div className={styles.frame} data-hero-frame>
   <img className={styles.heroPlate} src={ASSETS.hero} alt="Misty lake with a basalt rock" fetchPriority="high" draggable={false}/>
   <video ref={a} className={styles.heroVideo} src={ASSETS.video} muted playsInline preload="auto" aria-hidden="true"/>
   <video ref={b} className={styles.heroVideo} src={ASSETS.video} muted playsInline preload="auto" aria-hidden="true"/>
  </div>
  <h1 className={styles.wordmark} data-wordmark>HIVEN</h1>
 </section>;
}
