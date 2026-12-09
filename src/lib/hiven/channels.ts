import {EJ,EP,EF,EY,EI,type Ease} from './easing';
import type {Layout,Scene} from './layout';
export type ChannelName='x'|'y'|'w'|'hero'|'bene'|'handOut'|'rows'|'scene'|'intro';
type Segment={from:number;to:number;start:number;dur:number;ease:Ease};
export class Channel {
  private queue:Segment[]=[];
  constructor(public value=0){}
  tick(now:number){while(this.queue.length){const s=this.queue[0];if(now<s.start)return this.value;if(now>=s.start+s.dur){this.value=s.to;this.queue.shift();continue;}this.value=s.from+(s.to-s.from)*s.ease((now-s.start)/s.dur);return this.value;}return this.value;}
  snap(v:number){this.queue=[];this.value=v;}
  to(v:number,now:number,dur:number,ease:Ease,delay=0){this.tick(now);this.queue=[{from:this.value,to:v,start:now+delay,dur,ease}];if(dur===0&&delay===0)this.snap(v);}
  append(v:number,now:number,dur:number,ease:Ease,delay=0){this.tick(now);const last=this.queue.at(-1);this.queue.push({from:last?.to??this.value,to:v,start:(last?last.start+last.dur:now)+delay,dur,ease});}
}
export type Values=Record<ChannelName,number>;
const targets=(state:Scene,l:Layout):Values=>{const [x,y,w]=l.keys[state];return{x,y,w,hero:state===0?1:0,bene:state>=2?1:0,handOut:state===3?1:0,rows:state===2?1:0,scene:state===3?1:0,intro:0};};
export class Motion {
  channels:Record<ChannelName,Channel>;
  state:Scene=0; lockedUntil=0; entranceAt=0;
  constructor(public layout:Layout){const t=targets(0,layout);this.channels=Object.fromEntries(Object.entries(t).map(([k,v])=>[k,new Channel(v)])) as Record<ChannelName,Channel>;}
  snap(n:Scene){this.state=n;const t=targets(n,this.layout);for(const k of Object.keys(t) as ChannelName[])this.channels[k].snap(t[k]);this.lockedUntil=0;this.entranceAt=0;}
  intro(now:number){this.channels.intro.snap(.276*this.layout.vh);this.channels.intro.to(0,now,1600,EI);this.lockedUntil=now+1600;}
  go(n:Scene,now:number,instant=false){if(instant){this.snap(n);return;}if(n===this.state)return;const prev=this.state;this.state=n;const t=targets(n,this.layout), finalFromHand=prev===2&&n===3;
    const set=(k:ChannelName,d:number,e:Ease=EP,delay=0)=>this.channels[k].to(t[k],now,d,e,delay);
    set('x',finalFromHand?700:1150,EJ);set('y',finalFromHand?1600:1150,finalFromHand?EY:EJ);set('w',finalFromHand?1600:1150,EJ);set('intro',350,EP);
    set('hero',700);set('bene',650);set('handOut',n===3?600:prev===3&&n===2?650:0,EP,prev===3&&n===2?150:0);
    set('rows',n===2?500:400,EF,prev===3&&n===2?300:0);set('scene',650,EP,n===3?350:0);
    const delay=n===1?(prev<n?1000:600):n===2?(prev<n?550:350):n===3?1350:0;
    this.entranceAt=now+delay;this.lockedUntil=now+Math.max(1000,finalFromHand?1600:1150,n===1?delay+700:n===2?delay+1240:n===3?delay+1150:0);
  }
  tick(now:number):Values{return Object.fromEntries(Object.entries(this.channels).map(([k,ch])=>[k,ch.tick(now)])) as Values;}
}
