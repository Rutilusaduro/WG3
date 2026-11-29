import { byId } from '../data/index.js';
import { FEELING } from '../data/authored/homeVoice.js';
import { homeCapacity, reactionTag, residentsOf } from '../game/engine.js';
import { stageLabel } from '../game/selectors.js';

export function Household({ state }) {
  const residents = residentsOf(state);
  return (
    <main className="panel-page">
      <p className="kicker">Household</p>
      <h2>Who sleeps here.</h2>
      <p>Capacity {homeCapacity(state)}. {residents.length === 0 ? 'The rooms are still only yours.' : `${residents.length} here.`}</p>
      <div className="date-list">
        {residents.map((id) => {
          const woman = state.women[id];
          const def = byId[id];
          const feeling = FEELING[id]?.[reactionTag(woman, def)];
          return (
            <article key={id} className="paper slim">
              <h3>{def.name}</h3>
              <p className="phase">{stageLabel(woman.stage)}</p>
              <p>{feeling}</p>
            </article>
          );
        })}
      </div>
      {state.home?.lastBeat && <p className="drift">This morning: {state.home.lastBeat}.</p>}
    </main>
  );
}
