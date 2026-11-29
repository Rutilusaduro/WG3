import { useEffect, useState } from 'react';
import { Chrome } from './components/Chrome.jsx';
import { Clinic } from './components/Clinic.jsx';
import { Home } from './components/Home.jsx';
import { Household } from './components/Household.jsx';
import { Inventory } from './components/Inventory.jsx';
import { Phone } from './components/Phone.jsx';
import { Queue } from './components/Queue.jsx';
import { Rites } from './components/Rites.jsx';
import { Scene } from './components/Scene.jsx';
import { Status } from './components/Status.jsx';
import { Map } from './components/Map.jsx';
import { Wardrobe } from './components/Wardrobe.jsx';
import { Work } from './components/Work.jsx';
import { Intro, Title } from './components/Title.jsx';
import { Visit } from './components/Visit.jsx';
import {
  activateBadge,
  advanceDay,
  advanceQueue,
  askOut,
  breakUp,
  buyGarment,
  commissionGarment,
  buyItem,
  cancelProgram,
  equipGarment,
  chooseScene,
  enroll,
  finishScene,
  giveGift,
  go,
  openMoveIn,
  newGame,
  normalize,
  openCare,
  openDate,
  openEvent,
  openFair,
  openGesture,
  openIntimacy,
  openLook,
  openPlace,
  openTable,
  openTalk,
  proposeDating,
  proposePartner,
  replyToText,
  resolveQueueChoice,
  returnScene,
  buyTech,
  castRite,
  openDeepPersistence,
  takeGrant,
  takeShift,
  useItem,
} from './game/engine.js';
import { clearGame, loadGame, saveGame } from './game/storage.js';

export default function App() {
  const [state, setState] = useState(() => loadGame());
  const [error, setError] = useState('');
  const [warning, setWarning] = useState('');
  const [atTitle, setAtTitle] = useState(() => !loadGame());

  useEffect(() => {
    if (!state) return;
    try {
      saveGame(state);
      setWarning('');
    } catch {
      setWarning('This browser refused to store the save. Export a copy before you leave.');
    }
  }, [state]);

  function commit(result) {
    if (!result) return;
    if (result.error) {
      setError(result.error);
      return;
    }
    setError('');
    setState(result.state ?? result);
  }

  function start(name) {
    clearGame();
    const next = newGame(name);
    setState(next);
    setAtTitle(false);
    setError('');
  }

  if (!state || atTitle) {
    return (
      <Title
        hasContinue={!!state}
        onNew={start}
        onContinue={() => setAtTitle(false)}
      />
    );
  }

  const mode = state.ui.mode;
  const minimal = mode === 'intro' || mode === 'scene' || mode === 'queue';

  return (
    <div className="app">
      {mode !== 'intro' && (
        <Chrome
          state={state}
          minimal={minimal}
          onGo={(next, womanId = null) => commit(go(state, next, womanId))}
          onEndDay={mode === 'home' ? () => commit(advanceDay(state)) : null}
        />
      )}
      {(error || warning) && (
        <p className="banner" role="status">{error || warning}</p>
      )}
      {mode === 'intro' && <Intro name={state.playerName} onBegin={() => commit(go(state, 'home'))} />}
      {mode === 'map' && (
        <Map
          state={state}
          onPlace={(placeId, nodeId) => commit(openPlace(state, placeId, nodeId || null))}
          onReturn={(id) => commit(returnScene(state, id))}
          onFair={() => commit(openFair(state))}
        />
      )}
      {mode === 'home' && (
        <Home
          state={state}
          onGo={(next, womanId) => commit(go(state, next, womanId))}
          onWork={() => commit(go(state, 'work'))}
          onTable={() => commit(openTable(state))}
          onExport={() => {
            const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = `ordinance-seven-day-${state.day}.json`;
            link.click();
            URL.revokeObjectURL(url);
          }}
          onImport={async (file) => {
            try {
              const next = normalize(JSON.parse(await file.text()));
              if (!next) {
                setError('That file is not an Ordinance Seven save.');
                return;
              }
              setState(next);
              setError('');
            } catch {
              setError('Could not read that file.');
            }
          }}
          onNewGame={() => {
            if (window.confirm('Replace this life with a new one?')) start(state.playerName);
          }}
        />
      )}
      {mode === 'work' && (
        <Work
          state={state}
          onBack={() => commit(go(state, 'home'))}
          onShift={(track, slot, variant) => commit(takeShift(state, track, slot, variant))}
          onGrant={() => commit(takeGrant(state))}
        />
      )}
      {mode === 'visit' && (
        <Visit
          state={state}
          onBack={() => commit(go(state, 'home'))}
          onTalk={(id) => commit(openTalk(state, id))}
          onCare={(id) => commit(openCare(state, id))}
          onIntimacy={(id) => commit(openIntimacy(state, id))}
          onEvent={(id) => commit(openEvent(state, id))}
          onDate={(id, dateId) => commit(openDate(state, id, dateId))}
          onFeed={(id) => commit(go(state, 'supplies', id))}
          onAsk={(id) => commit(askOut(state, id))}
          onGesture={(id, gestureId) => commit(openGesture(state, id, gestureId))}
          onDating={(id) => commit(proposeDating(state, id))}
          onPartner={(id) => commit(proposePartner(state, id))}
          onBreak={(id) => commit(breakUp(state, id))}
          onGift={(id) => commit(giveGift(state, id))}
          onWardrobe={(id) => commit(go({ ...state, ui: { ...state.ui, womanId: id } }, 'wardrobe', id))}
          onLook={(id) => commit(openLook(state, id))}
          onMoveIn={(id) => commit(openMoveIn(state, id))}
        />
      )}
      {mode === 'wardrobe' && (
        <Wardrobe
          state={state}
          onBack={() => commit(go(state, state.ui.womanId ? 'visit' : 'clinic', state.ui.womanId))}
          onBuy={(womanId, garmentId) => commit(buyGarment(state, womanId, garmentId))}
          onEquip={(womanId, garmentId) => commit(equipGarment(state, womanId, garmentId))}
          onCommission={(womanId) => commit(commissionGarment(state, womanId))}
        />
      )}
      {mode === 'scene' && (
        <Scene
          state={state}
          onChoose={(index) => commit(chooseScene(state, index))}
          onFinish={() => commit(finishScene(state))}
        />
      )}
      {mode === 'queue' && (
        <Queue
          state={state}
          onContinue={() => commit(advanceQueue(state))}
          onChoose={(index) => commit(resolveQueueChoice(state, index))}
        />
      )}
      {mode === 'rites' && (
        <Rites
          state={state}
          onBack={() => commit(go(state, 'home'))}
          onCast={(riteId, womanId) => commit(castRite(state, riteId, womanId))}
        />
      )}
      {mode === 'clinic' && (
        <Clinic
          state={state}
          onBuy={(id) => commit(buyItem(state, id))}
          onTour={() => commit(activateBadge(state))}
          onEnroll={(id) => commit(enroll(state, id))}
          onCancel={(id) => commit(cancelProgram(state, id))}
          onTech={(id) => commit(buyTech(state, id))}
          onDeep={(id) => commit(openDeepPersistence(state, id))}
          onWardrobe={() => commit(go(state, 'wardrobe'))}
        />
      )}
      {mode === 'supplies' && <Inventory state={state} onUse={(womanId, itemId) => commit(useItem(state, womanId, itemId))} />}
      {mode === 'phone' && <Phone state={state} onReply={(id, kind) => commit(replyToText(state, id, kind))} />}
      {mode === 'household' && <Household state={state} />}
      {mode === 'status' && <Status state={state} />}
    </div>
  );
}
