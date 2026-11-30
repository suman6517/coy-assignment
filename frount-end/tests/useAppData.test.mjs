import assert from 'node:assert/strict';
import test, { after } from 'node:test';
import { JSDOM } from 'jsdom';

const dom = new JSDOM('<!doctype html><html><body></body></html>', {
  url: 'http://localhost:5173/',
});

globalThis.window = dom.window;
globalThis.document = dom.window.document;
globalThis.HTMLElement = dom.window.HTMLElement;
globalThis.HTMLImageElement = dom.window.HTMLImageElement;
globalThis.Element = dom.window.Element;
globalThis.Node = dom.window.Node;
globalThis.Event = dom.window.Event;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
Object.defineProperty(globalThis, 'navigator', {
  value: dom.window.navigator,
  configurable: true,
});

const React = await import('react');
const { createRoot } = await import('react-dom/client');
const { useAppData } = await import('../src/hooks/useAppData.js');
const { act } = React;

after(() => dom.window.close());

const delay = (ms = 0) => new Promise((resolve) => setTimeout(resolve, ms));

function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' },
  });
}

function deferred() {
  let resolve;
  let reject;
  const promise = new Promise((resolvePromise, rejectPromise) => {
    resolve = resolvePromise;
    reject = rejectPromise;
  });
  return { promise, resolve, reject };
}

function profile(id, name = `Profile ${id}`) {
  return {
    id,
    name,
    age: 25 + (id % 5),
    image: `https://images.unsplash.com/photo-${id}`,
    bio: `Bio for ${name}`,
    city: 'Kathmandu, Nepal',
    college: 'Tribhuvan University',
    interests: ['Music', 'Travel'],
  };
}

function createApiMock({ feed = [], matches = [] } = {}) {
  const mock = {
    feed,
    matches,
    me: { id: 1, name: 'Suman', image: 'https://i.pravatar.cc/512?img=1' },
    feedError: null,
    matchesError: null,
    demoUsers: [],
    matchesDeferred: null,
    swipeHandler: null,
    calls: [],
  };

  mock.fetch = async (input, options = {}) => {
    const { pathname } = new URL(String(input));
    const body = options.body ? JSON.parse(options.body) : null;
    mock.calls.push({
      path: pathname,
      method: options.method ?? 'GET',
      body,
      headers: options.headers ?? {},
    });

    if (options.signal?.aborted) {
      const error = new Error('Aborted');
      error.name = 'AbortError';
      throw error;
    }

    if (pathname === '/feed') {
      if (mock.feedError === 'network') throw new TypeError('fetch failed');
      if (mock.feedError) {
        return jsonResponse({ success: false, message: mock.feedError }, 500);
      }
      return jsonResponse({
        success: true,
        data: { profiles: mock.feed, pagination: { limit: 50, offset: 0 } },
      });
    }

    if (pathname === '/matches') {
      if (mock.matchesDeferred) return mock.matchesDeferred.promise;
      if (mock.matchesError === 'network') throw new TypeError('fetch failed');
      if (mock.matchesError) {
        return jsonResponse({ success: false, message: mock.matchesError }, 500);
      }
      return jsonResponse({
        success: true,
        data: { matches: mock.matches, pagination: { limit: 50, offset: 0 } },
      });
    }

    if (pathname === '/demo-users') {
      return jsonResponse({
        success: true,
        data: { users: mock.demoUsers.length ? mock.demoUsers : [mock.me] },
      });
    }

    if (pathname === '/me') {
      return jsonResponse({ success: true, data: mock.me });
    }

    if (pathname === '/demo-users/reset') {
      mock.feed = [];
      mock.matches = [];
      return jsonResponse({
        success: true,
        data: { deletedSwipes: 1, deletedMatches: 1 },
      });
    }

    if (pathname === '/swipe') {
      if (mock.swipeHandler) return mock.swipeHandler({ body });
      return jsonResponse({ success: true, data: { isMatch: false } });
    }

    return jsonResponse({ success: false, message: 'Not found' }, 404);
  };

  return mock;
}

