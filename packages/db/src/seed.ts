/**
 * Seed script: comprehensive guitar chord library
 * Run: pnpm db:seed
 */
import { db } from './client';
import { chords } from './schema';

type Finger = { string: number; fret: number; finger: number; note: string };
type Chord = {
  name: string; root: string; type: string; position: string;
  cagedShape?: string; fretMin: number; difficulty: number;
  fingers: Finger[]; barreString?: number; barreFret?: number;
};

// Helper: E-shape barre major (root on string 6)
function eBarreMaj(name: string, root: string, fret: number, notes: string[], diff = 4): Chord {
  return {
    name, root, type: 'major', position: `barre-${fret}${fret===1?'st':fret===2?'nd':fret===3?'rd':'th'}-fret`,
    cagedShape: 'E', fretMin: fret, difficulty: diff,
    fingers: [
      { string: 6, fret, finger: 1, note: notes[0] },
      { string: 5, fret: fret + 2, finger: 3, note: notes[1] },
      { string: 4, fret: fret + 2, finger: 4, note: notes[2] },
      { string: 3, fret: fret + 1, finger: 2, note: notes[3] },
      { string: 2, fret, finger: 1, note: notes[4] },
      { string: 1, fret, finger: 1, note: notes[5] },
    ],
    barreString: 6, barreFret: fret,
  };
}

// Helper: E-shape barre minor (root on string 6)
function eBarreMin(name: string, root: string, fret: number, notes: string[], diff = 4): Chord {
  return {
    name, root, type: 'minor', position: `barre-${fret}${fret===1?'st':fret===2?'nd':fret===3?'rd':'th'}-fret`,
    cagedShape: 'E', fretMin: fret, difficulty: diff,
    fingers: [
      { string: 6, fret, finger: 1, note: notes[0] },
      { string: 5, fret: fret + 2, finger: 3, note: notes[1] },
      { string: 4, fret: fret + 2, finger: 4, note: notes[2] },
      { string: 3, fret, finger: 1, note: notes[3] },
      { string: 2, fret, finger: 1, note: notes[4] },
      { string: 1, fret, finger: 1, note: notes[5] },
    ],
    barreString: 6, barreFret: fret,
  };
}

// Helper: A-shape barre major (root on string 5)
function aBarreMaj(name: string, root: string, fret: number, notes: string[], diff = 3): Chord {
  return {
    name, root, type: 'major', position: `barre-${fret}${fret===1?'st':fret===2?'nd':fret===3?'rd':'th'}-fret`,
    cagedShape: 'A', fretMin: fret, difficulty: diff,
    fingers: [
      { string: 6, fret: -1, finger: 0, note: 'x' },
      { string: 5, fret, finger: 1, note: notes[0] },
      { string: 4, fret: fret + 2, finger: 3, note: notes[1] },
      { string: 3, fret: fret + 2, finger: 4, note: notes[2] },
      { string: 2, fret: fret + 2, finger: 4, note: notes[3] },
      { string: 1, fret, finger: 1, note: notes[4] },
    ],
    barreString: 5, barreFret: fret,
  };
}

// Helper: A-shape barre minor (root on string 5)
function aBarreMin(name: string, root: string, fret: number, notes: string[], diff = 3): Chord {
  return {
    name, root, type: 'minor', position: `barre-${fret}${fret===1?'st':fret===2?'nd':fret===3?'rd':'th'}-fret`,
    cagedShape: 'A', fretMin: fret, difficulty: diff,
    fingers: [
      { string: 6, fret: -1, finger: 0, note: 'x' },
      { string: 5, fret, finger: 1, note: notes[0] },
      { string: 4, fret: fret + 2, finger: 3, note: notes[1] },
      { string: 3, fret: fret + 2, finger: 4, note: notes[2] },
      { string: 2, fret: fret + 1, finger: 2, note: notes[3] },
      { string: 1, fret, finger: 1, note: notes[4] },
    ],
    barreString: 5, barreFret: fret,
  };
}

