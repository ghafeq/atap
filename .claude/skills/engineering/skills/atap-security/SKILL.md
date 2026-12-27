---
name: atap-security
description: Security and privacy rules for Atap, covering the security headers, what may be saved in the browser, card details, personal details, links and dependencies. Use when changing next.config.ts, storage, the payment page or a form that asks for personal details, when adding a dependency, script, embed, request, log or link to another site, or when someone asks about security, privacy or data. Not for how saved data is read and versioned, which belongs to atap-system-design.
---

# Atap security and privacy

Atap has no server of its own and no accounts. What can still go wrong: card details that stay behind, personal details that leave the browser, and another site that shows Atap inside its own page.

## Personal details

| What | May be saved | May be sent |
| --- | --- | --- |
| Card number, expiry, security code, name on card | Never. They stay in the state of the payment page. | Never, also not to the simulated service |
| Business name, address, contact name, email | In localStorage, until "Start again" | Never |
| Other answers, quote, policy | In localStorage, until "Start again" | Never |

1. Never put an answer in an address, a page title, a log or an error message.
2. Ask only for what the quote or the policy needs. Say why when it is not clear.
3. Tell people where their answers are, and how to delete them, in Demo controls, beside "Start again". It is on every page. The question pages do not say it, because a real product has no Demo controls (the owner, 2026-12-27). A real product says it on the page that asks, with a link to its privacy notice.
4. A new key in storage must also go when people press "Start again".
5. Only the test card can pay. Never use a real card, not even to test.

## Headers

They are in `next.config.ts`, for every address. `e2e/quality.spec.ts` fails when one goes missing.

1. Do not add another site to the content security policy to make something work. Serve the file ourselves.
2. `unsafe-inline` stays for scripts, because Next writes small ones into each page. The other way needs every page built on request. This is a known limit, so never put text from people into HTML by hand: no `dangerouslySetInnerHTML`.
3. `unsafe-eval` is for `next dev` only.
4. `frame-ancestors 'none'` stays.

## Links and dependencies

1. A link that opens a new tab says so in words.
2. A new dependency needs a reason that a few lines of our own code cannot meet. Run `npm audit` after it.
3. No keys, tokens or real personal details in the repository. The sample is Willow Bakery, with an address that ends in .example.

## Before you finish

- The journey test passes. It looks for the card number in storage and for files that the headers blocked.
- `npm audit` finds nothing, or you report what it finds.
- After "Start again", localStorage holds none of the answers.
