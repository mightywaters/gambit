// Local storage (everything stays on the device).
const KEY = 'gambit.v1';
const DEFAULTS = {
  settings: {
    boardTheme: 'green', pieceSet: 'cburnett', sound: true, coords: true, appTheme: 'dark',
    safetyNet: true, showHanging: false, evalBar: false, pointChances: true, bigText: false, animate: true, speed: 'relaxed', splash: true, upright: true, openingCoach: true, sound: false, vibrate: false, reactFaces: true, pieceSize: 'normal', pieceColorW: null, pieceColorB: null, boardStrength: 1, customBoard: { light: '#ffd6e7', dark: '#f27aac', tex: 'bubbly' },
  },
  rating: 600, ratingHistory: [], // {t, r}
  puzzleRating: 800, puzzleRD: 250, puzzleHistory: [], // {t, r}
  games: [], // {t, result:'win'|'loss'|'draw', color, level, accuracy, blunders, mistakes, moves}
  puzzleStats: {}, // theme -> {tried, solved}
  myPuzzles: [], // from your games
  solvedIds: [],
  openingStats: {}, // id -> {practiced, perfect}
  drillStats: {}, // kind -> {tries, mates, best}
  lessonsDone: {},
  current: null, // saved game in progress
  cache: {}, // angle -> [puzzles]
};
let state;
export function load() {
  try { state = Object.assign(structuredClone(DEFAULTS), JSON.parse(localStorage.getItem(KEY) || '{}')); }
  catch (e) { state = structuredClone(DEFAULTS); }
  state.settings = Object.assign({}, DEFAULTS.settings, state.settings || {});
  return state;
}
export function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* storage full: drop cache */ state.cache = {}; try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e2) {} } }
export function S() { return state || load(); }
export function resetAll() { state = structuredClone(DEFAULTS); save(); }
