import { byId } from '../data/index.js';
import { PLACES } from '../data/places.js';
import { PHASE_LABEL } from '../game/constants.js';
import { districtView } from '../game/engine.js';

export function Map({ state, onPlace, onReturn, onFair }) {
  const district = districtView(state);
  const rosa = state.women.rosa;
  const sable = state.women.sable;
  const introduceSable = (rosa.phase === 'dating' || rosa.phase === 'partner') && sable.phase === 'unknown';
  const fair = state.day % 14 === 0 && Object.values(state.women).some((woman) => woman.phase !== 'unknown');
  const returns = Object.entries(state.women).filter(([, woman]) => woman.phase === 'estranged' && state.day >= (woman.estrangedUntil || 0));
  return (
    <main className="panel-page">
      <p className="kicker">Places</p>
      <h2>The district is a set of doors.</h2>
      <p className="lede">You do not start with anyone. A name begins when you walk into the room where she works.</p>
      <div className="place-grid">
        {PLACES.map((place) => {
          const woman = place.womanId ? state.women[place.womanId] : null;
          const known = woman && woman.phase !== 'unknown';
          return (
            <button
              type="button"
              key={place.id}
              className="place-card"
              data-testid={`place-${place.id}`}
              onClick={() => onPlace(place.id)}
            >
              <span className="kicker">{place.slot}</span>
              <strong>{place.name}</strong>
              <span>{place.blurb}</span>
              {known && (
                <em>
                  {byId[place.womanId].name} · {PHASE_LABEL[woman.phase] || woman.phase}
                </em>
              )}
              {!known && place.womanId && <em>Someone keeps this room.</em>}
              {place.id === 'signal' && <em>Nessa Quill, 34 · stage {district.town.anchor.stage}</em>}
              {place.id === 'tram' && <em>Petra Lang, 41 · stage {district.town.crowd}</em>}
            </button>
          );
        })}
      </div>
      {introduceSable && (
        <button type="button" className="primary" onClick={() => onPlace('orbit', 'rosa')}>
          Rosa says come to the club
        </button>
      )}
      {fair && (
        <button type="button" data-testid="river-fair" onClick={onFair}>
          River fair
        </button>
      )}
      {returns.length > 0 && (
        <section className="paper slim">
          <p className="kicker">After the quiet</p>
          <div className="date-list">
            {returns.map(([id]) => (
              <button type="button" key={id} onClick={() => onReturn(id)}>
                <strong>{byId[id].name}</strong>
                <span>The days she asked for are over.</span>
              </button>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
