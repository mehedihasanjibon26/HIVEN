export type Scene = 0 | 1 | 2 | 3;
export type Point = [number, number, number];
export const JAR_R = 680/592, HAND_R = 262/858;
export function calculateLayout(vw:number, vh:number, navBottom=55, labelBottom?:number) {
  const s=Math.max(vw/1440,vh/900), c=Math.min(vw/1440,vh/900);
  const fl=(vw-1440*s)/2, ft=(vh-900*s)/2, ul=(vw-1440*c)/2, ut=(vh-900*c)/2;
  const F=(x:number,y:number,w:number):Point=>[fl+x*s,ft+y*s,w*s];
  const U=(x:number,y:number,w:number):Point=>[ul+x*c,ut+y*c,w*c];
  const portrait=vw/vh<.9;
  const k0=F(720,490,290), k1=U(720,1012,466), k2=U(465,640,300), k4=F(720,697,183);
  let chip=Math.max(44,116*c), cn=Math.max(12,21*c), cs=Math.max(11,17.5*c);
  const dy=Math.max(0,navBottom+6-(ut+196*c-chip/2)), kx=Math.max(c,.96*vw/1440);
  let chips=[[230,421],[454,268],[720,196],[988,278],[1212,439]].map(([x,y])=>[vw/2+(x-720)*kx,ut+y*c+dy]);
  k1[1]=Math.max(k1[1]+dy,vh+.05*k1[2]*JAR_R);
  if(portrait){
    k0[2]=Math.min(k0[2],.48*vw);
    chip=Math.min(Math.max(58,.17*vw),96);cn=Math.min(Math.max(12,.034*vw),17);cs=Math.min(Math.max(11,.029*vw),15);
    const top=Math.max(64,.06*vh,navBottom)+chip/2+8, row2=top+chip+Math.max(84,.10*vh);
    chips=[[.25,row2],[.20,top+.35*chip],[.50,top],[.80,top+.35*chip],[.75,row2]].map(([x,y])=>[x*vw,y+.55*chip]);
    k1[2]=Math.min(.72*vw,.42*vh);k1[0]=vw/2;
    const bottom=labelBottom??Math.max(...chips.map(p=>p[1]))+chip*.7+cn*1.3+cs*1.3;
    k1[1]=Math.max(vh+.16*k1[2]*JAR_R,bottom+10+k1[2]*JAR_R);
    k2[2]=Math.min(.40*vw,.22*vh);k2[1]=.80*vh;k2[0]=vw/2;
  }
  // Wide/short screens: keep the original rock contact point but prevent the jar entering the nav.
  k0[2]=Math.min(k0[2],Math.max(1,(k0[1]-navBottom-12)/JAR_R));
  const hw=k2[2]*(portrait?3.2:3.05), hx0=k2[0]-(portrait?.63:.56)*hw;
  k2[0]=hx0+.63*hw;
  const handTop=k2[1]+.13*k2[2]*JAR_R-.30*hw*HAND_R;
  const keys:Point[]=[k0,k1,k2,k4], W=Math.max(...keys.map(k=>k[2]));
  const rt=portrait?Math.min(Math.max(48,.13*vw),76):Math.max(48,96*c);
  const rowsLeft=portrait?Math.max(18,.06*vw):Math.min(ul+915*c,Math.max(12,vw-rt*1.28-200-12));
  const rh=portrait?Math.min(Math.max(15,.042*vw),22):Math.max(14,25*c);
  const rp=portrait?Math.min(Math.max(12,.033*vw),16):Math.max(11,16.5*c);
  const rg=portrait?Math.min(Math.max(12,.022*vh),26):Math.max(14,40*c);
  const rw=portrait?vw-2*rowsLeft-rt*1.28:Math.min(Math.max(200,330*c),vw-rowsLeft-rt*1.28-12);
  const th=portrait?Math.min(Math.max(16,.052*vw),34):Math.max(17,34*c), tf=portrait?14:Math.max(12,16*c), tb=portrait?20:Math.max(16,30*c);
  return {vw,vh,s,c,fl,ft,ul,ut,F,U,portrait,keys,W,hw,hx0,handTop,chip,cn,cs,chips,rt,rh,rp,rg,rw,rowsLeft,rowsTop:portrait?Math.max(64,.07*vh,navBottom)+10:vh/2,th,tf,tb,ctaTop:portrait?Math.max(84,.13*vh,navBottom+12):ut+150*c};
}
export type Layout=ReturnType<typeof calculateLayout>;
