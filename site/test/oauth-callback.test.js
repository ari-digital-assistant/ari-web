import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';

const page = readFileSync(new URL('../public/oauth/callback/index.html', import.meta.url), 'utf8');
const script = page.match(/<script>([\s\S]*?)<\/script>/)[1];

/** Runs the page's script, and says what it shows and where it goes. */
function land(userAgent, search) {
  const els = { open: { href: '#' }, return: { hidden: false }, handover: { hidden: true } };
  let went = null;
  new Function('navigator', 'location', 'document', script)(
    { userAgent },
    { search, replace: (to) => { went = to; } },
    { getElementById: (id) => els[id] },
  );
  return { href: els.open.href, button: !els.handover.hidden, goBack: !els.return.hidden, went };
}

const PHONE = 'Mozilla/5.0 (Linux; Android 16) AppleWebKit/537.36 Chrome/142.0 Mobile Safari/537.36';
const COMPUTER = 'Mozilla/5.0 (X11; Linux x86_64; rv:146.0) Gecko/20100101 Firefox/146.0';

describe('the sign-in callback page', () => {
  it('opens Ari by name on a phone that is not opening its links', () => {
    const link = 'intent://heyari.dev/oauth/callback?code=a%3Bb&state=c#Intent;scheme=https;package=dev.heyari.ari;end';
    expect(land(PHONE, '?code=a%3Bb&state=c')).toEqual({ href: link, button: true, goBack: false, went: link });
  });
  it('hands a computer over to Ari for Linux', () => {
    const link = 'dev.heyari.ari://oauth/callback?code=a&state=c';
    expect(land(COMPUTER, '?code=a&state=c')).toEqual({ href: link, button: true, goBack: false, went: link });
  });
  it('offers nothing when there is no sign-in to pass on', () => {
    for (const ua of [PHONE, COMPUTER]) {
      expect(land(ua, '')).toEqual({ href: '#', button: false, goBack: true, went: null });
    }
  });
});
