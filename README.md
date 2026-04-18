# NewsApp — Hacker News Feed

A React Native CLI news reader built for the pre-interview technical assessment.

---

## Setup

### Prerequisites
- Node 22+
- Ruby + Bundler (iOS)
- Android Studio / Xcode

### Install

```bash
cd NewsApp
npm install

# iOS
cd ios && bundle install && bundle exec pod install && cd ..
npx react-native run-ios

# Android
npx react-native run-android
```

### Tests

```bash
npm test
```

---

## Architecture Decisions

### State Management — Zustand

Chose **Zustand** over Redux Toolkit for this project size. RTK is excellent but carries meaningful boilerplate (slices, reducers, selectors, the store file itself) that adds friction without measurable benefit below ~15 interacting features. Zustand's store is a single `create` call with co-located actions, which maps cleanly to a feature-based folder layout. The atomic selector model (`useStore(s => s.field)`) prevents unnecessary re-renders without manual `useSelector` memoisation.

**What would change my mind:** If the app grew to 20+ screens with complex cross-slice derived state, or if we needed time-travel debugging, Redux Toolkit's `createEntityAdapter` and Redux DevTools would pay for their weight.

### Bookmark Persistence — MMKV

Chose **MMKV** over AsyncStorage. MMKV uses a memory-mapped file backed by Facebook's KV store — reads are synchronous and ~30× faster than AsyncStorage's async SQLite bridge. For bookmark toggling (a UI-critical operation that should feel instant), synchronous writes avoid the micro-jitter of `await storage.set(...)`. The trade-off is a native module dependency (C++ compilation) vs. AsyncStorage's pure-JS fallback. Given the assessment explicitly mentions bookmark persistence as a scored requirement, MMKV is the safer choice.

### Folder Structure

```
src/
  features/
    articles/         # types, components, screens, hooks
    bookmarks/        # components, screens
  navigation/         # stack + tab navigators, param types
  services/           # API layer (pure functions, no RN deps)
  store/              # Zustand stores
  shared/components/  # SkeletonCard, OfflineBanner
  utils/              # getDomain, getRelativeTime, debounce
```

Feature-based over layer-based: all code for a feature lives together. Deleting a feature is a single directory removal.

### Navigation

React Navigation v6 with a bottom tab navigator wrapping:
- **Feed tab** → `NativeStackNavigator` (ArticleList → ArticleDetail)
- **Bookmarks tab** → flat screen

`NativeStackNavigator` (native headers, shared-element ready) over JS stack for smoother gesture performance on mid-range Android.

### Performance Choices

| Concern | Solution |
|---|---|
| FlatList re-renders | `memo()` on `ArticleCard`, `useCallback` for handlers |
| FlatList layout | `getItemLayout` with fixed `ITEM_HEIGHT = 88` |
| Key extraction | `keyExtractor` returns `String(item.id)` |
| Debounced search | Custom `debounce` util (300 ms), no extra API calls |
| Sort without refetch | Sort happens client-side on cached `stories` array |

### Known Trade-offs

- **No image thumbnails.** Hacker News items have no thumbnail URLs; favicons via Google's S2 service can be slow/blocked. A production app would pre-fetch and cache these.
- **20-item cap.** Fetching only the first 20 IDs keeps the parallel `Promise.all` fast but misses newer stories that might rank highly. A cursor-based approach would be better.
- **MMKV cold-start read.** MMKV reads are synchronous but still block the JS thread on first mount. For very large bookmark lists, a lazy initialiser would help.
- **No pagination.** Infinite scroll is out of scope for this assessment but would be the first feature added.
- **Scroll position restore.** Handled by React Navigation's built-in screen stack (the list stays mounted); no manual `scrollTo` needed for the basic case.

---

## Section 02 — Technical Questions

### Q1 — Bridge vs JSI & The New Architecture

The **legacy Bridge** is an asynchronous, serialisation-heavy channel between the JS thread and the native thread. Every call — whether invoking a native module or updating a view — serialises its arguments to JSON, posts them across a batched message queue, and deserialises on the other side. The round-trip means native calls can never be synchronous, and high-frequency interactions (animations at 60 fps, gesture tracking) suffer visible lag because JavaScript must wait for the queue.

**JSI (JavaScript Interface)** replaces that queue with a C++ layer that gives the JS engine a direct reference to native host objects. A call to a TurboModule method is a real function call — no serialisation, no queue, no thread hop for simple values. The concrete win is synchronous access to native APIs: a `TextInput.focus()` can happen in the same JS frame it's requested, gestures can be driven from the native thread without JS involvement, and `SharedValue` in Reanimated 3 can be mutated on the UI thread without posting messages.

**Fabric** (the new renderer) applies the same principle to the component tree: layout and rendering happen through a synchronous C++ Shadow Tree instead of posting view update commands asynchronously. **TurboModules** are the native-module equivalent — lazily loaded, JSI-backed, with generated type-safe bindings via Codegen instead of hand-written `@ReactMethod` bridges. Together, they eliminate the three main bottlenecks of the old architecture: async serialisation, eager module loading, and the monolithic JS ↔ native boundary.

---

### Q2 — Diagnosing a Janky FlatList

**Step 1 — Measure first.** Open the React Native Performance Monitor (`⌘+M` → Perf Monitor on Android) and watch JS and UI thread frame rates while scrolling. If JS drops but UI holds, the bottleneck is render logic. If both drop, it may be a native/layout issue. Then open **Flipper → Performance** or the Android GPU Profiler (`adb shell dumpsys gfxinfo`) to get a per-frame breakdown.

**Step 2 — Profile with Hermes.** Enable the Hermes profiler (`startProfiling` / `stopProfiling` from `react-native-hermes-profiler` or via `chrome://inspect`). Look for expensive `renderItem` calls — any function taking >2 ms per frame is a candidate for memoisation or extraction.

