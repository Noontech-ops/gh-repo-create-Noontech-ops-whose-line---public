const Game = (() => {
  let quotes = [];
  let seen = new Set();
  let round = 0;
  let correct = 0;
  let streak = 0;
  let bestStreak = 0;
  let boundary = 0.5;
  let history = [];
  let currentQuote = null;
  let gameOver = false;

  const ROUNDS_PER_GAME = 15;
  const BOUNDARY_STEP = 0.05;
  const DIFFICULTY_WINDOW = 0.25;

  async function init() {
    const res = await fetch('quotes.json');
    quotes = await res.json();
    shuffle(quotes);
  }

  function shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
  }

  function pickQuote() {
    const candidates = quotes
      .filter((_, i) => !seen.has(i))
      .map((q, i) => {
        const origIdx = quotes.indexOf(q);
        const dist = Math.abs(q.difficulty - boundary);
        return { quote: q, idx: origIdx, dist };
      })
      .sort((a, b) => a.dist - b.dist);

    const pool = candidates.filter(c => c.dist <= DIFFICULTY_WINDOW);
    const pick = pool.length > 0
      ? pool[Math.floor(Math.random() * Math.min(pool.length, 5))]
      : candidates[0];

    if (!pick) return null;
    seen.add(pick.idx);
    return pick.quote;
  }

  function nextRound() {
    if (round >= ROUNDS_PER_GAME || seen.size >= quotes.length) {
      gameOver = true;
      return null;
    }
    currentQuote = pickQuote();
    if (!currentQuote) {
      gameOver = true;
      return null;
    }
    round++;
    return currentQuote;
  }

  function guess(isHuman) {
    const wasCorrect = currentQuote.isHuman === isHuman;
    if (wasCorrect) {
      correct++;
      streak++;
      if (streak > bestStreak) bestStreak = streak;
      boundary = Math.min(1, boundary + BOUNDARY_STEP);
    } else {
      streak = 0;
      boundary = Math.max(0, boundary - BOUNDARY_STEP);
    }
    history.push({
      quote: currentQuote,
      guessedHuman: isHuman,
      correct: wasCorrect,
      round
    });
    return { wasCorrect, source: currentQuote.source, isHuman: currentQuote.isHuman };
  }

  function stats() {
    return {
      round, correct, streak, bestStreak, boundary,
      accuracy: round > 0 ? Math.round((correct / round) * 100) : 0,
      total: ROUNDS_PER_GAME,
      isOver: gameOver,
      history
    };
  }

  function reset() {
    seen.clear();
    round = 0;
    correct = 0;
    streak = 0;
    bestStreak = 0;
    boundary = 0.5;
    history = [];
    currentQuote = null;
    gameOver = false;
    shuffle(quotes);
  }

  return { init, nextRound, guess, stats, reset };
})();
