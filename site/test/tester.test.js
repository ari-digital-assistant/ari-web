import { readFileSync, readdirSync } from 'node:fs';
import { describe, it, expect, beforeAll } from 'vitest';
import { execSync } from 'node:child_process';

let html;
let home;
// Astro inlines a small page script and bundles a larger one, and which side
// of that line this page falls on is not worth a test being brittle about.
let shipped;
beforeAll(() => {
  execSync('npm run build --workspace site', { cwd: new URL('../../', import.meta.url) });
  const dist = new URL('../dist/', import.meta.url);
  html = readFileSync(new URL('tester/index.html', dist), 'utf8');
  home = readFileSync(new URL('index.html', dist), 'utf8');
  const astro = new URL('_astro/', dist);
  const bundles = readdirSync(astro)
    .filter((f) => f.endsWith('.js'))
    .map((f) => readFileSync(new URL(f, astro), 'utf8'));
  shipped = [html, ...bundles].join('\n');
}, 180000);

describe('tester page', () => {
  it('is reachable from the home page', () => {
    expect(home).toContain('href="/tester"');
    expect(home).toContain('Become a tester');
  });

  it('asks for the Google account email, which is the only thing that unblocks anything', () => {
    expect(html).toContain('Google account email');
    expect(html).toMatch(/<input[^>]+id="f-email"[^>]+type="email"/);
    expect(html).toMatch(/<input[^>]+id="f-email"[^>]*\srequired/);
  });

  it('warns about the mistake that actually breaks the opt-in link', () => {
    // Somebody who gives an address they are not signed in with on the test
    // phone gets a "page does not exist" and no clue why.
    expect(html).toContain('signed in to the Play Store');
  });

  it('requires the consent tickbox and names who holds the address', () => {
    expect(html).toMatch(/<input[^>]+id="f-consent"[^>]+type="checkbox"[^>]*\srequired/);
    expect(html).toContain('Keith Vassallo holding my email address');
  });

  it('carries the honeypot, hidden from people and from screen readers', () => {
    expect(html).toContain('aria-hidden="true"');
    expect(html).toMatch(/<input[^>]+id="f-website"/);
    expect(html).toContain('tabindex="-1"');
  });

  it('posts to the endpoint the Lambda is routed on', () => {
    expect(shipped).toContain('/api/tester');
  });

  it('gives a way through when JavaScript or the POST fails', () => {
    expect(html).toContain('<noscript>');
    expect(html).toContain('mailto:hey@heyari.dev');
    // The failure path has to offer the fallback too, not just apologise.
    expect(shipped).toContain('hey@heyari.dev instead');
  });

  it('mints and solves its challenge against our own endpoint', () => {
    expect(shipped).toContain('/api/tester/challenge');
  });

  it('uses no third-party CAPTCHA, on the one page that sits next to the privacy notice', () => {
    // The whole site's argument is that nothing phones home. A Google,
    // Cloudflare or hCaptcha widget here would quietly undo that.
    expect(shipped).not.toMatch(/recaptcha|hcaptcha|turnstile|challenges\.cloudflare|friendlycaptcha/i);
  });

  it('links to the privacy section that explains the address', () => {
    expect(html).toContain('/privacy/#testing');
  });

  it('points at the released app for anyone who only wants that', () => {
    expect(html).toContain('href="https://play.google.com/store/apps/details?id=dev.heyari.ari"');
  });
});

describe('the site stops contradicting itself about what is held', () => {
  it('privacy has the testing section the tester page links to', () => {
    const privacy = readFileSync(new URL('../dist/privacy/index.html', import.meta.url), 'utf8');
    expect(privacy).toContain('id="testing"');
    expect(privacy).toContain('If you apply to be a tester');
  });

  it('privacy has the recordings section delete-data links to', () => {
    const privacy = readFileSync(new URL('../dist/privacy/index.html', import.meta.url), 'utf8');
    expect(privacy).toContain('id="recordings"');
    expect(privacy).toContain('If you contribute recordings');
  });

  it('delete-data names every one of the four things held', () => {
    const dd = readFileSync(new URL('../dist/delete-data/index.html', import.meta.url), 'utf8');
    expect(dd).toContain('At most four things');
    expect(dd).toContain('Contributed recordings');
    expect(dd).toContain('If you applied to be a tester');
    expect(dd).toContain('/privacy/#recordings');
    expect(dd).toContain('/privacy/#testing');
  });

  it('delete-data does not put the bug reports clock on the recordings', () => {
    const dd = readFileSync(new URL('../dist/delete-data/index.html', import.meta.url), 'utf8');
    expect(dd).toContain('Bug reports: 90 days');
    expect(dd).toContain('Contributed recordings: kept until you ask');
  });
});
