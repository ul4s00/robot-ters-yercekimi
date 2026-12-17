// localStorage bazı tarayıcılarda (gizli mod, iframe) hata fırlatabilir; her zaman try/catch.

const BEST_KEY = 'ty-best';

export function getBest(): number {
  try {
    return Number(localStorage.getItem(BEST_KEY)) || 0;
  } catch {
    return 0;
  }
}

export function setBest(score: number): void {
  try {
    localStorage.setItem(BEST_KEY, String(score));
  } catch {
    /* yoksay */
  }
}
