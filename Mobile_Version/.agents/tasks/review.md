# P0 Crash Fixes Review

Three P0 crash issues have been addressed in the Resource Booking mobile app: JSON parsing crashes on HTML error pages, uncaught React errors causing white screens, and potential orphaned fetch calls without timeouts.

**Verdict**: APPROVED

---

## High-level view

The `request()` function in `api.ts` now validates the Content-Type header before attempting JSON parsing and wraps the parse step in its own try/catch, preventing crashes when servers return HTML error pages. A React class component ErrorBoundary wraps the entire app in `_layout.tsx`, catching render errors from any child including AuthContext and navigation logic. The codebase has only one `fetch()` call, and it's inside the protected `request()` wrapper with a 10-second timeout. TypeScript compiles cleanly.

---

## Issues (0)

No blocking concerns identified.

---

## Details

<details>
<summary>Content-Type validation in request() function</summary>

The `request()` function in `services/api.ts` performs a two-layer defense against JSON parsing crashes. First, it extracts the Content-Type header and throws `NON_JSON_RESPONSE` if the header is missing or doesn't contain `application/json`. This check uses a simple substring match which handles common variants like `application/json; charset=utf-8`. Second, the `response.json()` call is wrapped in its own try/catch block that throws `JSON_PARSE_ERROR` if the response body is malformed despite having the correct Content-Type.

The check happens after the HTTP status check, so 4xx/5xx errors are caught first. However, a server returning 200 OK with an HTML error page will be caught by the Content-Type check. The approach is sound and covers the primary crash scenario.

</details>

<details>
<summary>ErrorBoundary component implementation</summary>

The ErrorBoundary in `components/ErrorBoundary.tsx` is implemented as a React class component with the required static `getDerivedStateFromError` method and `componentDidCatch` lifecycle method. The state interface properly includes both `hasError: boolean` and `error: Error | null`. When an error occurs, `getDerivedStateFromError` returns the new state with `hasError: true` and the error object, triggering a re-render showing the fallback UI.

The `componentDidCatch` logs the error and component stack to the console for debugging. The render method displays a simple UI with "Something went wrong" title, the error message, and a "Try Again" button that calls `setState` to clear the error and attempt recovery. This is a correct, minimal implementation following React error boundary conventions.

</details>

<details>
<summary>App root wrapping in _layout.tsx</summary>

The `_layout.tsx` file wraps the entire app with the ErrorBoundary at the root level. The export default `RootLayout` function returns `<ErrorBoundary><AuthProvider><RootLayoutNav /></AuthProvider></ErrorBoundary>`. This placement ensures the boundary catches errors from AuthContext initialization, navigation logic in useEffect hooks, and any render errors in child screens. The placement is correct — the boundary must be a parent of the components it needs to protect.

</details>

<details>
<summary>Orphaned fetch calls audit</summary>

A grep for `fetch(` across all TypeScript/TSX files returns only one result: the fetch call inside the `request()` function in `api.ts`. This call is already protected by the Promise.race timeout (10 seconds) and the Content-Type validation added in this change. No other fetch calls exist in the codebase, so there are no orphaned calls without timeout protection.

</details>

<details>
<summary>TypeScript compilation</summary>

The build result file confirms TypeScript compilation passed with zero errors. The `tsc --noEmit` command returned exit code 0, confirming the new ErrorBoundary component, the modified api.ts, and the modified _layout.tsx all have correct types.

</details>

---

## File changes summary

- **services/api.ts**: Added Content-Type header validation and try/catch around JSON parsing in the `request()` function.
- **components/ErrorBoundary.tsx**: Created new React class component with getDerivedStateFromError and componentDidCatch.
- **app/_layout.tsx**: Added ErrorBoundary import and wrapped app root with `<ErrorBoundary>`.
- **constants/config.ts**: Minor change (IP address update, unrelated to P0 fixes).