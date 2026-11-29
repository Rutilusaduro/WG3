import { PAY, SLOTS, WORKPLACES } from '../game/constants.js';
import { byId } from '../data/index.js';
import { hasTech } from '../game/engine.js';

export function Work({ state, onShift, onGrant, onBack }) {
  const civilian = state.career?.civilian || { rank: 0, shifts: 0 };
  const helix = state.career?.helix || { rank: 0, shifts: 0 };
  const civilianRow = PAY.civilian[civilian.rank] || PAY.civilian[0];
  const helixRow = PAY.helix[helix.rank] || PAY.helix[0];
  const variants = WORKPLACES.filter((entry) => {
    const phase = state.women[entry.womanId]?.phase;
    if (phase !== 'dating' && phase !== 'partner') return false;
    if (entry.track === 'helix' && helix.rank < 1) return false;
    return true;
  });
  return (
    <main className="panel-page">
      <p className="kicker">Work</p>
      <h2>The day pays when you spend it.</h2>
      <article className="paper slim">
        <p className="kicker">Civilian</p>
        <h3>{civilianRow.name}</h3>
        <p>Rank {civilian.rank} · {civilian.shifts} shifts · §{civilianRow.pay} a shift</p>
        <div className="row wrap">
          {SLOTS.map((slot) => (
            <button type="button" key={`c-${slot}`} onClick={() => onShift('civilian', slot)}>
              {slot}
            </button>
          ))}
        </div>
      </article>
      <article className="paper slim">
        <p className="kicker">Helix</p>
        <h3>{helixRow.name}</h3>
        <p>Rank {helix.rank} · {helix.shifts} shifts · §{helixRow.pay || 0} a shift</p>
        <div className="row wrap">
          {SLOTS.map((slot) => (
            <button type="button" key={`h-${slot}`} onClick={() => onShift('helix', slot)}>
              {slot}
            </button>
          ))}
        </div>
      </article>
      {hasTech(state, 'career-grant') && (
        <article className="paper slim">
          <p className="kicker">Weekly grant</p>
          <button
            type="button"
            disabled={state.day - (state.career?.lastGrantDay || 0) < 7}
            onClick={onGrant}
          >
            Weekly grant · §80
          </button>
        </article>
      )}
      {variants.length > 0 && (
        <section>
          <p className="kicker">Beside someone</p>
          <div className="date-list">
            {variants.map((entry) => (
              <button type="button" key={entry.id} onClick={() => onShift(entry.track, entry.track === 'helix' ? 'afternoon' : 'evening', entry.id)}>
                <strong>{byId[entry.womanId].name}</strong>
                <span>{entry.id} · same pay as the {entry.track} rank</span>
              </button>
            ))}
          </div>
        </section>
      )}
      <button type="button" onClick={onBack}>Back</button>
    </main>
  );
}
