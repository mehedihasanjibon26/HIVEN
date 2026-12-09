import type {Scene} from '@/lib/hiven/layout';
import styles from './HivenStage.module.css';
export default function Navigation({go}:{go:(n:Scene)=>void}){const items:[string,Scene][]=[['Home',0],['Products',1],['About',2],['Reviews',2],['Contact',3]];return <nav className={styles.nav} data-nav aria-label="Main navigation">{items.map(([name,n])=><button key={name} type="button" onClick={()=>go(n)}>{name}</button>)}</nav>;}
