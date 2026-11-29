const { chromium } = require('playwright');
const assert = require('assert');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto('http://localhost:8080');

  // Start screen visible
  await page.waitForSelector('#start-screen');
  const title = await page.textContent('h1');
  assert(title.includes('whose line'), 'Title should contain "whose line"');

  // Start game
  await page.click('#start-screen .btn');
  await page.waitForSelector('#game-screen:not(.hidden)');

  // Quote is displayed
  const quoteText = await page.textContent('#quote-text');
  assert(quoteText.length > 5, 'Quote should be displayed');

  // Make a guess
  await page.click('#btn-human');
  const reveal = await page.textContent('#reveal');
  assert(reveal.includes('Correct') || reveal.includes('Wrong'), 'Reveal should show result');

  // Buttons should be disabled after guess
  const disabled = await page.$eval('#btn-human', el => el.disabled);
  assert(disabled, 'Buttons should be disabled after guess');

  // Wait for auto-advance and play through
  for (let i = 0; i < 14; i++) {
    await page.waitForTimeout(2200);
    try {
      await page.click('#btn-ai', { timeout: 1000 });
    } catch {
      await page.click('#btn-human', { timeout: 1000 });
    }
    await page.waitForTimeout(300);
  }

  // Wait for summary
  await page.waitForTimeout(2500);
  await page.waitForSelector('#summary-screen:not(.hidden)', { timeout: 5000 });
  const summaryText = await page.textContent('#summary-screen');
  assert(summaryText.includes('%'), 'Summary should show accuracy percentage');

  // Play again
  await page.click('text=Play Again');
  await page.waitForSelector('#game-screen:not(.hidden)');
  const newQuote = await page.textContent('#quote-text');
  assert(newQuote.length > 5, 'New game should show a quote');

  await browser.close();
  console.log('All tests passed');
})();