const CHORD_SEED: Chord[] = [
  // ─── OPEN MAJOR ─────────────────────────────────────────────────────────
  { name: 'E Major', root: 'E', type: 'major', position: 'open', cagedShape: 'E', fretMin: 0, difficulty: 1,
    fingers: [{ string: 6, fret: 0, finger: 0, note: 'E' }, { string: 5, fret: 2, finger: 2, note: 'B' }, { string: 4, fret: 2, finger: 3, note: 'E' }, { string: 3, fret: 1, finger: 1, note: 'G#' }, { string: 2, fret: 0, finger: 0, note: 'B' }, { string: 1, fret: 0, finger: 0, note: 'E' }] },
  { name: 'A Major', root: 'A', type: 'major', position: 'open', cagedShape: 'A', fretMin: 0, difficulty: 1,
    fingers: [{ string: 6, fret: -1, finger: 0, note: 'x' }, { string: 5, fret: 0, finger: 0, note: 'A' }, { string: 4, fret: 2, finger: 1, note: 'E' }, { string: 3, fret: 2, finger: 2, note: 'A' }, { string: 2, fret: 2, finger: 3, note: 'C#' }, { string: 1, fret: 0, finger: 0, note: 'E' }] },
  { name: 'D Major', root: 'D', type: 'major', position: 'open', cagedShape: 'D', fretMin: 0, difficulty: 1,
    fingers: [{ string: 6, fret: -1, finger: 0, note: 'x' }, { string: 5, fret: -1, finger: 0, note: 'x' }, { string: 4, fret: 0, finger: 0, note: 'D' }, { string: 3, fret: 2, finger: 1, note: 'A' }, { string: 2, fret: 3, finger: 3, note: 'D' }, { string: 1, fret: 2, finger: 2, note: 'F#' }] },
  { name: 'G Major', root: 'G', type: 'major', position: 'open', cagedShape: 'G', fretMin: 0, difficulty: 2,
    fingers: [{ string: 6, fret: 3, finger: 2, note: 'G' }, { string: 5, fret: 2, finger: 1, note: 'B' }, { string: 4, fret: 0, finger: 0, note: 'D' }, { string: 3, fret: 0, finger: 0, note: 'G' }, { string: 2, fret: 0, finger: 0, note: 'B' }, { string: 1, fret: 3, finger: 4, note: 'G' }] },
  { name: 'C Major', root: 'C', type: 'major', position: 'open', cagedShape: 'C', fretMin: 0, difficulty: 2,
    fingers: [{ string: 6, fret: -1, finger: 0, note: 'x' }, { string: 5, fret: 3, finger: 3, note: 'C' }, { string: 4, fret: 2, finger: 2, note: 'E' }, { string: 3, fret: 0, finger: 0, note: 'G' }, { string: 2, fret: 1, finger: 1, note: 'C' }, { string: 1, fret: 0, finger: 0, note: 'E' }] },

  // ─── OPEN MINOR ─────────────────────────────────────────────────────────
  { name: 'E Minor', root: 'E', type: 'minor', position: 'open', cagedShape: 'E', fretMin: 0, difficulty: 1,
    fingers: [{ string: 6, fret: 0, finger: 0, note: 'E' }, { string: 5, fret: 2, finger: 2, note: 'B' }, { string: 4, fret: 2, finger: 3, note: 'E' }, { string: 3, fret: 0, finger: 0, note: 'G' }, { string: 2, fret: 0, finger: 0, note: 'B' }, { string: 1, fret: 0, finger: 0, note: 'E' }] },
  { name: 'A Minor', root: 'A', type: 'minor', position: 'open', cagedShape: 'A', fretMin: 0, difficulty: 1,
    fingers: [{ string: 6, fret: -1, finger: 0, note: 'x' }, { string: 5, fret: 0, finger: 0, note: 'A' }, { string: 4, fret: 2, finger: 2, note: 'E' }, { string: 3, fret: 2, finger: 3, note: 'A' }, { string: 2, fret: 1, finger: 1, note: 'C' }, { string: 1, fret: 0, finger: 0, note: 'E' }] },
  { name: 'D Minor', root: 'D', type: 'minor', position: 'open', cagedShape: 'D', fretMin: 0, difficulty: 1,
    fingers: [{ string: 6, fret: -1, finger: 0, note: 'x' }, { string: 5, fret: -1, finger: 0, note: 'x' }, { string: 4, fret: 0, finger: 0, note: 'D' }, { string: 3, fret: 2, finger: 2, note: 'A' }, { string: 2, fret: 3, finger: 3, note: 'D' }, { string: 1, fret: 1, finger: 1, note: 'F' }] },

  // ─── BARRE MAJOR ─────────────────────────────────────────────────────────
  { name: 'F Major', root: 'F', type: 'major', position: 'barre-1st-fret', cagedShape: 'E', fretMin: 1, difficulty: 4,
    fingers: [{ string: 6, fret: 1, finger: 1, note: 'F' }, { string: 5, fret: 3, finger: 3, note: 'C' }, { string: 4, fret: 3, finger: 4, note: 'F' }, { string: 3, fret: 2, finger: 2, note: 'A' }, { string: 2, fret: 1, finger: 1, note: 'C' }, { string: 1, fret: 1, finger: 1, note: 'F' }], barreString: 6, barreFret: 1 },
  eBarreMaj('F# Major', 'F#', 2, ['F#', 'C#', 'F#', 'A#', 'C#', 'F#']),
  eBarreMaj('Ab Major', 'Ab', 4, ['Ab', 'Eb', 'Ab', 'C', 'Eb', 'Ab']),
  eBarreMaj('Bb Major', 'Bb', 6, ['Bb', 'F', 'Bb', 'D', 'F', 'Bb'], 4),
  eBarreMaj('B Major', 'B', 7, ['B', 'F#', 'B', 'Eb', 'F#', 'B'], 4),
  aBarreMaj('Bb Major', 'Bb', 1, ['Bb', 'F', 'Bb', 'D', 'F']),
  aBarreMaj('B Major', 'B', 2, ['B', 'F#', 'B', 'Eb', 'F#']),
  aBarreMaj('C Major', 'C', 3, ['C', 'G', 'C', 'E', 'G']),
  aBarreMaj('C# Major', 'C#', 4, ['C#', 'Ab', 'C#', 'F', 'Ab']),
  aBarreMaj('Eb Major', 'Eb', 6, ['Eb', 'Bb', 'Eb', 'G', 'Bb']),

  // ─── BARRE MINOR ─────────────────────────────────────────────────────────
  { name: 'B Minor', root: 'B', type: 'minor', position: 'barre-2nd-fret', cagedShape: 'A', fretMin: 2, difficulty: 3,
    fingers: [{ string: 6, fret: -1, finger: 0, note: 'x' }, { string: 5, fret: 2, finger: 1, note: 'B' }, { string: 4, fret: 4, finger: 3, note: 'F#' }, { string: 3, fret: 4, finger: 4, note: 'B' }, { string: 2, fret: 3, finger: 2, note: 'D' }, { string: 1, fret: 2, finger: 1, note: 'B' }], barreString: 5, barreFret: 2 },
  eBarreMin('F Minor', 'F', 1, ['F', 'C', 'F', 'F', 'C', 'F']),
  eBarreMin('F# Minor', 'F#', 2, ['F#', 'C#', 'F#', 'F#', 'C#', 'F#']),
  eBarreMin('G Minor', 'G', 3, ['G', 'D', 'G', 'G', 'D', 'G']),
  eBarreMin('G# Minor', 'G#', 4, ['G#', 'Eb', 'G#', 'G#', 'Eb', 'G#']),
  eBarreMin('Bb Minor', 'Bb', 6, ['Bb', 'F', 'Bb', 'Bb', 'F', 'Bb']),
  aBarreMin('Bb Minor', 'Bb', 1, ['Bb', 'F', 'Bb', 'Db', 'Bb']),
  aBarreMin('C Minor', 'C', 3, ['C', 'G', 'C', 'Eb', 'C']),
  aBarreMin('C# Minor', 'C#', 4, ['C#', 'Ab', 'C#', 'E', 'C#']),
  aBarreMin('Eb Minor', 'Eb', 6, ['Eb', 'Bb', 'Eb', 'F#', 'Eb']),

  // ─── DOMINANT 7ths ───────────────────────────────────────────────────────
  { name: 'E7', root: 'E', type: '7', position: 'open', fretMin: 0, difficulty: 1,
    fingers: [{ string: 6, fret: 0, finger: 0, note: 'E' }, { string: 5, fret: 2, finger: 2, note: 'B' }, { string: 4, fret: 0, finger: 0, note: 'E' }, { string: 3, fret: 1, finger: 1, note: 'G#' }, { string: 2, fret: 0, finger: 0, note: 'B' }, { string: 1, fret: 0, finger: 0, note: 'E' }] },
  { name: 'A7', root: 'A', type: '7', position: 'open', fretMin: 0, difficulty: 2,
    fingers: [{ string: 6, fret: -1, finger: 0, note: 'x' }, { string: 5, fret: 0, finger: 0, note: 'A' }, { string: 4, fret: 2, finger: 2, note: 'E' }, { string: 3, fret: 0, finger: 0, note: 'G' }, { string: 2, fret: 2, finger: 3, note: 'C#' }, { string: 1, fret: 0, finger: 0, note: 'E' }] },
  { name: 'D7', root: 'D', type: '7', position: 'open', fretMin: 0, difficulty: 2,
    fingers: [{ string: 6, fret: -1, finger: 0, note: 'x' }, { string: 5, fret: -1, finger: 0, note: 'x' }, { string: 4, fret: 0, finger: 0, note: 'D' }, { string: 3, fret: 2, finger: 2, note: 'A' }, { string: 2, fret: 1, finger: 1, note: 'C' }, { string: 1, fret: 2, finger: 3, note: 'F#' }] },
  { name: 'G7', root: 'G', type: '7', position: 'open', fretMin: 0, difficulty: 2,
    fingers: [{ string: 6, fret: 3, finger: 3, note: 'G' }, { string: 5, fret: 2, finger: 2, note: 'B' }, { string: 4, fret: 0, finger: 0, note: 'D' }, { string: 3, fret: 0, finger: 0, note: 'G' }, { string: 2, fret: 0, finger: 0, note: 'B' }, { string: 1, fret: 1, finger: 1, note: 'F' }] },
  { name: 'C7', root: 'C', type: '7', position: 'open', fretMin: 0, difficulty: 2,
    fingers: [{ string: 6, fret: -1, finger: 0, note: 'x' }, { string: 5, fret: 3, finger: 3, note: 'C' }, { string: 4, fret: 2, finger: 2, note: 'E' }, { string: 3, fret: 3, finger: 4, note: 'Bb' }, { string: 2, fret: 1, finger: 1, note: 'C' }, { string: 1, fret: 0, finger: 0, note: 'E' }] },
  { name: 'B7', root: 'B', type: '7', position: 'open', fretMin: 0, difficulty: 3,
    fingers: [{ string: 6, fret: -1, finger: 0, note: 'x' }, { string: 5, fret: 2, finger: 1, note: 'B' }, { string: 4, fret: 1, finger: 0, note: 'Eb' }, { string: 3, fret: 2, finger: 2, note: 'F#' }, { string: 2, fret: 0, finger: 0, note: 'B' }, { string: 1, fret: 2, finger: 3, note: 'Eb' }] },
  { name: 'F7', root: 'F', type: '7', position: 'barre-1st-fret', cagedShape: 'E', fretMin: 1, difficulty: 4,
    fingers: [{ string: 6, fret: 1, finger: 1, note: 'F' }, { string: 5, fret: 3, finger: 3, note: 'C' }, { string: 4, fret: 1, finger: 1, note: 'F' }, { string: 3, fret: 2, finger: 2, note: 'A' }, { string: 2, fret: 1, finger: 1, note: 'Eb' }, { string: 1, fret: 1, finger: 1, note: 'F' }], barreString: 6, barreFret: 1 },

  // ─── MAJOR 7ths ──────────────────────────────────────────────────────────
  { name: 'Cmaj7', root: 'C', type: 'major7', position: 'open', fretMin: 0, difficulty: 2,
    fingers: [{ string: 6, fret: -1, finger: 0, note: 'x' }, { string: 5, fret: 3, finger: 3, note: 'C' }, { string: 4, fret: 2, finger: 2, note: 'E' }, { string: 3, fret: 0, finger: 0, note: 'G' }, { string: 2, fret: 0, finger: 0, note: 'B' }, { string: 1, fret: 0, finger: 0, note: 'E' }] },
  { name: 'Gmaj7', root: 'G', type: 'major7', position: 'open', fretMin: 0, difficulty: 2,
    fingers: [{ string: 6, fret: 3, finger: 3, note: 'G' }, { string: 5, fret: 2, finger: 2, note: 'B' }, { string: 4, fret: 0, finger: 0, note: 'D' }, { string: 3, fret: 0, finger: 0, note: 'G' }, { string: 2, fret: 0, finger: 0, note: 'B' }, { string: 1, fret: 2, finger: 1, note: 'F#' }] },
  { name: 'Amaj7', root: 'A', type: 'major7', position: 'open', fretMin: 0, difficulty: 2,
    fingers: [{ string: 6, fret: -1, finger: 0, note: 'x' }, { string: 5, fret: 0, finger: 0, note: 'A' }, { string: 4, fret: 2, finger: 2, note: 'E' }, { string: 3, fret: 1, finger: 1, note: 'G#' }, { string: 2, fret: 2, finger: 3, note: 'C#' }, { string: 1, fret: 0, finger: 0, note: 'E' }] },
  { name: 'Dmaj7', root: 'D', type: 'major7', position: 'open', fretMin: 0, difficulty: 2,
    fingers: [{ string: 6, fret: -1, finger: 0, note: 'x' }, { string: 5, fret: -1, finger: 0, note: 'x' }, { string: 4, fret: 0, finger: 0, note: 'D' }, { string: 3, fret: 2, finger: 2, note: 'A' }, { string: 2, fret: 2, finger: 3, note: 'D' }, { string: 1, fret: 2, finger: 1, note: 'F#' }] },
  { name: 'Emaj7', root: 'E', type: 'major7', position: 'open', fretMin: 0, difficulty: 2,
    fingers: [{ string: 6, fret: 0, finger: 0, note: 'E' }, { string: 5, fret: 2, finger: 2, note: 'B' }, { string: 4, fret: 1, finger: 1, note: 'Eb' }, { string: 3, fret: 1, finger: 1, note: 'G#' }, { string: 2, fret: 0, finger: 0, note: 'B' }, { string: 1, fret: 0, finger: 0, note: 'E' }] },
  { name: 'Fmaj7', root: 'F', type: 'major7', position: 'open', fretMin: 0, difficulty: 2,
    fingers: [{ string: 6, fret: -1, finger: 0, note: 'x' }, { string: 5, fret: -1, finger: 0, note: 'x' }, { string: 4, fret: 3, finger: 3, note: 'F' }, { string: 3, fret: 2, finger: 2, note: 'A' }, { string: 2, fret: 1, finger: 1, note: 'C' }, { string: 1, fret: 0, finger: 0, note: 'E' }] },

  // ─── MINOR 7ths ──────────────────────────────────────────────────────────
  { name: 'Em7', root: 'E', type: 'minor7', position: 'open', fretMin: 0, difficulty: 1,
    fingers: [{ string: 6, fret: 0, finger: 0, note: 'E' }, { string: 5, fret: 2, finger: 2, note: 'B' }, { string: 4, fret: 0, finger: 0, note: 'E' }, { string: 3, fret: 0, finger: 0, note: 'G' }, { string: 2, fret: 0, finger: 0, note: 'B' }, { string: 1, fret: 0, finger: 0, note: 'E' }] },
  { name: 'Am7', root: 'A', type: 'minor7', position: 'open', fretMin: 0, difficulty: 1,
    fingers: [{ string: 6, fret: -1, finger: 0, note: 'x' }, { string: 5, fret: 0, finger: 0, note: 'A' }, { string: 4, fret: 2, finger: 2, note: 'E' }, { string: 3, fret: 0, finger: 0, note: 'G' }, { string: 2, fret: 1, finger: 1, note: 'C' }, { string: 1, fret: 0, finger: 0, note: 'E' }] },
  { name: 'Dm7', root: 'D', type: 'minor7', position: 'open', fretMin: 0, difficulty: 2,
    fingers: [{ string: 6, fret: -1, finger: 0, note: 'x' }, { string: 5, fret: -1, finger: 0, note: 'x' }, { string: 4, fret: 0, finger: 0, note: 'D' }, { string: 3, fret: 2, finger: 2, note: 'A' }, { string: 2, fret: 1, finger: 1, note: 'C' }, { string: 1, fret: 1, finger: 0, note: 'F' }] },
  { name: 'Bm7', root: 'B', type: 'minor7', position: 'barre-2nd-fret', cagedShape: 'A', fretMin: 2, difficulty: 3,
    fingers: [{ string: 6, fret: -1, finger: 0, note: 'x' }, { string: 5, fret: 2, finger: 1, note: 'B' }, { string: 4, fret: 4, finger: 3, note: 'F#' }, { string: 3, fret: 2, finger: 1, note: 'B' }, { string: 2, fret: 3, finger: 2, note: 'D' }, { string: 1, fret: 2, finger: 1, note: 'A' }], barreString: 5, barreFret: 2 },
  { name: 'F#m7', root: 'F#', type: 'minor7', position: 'barre-2nd-fret', cagedShape: 'E', fretMin: 2, difficulty: 3,
    fingers: [{ string: 6, fret: 2, finger: 1, note: 'F#' }, { string: 5, fret: 4, finger: 3, note: 'C#' }, { string: 4, fret: 2, finger: 1, note: 'F#' }, { string: 3, fret: 2, finger: 1, note: 'A' }, { string: 2, fret: 2, finger: 1, note: 'E' }, { string: 1, fret: 2, finger: 1, note: 'F#' }], barreString: 6, barreFret: 2 },
  { name: 'Gm7', root: 'G', type: 'minor7', position: 'barre-3rd-fret', cagedShape: 'E', fretMin: 3, difficulty: 3,
    fingers: [{ string: 6, fret: 3, finger: 1, note: 'G' }, { string: 5, fret: 5, finger: 3, note: 'D' }, { string: 4, fret: 3, finger: 1, note: 'G' }, { string: 3, fret: 3, finger: 1, note: 'Bb' }, { string: 2, fret: 3, finger: 1, note: 'F' }, { string: 1, fret: 3, finger: 1, note: 'G' }], barreString: 6, barreFret: 3 },
  { name: 'Cm7', root: 'C', type: 'minor7', position: 'barre-3rd-fret', cagedShape: 'A', fretMin: 3, difficulty: 3,
    fingers: [{ string: 6, fret: -1, finger: 0, note: 'x' }, { string: 5, fret: 3, finger: 1, note: 'C' }, { string: 4, fret: 5, finger: 3, note: 'G' }, { string: 3, fret: 3, finger: 1, note: 'C' }, { string: 2, fret: 4, finger: 2, note: 'Eb' }, { string: 1, fret: 3, finger: 1, note: 'C' }], barreString: 5, barreFret: 3 },

  // ─── SUS CHORDS ──────────────────────────────────────────────────────────
  { name: 'Asus2', root: 'A', type: 'sus2', position: 'open', fretMin: 0, difficulty: 1,
    fingers: [{ string: 6, fret: -1, finger: 0, note: 'x' }, { string: 5, fret: 0, finger: 0, note: 'A' }, { string: 4, fret: 2, finger: 1, note: 'E' }, { string: 3, fret: 2, finger: 2, note: 'A' }, { string: 2, fret: 0, finger: 0, note: 'B' }, { string: 1, fret: 0, finger: 0, note: 'E' }] },
  { name: 'Asus4', root: 'A', type: 'sus4', position: 'open', fretMin: 0, difficulty: 1,
    fingers: [{ string: 6, fret: -1, finger: 0, note: 'x' }, { string: 5, fret: 0, finger: 0, note: 'A' }, { string: 4, fret: 2, finger: 1, note: 'E' }, { string: 3, fret: 2, finger: 2, note: 'A' }, { string: 2, fret: 3, finger: 3, note: 'D' }, { string: 1, fret: 0, finger: 0, note: 'E' }] },
  { name: 'Dsus2', root: 'D', type: 'sus2', position: 'open', fretMin: 0, difficulty: 1,
    fingers: [{ string: 6, fret: -1, finger: 0, note: 'x' }, { string: 5, fret: -1, finger: 0, note: 'x' }, { string: 4, fret: 0, finger: 0, note: 'D' }, { string: 3, fret: 2, finger: 2, note: 'A' }, { string: 2, fret: 3, finger: 3, note: 'D' }, { string: 1, fret: 0, finger: 0, note: 'E' }] },
  { name: 'Dsus4', root: 'D', type: 'sus4', position: 'open', fretMin: 0, difficulty: 1,
    fingers: [{ string: 6, fret: -1, finger: 0, note: 'x' }, { string: 5, fret: -1, finger: 0, note: 'x' }, { string: 4, fret: 0, finger: 0, note: 'D' }, { string: 3, fret: 2, finger: 2, note: 'A' }, { string: 2, fret: 3, finger: 3, note: 'D' }, { string: 1, fret: 3, finger: 4, note: 'G' }] },
  { name: 'Esus4', root: 'E', type: 'sus4', position: 'open', fretMin: 0, difficulty: 1,
    fingers: [{ string: 6, fret: 0, finger: 0, note: 'E' }, { string: 5, fret: 2, finger: 2, note: 'B' }, { string: 4, fret: 2, finger: 3, note: 'E' }, { string: 3, fret: 2, finger: 4, note: 'A' }, { string: 2, fret: 0, finger: 0, note: 'B' }, { string: 1, fret: 0, finger: 0, note: 'E' }] },
  { name: 'Gsus4', root: 'G', type: 'sus4', position: 'open', fretMin: 0, difficulty: 2,
    fingers: [{ string: 6, fret: 3, finger: 2, note: 'G' }, { string: 5, fret: 3, finger: 3, note: 'C' }, { string: 4, fret: 0, finger: 0, note: 'D' }, { string: 3, fret: 0, finger: 0, note: 'G' }, { string: 2, fret: 1, finger: 1, note: 'C' }, { string: 1, fret: 3, finger: 4, note: 'G' }] },
  { name: 'Cadd9', root: 'C', type: 'add9', position: 'open', fretMin: 0, difficulty: 2,
    fingers: [{ string: 6, fret: -1, finger: 0, note: 'x' }, { string: 5, fret: 3, finger: 3, note: 'C' }, { string: 4, fret: 2, finger: 2, note: 'E' }, { string: 3, fret: 0, finger: 0, note: 'G' }, { string: 2, fret: 3, finger: 4, note: 'D' }, { string: 1, fret: 0, finger: 0, note: 'E' }] },
  { name: 'Gadd9', root: 'G', type: 'add9', position: 'open', fretMin: 0, difficulty: 2,
    fingers: [{ string: 6, fret: 3, finger: 2, note: 'G' }, { string: 5, fret: 2, finger: 1, note: 'B' }, { string: 4, fret: 0, finger: 0, note: 'D' }, { string: 3, fret: 2, finger: 3, note: 'A' }, { string: 2, fret: 3, finger: 4, note: 'D' }, { string: 1, fret: 3, finger: 4, note: 'G' }] },

  // ─── POWER CHORDS ────────────────────────────────────────────────────────
  { name: 'E5', root: 'E', type: 'power', position: 'open', fretMin: 0, difficulty: 1,
    fingers: [{ string: 6, fret: 0, finger: 0, note: 'E' }, { string: 5, fret: 2, finger: 2, note: 'B' }, { string: 4, fret: 2, finger: 3, note: 'E' }, { string: 3, fret: -1, finger: 0, note: 'x' }, { string: 2, fret: -1, finger: 0, note: 'x' }, { string: 1, fret: -1, finger: 0, note: 'x' }] },
  { name: 'A5', root: 'A', type: 'power', position: 'open', fretMin: 0, difficulty: 1,
    fingers: [{ string: 6, fret: -1, finger: 0, note: 'x' }, { string: 5, fret: 0, finger: 0, note: 'A' }, { string: 4, fret: 2, finger: 1, note: 'E' }, { string: 3, fret: 2, finger: 2, note: 'A' }, { string: 2, fret: -1, finger: 0, note: 'x' }, { string: 1, fret: -1, finger: 0, note: 'x' }] },
  { name: 'D5', root: 'D', type: 'power', position: 'open', fretMin: 0, difficulty: 1,
    fingers: [{ string: 6, fret: -1, finger: 0, note: 'x' }, { string: 5, fret: -1, finger: 0, note: 'x' }, { string: 4, fret: 0, finger: 0, note: 'D' }, { string: 3, fret: 2, finger: 1, note: 'A' }, { string: 2, fret: 3, finger: 2, note: 'D' }, { string: 1, fret: -1, finger: 0, note: 'x' }] },
  { name: 'G5', root: 'G', type: 'power', position: 'open', fretMin: 0, difficulty: 1,
    fingers: [{ string: 6, fret: 3, finger: 1, note: 'G' }, { string: 5, fret: 5, finger: 3, note: 'D' }, { string: 4, fret: 5, finger: 4, note: 'G' }, { string: 3, fret: -1, finger: 0, note: 'x' }, { string: 2, fret: -1, finger: 0, note: 'x' }, { string: 1, fret: -1, finger: 0, note: 'x' }] },
  { name: 'F5', root: 'F', type: 'power', position: 'barre-1st-fret', fretMin: 1, difficulty: 2,
    fingers: [{ string: 6, fret: 1, finger: 1, note: 'F' }, { string: 5, fret: 3, finger: 3, note: 'C' }, { string: 4, fret: 3, finger: 4, note: 'F' }, { string: 3, fret: -1, finger: 0, note: 'x' }, { string: 2, fret: -1, finger: 0, note: 'x' }, { string: 1, fret: -1, finger: 0, note: 'x' }] },
  { name: 'B5', root: 'B', type: 'power', position: 'barre-2nd-fret', fretMin: 2, difficulty: 2,
    fingers: [{ string: 6, fret: -1, finger: 0, note: 'x' }, { string: 5, fret: 2, finger: 1, note: 'B' }, { string: 4, fret: 4, finger: 3, note: 'F#' }, { string: 3, fret: 4, finger: 4, note: 'B' }, { string: 2, fret: -1, finger: 0, note: 'x' }, { string: 1, fret: -1, finger: 0, note: 'x' }] },

  // ─── DIM & AUG ───────────────────────────────────────────────────────────
  { name: 'Bdim', root: 'B', type: 'dim', position: 'open', fretMin: 0, difficulty: 3,
    fingers: [{ string: 6, fret: -1, finger: 0, note: 'x' }, { string: 5, fret: -1, finger: 0, note: 'x' }, { string: 4, fret: 1, finger: 1, note: 'Eb' }, { string: 3, fret: 2, finger: 2, note: 'B' }, { string: 2, fret: 0, finger: 0, note: 'B' }, { string: 1, fret: 1, finger: 3, note: 'F' }] },
  { name: 'Adim', root: 'A', type: 'dim', position: 'open', fretMin: 0, difficulty: 3,
    fingers: [{ string: 6, fret: -1, finger: 0, note: 'x' }, { string: 5, fret: 0, finger: 0, note: 'A' }, { string: 4, fret: 1, finger: 1, note: 'Eb' }, { string: 3, fret: 2, finger: 2, note: 'A' }, { string: 2, fret: 1, finger: 3, note: 'C' }, { string: 1, fret: -1, finger: 0, note: 'x' }] },
  { name: 'Eaug', root: 'E', type: 'aug', position: 'open', fretMin: 0, difficulty: 3,
    fingers: [{ string: 6, fret: 0, finger: 0, note: 'E' }, { string: 5, fret: 3, finger: 3, note: 'C' }, { string: 4, fret: 2, finger: 2, note: 'E' }, { string: 3, fret: 1, finger: 1, note: 'G#' }, { string: 2, fret: -1, finger: 0, note: 'x' }, { string: 1, fret: -1, finger: 0, note: 'x' }] },
  { name: 'Caug', root: 'C', type: 'aug', position: 'open', fretMin: 0, difficulty: 3,
    fingers: [{ string: 6, fret: -1, finger: 0, note: 'x' }, { string: 5, fret: 3, finger: 3, note: 'C' }, { string: 4, fret: 2, finger: 2, note: 'E' }, { string: 3, fret: 1, finger: 1, note: 'G#' }, { string: 2, fret: 1, finger: 1, note: 'C' }, { string: 1, fret: -1, finger: 0, note: 'x' }] },
];

async function seed() {
  console.log('Seeding chord library...');
  await db.delete(chords);
  for (const chord of CHORD_SEED) {
    await db.insert(chords).values(chord as typeof chords.$inferInsert);
  }
  console.log(`Seeded ${CHORD_SEED.length} chords.`);
  process.exit(0);
}

seed().catch((err) => { console.error(err); process.exit(1); });
