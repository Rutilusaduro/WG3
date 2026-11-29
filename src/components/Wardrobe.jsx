import { useState } from 'react';
import { WOMEN, byId } from '../data/index.js';
import { GARMENT_MAP, garmentsFor } from '../data/wardrobe.js';
import { hasTech } from '../game/engine.js';
import { garmentFit, recommendSize } from '../game/wardrobe.js';

export function Wardrobe({ state, onBuy, onEquip, onCommission, onBack }) {
  const known = WOMEN.filter((def) => state.women[def.id].phase !== 'unknown');
  const [womanId, setWomanId] = useState(state.ui.womanId && known.some((def) => def.id === state.ui.womanId) ? state.ui.womanId : known[0]?.id);
  const def = womanId ? byId[womanId] : null;
  const woman = womanId ? state.women[womanId] : null;
  const recommended = woman ? recommendSize(womanId, woman.stage, state.stageScale || 12) : null;
  const shop = woman ? garmentsFor(womanId, { stageScale: state.stageScale || 12, support: true }) : [];
  return (
    <main className="panel-page">
      <p className="kicker">Wardrobe</p>
      <h2>Clothes are owned. They do not grow.</h2>
      {known.length === 0 && <p>No one to dress yet.</p>}
      <div className="row wrap">
        {known.map((entry) => (
          <button type="button" key={entry.id} className={entry.id === womanId ? 'primary' : ''} onClick={() => setWomanId(entry.id)}>
            {entry.name}
          </button>
        ))}
      </div>
      {def && woman && (
        <>
          {hasTech(state, 'loom-chart') && recommended && (
            <p className="drift">Recommended size: {recommended.fitsThrough}. {recommended.name}. Two other cuts of that size are in the shop.</p>
          )}
          {hasTech(state, 'loom-custom') && !state.tech?.custom && (
            <button type="button" className="primary" disabled={state.money < 200} onClick={() => onCommission(womanId)}>
              Commission one custom cut · §200
            </button>
          )}
          {state.tech?.custom?.womanId === womanId && <p className="drift">The loom’s one commission is already in her closet.</p>}
          <p className="kicker">Owned</p>
          <div className="date-list">
            {(woman.wardrobe?.owned || []).map((row) => {
              const garment = GARMENT_MAP[row.id];
              const fit = row.ruined ? 'ruined' : garmentFit(row, woman.stage);
              const wearing = woman.wardrobe.wearing === row.id;
              return (
                <button type="button" key={row.id} disabled={wearing || row.ruined || fit === 'bursts'} onClick={() => onEquip(womanId, row.id)}>
                  <strong>{garment?.name || row.id}{wearing ? ' · wearing' : ''}</strong>
                  <span>{row.ruined ? 'Ruined' : fit}</span>
                </button>
              );
            })}
          </div>
          <p className="kicker">Shop</p>
          <div className="shop-list">
            {shop.map((garment) => {
              const owned = (woman.wardrobe?.owned || []).some((row) => row.id === garment.id);
              const price = state.tech?.loomVoucher ? Math.round(garment.price * 0.5) : garment.price;
              return (
                <article key={garment.id}>
                  <h3>{garment.name}</h3>
                  <p>Through stage {garment.fitsThrough} · {garment.cut === 'alt' ? 'another cut' : 'first cut'} · {garment.shop}</p>
                  <button type="button" disabled={owned || state.money < price} onClick={() => onBuy(womanId, garment.id)}>
                    {owned ? 'Owned' : `Buy §${price}`}
                  </button>
                </article>
              );
            })}
          </div>
        </>
      )}
      <button type="button" onClick={onBack}>Back</button>
    </main>
  );
}
