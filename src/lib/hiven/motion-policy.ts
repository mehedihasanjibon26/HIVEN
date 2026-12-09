export const MOTION_POLICY={nativeScroll:false,lenisActive:false,gsapOwnsSharedTransforms:false,minimumGestureLock:1000} as const;
export const motionQuery='(prefers-reduced-motion: reduce)';
// Lenis is intentionally not instantiated on the fixed stage; it would intercept wheel events.
export function createLenisForScrollablePage(element:HTMLElement){
 if(!element.dataset.nativeScroll)throw new Error('Lenis is reserved for explicitly scrollable pages, not HIVEN stage');
 return import('lenis').then(({default:Lenis})=>new Lenis({wrapper:element,autoRaf:true}));
}
