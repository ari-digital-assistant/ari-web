import { readFileSync } from 'node:fs';
import { describe, it, expect, beforeAll } from 'vitest';
import { execSync } from 'node:child_process';

let html;
beforeAll(() => {
  execSync('npm run build --workspace site', { cwd: new URL('../../', import.meta.url) });
  html = readFileSync(new URL('../dist/index.html', import.meta.url), 'utf8');
}, 120000);

describe('get ari section', () => {
  it('has the section anchor and says Ari is out', () => {
    expect(html).toContain('id="get"');
    expect(html).toContain('Out now on Android.');
  });
  it('links no store Ari is not in', () => {
    expect(html).not.toMatch(/apps\.apple\.com/i);
  });
  it('leads with Google Play, matching the hero, and offers the other ways in', () => {
    // Scoped to the card, because the hero further up the same page has its
    // own primary button and would satisfy a document-wide match.
    const card = html.slice(html.indexOf('id="get"'));
    expect(card).toMatch(/class="btn btn-primary"[^>]*href="https:\/\/play\.google\.com\/store\/apps\/details\?id=dev\.heyari\.ari"/);
    expect(card).toMatch(/class="btn btn-ghost"[^>]*href="https:\/\/f-droid\.org\/packages\/dev\.heyari\.ari\/"/);
    expect(card).toMatch(/class="btn btn-ghost"[^>]*href="https:\/\/github\.com/);
    expect(card).toContain('href="https://github.com/ari-digital-assistant/ari-android/releases/latest"');
    expect(card).toContain('href="/tester"');
  });
});