async function mountHook(mock) {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = mock.fetch;
  let latest;

  function Harness() {
    latest = useAppData();
    return null;
  }

  const container = document.createElement('div');
  document.body.appendChild(container);
  const root = createRoot(container);

  await act(async () => {
    root.render(React.createElement(Harness));
    await delay(5);
  });

  return {
    get state() {
      return latest;
    },
    async settle(ms = 5) {
      await act(async () => delay(ms));
    },
    async unmount() {
      await act(async () => root.unmount());
      container.remove();
      if (globalThis.fetch === mock.fetch) globalThis.fetch = originalFetch;
    },
  };
}

async function waitFor(hook, predicate, label) {
  const deadline = Date.now() + 1500;
  while (Date.now() < deadline) {
    if (predicate(hook.state)) return;
    await hook.settle();
  }
  assert.fail(
    `Timed out waiting for ${label}; feedStatus=${hook.state?.feedStatus}, matchesStatus=${hook.state?.matchesStatus}, feed=${hook.state?.feed?.length}, matches=${hook.state?.matches?.length}`,
  );
}

test('refresh shows newly available profiles and clears the empty notice', async (t) => {
  const mock = createApiMock({ feed: [] });
  const hook = await mountHook(mock);
  t.after(() => hook.unmount());

  await waitFor(
    hook,
    (state) => state.feedStatus === 'ready' && state.matchesStatus === 'ready',
    'initial empty state',
  );
  assert.equal(hook.state.feed.length, 0);
  assert.equal(hook.state.feedRefreshNotice, '');

  await act(async () => {
    await hook.state.refreshFeed({ manual: true });
  });

  assert.match(hook.state.feedRefreshNotice, /No new profiles are available/i);

  mock.feed = [profile(2, 'Rahul')];
  await act(async () => {
    await hook.state.refreshFeed({ manual: true });
  });

  assert.deepEqual(hook.state.feed.map((item) => item.id), [2]);
  assert.equal(hook.state.feedRefreshNotice, '');
});

test('refresh replaces stale feed state instead of resurrecting removed profiles', async (t) => {
  const mock = createApiMock({ feed: [profile(2, 'Rahul'), profile(3, 'Ananya')] });
  const hook = await mountHook(mock);
  t.after(() => hook.unmount());

  await waitFor(hook, (state) => state.feed.length === 2, 'initial feed');

  mock.feed = [profile(4, 'Kabir')];
  await act(async () => {
    await hook.state.refreshFeed({ manual: true });
  });

  assert.deepEqual(hook.state.feed.map((item) => item.id), [4]);
});

test('a successful LIKE without a mutual like does not create a match', async (t) => {
  const rahul = profile(2, 'Rahul');
  const mock = createApiMock({ feed: [rahul] });
  const hook = await mountHook(mock);
  t.after(() => hook.unmount());

  await waitFor(hook, (state) => state.feed.length === 1, 'initial feed');

  await act(async () => {
    await hook.state.swipe(rahul, 'LIKE');
  });

  assert.equal(hook.state.feed.length, 0);
  assert.equal(hook.state.matches.length, 0);
  assert.equal(hook.state.lastMatch, null);
});

test('a mutual LIKE opens the match and updates the nav count before GET /matches resolves', async (t) => {
  const rahul = profile(2, 'Rahul');
  const mock = createApiMock({ feed: [rahul] });
  const hook = await mountHook(mock);
  t.after(() => hook.unmount());

  await waitFor(
    hook,
    (state) => state.matchesStatus === 'ready' && state.feed.length === 1,
    'initial state',
  );

  const matchesRefresh = deferred();
  mock.matchesDeferred = matchesRefresh;
  mock.swipeHandler = async () =>
    jsonResponse({
      success: true,
      data: {
        isMatch: true,
        match: { id: 99, user: { id: 2, name: 'Rahul', image: rahul.image } },
      },
    });

  let swipePromise;
  await act(async () => {
    swipePromise = hook.state.swipe(rahul, 'LIKE');
    await delay(10);
  });

  await waitFor(
    hook,
    (state) => state.matches.length === 1 && state.lastMatch?.id === 99,
    'optimistic match',
  );
  assert.equal(hook.state.matches[0].user.age, rahul.age);
  assert.equal(hook.state.matches.length, 1);

  matchesRefresh.resolve(
    jsonResponse({
      success: true,
      data: {
        matches: [{ id: 99, user: { ...rahul } }],
        pagination: { limit: 50, offset: 0 },
      },
    }),
  );
  mock.matchesDeferred = null;

  await act(async () => {
    await swipePromise;
    await delay(5);
  });

  assert.equal(hook.state.matches.length, 1);
  assert.equal(hook.state.matches[0].id, 99);
  assert.equal(hook.state.lastMatch.id, 99);
});

