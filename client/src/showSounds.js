import { useEffect, useRef } from 'react';
import { play, setLevel, startBed, stopBed, rushBed } from './sound';
import { socket } from './socket';

// Turns what happens in the game into sounds on the TV.
const TIMED = { answer: 5, steal: 5, rescue: 5, vote: 5, huddle: 10 };
const BED_FOR = { answer: 'answer', steal: 'answer', rescue: 'answer', vote: 'vote', huddle: 'huddle', faceoff: 'faceoff' };

const snapshot = (v) => ({
  phase: v.phase, round: v.round, cur: v.cur?.id || null, practice: !!v.practice,
  players: v.teams.reduce((n, t) => n + t.members.length, 0),
  locked: v.cur?.vote ? v.cur.vote.lockedCount.A + v.cur.vote.lockedCount.B : 0,
  rescued: v.cur?.duel ? Number(v.cur.duel.rescueLocked.A) + Number(v.cur.duel.rescueLocked.B) : 0,
  spin: v.cur?.deckSpin?.id || null,
  hits: v.cur?.fo ? Object.values(v.cur.fo.counts).reduce((a, b) => a + b, 0) : 0,
  passing: !!v.cur?.fo?.passing,
});

function phaseSound(v, was, wheelMs, deckMs) {
  const p = v.phase;
  const r = v.result;
  const game = v.cur?.game;
  if (p === 'roundIntro') return play(v.round === 1 ? 'showOpen' : 'round');
  if (p === 'vote') return play('voteOpen');
  if (p === 'preSpin') return play(v.cur?.vote ? 'swell' : 'stepUp');
  if (p === 'spin') return play('wheels', wheelMs[0], wheelMs[1]);
  if (p === 'deck') return play('slot', deckMs);
  if (p === 'read') return play('question');
  if (p === 'buzz') return play('open');
  if (p === 'answer') return play('buzzIn');
  if (p === 'steal') { play('wrong'); return play('steal'); }
  if (p === 'rescue') { play(was === 'buzz' ? 'skip' : 'wrong'); return play('rescue'); }
  if (p === 'reveal') {
    if (r?.kind === 'duel' || (r?.winner && r?.crown)) {
      play('correct');
      if (r.crown === 'take' || r.crown === 'new') play('crown');
      else if (r.lines?.some((l) => l.pts > 100)) play('bonus');
      return undefined;
    }
    return play(r?.lines?.some((l) => l.pts > 0) ? 'rescued' : 'womp');
  }
  if (p === 'huddle') return play('huddleGo');
  if (p === 'huddleReview') return play('horn');
  if (p === 'huddleReveal') return play('board', r?.board?.length || 12);
  if (p === 'faceoff') return play('go');
  if (p === 'result') {
    if (game === 'faceoff' && r?.kind === 'faceoff') { play('horn'); return play('matchWin'); }
    return play(r?.kind === 'skip' ? 'skip' : 'correct');
  }
  if (p === 'standings') return play('scores');
  if (p === 'finale') return play('finale');
  return undefined;
}

export function useShowSounds(view, now, on, wheelMs, deckMs) {
  const prev = useRef(null);
  const lastSec = useRef('');
  const level = view?.settings?.sound ?? 2;

  useEffect(() => { setLevel(on ? level : 0); }, [on, level]);

  // things that happen
  useEffect(() => {
    if (!view || !on) return;
    const s = snapshot(view);
    const was = prev.current;
    prev.current = s;
    const bed = BED_FOR[s.phase];
    if (was && (was.phase !== s.phase || was.cur !== s.cur || was.round !== s.round || (s.phase === 'deck' && was.spin !== s.spin))) {
      phaseSound(view, was.phase, wheelMs, deckMs);
    } else if (was) {
      if (s.phase === 'lobby' && s.players > was.players) play('join');
      if (s.phase === 'vote' && s.locked > was.locked) play('pop');
      if (s.phase === 'rescue' && s.rescued > was.rescued) play('pop');
      if (s.phase === 'faceoff' && s.hits > was.hits) play('hit');
      if (s.phase === 'faceoff' && s.passing && !was.passing) play('pass');
    }
    if (bed && level === 2) startBed(bed); else stopBed();
    if (!was || was.phase !== s.phase) rushBed(1);
  }, [view, on, level]); // eslint-disable-line react-hooks/exhaustive-deps

  // clocks running down
  useEffect(() => {
    if (!view || !on) return;
    const p = view.phase;
    let left = null;
    let from = 0;
    if (TIMED[p] && view.deadline) { left = (view.deadline - now) / 1000; from = TIMED[p]; }
    if (p === 'foReady' && view.deadline) { left = (view.deadline - now) / 1000; from = 3; }
    if (p === 'faceoff' && view.cur?.fo) {
      const f = view.cur.fo;
      left = (f.clocks[f.active] - Math.max(0, now - view.serverNow) * (f.speed || 1)) / 1000;
      from = 5;
      rushBed(left <= 5 ? 1.45 : left <= 10 ? 1.2 : 1);
    }
    if (left === null) return;
    if (p === 'huddle') rushBed(left <= 10 ? 1.3 : 1);
    const sec = Math.ceil(left);
    const key = `${p}:${view.cur?.id}:${view.cur?.fo?.active || ''}:${sec}`;
    if (key === lastSec.current) return;
    lastSec.current = key;
    if (sec >= 1 && sec <= from) play(p === 'foReady' ? 'beep' : sec <= 3 ? 'tickHot' : 'tick');
    if (sec === 0 && (p === 'answer' || p === 'steal')) play('horn'); // the host still makes the call
  }, [now, view, on]);

  // the host's "Test the TV sound" button
  useEffect(() => {
    if (!on) return undefined;
    const test = () => { play('join'); setTimeout(() => play('correct'), 350); };
    socket.on('sound:test', test);
    return () => { socket.off('sound:test', test); stopBed(0.1); };
  }, [on]);
}
