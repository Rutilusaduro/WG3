import { WOMEN } from '../data/index.js';
import { replyChoices } from '../game/engine.js';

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
                  {message.reply && <span className="reason"> You: {message.yours || 'You answered.'}</span>}
                  {message.answer && <span> {message.answer}</span>}
                </p>
              ))}
              {latest && !latest.reply && (
                <div className="choices">
                  {replyChoices(def, woman, latest).map((option) => (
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
