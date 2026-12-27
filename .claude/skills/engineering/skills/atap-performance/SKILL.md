---
name: atap-performance
description: Performance limits for the Atap pages, covering JavaScript size, page jumps, first paint, images, fonts and requests, and how to measure them. Use when adding a dependency, image, font or request, when content appears late or the page jumps, when a page feels slow, or when someone asks about speed, loading or bundle size. Not for smooth animation, which belongs to motion-design, and not for typing speed, which atap-clean-code protects.
---

# Atap performance

Customers may be on a phone with a weak connection. The page must appear soon, stay still, and react at once.

## Limits

`e2e/quality.spec.ts` checks the ones marked with a test, on every page, at desktop and phone size.

| What | Limit | Test |
| --- | --- | --- |
| JavaScript that a page downloads, compressed | 200KB | Yes |
| Page jumps while loading (layout shift) | Under 0.02. Google calls 0.1 good, but our pages reach 0. | Yes |
| Requests to other sites | None | Yes |
| First paint, 1.6Mbps and a processor 4 times slower | 1.8 seconds | By hand |
| Largest paint, same conditions | 2.5 seconds | By hand |

A limit that is too low for a good reason is a decision for the owner. Do not raise it to make a test pass.

## Rules

1. **Reserve the space of what comes later.** Saved answers load after the first paint. Draw the frame, such as the steps, from the start, and only fill it in.
2. **A new dependency needs a number.** Compare the build with and without it.
3. **Load on demand only when it saves more than about 30KB on a page.** Never do it for Edit, Accept or Pay. Those must also work when the connection drops.
4. **Serve everything ourselves.** Fonts and images come from public/ or packages/. The security headers block the rest.
5. **Give every image a width and a height**, or a box with a fixed ratio.
6. **The splash screen lies over the page. It never delays the page behind it.**

## How to measure

- Use `npm run build` and `next start`. Numbers from `next dev` mean nothing.
- Count what the browser downloads, not every script in the HTML. Next adds a 38KB file with `noModule` that only old browsers load.
- Reload once before you measure jumps, because the splash screen covers the first visit.
- Give the number before and after. If a change does not move it, take the change out.

## Before you finish

- `npm run test:browser` passes.
- Your report has the numbers, and says that no real phone was used if that is so.
