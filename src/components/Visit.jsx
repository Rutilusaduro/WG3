import { byId } from '../data/index.js';
import { PHASE_LABEL, COURT_GATES } from '../game/constants.js';
import { GESTURES } from '../data/authored/gestures.js';
import { garmentName, inTheseClothes } from '../game/clothesText.js';
import { dateBlock, eventOwner, hasTech, intimacyBlock, seenStage, talkBlock } from '../game/engine.js';
import { fitOf, rateNames } from '../game/selectors.js';
import { Portrait } from './Portrait.jsx';
import { MassLine, Meter, StageTrack } from './Bars.jsx';
import { Prose } from './Prose.jsx';

function betweenYou(def, woman, day) {
  if (woman.phase === 'estranged') {
    return day >= (woman.estrangedUntil || 0)
      ? 'The days she asked for are over. She might hear you again.'
      : `She asked for space until day ${woman.estrangedUntil}.`;
  }
  const first = def.dates.find((date) => date.tier === 'first');
  const beenOut = first && (woman.datesDone || []).includes(first.id);
  const gift = woman.gifted ? ` She kept the ${COURT_GATES[def.id].giftName.toLowerCase()}.` : '';
  const eliot = (woman.flags || []).includes('rival-told')
    ? (woman.flags.includes('rival-friend')
      ? ' You went to Eliot’s reading with her.'
      : woman.flags.includes('rival-go')
        ? ' She went to Eliot’s reading alone.'
        : ' She told Eliot no.')
    : '';
  if (woman.phase === 'met') return `You have met. You have not asked to court her.${gift}${eliot}`;
  if (woman.phase === 'pursuing' && !beenOut) return `She is letting you court her. The first evening is still ahead.${gift}${eliot}`;
  if (woman.phase === 'pursuing') return `You have been out. You could ask her to make this something.${gift}${eliot}`;
  if (woman.phase === 'dating') return woman.residence === 'player' ? `She is dating you, and she already lives here.${eliot}` : `You are dating. She has not said she will live with you.${gift}${eliot}`;
  if (woman.phase === 'partner') return woman.residence === 'player' ? `She is your partner, and this is her home too.${eliot}` : `She is your partner. Home is still a question.${gift}${eliot}`;
  return eliot.trim();
}

