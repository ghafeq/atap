# Link

Status: built on 2026-12-26, from the links that Atap already had. Tested in one desktop browser.

Words that lead somewhere else. For something that must look like a button, use [LinkButton](../button/button.md). For something that happens on this page, use a [Button](../button/button.md).

```tsx
<Link href="https://www.gov.uk/employers-liability-insurance" newTab standalone>Read more on GOV.UK</Link>
```

The page needs `styles.css` from `packages/typography` and `packages/icon`, and `tokens.css` from `color`, `spacing`, `sizing`, `border` and `motion`.

## Props

| Prop | Values (default first) |
| --- | --- |
| `href` | Where it goes |
| `children` | The words. They say where it goes, so never "Click here". |
| `tone` | brand, inherit. `inherit` is for a coloured surface, such as an Alert. |
| `standalone` | false or true. True when it stands alone and not in a sentence. |
| `newTab` | false or true. It shows an icon, and a screen reader hears `newTabLabel`. |

## States

All are ours.

| State | Look |
| --- | --- |
| At rest | `color-link`, and a line under it, `font-link` |
| Under the pointer | `color-link-hover`, and the line is `border-width-emphasis` thick |
| Pressed | `color-link-hover` |
| Focus | The usual ring, `focus-ring` |

With `inherit` only the line changes.

## Rules

1. **Always underlined (ours).** Colour alone does not say that it can be pressed.
2. **A link that stands alone is at least 24px high (ours).** A link in a sentence is the only exception to [target sizes](../../../docs/design-language/accessibility/rules.md#touching-and-clicking).
