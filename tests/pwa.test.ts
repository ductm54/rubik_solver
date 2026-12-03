import { describe, expect, it } from 'vitest';
import { serviceWorkerSource } from '../build/pwa.ts';
import { flowLinks } from '../src/flow';
import { CLIP_TYPES, clipFileName, pickClipType } from '../src/timer/recording';
import { MemoryStore } from '../src/timer/store';

describe('offline service worker', () => {
  const src = serviceWorkerSource(['./', './index.html', './assets/app-abc.js'], 'v1');
  it('is valid JavaScript that caches every file under a versioned name', () => {
    expect(() => new Function(src)).not.toThrow();
    expect(src).toContain("'rubik-solver-v1'");
    expect(src).toContain('"./assets/app-abc.js"');
  });
  it('answers from the cache first and falls back to the app for pages', () => {
    expect(src).toContain('ignoreVary: true');
    expect(src.indexOf('caches.match(req')).toBeLessThan(src.indexOf('fetch(req)'));
    expect(src).toContain("req.mode === 'navigate'");
  });
});

describe('video of a solve', () => {
  it('picks the first format the browser records', () => {
    expect(pickClipType((m) => m === 'video/webm')).toBe('video/webm');
    expect(pickClipType((m) => m.startsWith('video/mp4'))).toBe('video/mp4');
    expect(pickClipType(() => true)).toBe(CLIP_TYPES[0]);
    expect(pickClipType(() => false)).toBe('');
  });
  it('names the download after the day and time', () => {
    expect(clipFileName('12.34', Date.UTC(2026, 11, 3, 12), 'video/webm;codecs=vp9')).toBe('solve-2026-12-03-12.34.webm');
    expect(clipFileName('DNF(9.00)', Date.UTC(2026, 11, 3), 'video/mp4')).toBe('solve-2026-12-03-DNF9.00.mp4');
  });
  it('keeps a clip with its solve and drops it with the solve', async () => {
    const store = new MemoryStore();
    const s = { id: 'a', time: 1, penalty: 'none' as const, scramble: '', date: 1 };
    await store.put(s);
    await store.putVideo('a', new Blob(['x'], { type: 'video/webm' }));
    expect((await store.getVideo('a'))?.size).toBe(1);
    await store.remove('a');
    expect(await store.getVideo('a')).toBeUndefined();
    await store.putVideo('b', new Blob(['y']));
    await store.clear();
    expect(await store.getVideo('b')).toBeUndefined();
  });
});

describe('scan → solve → record links', () => {
  it('carry the cube as its scramble', () => {
    expect(flowLinks(null).timer).toBe('#timer');
    const l = flowLinks({ scramble: "R U R'", source: 'scan' });
    expect(l.solve).toBe("#solve&scramble=R%20U%20R'");
    expect(l.timer).toBe("#timer&scramble=R+U+R%27&source=scan");
    expect(l.cube).toBe('#cube&scan');
  });
});
