import {test,expect} from '@playwright/test';

test('benefits enters, settles and reverses with one shared jar',async({page})=>{
 await page.setViewportSize({width:1440,height:900});
 await page.goto('/');
 const stage=page.locator('[data-hiven-stage]');
 const benefits=page.locator('[data-layer="benefits"]');
 await expect(stage).toHaveAttribute('data-ready','true',{timeout:10000});
 await page.getByRole('button',{name:'Products'}).click();
 await expect(stage).toHaveAttribute('data-settled','true',{timeout:5000});
 await page.mouse.move(200,200);await page.mouse.wheel(0,120);
 await expect(stage).toHaveAttribute('data-state','2');
 await expect(stage).toHaveAttribute('data-settled','true',{timeout:5000});
 await expect(benefits).toHaveAttribute('data-on','true');
 await expect(benefits.locator('[data-benefit-row]')).toHaveCount(3);
 await expect(benefits.getByRole('heading',{name:'Clean Energy'})).toBeVisible();
 await expect(page.locator('[data-jar]')).toHaveCount(1);
 await expect(page.locator('[data-hand]')).toBeVisible();
 await page.getByRole('button',{name:'Home'}).click();
 await expect(stage).toHaveAttribute('data-settled','true',{timeout:5000});
 await expect(benefits).toHaveAttribute('data-on','false');
 await expect(page.locator('[data-hand]')).toBeHidden();
});

for(const [width,height] of [[1440,900],[1920,880],[390,844],[320,568],[768,1024],[568,320]]){
 test(`benefit layout ${width}x${height}`,async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.setViewportSize({width,height});await page.goto('/');
  const stage=page.locator('[data-hiven-stage]');
  await expect(stage).toHaveAttribute('data-ready','true',{timeout:10000});
  await page.getByRole('button',{name:'About'}).click();
  await expect(stage).toHaveAttribute('data-state','2');
  await expect(page.locator('[data-layer="benefits"]')).toHaveAttribute('data-on','true');
  const boxes=await page.evaluate(()=>{
   const rect=(s:string)=>{const r=document.querySelector(s)!.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom};};
   return {rows:rect('[data-benefit-rows]'),jar:rect('[data-jar]'),hand:rect('[data-hand]'),nav:rect('[data-nav]'),vw:innerWidth,vh:document.querySelector('[data-hiven-stage]')!.clientHeight};
  });
  expect(boxes.rows.left).toBeGreaterThanOrEqual(0);
  expect(boxes.rows.right).toBeLessThanOrEqual(boxes.vw+1);
  expect(boxes.rows.top).toBeGreaterThanOrEqual(boxes.nav.bottom);
  expect(boxes.rows.bottom).toBeLessThanOrEqual(boxes.vh+1);
  expect(boxes.rows.bottom<=boxes.jar.top+1||boxes.rows.left>=boxes.jar.right-1).toBe(true);
  const palmX=boxes.hand.left+.63*(boxes.hand.right-boxes.hand.left);
  expect(Math.abs(palmX-(boxes.jar.left+boxes.jar.right)/2)).toBeLessThan(2);
 });
}
