'use client';
/* eslint-disable @next/next/no-img-element -- exact external assets and processed blob URLs */
import {useEffect,useRef,useState,type CSSProperties} from 'react';
import {ASSETS,CROPS} from '@/lib/hiven/assets';
import {calculateLayout,JAR_R,HAND_R,type Scene} from '@/lib/hiven/layout';
import {Motion} from '@/lib/hiven/channels';
import {processCutout,type CutoutKind} from '@/lib/hiven/cutouts';
import {bindGestures} from '@/lib/hiven/gestures';
import {motionQuery} from '@/lib/hiven/motion-policy';
import Navigation from './Navigation';
import Hero from './scenes/Hero';import Ingredients from './scenes/Ingredients';import Benefits from './scenes/Benefits';import FinalScene from './scenes/FinalScene';
import styles from './HivenStage.module.css';
declare global {interface Window {hiven?:{go:(n:number,instant?:boolean)=>void;readonly state:Scene}}}
function Cutout({kind,blob,onError}:{kind:CutoutKind;blob?:string;onError:()=>void}){const crop=CROPS[kind];const style:CSSProperties=blob?{width:'100%',height:'100%',left:0,top:0}:{width:`${crop.sourceW/crop.w*100}%`,height:`${crop.sourceH/crop.h*100}%`,left:`${-crop.x/crop.w*100}%`,top:`${-crop.y/crop.h*100}%`};return <img className={styles.cutout} src={blob??ASSETS[kind]} style={style} alt={kind==='jar'?'HIVEN raw honey jar':''} draggable={false} onError={onError}/>;}
export default function HivenStage(){
 const stageRef=useRef<HTMLElement>(null),goRef=useRef<(n:number,instant?:boolean)=>void>(()=>{});
 const [blobs,setBlobs]=useState<Partial<Record<CutoutKind,string>>>({}),[errors,setErrors]=useState<string[]>([]);
 useEffect(()=>{
  const stage=stageRef.current;if(!stage)return;
  const query=window.matchMedia(motionQuery),nav=stage.querySelector<HTMLElement>('[data-nav]')!,jar=stage.querySelector<HTMLElement>('[data-jar]')!,hand=stage.querySelector<HTMLElement>('[data-hand]')!;
  const layer=(n:string)=>stage.querySelector<HTMLElement>(`[data-layer="${n}"]`)!;
  const hero=layer('hero'),heroFrame=hero.querySelector<HTMLElement>('[data-hero-frame]')!,mark=hero.querySelector<HTMLElement>('[data-wordmark]')!,ing=layer('ingredients'),bene=layer('benefits'),final=layer('final');
  const chips=Array.from(ing.querySelectorAll<HTMLElement>('[data-chip]'));
  const benefitRows=bene.querySelector<HTMLElement>('[data-benefit-rows]')!;
  const finalCta=final.querySelector<HTMLElement>('[data-final-cta]')!;
  let layout=calculateLayout(stage.clientWidth,stage.clientHeight,nav.getBoundingClientRect().bottom);const motion=new Motion(layout);let alive=true,ready=false,raf=0,timeout=0;const owned:string[]=[];
  const applyLayout=()=>{
   const preliminary=calculateLayout(stage.clientWidth,stage.clientHeight);
   stage.style.setProperty('--c',`${preliminary.c}px`);
   const navBottom=nav.getBoundingClientRect().bottom;
   layout=calculateLayout(stage.clientWidth,stage.clientHeight,navBottom);
   const lengths={s:layout.s,c:layout.c,fl:layout.fl,ft:layout.ft,chip:layout.chip,cn:layout.cn,cs:layout.cs,rt:layout.rt,rh:layout.rh,rp:layout.rp,rg:layout.rg,rw:layout.rw,th:layout.th,tf:layout.tf,tb:layout.tb};
   for(const [k,v] of Object.entries(lengths))stage.style.setProperty(`--${k}`,`${v}px`);
   // Preserve the original circle anchors; constrain text width only on tight viewports.
   chips.forEach((el,i)=>{
    const [x,y]=layout.chips[i];
    const spacing=layout.portrait?layout.vw*(i===0||i===4?.5:.3):224*Math.max(layout.c,.96*layout.vw/1440);
    const width=Math.min(2.3*layout.chip,spacing-8,2*(Math.min(x,layout.vw-x)-6));
    el.style.left=`${x}px`;el.style.top=`${y}px`;el.style.setProperty('--label-max',`${width}px`);
   });
   // offsetHeight is independent of the animated scale, so the measured label bounds
   // remain correct even before the chips appear.
   const bounds=chips.map((el,i)=>({x:layout.chips[i][0],width:el.offsetWidth,bottom:layout.chips[i][1]-layout.chip/2+(el.querySelector<HTMLElement>('[data-chip-content]')?.offsetHeight??0)}));
   if(layout.portrait&&bounds.length){
    layout=calculateLayout(stage.clientWidth,stage.clientHeight,navBottom,Math.max(...bounds.map(b=>b.bottom)));
   }else{
    const [x,y,w]=layout.keys[1];
    const intersect=bounds.filter(b=>b.x+b.width/2>x-w/2&&b.x-b.width/2<x+w/2);
    if(intersect.length)layout.keys[1][1]=Math.max(y,Math.max(...intersect.map(b=>b.bottom))+10+w*JAR_R);
   }
   // Measure the actual rows after typography and width have been applied.
   benefitRows.style.left=`${layout.rowsLeft}px`;
   const rowsHeight=benefitRows.offsetHeight;
   const preferredTop=layout.portrait?layout.rowsTop:layout.rowsTop-.44*rowsHeight;
   const rowsTop=Math.max(navBottom+8,Math.min(preferredTop,layout.vh-rowsHeight-10));
   benefitRows.style.top=`${rowsTop}px`;
   finalCta.style.setProperty('--cta-top',`${Math.max(navBottom+12,layout.ctaTop)}px`);
   if(layout.portrait){
    const k2=layout.keys[2], jarHeight=k2[2]*JAR_R;
    // Only adjust the portrait palm anchor if measured copy would touch the jar.
    const safeY=rowsTop+rowsHeight+10+jarHeight;
    const maxY=layout.vh-.13*jarHeight-.70*layout.hw*HAND_R;
    if(safeY>k2[1]){
     k2[1]=Math.max(k2[1],Math.min(safeY,maxY));
     layout.handTop=k2[1]+.13*jarHeight-.30*layout.hw*HAND_R;
    }
   }
   motion.layout=layout;motion.snap(motion.state);
   jar.style.width=`${layout.W}px`;jar.style.height=`${layout.W*JAR_R}px`;
   hand.style.width=`${layout.hw}px`;hand.style.height=`${layout.hw*HAND_R}px`;
   // Measure actual font width, then position its visible cap relative to the persistent jar.
   mark.style.fontSize='100px';const range=document.createRange();range.selectNodeContents(mark);const measured=range.getBoundingClientRect().width;
   const target=layout.portrait?.9*layout.vw:Math.min(960*layout.s,.9*layout.vw);
   const font=measured>0?100*target/measured:target/3.2;
   const [,y,w]=layout.keys[0],jarHeight=w*JAR_R,capHeight=.708*font,capCentre=y-.75*jarHeight;
   mark.style.fontSize=`${font}px`;mark.style.top=`${Math.max(navBottom+12,capCentre-capHeight/2)-.2*font}px`;
  };
  const draw=(now:number)=>{const v=motion.tick(now),{W,hw,hx0,handTop,vh}=layout;stage.dataset.state=String(motion.state);stage.dataset.settled=String(now>=motion.lockedUntil);stage.dataset.entered=String(now>=motion.entranceAt);nav.dataset.light=String(v.scene>.96);hero.style.opacity=String(v.hero);heroFrame.style.transform=`translate3d(0,${v.intro}px,0) scale(${1+(1-v.hero)*.06})`;const videoActive=String(ready&&(motion.state===0||v.hero>=.01)&&!query.matches);if(hero.dataset.videoActive!==videoActive)hero.dataset.videoActive=videoActive;const ingredientsOn=String(ready&&motion.state===1&&now>=motion.entranceAt);if(ing.dataset.on!==ingredientsOn){ing.dataset.on=ingredientsOn;ing.setAttribute('aria-hidden',String(ingredientsOn!=='true'));}bene.style.transform=`translateY(${(1-v.bene)*100}%)`;final.style.transform=`translateY(${(1-v.scene)*100}%)`;const finalOn=ready&&motion.state===3&&now>=motion.entranceAt;if(final.dataset.on!==String(finalOn)){if(!finalOn&&final.contains(document.activeElement))nav.querySelector<HTMLButtonElement>('button')?.focus({preventScroll:true});final.dataset.on=String(finalOn);final.inert=!finalOn;final.setAttribute('aria-hidden',String(!finalOn));}const benefitsOn=String(ready&&motion.state===2&&now>=motion.entranceAt);if(bene.dataset.on!==benefitsOn){bene.dataset.on=benefitsOn;bene.setAttribute('aria-hidden',String(benefitsOn!=='true'));}benefitRows.style.opacity=String(v.rows);jar.style.visibility=ready?'visible':'hidden';hand.style.visibility=ready&&v.bene>0&&v.handOut<.999?'visible':'hidden';jar.style.transform=`translate3d(${v.x-W/2}px,${v.y-W*JAR_R+v.intro}px,0) scale(${v.w/W})`;hand.style.transform=`translate3d(${hx0-v.handOut*(hx0+1.05*hw)}px,${handTop+(1-v.bene)*vh}px,0)`;};
  const frame=(now:number)=>{draw(now);raf=requestAnimationFrame(frame);};
  const go=(n:number,instant=false)=>{if(!Number.isInteger(n)||n<0||n>3)return;motion.go(n as Scene,performance.now(),instant||query.matches);draw(performance.now());};goRef.current=go;
  const api={go,get state(){return motion.state;}};window.hiven=api;
  const unbind=bindGestures(stage,d=>go(Math.min(3,Math.max(0,motion.state+d))),go,()=>!ready||performance.now()<motion.lockedUntil);
  let lastW=stage.clientWidth,lastH=stage.clientHeight;const resize=()=>{const w=stage.clientWidth,h=stage.clientHeight;if(w===lastW&&h===lastH)return;lastW=w;lastH=h;applyLayout();draw(performance.now());};const observer=new ResizeObserver(resize);observer.observe(stage);window.addEventListener('resize',resize);const onMotion=()=>{motion.snap(motion.state);draw(performance.now());};query.addEventListener('change',onMotion);
  const start=()=>{if(!alive||ready)return;ready=true;stage.dataset.ready='true';applyLayout();if(!query.matches&&motion.state===0)motion.intro(performance.now());draw(performance.now());};
  const load=async(kind:CutoutKind)=>{try{const blob=await processCutout(kind);if(!alive){URL.revokeObjectURL(blob);return;}owned.push(blob);setBlobs(old=>({...old,[kind]:blob}));}catch(e){console.warn(`[HIVEN] ${kind} cutout processing failed; using original crop`,e);}};
  applyLayout();draw(performance.now());raf=requestAnimationFrame(frame);timeout=window.setTimeout(start,3500);
  Promise.allSettled([load('jar'),load('hand'),Promise.all([document.fonts.load('400 16px Outfit'),document.fonts.load('500 16px Outfit'),document.fonts.load('400 16px "Playfair Display"'),document.fonts.load('500 16px "Playfair Display"')])]).then(()=>{if(alive){window.clearTimeout(timeout);if(!ready)start();else {const current=motion.state; if(current===0&&performance.now()>=motion.lockedUntil){applyLayout();draw(performance.now());}}}});
  return()=>{alive=false;cancelAnimationFrame(raf);window.clearTimeout(timeout);unbind();observer.disconnect();window.removeEventListener('resize',resize);query.removeEventListener('change',onMotion);owned.forEach(u=>URL.revokeObjectURL(u));if(window.hiven===api)delete window.hiven;goRef.current=()=>{};};
 },[]);
 const fail=(kind:CutoutKind)=>setErrors(old=>old.includes(kind)?old:[...old,kind]);
 return <main ref={stageRef} className={styles.stage} data-hiven-stage data-ready="false" data-state="0"><Navigation go={n=>goRef.current(n)}/><Hero/><Ingredients/><Benefits/><FinalScene onDiscover={()=>goRef.current(0)}/><div className={styles.jar} data-jar><Cutout kind="jar" blob={blobs.jar} onError={()=>fail('jar')}/></div><div className={styles.hand} data-hand><Cutout kind="hand" blob={blobs.hand} onError={()=>fail('hand')}/></div>{errors.length>0&&<div className={styles.error} role="status">Original asset failed to load: {errors.join(', ')}. Check network and source URL.</div>}</main>;
}