test('a duplicate swipe refreshes the feed and shows recovery guidance', async (t) => {
  const rahul = profile(2, 'Rahul');
  const ananya = profile(3, 'Ananya');
  const mock = createApiMock({ feed: [rahul, ananya] });
  const hook = await mountHook(mock);
  t.after(() => hook.unmount());

  await waitFor(hook, (state) => state.feed.length === 2, 'initial feed');

  mock.feed = [ananya];
  mock.swipeHandler = async () =>
    jsonResponse({ success: false, message: 'You have already swiped on this profile' }, 409);

  await act(async () => {
    await hook.state.swipe(rahul, 'LIKE');
    await delay(5);
  });

  await waitFor(hook, (state) => state.feed.length === 1, 'refreshed feed after 409');
  assert.deepEqual(hook.state.feed.map((item) => item.id), [3]);
  assert.match(hook.state.notice, /already swiped/i);
  assert.equal(hook.state.swipeError, '');
  assert.equal(hook.state.matches.length, 0);
});

test('a failed feed request can recover through manual refresh', async (t) => {
  const mock = createApiMock({ feed: [] });
  mock.feedError = 'Feed unavailable';
  const hook = await mountHook(mock);
  t.after(() => hook.unmount());

  await waitFor(hook, (state) => state.feedStatus === 'error', 'feed failure');
  assert.match(hook.state.feedError, /Feed unavailable/i);

  mock.feedError = null;
  mock.feed = [profile(2, 'Rahul')];
  await act(async () => {
    await hook.state.refreshFeed({ manual: true });
  });

  assert.equal(hook.state.feedStatus, 'ready');
  assert.equal(hook.state.feedError, '');
  assert.deepEqual(hook.state.feed.map((item) => item.id), [2]);
});

test('switching demo users stores sessionStorage and resets/reloads user state', async (t) => {
  const alex = profile(1, 'Alex');
  const rahul = profile(2, 'Rahul');
  const mock = createApiMock({ feed: [rahul], matches: [{ id: 9, user: rahul }] });
  mock.me = alex;
  mock.calls = [];

  const baseFetch = mock.fetch;
  mock.fetch = async (input, options = {}) => {
    const { pathname } = new URL(String(input));
    mock.calls.push({
      path: pathname,
      method: options.method ?? 'GET',
      body: options.body ? JSON.parse(options.body) : null,
      headers: options.headers ?? {},
    });
    if (pathname === '/demo-users') {
      return jsonResponse({ success: true, data: { users: [alex, rahul] } });
    }
    if (pathname === '/demo-users/select') {
      mock.me = rahul;
      mock.feed = [];
      mock.matches = [];
      return jsonResponse({ success: true, data: { user: rahul } });
    }
    if (pathname === '/demo-users/reset') {
      mock.feed = [];
      mock.matches = [];
      return jsonResponse({ success: true, data: { deletedSwipes: 1, deletedMatches: 1 } });
    }
    return baseFetch(input, options);
  };

  window.sessionStorage.clear();
  const hook = await mountHook(mock);
  t.after(() => hook.unmount());

  await waitFor(
    hook,
    (state) => state.currentUser?.name === 'Alex' && state.matches.length === 1,
    'initial user and match',
  );

  await act(async () => {
    await hook.state.switchDemoUser(2);
  });

  assert.equal(window.sessionStorage.getItem('coy-discover-demo-user-id'), '2');
  assert.equal(window.localStorage.length, 0);
  assert.equal(hook.state.selectedUserId, 2);
  assert.equal(hook.state.currentUser?.name, 'Rahul');
  assert.equal(hook.state.feed.length, 0);
  assert.equal(hook.state.matches.length, 0);
  assert.equal(hook.state.lastMatch, null);
  assert.equal(hook.state.notice, '');
  assert.equal(hook.state.swipeError, '');
  assert.equal(hook.state.isSwitchingUser, false);
  assert.ok(mock.calls.some((call) => call.path === '/demo-users/select'));
  assert.ok(
    mock.calls.some(
      (call) => call.path === '/me' && call.headers?.['X-Demo-User-Id'] === '2',
    ),
  );
});

