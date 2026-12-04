# Login Freeze Root Cause Report

Date: 2026-12-04

## Summary

The login path contains no synchronous authentication request, retry loop, timer, `requestAnimationFrame` loop, controlled input state, or global listener that can block typing. The form fields are uncontrolled, and `BusTrackProvider` does not receive updates while the login screen is displayed.

The continuous work on the login page was CSS-only decorative animation and paint work: 18 animated particles, animated waves, and a pulsing status indicator, plus expensive visual layers such as blur, shadows, and a backdrop filter. These were running indefinitely even though the page is otherwise static. This is the identified main-thread/rendering risk behind the reported browser slowdown; no JavaScript infinite loop was found in the inspected login dependency graph.

## Evidence

- `src/components/bustrack/login.tsx` has one mount-only URL-cleanup effect. It does not depend on form values and does not schedule work.
- Email and password inputs have no `value`/`onChange`; typing does not render the React tree.
- `src/components/bustrack/shell.tsx` only changes authentication state on submit. Its search/navigation effect is inside the authenticated shell and is not mounted on the login screen.
- `src/components/bustrack/context.tsx` creates state and a memoized context value, but no effect, timer, request, or subscription.
- `src/styles.css` defined continuous `particle-float`, `wave-flow`, `live-pulse`, orbit, grid, and bus animations. The page also used blur/backdrop-filter and layered shadows.
- Repository search found no login-related `setInterval`, `requestAnimationFrame`, fetch, interceptor, or recursive state update.

No DevTools Performance trace was available in this workspace, so exact Long Task/CPU/GPU measurements are not claimed.

## Fixes implemented

- Disabled all login animations and transitions after the login styles are applied, including rules using `!important`.
- Put the card and showcase into contained layout/paint scopes with `contain: layout paint`.
- Removed the decorative login pill's `backdrop-filter` compositing pass while preserving its translucent appearance.
- Kept authentication behavior and the existing layout, colors, typography, spacing, controls, and visual structure intact.

## Verification

Automated checks completed:

- `npm test -- --run`: 2 test files, 13 tests passed.
- `npm run lint`: no errors; 8 existing Fast Refresh warnings remain.

Not available from the repository tooling:

- A real Firefox or Chrome interactive session.
- DevTools Performance recordings, CPU/GPU counters, memory measurements, or React render profiling.
- Slow-network and 60-second browser interaction runs.

Those browser checks must be performed manually in Firefox and Chrome against the built app. The expected checks are continuous typing in both fields, password visibility, Remember Me, submit, refresh, navigation away/back, and waiting 60 seconds while confirming no Long Tasks or interaction delay.

## Remaining problems

The login action is explicitly a presentation/demo gate and stores authentication only in memory; this report does not replace or alter that behavior. Existing lint warnings are unrelated to the freeze and were not suppressed.
