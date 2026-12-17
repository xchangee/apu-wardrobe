import assert from 'node:assert/strict';
import {exercise} from './harness.mjs';
import {items, slots} from '../src/wardrobe/catalog.mjs';
import {readCities} from '../src/wardrobe/city-pack.mjs';

await exercise(async ({page, open, errors}) => {
  await open();
  const ids = new Set();
  const cities = readCities();
  const categories = [...slots.map(({id, items}) => [id, items.map(x => x[0])]),
    ['city', cities.map(row => row.id)]];
  for (const [slot, expected] of categories) {
    await page.click('#closet-tab-' + slot);
    const present = await page.locator('#closet-items button[data-piece]').evaluateAll(buttons =>
      buttons.map(b => b.dataset.piece).filter(Boolean));
    assert.deepEqual([...present].sort(), [...expected].sort());
    for (let i = 0; i < present.length; i += 20) {
      const batch = present.slice(i, i + 20);
      await page.evaluate(async batch => {
        const frame = () => new Promise(done => requestAnimationFrame(done));
        for (const id of batch) {
          const button = document.querySelector('#closet-items [data-piece="' + id + '"]');
          const image = button.querySelector('img');
          image.loading = 'eager';
          await image.decode();
          if (!image.naturalWidth) throw Error('No thumbnail for ' + id);
          button.click();
          const limit = performance.now() + 90000;
          do {
            await frame();
            if (performance.now() > limit) throw Error('Timed out waiting for ' + id);
          } while (document.body.dataset.dressing);
          await frame();
          const attr = button.dataset.slot === 'body' ? 'garment' : 'accessory';
          if (id.startsWith('city') && document.body.dataset[attr] !== id) throw Error('Not fitted: ' + id);
          if (button.getAttribute('aria-pressed') !== 'true') throw Error('Not selected: ' + id);
          button.click();
          await frame();
          if (button.getAttribute('aria-pressed') !== 'false') throw Error('Still selected: ' + id);
        }
      }, batch);
      batch.forEach(id => ids.add(id));
      assert.deepEqual(errors, []);
      console.log('Tried on', ids.size, '/', items.size + cities.length);
    }
  }
  assert.equal(ids.size, items.size + cities.length);
});
