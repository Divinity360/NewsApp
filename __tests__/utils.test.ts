import {getDomain, getRelativeTime, debounce} from '../src/utils';

describe('getDomain', () => {
  it('strips www prefix', () => {
    expect(getDomain('https://www.example.com/path')).toBe('example.com');
  });

  it('returns hostname without www', () => {
    expect(getDomain('https://news.ycombinator.com')).toBe('news.ycombinator.com');
  });

  it('returns raw string on invalid url', () => {
    expect(getDomain('not-a-url')).toBe('not-a-url');
  });
});

describe('getRelativeTime', () => {
  const now = Math.floor(Date.now() / 1000);

  it('returns minutes ago for recent times', () => {
    expect(getRelativeTime(now - 30 * 60)).toBe('30m ago');
  });

  it('returns hours ago', () => {
    expect(getRelativeTime(now - 3 * 3600)).toBe('3h ago');
  });

  it('returns days ago', () => {
    expect(getRelativeTime(now - 2 * 86400)).toBe('2d ago');
  });
});

describe('debounce', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('delays invocation', () => {
    const fn = jest.fn();
    const debounced = debounce(fn, 300);
    debounced();
    expect(fn).not.toHaveBeenCalled();
    jest.advanceTimersByTime(300);
    expect(fn).toHaveBeenCalledTimes(1);
  });

  it('only calls once for rapid invocations', () => {
    const fn = jest.fn();
    const debounced = debounce(fn, 300);
    debounced();
    debounced();
    debounced();
    jest.advanceTimersByTime(300);
    expect(fn).toHaveBeenCalledTimes(1);
  });
});