**Step 3 — Audit the FlatList configuration.**
- Add `keyExtractor` returning a stable, primitive key (avoids React reconciliation fallback to index).
- Add `getItemLayout` with a fixed height — without it, RN measures every item on first render, which is O(n) layout work per scroll tick.
- Add `removeClippedSubviews` for lists with heavy off-screen content (trades memory for CPU).
- Set `maxToRenderPerBatch` and `windowSize` smaller (e.g. `windowSize={5}`) to reduce off-screen render work.

**Step 4 — Eliminate render-path work.**
- Wrap `renderItem` callback in `useCallback` and the item component in `React.memo` with a custom comparator on just `id` and `score`.
- Move image sources to stable references (inline `{uri: ...}` object literals create a new reference every render, bypassing `Image` cache checks).
- Avoid inline `StyleSheet`-less style objects inside `renderItem`; they allocate on every call.

**Step 5 — Consider moving animations off the JS thread.** If the jank is tied to a sticky header or animated indicator, move it to `react-native-reanimated` worklets which run on the UI thread without crossing the bridge.

---

### Q3 — useCallback and useMemo

**Scenario where it provides measurable benefit:**
A `FlatList` renders `ArticleCard` with a `memo()` wrapper. The parent screen holds an `onPress` handler that navigates to the detail screen. Without `useCallback`, the handler is a new function reference on every parent render (triggered by the sort toggle, search input, or pull-to-refresh). `React.memo`'s shallow comparison sees a new prop, re-renders all visible `ArticleCard` instances, and on a 500-item list this means ~10–15 redundant renders per interaction. Wrapping the handler in `useCallback([navigation])` makes the reference stable across re-renders that don't change the navigation object — `memo` works as intended.

**Scenario where useMemo makes performance worse:**
Memoising a primitive or a cheap computation adds allocation overhead (closure + comparison array) that costs more than the saved work. `const doubled = useMemo(() => count * 2, [count])` is strictly worse than `const doubled = count * 2` — the memo machinery runs a comparison on every render anyway, so you pay the comparison cost plus the closure creation cost with no saving. More subtly: memoising a derived array inside a component that always re-renders when its sole dependency changes (e.g., `useMemo(() => items.filter(...), [items])` where `items` is always a new array from a store) gains nothing because the memo invalidates on every render. Both cases add indirection for zero benefit.

---

### Q4 — State Management Decision

**Context API** is free and built-in but re-renders every consumer on any context change unless you split contexts aggressively or add `useMemo` everywhere. For 12 screens with auth, theme, and cart — three distinct update frequencies — you'd need at minimum three separate contexts, and any component that consumes two contexts re-renders twice. It works, but the performance floor is low and it scales by adding boilerplate, not by the library getting smarter.

**Redux Toolkit** is the right choice at production scale with a large team. DevTools, time-travel debugging, `createEntityAdapter` for normalised cache, middleware for analytics/logging, and a predictable shape reviewers already know. The cost is verbosity: every feature needs a slice, selectors, and usually `createAsyncThunk` plumbing. For 12 screens this is justified if the team is large or the data model is complex.

**Zustand** hits the sweet spot for this project. One `create()` call per feature domain, co-located actions, atomic re-render subscriptions with `useStore(s => s.field)`, and DevTools support via middleware. No providers, no boilerplate reducers, and it doesn't fight TypeScript. I'd choose Zustand here.

**What would change my mind:** A team of 5+ engineers where Redux's enforced conventions reduce PR ambiguity, or a requirement for strict audit logging of state transitions (RTK middleware is cleaner for that than Zustand middleware).

---

### Q5 — Offline-First UX Strategy

**Detecting connectivity:** Use `@react-native-community/netinfo` with an `addEventListener` subscription. Critically, `isConnected` can be true but the network unreachable (captive portals), so also handle fetch errors gracefully rather than relying solely on the network state.

**Caching strategy:** On a successful API fetch, serialise the response to MMKV with a timestamp key. On load, read from MMKV first (showing stale data immediately) then fetch in the background and update if the request succeeds — the stale-while-revalidate pattern. This ensures the screen is never blank offline.

**Cache invalidation:** Time-based TTL (e.g., 5 minutes for a news feed). On app foreground (`AppState` listener), check if the cache is stale and silently refetch. Avoid invalidating on every mount — it causes unnecessary network traffic.

**Libraries:** MMKV for sync K/V cache, `@react-native-community/netinfo` for connectivity, React Navigation's `useFocusEffect` for revalidation triggers.

**Trade-offs:** Stale-while-revalidate shows outdated data when offline, which is acceptable for a news feed but not for a cart or financial screen where consistency is critical. MMKV is synchronous but not encrypted by default — for sensitive data, add encryption via MMKV's `encryptionKey` option. The offline banner gives users transparent feedback rather than silent failure, which is the right UX default.

---

## Checklist

- [x] Runs on Android and iOS (no extra config)
- [x] TypeScript throughout — no unexplained `any`
- [x] Hacker News API (top 20 IDs → parallel fetch → filter stories)
- [x] Pull-to-refresh + loading / error / empty states
- [x] Bookmark persistence via MMKV (survives cold restart)
- [x] List scroll position restored (screen stays mounted in stack)
- [x] README: setup, architecture, trade-offs
- [x] README: all 5 technical questions answered
- [x] Jest unit tests (utils: getDomain, getRelativeTime, debounce)
- [x] RNTL interaction test (ArticleCard: render, press, score display)
- [x] Bonus: Bookmarks tab screen
- [x] Bonus: Debounced search (300 ms, no extra API calls)
- [x] Bonus: Offline connectivity banner (NetInfo)
