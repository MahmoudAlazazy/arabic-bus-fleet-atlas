# Vercel Production Failure Report

## 1. Exact production failure

The production URL returned HTTP 200, but served the repository's development `index.html`. The document contained an empty `<div id="root"></div>` and loaded `/src/pages-client.tsx` directly. That source module is not a production browser bundle, so the application never mounted and the page appeared completely white.

## 2. First browser/runtime failure

The first failure is asset/module loading from the raw source entry point: `/src/pages-client.tsx` is requested in production instead of a generated asset. The response is therefore not a valid TanStack Start production document. React never reaches a successful mount or hydration; this is not primarily a LoginGate or Suspense failure.

## 3. HTTP and asset loading results

- `https://arabic-bus-fleet-atlas.vercel.app/` returned `200 OK` with `text/html; charset=utf-8`.
- The returned HTML referenced `/src/pages-client.tsx` and contained no rendered application markup.
- The deployed root did not serve the generated TanStack Start SSR document or generated Vite assets.
- Local builds previously succeeded, but the deployed build output was not being used by Vercel.

## 4. Root cause

There was no Vercel deployment configuration. The project’s default TanStack/Nitro build used the Cloudflare preset, while Vercel fell back to serving the repository root. Consequently, Vercel did not execute the SSR build output.

## 5. Responsible files

- `vite.config.ts`: TanStack Start/Nitro build configuration.
- `package.json`: build entry point.
- `vercel.json`: previously missing; this was the deployment configuration gap.
- `index.html`: the raw development fallback that was incorrectly served in production.

## 6. Vercel configuration issues

The deployment had no explicit framework/build configuration and did not select Nitro’s Vercel preset. No environment-variable or secret value was exposed or changed during the investigation.

## 7. Fixes implemented

Added `vercel.json` with:

```json
{
  "framework": null,
  "buildCommand": "NITRO_PRESET=vercel npm run build"
}
```

This makes the existing build produce `.vercel/output` with Vercel static assets and the TanStack Start SSR function. No application features or authentication settings were changed.

## 8. Local production build/preview results

`NITRO_PRESET=vercel npm run build` completed successfully and generated `.vercel/output/static` plus `.vercel/output/functions/__server.func`.

The normal `npm run build` also completes successfully. The Vercel preset build is the relevant verification for this deployment target.

## 9. Actual deployed production verification

Before this fix was deployed, the live URL was verified to return the raw source HTML described above. A post-deploy verification must be run against the new Vercel deployment URL after Vercel rebuilds the commit; this workspace cannot publish the deployment without repository/Vercel authorization.

## 10. Remaining issues

The configuration fix is ready, but the live URL will remain unchanged until this commit is deployed by the connected Vercel project. After deployment, verify `/`, a direct module route, hard refresh, Login inputs, and browser console/network requests.