export function Visit({ state, onBack, onTalk, onCare, onIntimacy, onEvent, onDate, onFeed, onAsk, onDating, onPartner, onBreak, onGift, onLook, onMoveIn, onWardrobe, onGesture }) {
  const womanId = state.ui.womanId;
  const def = byId[womanId];
  const woman = state.women[womanId];
  if (!def || !woman) return <main className="panel-page"><p>Choose someone from the district.</p></main>;
  const stage = def.stages[woman.stage - 1];
  const wornName = garmentName(woman);
  const mobility = inTheseClothes(stage.mobility, wornName);
  const body = inTheseClothes(stage.body, wornName);
  const phase = woman.phase;
  const talkReason = talkBlock(state, womanId);
  const careReason = phase === 'unknown'
    ? 'You have not met her.'
    : phase === 'estranged'
      ? 'She asked for space.'
      : phase !== 'dating' && phase !== 'partner'
        ? 'That kind of help comes after she has said yes.'
        : state.daily.care[womanId]
          ? `You already took care of ${def.name} today.`
          : null;
  const intimacyReason = phase === 'unknown'
    ? 'You have not met her.'
    : phase === 'estranged'
      ? 'She asked for space.'
      : phase !== 'dating' && phase !== 'partner'
        ? 'You are not there yet.'
        : state.daily.intimacy[womanId]
          ? 'Already, today.'
          : intimacyBlock(def, woman);
  const owner = eventOwner(def, woman.stage);
  const eventStage = def.stages[owner - 1];
  const rates = rateNames(state, woman);
  const reasons = [talkReason, careReason, intimacyReason].filter(Boolean);

  return (
    <main className="visit">
      <div className="visit-top">
        <Portrait def={def} stage={woman.stage} />
        <div>
          <p className="kicker">{def.role}</p>
          <h2>{def.name}</h2>
          <p className="phase">{PHASE_LABEL[phase] || phase}</p>
          <p className="bio">{def.bio}</p>
          <p className="drift">{betweenYou(def, woman, state.day)}</p>
          <MassLine def={def} woman={woman} />
          <StageTrack stage={woman.stage} />
          <p className="fit">{fitOf(woman)}</p>
          <p className="fit">{stage.mobilityTag}. {mobility}</p>
          {rates.length > 0 && <p className="drift">{rates.join(' · ')}</p>}
          {woman.program && !hasTech(state, 'persistence-1') && <p className="drift">She is on the list. The regimen is not hot yet.</p>}
          {woman.program && hasTech(state, 'persistence-1') && <p className="drift">Helix ambulatory program is writing her nights larger.</p>}
        </div>
      </div>
      <div className="stat-grid">
        <Meter label="Affection" value={woman.affection} tone="rose" />
        <Meter label="Trust" value={woman.trust} tone="brass" />
        <Meter label="Dependency" value={woman.dependency} tone="ink" />
        <Meter label="Acceptance" value={woman.acceptance} tone="good" />
        <Meter label="Hunger" value={woman.hunger} tone="rose" />
      </div>
      {phase === 'dating' || phase === 'partner' ? (
        <article className="paper">
          <p className="kicker">Body</p>
          <Prose text={body} />
        </article>
      ) : (
        <article className="paper">
          <p className="kicker">From the doorway</p>
          <p>{mobility}</p>
          <p className="reason">The rest is a look, if she lets you take one.</p>
        </article>
      )}
      <div className="action-grid">
        <button type="button" onClick={() => onTalk(womanId)} disabled={!!talkReason}>Talk</button>
        <button type="button" onClick={() => onFeed(womanId)} disabled={phase === 'unknown' || phase === 'estranged'}>Feed / give</button>
        <button type="button" onClick={() => onCare(womanId)} disabled={!!careReason}>Care</button>
        <button type="button" onClick={() => onIntimacy(womanId)} disabled={!!intimacyReason}>Be close</button>
        {phase === 'met' && <button type="button" onClick={() => onAsk(womanId)}>Ask her out</button>}
        {phase === 'pursuing' && <button type="button" onClick={() => onDating(womanId)}>Make this something</button>}
        {phase === 'dating' && <button type="button" onClick={() => onPartner(womanId)}>Be with me</button>}
        {(phase === 'met' || phase === 'pursuing' || phase === 'dating' || phase === 'partner') && (
          <button type="button" onClick={() => onGift(womanId)} disabled={woman.gifted}>Give a gift</button>
        )}
        {(phase === 'dating' || phase === 'partner') && <button type="button" onClick={() => onBreak(womanId)}>End it</button>}
        {onLook && <button type="button" data-testid="look" onClick={() => onLook(womanId)}>Look</button>}
        {onMoveIn && <button type="button" data-testid="move-in" onClick={() => onMoveIn(womanId)}>Ask her to live here</button>}
        {onWardrobe && <button type="button" data-testid="wardrobe" onClick={() => onWardrobe(womanId)}>Wardrobe</button>}
        {eventStage?.event && !seenStage(woman, owner) && (phase === 'dating' || phase === 'partner') && (
          <button type="button" className="primary" onClick={() => onEvent(womanId)}>
            {eventStage.event.title}
          </button>
        )}
        <button type="button" onClick={onBack}>Back</button>
      </div>
      {reasons.map((reason) => (
        <p className="reason" key={reason}>{reason}</p>
      ))}
      {(phase === 'met' || phase === 'pursuing') && (
        <section>
          <p className="kicker">Courting</p>
          <p className="reason">
            {phase === 'met'
              ? 'Two of these, done on different days, are enough to ask her out. Trust can do it too.'
              : 'A third, or enough trust after the first date, is how this becomes something.'}
          </p>
          <div className="date-list">
            {(GESTURES[def.id] || []).map((gesture) => {
              const done = (woman.gestures || []).includes(gesture.id);
              const blocked = done || !!state.daily.woo?.[womanId];
              return (
                <button type="button" key={gesture.id} disabled={blocked} onClick={() => onGesture(womanId, gesture.id)}>
                  <strong>{gesture.title}</strong>
                  <span>{done ? 'Already done.' : state.daily.woo?.[womanId] ? 'Not again today.' : gesture.blurb}</span>
                </button>
              );
            })}
          </div>
        </section>
      )}
      <section>
        <p className="kicker">Evenings</p>
        <div className="date-list">
          {def.dates.map((date) => {
            const lock = dateBlock(state, womanId, date)
              || date.locked?.(woman, state)
              || (state.daily.dates[womanId] ? 'Already out together today.' : null)
              || (state.money < date.cost ? 'Too expensive tonight.' : null);
            return (
              <button type="button" key={date.id} disabled={!!lock} onClick={() => onDate(womanId, date.id)}>
                <strong>{date.title}</strong>
                <span>{date.cost ? `§${date.cost}` : 'No bill'} · {lock || date.blurb}</span>
              </button>
            );
          })}
        </div>
      </section>
    </main>
  );
}
