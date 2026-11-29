import { WOMEN } from '../data/index.js';
import { PHASE_LABEL } from '../game/constants.js';
import { computeGain, districtView, nightLine } from '../game/engine.js';
import { tableLock } from '../data/table.js';
import { Portrait } from './Portrait.jsx';
import { MassLine, StageTrack } from './Bars.jsx';

export function Home({ state, onGo, onWork, onTable, onNewGame, onImport, onExport }) {
  const lock = tableLock(state);
  const district = districtView(state);
  return (
    <main className="home">
      <section className="lede-block">
        <p className="kicker">River district</p>
        <h2>The day is yours. The names are not, yet.</h2>
        <p>
          Places are how you meet someone. The roster keeps only the women who have already said hello. Ending the day does not feed a stranger.
        </p>
        <div className="slot-row">
          {['morning', 'afternoon', 'evening'].map((slot) => {
            const payload = state.daily.slots?.[slot];
            const text = !payload
              ? 'Open'
              : payload.kind === 'work'
                ? `Work · ${payload.track || 'shift'}`
                : payload.womanId
                  ? `${payload.kind} · ${payload.womanId}`
                  : payload.kind;
            return (
              <p key={slot} className="slot-label" data-testid={`slot-${slot}`}>
                <strong>{slot}</strong>
                {text}
              </p>
            );
          })}
        </div>
        <div className="row wrap">
          <button type="button" data-testid="work" onClick={onWork}>Work</button>
          <button type="button" onClick={onTable} disabled={!!lock} data-testid="long-table">
            The long table · §25
          </button>
        </div>
        {lock && <p className="reason">{lock}</p>}
      </section>
      {district.level > 0 && (
        <article className="paper slim" data-testid="district">
          <p className="kicker">The district</p>
          <h3>Nessa Quill, 34 · {district.town.anchor.stage} of 16</h3>
          {district.accommodations.map((row) => (
            <p key={row.id}>{row.text}</p>
          ))}
        </article>
      )}
      <div className="roster">
        {WOMEN.filter((def) => state.women[def.id].phase !== 'unknown').map((def) => {
          const woman = state.women[def.id];
          const line = nightLine(computeGain(state, def.id));
          return (
            <button
              type="button"
              key={def.id}
              className="woman-card"
              data-testid={`woman-${def.id}`}
              style={{ '--accent': def.accent }}
              onClick={() => onGo('visit', def.id)}
            >
              <Portrait def={def} stage={woman.stage} size="sm" />
              <div>
                <p className="kicker">{def.role}</p>
                <h3>{def.name}, {def.age}</h3>
                <p className="phase">{PHASE_LABEL[woman.phase] || woman.phase}</p>
                <MassLine def={def} woman={woman} />
                <StageTrack stage={woman.stage} />
                <p className="drift">{line}</p>
              </div>
            </button>
          );
        })}
      </div>
      {WOMEN.every((def) => state.women[def.id].phase === 'unknown') && (
        <article className="paper slim">
          <p className="kicker">Roster</p>
          <h3>No one yet</h3>
          <p>The district is doors. Places is how a name becomes a person.</p>
        </article>
      )}
      <section className="system">
        <p className="kicker">On this device</p>
        <div className="row wrap">
          <button type="button" onClick={onExport}>Export save</button>
          <label className="file">
            Import
            <input
              type="file"
              accept="application/json"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) onImport(file);
                event.target.value = '';
              }}
            />
          </label>
          <button type="button" onClick={onNewGame}>New game</button>
        </div>
        <p className="reason">Autosave is on. A new game replaces this one after you confirm.</p>
      </section>
    </main>
  );
}