test('demo reset is manual, preserves selection, clears state, and reloads feed and matches', async (t) => {
  const alex = profile(1, 'Alex');
  const mock = createApiMock({ feed: [profile(2, 'Rahul')], matches: [{ id: 9, user: alex }] });
  mock.me = alex;
  mock.demoUsers = [alex];
  window.sessionStorage.clear();
  window.sessionStorage.setItem('coy-discover-demo-user-id', '1');

  const hook = await mountHook(mock);
  t.after(() => hook.unmount());

  await waitFor(
    hook,
    (state) => state.feed.length === 1 && state.matches.length === 1,
    'initial state before reset',
  );

  assert.equal(mock.calls.filter((call) => call.path === '/demo-users/reset').length, 0);

  await act(async () => {
    await hook.state.resetDemoData();
  });

  const resetCalls = mock.calls.filter((call) => call.path === '/demo-users/reset');
  assert.equal(resetCalls.length, 1);
  assert.equal(resetCalls[0].method, 'POST');
  assert.deepEqual(resetCalls[0].body, { confirm: true });
  assert.equal(resetCalls[0].headers?.['X-Demo-User-Id'], '1');
  assert.equal(window.sessionStorage.getItem('coy-discover-demo-user-id'), '1');
  assert.equal(window.localStorage.length, 0);
  assert.equal(hook.state.selectedUserId, 1);
  assert.equal(hook.state.currentUser?.name, 'Alex');
  assert.equal(hook.state.feed.length, 0);
  assert.equal(hook.state.matches.length, 0);
  assert.equal(hook.state.lastMatch, null);
  assert.equal(hook.state.swipeError, '');
  assert.equal(hook.state.notice, 'Demo data reset. Your feed and matches were reloaded.');
  assert.equal(hook.state.isResetting, false);
  assert.ok(mock.calls.some((call) => call.path === '/feed'));
  assert.ok(mock.calls.some((call) => call.path === '/matches'));
  assert.ok(mock.calls.some((call) => call.path === '/me'));
});

test('a failed matches request can recover through retry', async (t) => {
  const rahul = profile(2, 'Rahul');
  const mock = createApiMock({ feed: [], matches: [] });
  mock.matchesError = 'Matches unavailable';
  const hook = await mountHook(mock);
  t.after(() => hook.unmount());

  await waitFor(hook, (state) => state.matchesStatus === 'error', 'matches failure');
  assert.match(hook.state.matchesError, /Matches unavailable/i);

  mock.matchesError = null;
  mock.matches = [{ id: 1, user: rahul }];
  await act(async () => {
    await hook.state.refreshMatches();
  });

  assert.equal(hook.state.matchesStatus, 'ready');
  assert.equal(hook.state.matchesError, '');
  assert.equal(hook.state.matches.length, 1);
});

test('a failed swipe restores the card and can be retried successfully', async (t) => {
  const rahul = profile(2, 'Rahul');
  const mock = createApiMock({ feed: [rahul] });
  const hook = await mountHook(mock);
  t.after(() => hook.unmount());

  await waitFor(hook, (state) => state.feed.length === 1, 'initial feed');

  mock.swipeHandler = async () => {
    throw new TypeError('fetch failed');
  };

  await act(async () => {
    await hook.state.swipe(rahul, 'LIKE');
  });

  assert.equal(hook.state.feed.length, 1);
  assert.match(hook.state.swipeError, /Cannot reach the server/i);
  assert.equal(hook.state.canRetrySwipe, true);

  mock.swipeHandler = async () =>
    jsonResponse({ success: true, data: { isMatch: false } });

  await act(async () => {
    await hook.state.retrySwipe();
  });

  assert.equal(hook.state.feed.length, 0);
  assert.equal(hook.state.swipeError, '');
  assert.equal(hook.state.canRetrySwipe, false);
});
