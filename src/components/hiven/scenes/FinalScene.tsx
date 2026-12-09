'use client';
/* eslint-disable @next/next/no-img-element -- original remote plate */
import {ASSETS} from '@/lib/hiven/assets';
import styles from '../HivenStage.module.css';
import finalStyles from './FinalScene.module.css';

export default function FinalScene({onDiscover}:{onDiscover:()=>void}){
 return <section className={`${styles.layer} ${styles.final} ${finalStyles.scene}`} data-layer="final" data-on="false" aria-label="From the hive, straight to you" aria-hidden="true" inert>
  <div className={styles.frame}>
   <img className={finalStyles.plate} src={ASSETS.final} alt="" data-final-plate draggable={false}/>
  </div>
  <div className={finalStyles.cta} data-final-cta>
   <h2>FROM THE HIVE,<br/>STRAIGHT TO YOU.</h2>
   <a href="#home" data-discover onClick={event=>{event.preventDefault();onDiscover();}}>Discover</a>
  </div>
 </section>;
}
