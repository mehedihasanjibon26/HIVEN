import {test,expect} from '@playwright/test';
import {calculateLayout,JAR_R} from '../src/lib/hiven/layout';
import {Motion} from '../src/lib/hiven/channels';

test('final transition retains original path and restores hand on reverse',()=>{
 const layout=calculateLayout(1440,900),m=new Motion(layout);m.snap(2);m.go(3,0);
 const a=m.tick(700);expect(a.x).toBe(720);expect(a.y).toBeLessThan(697);expect(a.w).toBeGreaterThan(183);
 expect(m.tick(1000).scene).toBe(1);expect(m.tick(1600).w).toBe(183);expect(m.tick(1600).y).toBe(697);
 expect(m.entranceAt).toBe(1350);expect(m.lockedUntil).toBe(2500);
 m.go(2,2500);const b=m.tick(4300);expect(b.scene).toBe(0);expect(b.handOut).toBe(0);expect(b.rows).toBe(1);expect(b.x).toBe(layout.keys[2][0]);
 m.go(0,4300);const c=m.tick(6500);expect(c.hero).toBe(1);expect(c.bene).toBe(0);expect(c.intro).toBe(0);
});

test('complete journey, reverse, interruption and Discover',async({page})=>{
 test.setTimeout(60000);
 await page.setViewportSize({width:1440,height:900});await page.goto('/');
 const stage=page.locator('[data-hiven-stage]'),final=page.locator('[data-layer="final"]'),nav=page.locator('[data-nav]');
 const settled=async(n:number)=>{await expect(stage).toHaveAttribute('data-state',String(n));await expect(stage).toHaveAttribute('data-settled','true',{timeout:6000});};
 await expect(stage).toHaveAttribute('data-ready','true',{timeout:10000});await settled(0);
 for(const n of [1,2,3]){await page.keyboard.press('ArrowDown');await settled(n);}
 await expect(final).toHaveAttribute('data-on','true');await expect(nav).toHaveAttribute('data-light','true');
 await expect(final.getByRole('link',{name:'Discover'})).toBeVisible();await expect(page.locator('[data-hand]')).toBeHidden();
 await expect.poll(()=>page.locator('video').evaluateAll(vs=>vs.every(v=>(v as HTMLVideoElement).paused))).toBe(true);
 for(const n of [2,1,0]){await page.keyboard.press('ArrowUp');await settled(n);}
 await expect(final).toHaveAttribute('aria-hidden','true');await expect(nav).toHaveAttribute('data-light','false');
 await page.getByRole('button',{name:'Contact'}).click();await settled(3);
 await final.getByRole('link',{name:'Discover'}).click();await settled(0);
 await page.getByRole('button',{name:'Contact'}).click();await page.getByRole('button',{name:'About'}).click();await settled(2);
 await expect(final).toHaveAttribute('data-on','false');await expect(page.locator('[data-hand]')).toBeVisible();
 await expect(page.locator('[data-jar]')).toHaveCount(1);
 expect(await page.evaluate(()=>window.scrollY)).toBe(0);
});

for(const [width,height] of [[320,568],[375,667],[390,844],[430,932],[768,1024],[820,1180],[568,320],[844,390],[1024,768],[1366,768],[1440,900],[1920,880],[1920,1080],[2560,1440]]){
 test(`final layout ${width}x${height}`,async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});await page.setViewportSize({width,height});await page.goto('/');
  const stage=page.locator('[data-hiven-stage]');await expect(stage).toHaveAttribute('data-ready','true',{timeout:10000});
  await page.keyboard.press('End');await expect(stage).toHaveAttribute('data-state','3');
  await expect(page.locator('[data-layer="final"]')).toHaveAttribute('data-on','true');
  const boxes=await page.evaluate(()=>{
   const rect=(s:string)=>{const r=document.querySelector(s)!.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width,height:r.height};};
   return {cta:rect('[data-final-cta]'),jar:rect('[data-jar]'),nav:rect('[data-nav]'),button:rect('[data-discover]'),w:innerWidth,h:document.querySelector('[data-hiven-stage]')!.clientHeight};
  });
  expect(boxes.cta.left).toBeGreaterThanOrEqual(-1);expect(boxes.cta.right).toBeLessThanOrEqual(boxes.w+1);expect(boxes.cta.top).toBeGreaterThanOrEqual(boxes.nav.bottom);
  expect(boxes.cta.bottom).toBeLessThanOrEqual(boxes.jar.top+1);expect(boxes.button.height).toBeGreaterThanOrEqual(24);
  const [x,y,w]=calculateLayout(boxes.w,boxes.h).keys[3];expect(boxes.jar.bottom).toBeCloseTo(y,0);expect(boxes.jar.left).toBeCloseTo(x-w/2,0);expect(boxes.jar.height).toBeCloseTo(w*JAR_R,0);
  await page.locator('[data-discover]').click();await expect(stage).toHaveAttribute('data-state','0');
  await expect(page.locator('[data-layer="final"]')).toHaveAttribute('aria-hidden','true');
 });
}
