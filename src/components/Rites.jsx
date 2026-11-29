import { useState } from 'react';
import { WOMEN, byId } from '../data/index.js';
import { RITES } from '../data/town.js';
import { hasTech } from '../game/engine.js';

export function Rites({ state, onCast, onBack }) {
  const people = WOMEN.filter((def) => ['dating', 'partner'].includes(state.women[def.id].phase));
  const [womanId, setWomanId] = useState(people[0]?.id || '');
  const known = RITES.filter((rite) => hasTech(state, rite.id));
  const locked = RITES.filter((rite) => !hasTech(state, rite.id));
  const spent = !!state.daily?.rite;
  return (
    <main className="panel-page">
      <p className="kicker">Low rites</p>
      <h2>Small magic. She can still refuse.</h2>
      <p className="drift">One charm a day. A seam that has already burst is a purchase, not a spell. The civic field is a different tree.</p>
      {people.length > 0 && (
        <div className="row wrap">
          {people.map((def) => (
            <button type="button" key={def.id} className={def.id === womanId ? 'primary' : ''} onClick={() => setWomanId(def.id)}>
              {def.name}
            </button>
          ))}
        </div>
      )}
      <div className="date-list">
        {known.map((rite) => {
          const needsPerson = rite.scope === 'person';
          const blocked = spent || (needsPerson && !womanId);
          return (
            <button
              type="button"
              key={rite.id}
              data-testid={`rite-${rite.id}`}
              disabled={blocked}
              onClick={() => onCast(rite.id, needsPerson ? womanId : null)}
            >
              <strong>{rite.name}</strong>
              <span>{spent ? 'Already spent today.' : rite.blurb}</span>
            </button>
          );
        })}
      </div>
      {known.length === 0 && <p>Nothing learned. The rites are on the Helix board, under Low rites, and the first one does not ask for a badge.</p>}
      {locked.length > 0 && (
        <section className="paper slim">
          <p className="kicker">Not yet</p>
          {locked.map((rite) => (
            <p key={rite.id}>{rite.name}. {rite.blurb}</p>
          ))}
        </section>
      )}
      {womanId && <p className="reason">Aimed rites use {byId[womanId].name}. A town rite does not.</p>}
      <button type="button" onClick={onBack}>Back</button>
    </main>
  );
}