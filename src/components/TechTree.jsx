import { TECH_NODES } from '../data/tech.js';
import { hasTech, techPrice } from '../game/engine.js';

const BRANCHES = [
  ['clearance', 'Clearance'],
  ['metabolism', 'Metabolism'],
  ['observation', 'Observation'],
  ['wardrobe', 'Wardrobe'],
  ['career', 'Career'],
  ['cover', 'Cover'],
  ['housing', 'Housing'],
  ['district', 'The town'],
  ['magic', 'Low rites'],
];

function reasonFor(state, node) {
  if (hasTech(state, node.id)) return '';
  const missing = (node.requires || []).find((id) => !hasTech(state, id));
  if (missing) return 'Missing a prerequisite.';
  const helix = state.career?.helix?.rank || 0;
  const civilian = state.career?.civilian?.rank || 0;
  const rankOk = (requirement) => (requirement.track === 'helix' ? helix : civilian) >= requirement.rank;
  if (node.requiresRank && !rankOk(node.requiresRank)) return 'Your rank does not open that yet.';
  if (node.requiresAnyRank && !node.requiresAnyRank.some(rankOk)) return 'Your rank does not open that yet.';
  const price = techPrice(state, node);
  if (state.money < price) return `You need §${price}.`;
  return '';
}

export function TechTree({ state, onBuy, onDeep }) {
  return (
    <div className="tech-board">
      {BRANCHES.map(([branch, label]) => {
        const nodes = TECH_NODES.filter((node) => node.branch === branch);
        if (!nodes.length) return null;
        return (
          <section key={branch}>
            <h3>{label}</h3>
            {branch === 'magic' && <p className="drift">A separate tree. It does not need a Helix badge. She can still say no.</p>}
            {branch === 'district' && <p className="drift">The upper civic nodes leave the apartment. The news, the chairs, and women who are not yours start to change.</p>}
            <div className="tech-grid">
              {nodes.map((node) => renderNode(state, node, onBuy))}
            </div>
          </section>
        );
      })}
      {hasTech(state, 'persistence-3') && onDeep && (
        <section className="paper slim">
          <p className="kicker">Deep persistence</p>
          <p>One woman can sign. It clears whoever held it before.</p>
          <div className="date-list">
            {Object.entries(state.women)
              .filter(([, woman]) => woman.phase === 'dating' || woman.phase === 'partner')
              .map(([id]) => (
                <button type="button" key={id} onClick={() => onDeep(id)}>
                  <strong>{id}</strong>
                  <span>{state.women[id].deepPersistence ? 'Signed' : 'Offer the addendum'}</span>
                </button>
              ))}
          </div>
        </section>
      )}
    </div>
  );
}

function renderNode(state, node, onBuy) {
  const owned = hasTech(state, node.id);
  const reason = reasonFor(state, node);
  const price = techPrice(state, node);
  return (
    <article key={node.id} className="tech-node" data-testid={`tech-${node.id}`}>
      <span className="kicker">{node.branch}</span>
      <strong>{node.name}</strong>
      <p>{node.blurb}</p>
      <span>{owned ? 'Owned' : reason || `§${price}`}</span>
      {!owned && (
        <button type="button" disabled={!!reason} onClick={() => onBuy(node.id)}>
          {reason ? 'Locked' : `Buy §${price}`}
        </button>
      )}
    </article>
  );
}
