import { byId } from '../data/index.js';
import { homeCapacity, residentsOf } from '../game/engine.js';

export function Household({ state }) {
  const residents = residentsOf(state);
  return (
    <main className="panel-page">
      <p className="kicker">Household</p>
      <h2>Who sleeps here.</h2>
      <p>Capacity {homeCapacity(state)}. {residents.length} here.</p>
      <div className="date-list">
        {residents.map((id) => (
          <article key={id} className="paper slim">
            <h3>{byId[id].name}</h3>
            <p>{byId[id].role}</p>
          </article>
        ))}
      </div>
      {state.home?.lastBeat && <p className="drift">This morning: {state.home.lastBeat}.</p>}
    </main>
  );
}
