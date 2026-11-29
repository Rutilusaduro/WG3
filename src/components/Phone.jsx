import { WOMEN } from '../data/index.js';
import { reactionTag } from '../game/engine.js';

function optionsFor(def, woman, message) {
  if (message.tone === 'invite' || message.tone === 'plan') {
    return [
      { kind: 'accept-date', label: message.tone === 'plan' ? 'Yes. That evening.' : 'Yes. Tonight, if you mean it.' },
      { kind: 'raincheck', label: 'Not tonight. Ask me again.' },
    ];
  }
  if (woman.phase === 'pursuing') {
    return [
      { kind: 'visit', label: 'I’ll come by.' },
      { kind: 'listen', label: 'Tell me the rest.' },
      { kind: 'gentle', label: 'No pressure. I’m here.' },
    ];
  }
  const tag = reactionTag(woman, def);
  const size =
    tag === 'pride' || tag === 'hunger'
      ? { kind: 'encourage', label: 'Eat. I like you like this.' }
      : {
          kind: 'gentle',
          label: tag === 'defiance' ? 'I won’t manage you.' : 'You don’t have to shrink for me.',
        };
  return [
    { kind: 'visit', label: woman.residence === 'player' ? 'I’ll be home.' : 'I miss you. I’m coming.' },
    size,
    { kind: 'slow', label: 'We can slow down.' },
  ];
}

export function Phone({ state, onReply }) {
  const threads = WOMEN.filter((def) => ['pursuing', 'dating', 'partner'].includes(state.women[def.id].phase));
  return (
    <main className="panel-page">
      <p className="kicker">Phone</p>
      <h2>They write when the courtship is real enough to miss you.</h2>
      {threads.length === 0 && <p>No one is texting. Meeting someone is not the same as being missed.</p>}
      <div className="threads">
        {threads.map((def) => {
          const woman = state.women[def.id];
          const texts = woman.texts || [];
          const latest = texts[0];
          return (
            <article key={def.id} className="paper slim">
              <h3>{def.name}</h3>
              {texts.length === 0 && <p className="reason">Nothing yet. End a day.</p>}
              {texts.map((message, index) => (
                <p key={`${message.day}-${index}`} className={index === 0 ? 'latest' : ''}>
                  <span className="kicker">Day {message.day}{message.tone === 'invite' ? ' · she asked' : ''}</span> {message.text}
                  {message.reply && <em> · you answered</em>}
                </p>
              ))}
              {latest && !latest.reply && (
                <div className="choices">
                  {optionsFor(def, woman, latest).map((option) => (
                    <button type="button" key={option.kind} onClick={() => onReply(def.id, option.kind)}>
                      {option.label}
                    </button>
                  ))}
                </div>
              )}
            </article>
          );
        })}
      </div>
    </main>
  );
}
