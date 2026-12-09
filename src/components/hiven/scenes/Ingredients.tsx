import {ASSETS, QUADRANTS} from '@/lib/hiven/assets';
import stageStyles from '../HivenStage.module.css';
import styles from './Ingredients.module.css';

const ingredients = [
  {name:'Wild Acacia', benefit:'Floral & light', sheet:ASSETS.sheet1, quadrant:0},
  {name:'Lavender', benefit:'Calms and soothes', sheet:ASSETS.sheet1, quadrant:1},
  {name:'Honeycomb', benefit:'Seals in the flavor', sheet:ASSETS.sheet1, quadrant:2},
  {name:'Bee Pollen', benefit:'Protein & Zinc', sheet:ASSETS.sheet1, quadrant:3},
  {name:'Bee Resin', benefit:'Supports your defences', sheet:ASSETS.sheet2, quadrant:0},
] as const;

export default function Ingredients(){
  return <section className={`${stageStyles.layer} ${stageStyles.ingredients} ${styles.ingredients}`} data-layer="ingredients" data-on="false" aria-hidden="true" aria-label="Ingredients">
    {ingredients.map(({name,benefit,sheet,quadrant},index)=><div key={name} data-chip={index} className={styles.chip}>
      <div className={styles.inner} data-chip-content>
        <div className={styles.circle} data-chip-circle>
          <i aria-hidden="true" style={{backgroundImage:`url("${sheet}")`,backgroundPosition:QUADRANTS[quadrant]}} />
        </div>
        <h2 className={styles.name}>{name}</h2>
        <p className={styles.benefit}>{benefit}</p>
      </div>
    </div>)}
  </section>;
}
