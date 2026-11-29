import './concepts.css';
import { BlasterConcept } from './BlasterConcept';
import { GroceryConcept } from './GroceryConcept';
import { Inspect } from '../grocery/Grocery';
import { RushConcept } from './RushConcept';

/** Development only: the game design concepts, each at its real 1280 x 800 size (#/gallery). */
export function ConceptBoard() {
  return (
    <section className="concept-board">
      <h2>Game design concepts</h2>
      <div id="concept-rush">
        <RushConcept />
      </div>
      <div id="concept-blaster">
        <BlasterConcept />
      </div>
      <div id="concept-grocery">
        <GroceryConcept />
      </div>
      <h2>Grocery Quest: the real product card</h2>
      <div id="real-inspect" style={{ position: 'relative', height: 420, width: 600, transform: 'translateZ(0)', background: '#F6F1E8', borderRadius: 16 }}>
        <Inspect food="oatmeal" inCart={0} full={false} onTake={() => {}} onClose={() => {}} />
      </div>
    </section>
  );
}
