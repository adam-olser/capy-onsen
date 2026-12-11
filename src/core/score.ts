/* Wordle letter scoring.

   The subtle part is duplicates: greens claim their copies of a letter first,
   and only the leftovers can turn yellow. Guess SPEED against ERASE gives one
   E as near and the other as miss, because ERASE has two Es and one is already
   consumed. A naive "does the answer contain this letter" check gets this
   wrong and is the most common bug in Wordle clones. */
import type { Mark, KeyState } from './types.js';

export function scoreGuess(guess: string, answer: string): Mark[] {
  const res: Mark[] = new Array(guess.length).fill('miss');
  const left = new Map<string, number>();

  // pass 1: exact positions, counting what the answer has left over
  for (let i = 0; i < answer.length; i++){
    if (guess[i] === answer[i]) res[i] = 'hit';
    else left.set(answer[i], (left.get(answer[i]) || 0) + 1);
  }
  // pass 2: misplaced letters consume the remainder, left to right
  for (let i = 0; i < guess.length; i++){
    if (res[i] === 'hit') continue;
    const n = left.get(guess[i]) || 0;
    if (n > 0){ res[i] = 'near'; left.set(guess[i], n - 1); }
  }
  return res;
}

/* Keyboard keys only ever get better, never worse. */
const RANK: Record<Mark, number> = { miss: 0, near: 1, hit: 2 };
export function mergeKeyState(prev: Mark | undefined, next: Mark): Mark {
  return RANK[next] > RANK[prev ?? 'miss'] || prev == null ? next : prev;
}

/* Up to `n` random distinct letters from `answer` the keyboard doesn't already
   show as green. Fewer come back once most of the word is known. */
export function pickHint(answer: string, keyState: KeyState, n = 2): string[] {
  const pool = [...new Set(answer)].filter(ch => keyState[ch] !== 'hit');
  for (let i = pool.length - 1; i > 0; i--){
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, n);
}
