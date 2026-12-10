import assert from 'node:assert/strict';
import { activeSection, SECTION_IDS } from '../src/useSectionNavigation.js';
import { SITE_NAV_ITEMS } from '../src/siteNavigation.js';

// Scroll-spy order must mirror the centralized navbar order exactly.
assert.deepEqual(SECTION_IDS, ['home', 'about', 'skills', 'work', 'training-certifications', 'contact']);
assert.deepEqual(SECTION_IDS, SITE_NAV_ITEMS.map((item) => item.sectionId));

// Exercise both navbar sizes, crossing the same line slowly and skipping sections.
for (const height of [64, 80]) {
  const line = height + 12;
  const starts = [0, 800, 1600, 2400, 3200, 4000];
  const at = (scroll, bottom = false) => activeSection(
    SECTION_IDS.map((id, i) => ({ id, top: starts[i] - scroll })), line, bottom,
  );
  assert.equal(at(0), 'home');
  for (let i = 1; i < starts.length; i++) {
    assert.equal(at(starts[i] - line - 1), SECTION_IDS[i - 1]);
    assert.equal(at(starts[i] - line), SECTION_IDS[i]);
    assert.equal(at(starts[i] - line + 1), SECTION_IDS[i]);
    assert.equal(at(starts[i] - line - 1), SECTION_IDS[i - 1]);
  }
  assert.equal(at(1700), 'skills');
  assert.equal(at(3300), 'training-certifications');
  assert.equal(at(900), 'about');
  assert.equal(at(0), 'home');
  assert.equal(at(3300, true), 'contact');
}

console.log('Navigation checks passed: activation boundaries in both directions, fast skips, and bottom section.');
