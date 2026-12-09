import {ASSETS,QUADRANTS} from '@/lib/hiven/assets';
import stageStyles from '../HivenStage.module.css';
import styles from './Benefits.module.css';

const benefits=[
 {title:'Clean Energy',description:'Natural sugars give steady energy that lasts all through the day.',quadrant:1},
 {title:'Soothes Throat',description:'One warm spoonful coats and calms a dry, tired throat.',quadrant:2},
 {title:'Raw & Unfiltered',description:'Never heated or filtered, so each enzyme and pollen grain is kept.',quadrant:3},
] as const;

export default function Benefits(){
 return <section className={`${stageStyles.layer} ${stageStyles.benefits} ${styles.benefits}`} data-layer="benefits" data-on="false" aria-hidden="true" aria-label="Benefits">
   <div className={styles.rows} data-content data-benefit-rows>
     {benefits.map(({title,description,quadrant})=><article className={styles.row} data-benefit-row key={title}>
       <div className={styles.thumbnail}><i aria-hidden="true" style={{backgroundImage:`url("${ASSETS.sheet2}")`,backgroundPosition:QUADRANTS[quadrant]}}/></div>
       <div className={styles.copy}><h3>{title}</h3><p>{description}</p></div>
     </article>)}
   </div>
 </section>;
}
