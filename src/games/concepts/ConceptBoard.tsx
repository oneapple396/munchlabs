import './concepts.css';
import { BlasterConcept } from './BlasterConcept';
import { GroceryConcept } from './GroceryConcept';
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
    </section>
  );
}
