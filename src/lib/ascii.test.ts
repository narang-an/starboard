import { describe, expect, it } from 'vitest';
import { banner, bar, ordinal, pixels, race } from './ascii';

describe('pixels', () => {
  it('doubles each pixel and trims trailing space', () => {
    expect(pixels(['#.o.', '.#-.'], '@')).toBe('@@  ()\n  @@::');
  });
});

describe('banner', () => {
  it('draws five rows and ignores characters it has no letter for', () => {
    expect(banner('hi').split('\n')).toHaveLength(5);
    expect(banner('h i!')).toBe(banner('HI'));
  });
});

describe('bar', () => {
  it('fills in proportion and clamps', () => {
    expect(bar(50, 100, 10)).toBe('[#####.....]');
    expect(bar(150, 100, 4)).toBe('[####]');
    expect(bar(0, 0, 4)).toBe('[....]');
  });
});

describe('race', () => {
  it('moves the ship along the track', () => {
    expect(race(0, 100, 13)).toBe('=|> . . . . .');
    expect(race(60, 100, 13)).toBe('------=|> . .');
    expect(race(200, 100, 13)).toBe('----------=|>');
  });
});

describe('ordinal', () => {
  it('handles the irregular endings', () => {
    expect([1, 2, 3, 4, 11, 12, 13, 21, 22, 111].map(ordinal)).toEqual([
      '1ST', '2ND', '3RD', '4TH', '11TH', '12TH', '13TH', '21ST', '22ND', '111TH',
    ]);
  });
});
