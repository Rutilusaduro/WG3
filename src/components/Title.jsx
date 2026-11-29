import { useState } from 'react';
import { copy } from '../data/copy.js';

export function Title({ hasContinue, onNew, onContinue }) {
  const [name, setName] = useState('Alex');
  return (
    <main className="title-screen">
      <p className="kicker">Helix Appetite Laboratories</p>
      <h1>Ordinance Seven</h1>
      <p className="lede">
        Five women. One city. Appetite, written down and then allowed to keep going.
      </p>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          onNew(name);
        }}
      >
        <label>
          Your name
          <input
            data-testid="player-name"
            value={name}
            maxLength={24}
            onChange={(event) => setName(event.target.value)}
          />
        </label>
        <div className="row">
          <button type="submit" className="primary" data-testid="new-game">Begin</button>
          {hasContinue && (
            <button type="button" onClick={onContinue}>Continue</button>
          )}
        </div>
      </form>
      <p className="note">
        Adult fiction. Everyone in this story is an adult. It is about feeding, desire, and bodies that do not stop growing. Progress saves in this browser.
      </p>
    </main>
  );
}

export function Intro({ name, onBegin }) {
  return (
    <main className="scene-screen">
      <article className="paper">
        <p className="kicker">Day 1 · River district</p>
        <h2>{name}, thirty-two</h2>
        <div className="prose">
          {copy.PARAGRAPHS.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
        <button type="button" className="primary" data-testid="begin-week" onClick={onBegin}>
          Step into the district
        </button>
      </article>
    </main>
  );
}
