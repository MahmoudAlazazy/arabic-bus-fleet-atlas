# Login Freeze Investigation V2

Date: 2026-12-04
Status: architecture fix implemented; Firefox reproduction still requires an interactive browser profile.

## 1. Why the previous fix failed

The previous work focused on CSS animation overrides. Static inspection shows that the login stylesheet already ended with a blanket rule disabling login animations and transitions. That could not address JavaScript/module initialization work happening outside the login DOM.

## 2. Execution-path findings

The application starts through `src/pages-client.tsx` / TanStack Start hydration, then the root route mounts `QueryClientProvider` and the application shell. Before this change, `BusTrackShell` imported and mounted `BusTrackProvider` even while unauthenticated. The shell module also statically imported the complete authenticated navigation, icons, toast system, data modules, image assets, and dialog lazy-loader.

The dashboard route itself was lazy, and `FleetMap` was not mounted before authentication. No polling, `MutationObserver`, or `ResizeObserver` runs on the login path. `FleetMap`'s `ResizeObserver` is only created after the authenticated dashboard mounts.

## 3. Evidence collected

- `rg` inspection found no login-path `setInterval`, recursive `requestAnimationFrame`, mutation observer, or polling loop.
- `src/components/bustrack/fleet-map.tsx` creates its observer only inside the authenticated map component.
- `src/components/bustrack/shell.tsx` previously mounted `BusTrackProvider` around `LoginScreen`.
- Production build before isolation emitted an initial client chunk of approximately 456.83 kB. After isolation, the main initial client chunk is 299.18 kB and the authenticated shell is a separate 12.17 kB chunk, with dashboard/map/chart chunks remaining deferred.
- `npm run build` passed after the change.
- `npm test -- --run` passed: 2 test files, 13 tests.
- `npm run lint` has no errors; existing unrelated Fast Refresh warnings remain.

These measurements establish unnecessary login-path initialization and a meaningful reduction in the initial client payload. They do not, by themselves, prove the Firefox UI freeze was caused exclusively by that work.

## 4. Responsible files and functions

- `src/routes/__root.tsx`: root provider boundary and shell entry.
- `src/components/bustrack/shell.tsx`: previously combined authentication gate and authenticated shell; now exports only `AuthenticatedShell` for the deferred path.
- `src/components/bustrack/login-gate.tsx`: new small authentication gate; lazy-loads `AuthenticatedShell` only after login.
- `src/components/bustrack/context.tsx`: provider now mounts only inside `AuthenticatedShell`.
- `src/components/bustrack/fleet-map.tsx`: inspected; observer is not part of the login path.

## 5. Isolation experiment results

| Experiment | Result |
| --- | --- |
| Login DOM with CSS already-static | No JavaScript loop found by source inspection; freeze not disproven | 
| Login with dashboard route lazy component | Dashboard component remains unmounted before auth | 
| Login with `BusTrackProvider` | Provider was mounted unnecessarily; removed from login path | 
| Login with full authenticated shell | Full shell is now deferred until auth | 
| Production build and tests | Build passed; 13 tests passed | 

The controlled isolation implemented is provider/shell isolation. A browser Performance recording is still required to distinguish CPU, GPU, and browser-specific rendering causes conclusively.

## 6. Implemented fix

`LoginGate` now owns the memory-only authentication state and renders `LoginScreen` directly. The provider and authenticated shell are loaded through `React.lazy` only after the submit handler authenticates. Existing login behavior and the authenticated UI are preserved.

## 7. Before/after measurements

- Initial client chunk: approximately 456.83 kB before, 299.18 kB after.
- Authenticated shell: bundled separately at approximately 12.17 kB after.
- Dashboard/map/chart modules remain deferred.
- Build: passed before and after.
- Tests: 13 passed after.

## 8. Remaining uncertainties

No Firefox Performance profile or memory snapshot was available in the agent environment, so this report does not claim a confirmed Firefox-specific CPU/GPU diagnosis. If the freeze remains after this change, the next likely evidence source is Firefox's Performance panel, not further CSS edits.

## 9. Browser verification procedure

1. Run `npm run build` and serve the production output with the project's preview command.
2. Open the page in Firefox with extensions disabled or in Troubleshoot Mode.
3. Open DevTools → Performance, start recording, wait 10 seconds on the login screen, type into both fields, toggle password visibility, and press the login button once.
4. Stop recording and inspect Main → Long Tasks, scripting time, layout/paint time, and memory.
5. Repeat in Chrome using the same production URL and viewport.
6. If Firefox still reports a slowdown, capture the profile and note whether the dominant track is JavaScript, layout/paint, raster, image decode, or font loading.

The fix is implemented and locally validated, but the strict Firefox success condition remains pending that interactive browser verification.
