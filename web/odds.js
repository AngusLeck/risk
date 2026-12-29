// Chance of each number of attacker losses in one roll, counted from every possible set of dice.
function rollOdds(attackDice, defendDice) {
  const contested = Math.min(attackDice, defendDice);
  const counts = Array(contested + 1).fill(0);
  const total = 6 ** (attackDice + defendDice);
  for (let n = 0; n < total; n++) {
    const dice = Array.from({ length: attackDice + defendDice }, (_, i) => Math.floor(n / 6 ** i) % 6);
    const attack = dice.slice(0, attackDice).sort((x, y) => y - x);
    const defend = dice.slice(attackDice).sort((x, y) => y - x);
    let losses = 0;
    for (let i = 0; i < contested; i++) if (defend[i] >= attack[i]) losses++;
    counts[losses]++;
  }
  return counts.map((count) => count / total);
}

const table = [1, 2, 3].map((attack) => [1, 2].map((defend) => rollOdds(attack, defend)));

// Fights to the end. Returns the chance of finishing with each number of surviving attackers.
export function battle(attackers, defenders) {
  const chance = Array.from({ length: attackers + 1 }, () => Array(defenders + 1).fill(0));
  chance[attackers][defenders] = 1;
  for (let a = attackers; a > 0; a--) {
    for (let d = defenders; d > 0; d--) {
      const odds = table[Math.min(a, 3) - 1][Math.min(d, 2) - 1];
      odds.forEach((p, losses) => {
        chance[a - losses][d - (odds.length - 1 - losses)] += chance[a][d] * p;
      });
    }
  }
  const survivors = chance.map((row, a) => (a === 0 ? 0 : row[0]));
  return {
    survivors,
    win: survivors.reduce((sum, p) => sum + p, 0),
    expected: survivors.reduce((sum, p, a) => sum + p * a, 0),
  };
}
