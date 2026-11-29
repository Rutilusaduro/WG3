import { WOMEN } from '../data/index.js';
import { replyChoices } from '../game/engine.js';

export function Phone({ state, onReply }) {
  const threads = WOMEN.filter((def) => ['pursuing', 'dating', 'partner'].includes(state.women[def.id].phase));
  return (
    <main className="panel-page">
      <p className="kicker">Phone</p>
      <h2>Texts</h2>
      {threads.length === 0 && <p>No texts. People text after you've been seeing them.</p>}
      <div className="threads">
        {threads.map((def) => {
          const woman = state.women[def.id];
          const texts = woman.texts || [];
          const latest = texts[0];
          return (
            <article key={def.id} className="paper slim">
              <h3>{def.name}</h3>
              {texts.length === 0 && <p className="reason">Nothing yet.</p>}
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
