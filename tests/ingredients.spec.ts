import {test,expect} from '@playwright/test';

for(const [width,height] of [[1440,900],[1920,880],[390,844],[320,568],[768,1024],[568,320],[2560,1440]]){
 test(`ingredients layout ${width}x${height}`,async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.setViewportSize({width,height});await page.goto('/');
  const stage=page.locator('[data-hiven-stage]');
  await expect(stage).toHaveAttribute('data-ready','true',{timeout:10000});
  await page.evaluate(()=>window.hiven!.go(1,true));
  const layer=page.locator('[data-layer="ingredients"]');
  await expect(layer).toHaveAttribute('data-on','true');
  await expect(layer.locator('[data-chip]')).toHaveCount(5);
  const geometry=await page.evaluate(()=>{
   const rect=(el:Element)=>{const r=el.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom};};
   return {chips:Array.from(document.querySelectorAll('[data-chip]')).map(rect),jar:rect(document.querySelector('[data-jar]')!),nav:rect(document.querySelector('[data-nav]')!),w:innerWidth,h:document.querySelector('[data-hiven-stage]')!.clientHeight};
  });
  const {chips,jar,nav,w,h}=geometry;
  expect(jar.top).toBeLessThan(h-1);expect(jar.bottom).toBeGreaterThan(h);
  for(const c of chips){
   expect(c.left).toBeGreaterThanOrEqual(-1);expect(c.right).toBeLessThanOrEqual(w+1);expect(c.top).toBeGreaterThanOrEqual(nav.bottom-1);expect(c.bottom).toBeLessThanOrEqual(h+1);
   expect(c.left<jar.right-1&&c.right>jar.left+1&&c.top<jar.bottom-1&&c.bottom>jar.top+1).toBe(false);
  }
  for(let i=0;i<chips.length;i++)for(let j=i+1;j<chips.length;j++){
   const a=chips[i],b=chips[j];expect(a.left<b.right-1&&a.right>b.left+1&&a.top<b.bottom-1&&a.bottom>b.top+1).toBe(false);
  }
  await page.evaluate(()=>window.hiven!.go(0,true));await expect(layer).toHaveAttribute('data-on','false');
  await expect(page.locator('[data-jar]')).toHaveCount(1);
 });
}

test('ingredients entry and reverse navigation',async({page})=>{
 await page.goto('/');const stage=page.locator('[data-hiven-stage]'),layer=page.locator('[data-layer="ingredients"]');
 await expect(stage).toHaveAttribute('data-ready','true',{timeout:10000});await expect(stage).toHaveAttribute('data-settled','true',{timeout:5000});
 await page.mouse.move(100,150);await page.mouse.wheel(0,120);
 await expect(stage).toHaveAttribute('data-state','1');await expect(layer).toHaveAttribute('data-on','false');
 await page.mouse.wheel(0,120);await expect(stage).toHaveAttribute('data-state','1');
 await expect(layer).toHaveAttribute('data-on','true',{timeout:2500});await expect(stage).toHaveAttribute('data-settled','true',{timeout:3000});
 await page.mouse.wheel(0,-120);await expect(stage).toHaveAttribute('data-state','0');await expect(layer).toHaveAttribute('data-on','false');
});
