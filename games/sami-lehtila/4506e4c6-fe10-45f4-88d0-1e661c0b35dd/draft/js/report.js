// Tells the sender that a card is finished, by a row on the portal's board.
// The row carries only the card's number. It is retried until it is kept.
const PLUGIN = "https://plugins.game.bigbools.fi/leaderboard/v1/index.js";

export async function reportDone(index, isSent, markSent) {
  while (!isSent()) {
    try {
      const { submit } = await import(PLUGIN);
      const { kept } = await submit({ board: "valmiit", name: `kortti-${index + 1}`, score: 1 });
      if (kept) { markSent(); return; }
    } catch { /* offline: the next round tries again */ }
    await new Promise((r) => setTimeout(r, 20000));
  }
}
