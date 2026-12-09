export type Ease=(t:number)=>number;
export function cubicBezier(x1:number,y1:number,x2:number,y2:number):Ease {
  const sample=(t:number,a:number,b:number)=>3*(1-t)**2*t*a+3*(1-t)*t*t*b+t**3;
  return (x)=>{if(x<=0)return 0;if(x>=1)return 1;let lo=0,hi=1;for(let i=0;i<24;i++){const mid=(lo+hi)/2;if(sample(mid,x1,x2)<x)lo=mid;else hi=mid;}return sample((lo+hi)/2,y1,y2);};
}
export const EJ=cubicBezier(.3,0,.05,1),EP=cubicBezier(.3,0,.15,1),EF=cubicBezier(.25,.1,.25,1),EY=cubicBezier(.5,0,.1,1),EI=cubicBezier(.5,0,0,1);
