# Accessibility rules

Status: approved.

**Labels:** **source** means WCAG 2.2 level A or AA requires it. **ours** means we chose to go further, or chose one of several ways.

The number after a rule is its place in [WCAG 2.2](https://www.w3.org/TR/WCAG22/), W3C.

---

## Minimums

No project can switch these off.

### Seeing

1. **Text has a contrast of at least 4.5 (ours, from 1.4.3).** WCAG allows 3 for large text. One number is easier to follow and to test.
2. **Icons, edges of controls and the focus ring have at least 3 (source: 1.4.11).** People must be able to find a control and see its state.
3. **Disabled parts and pure decoration need no contrast (source: 1.4.3, 1.4.11).** Read-only is not disabled, so it does.
4. **Colour is never the only sign (source: 1.4.1).** Add words, an icon or a shape. Some people cannot tell the colours apart.

### Touching and clicking

1. **No target is smaller than 24 by 24px (ours, from 2.5.8).** Use `--size-target-minimum`. WCAG has more exceptions. Our only one is a link inside a sentence.
2. **On touch, main controls are at least 44 by 44px (ours, from 2.5.5, level AAA).** These are buttons, fields and choices. The one exception is a calendar day on a small phone, which may be 40px wide.
3. **With a mouse on a large screen, controls may be smaller (ours).** A mouse is more exact than a finger. [Sizing](../../sizing-design/references/rules.md) sets the sizes. **Risk:** a laptop with a touchscreen usually counts as having a mouse, so people who tap get the smaller sizes.
4. **Small versions are only for tight places, such as a table (ours).**
5. **Measure the area that reacts, not the picture (ours).** A small icon can have a larger invisible area. Those areas must not overlap.

### Keyboard and focus

1. **Everything works with a keyboard (source: 2.1.1).** [Interaction](../../interaction-design/references/rules.md) says which keys do what.
2. **Focus never gets stuck (source: 2.1.2).** A dialog may hold it if Escape closes the dialog.
3. **Focus is always visible when people use a keyboard (source: 2.4.7).** Never remove the outline without a replacement. One exception (the owner, 2026-12-25): the [OTP Input](../../../../packages/components/otp-input/otp-input.md) has no ring while it checks a code.
4. **The focused part is never fully covered (source: 2.4.11).** Watch for sticky bars. [Elevation](../../elevation-design/references/rules.md#layers) says how to leave room.
5. **The focus ring is at least 2px thick (ours, from 2.4.13, level AAA).** [Borders](../../border-design/references/rules.md#focus-ring) sets its look.

### Zoom, small screens and text

1. **Everything works at 320px wide (source: 1.4.10).** This is also a 1280px screen at 400% zoom. Only parts that need two directions, such as wide tables, may scroll sideways.
2. **Everything works with text at 200% (source: 1.4.4).** Do not give boxes with text a fixed height.
3. **Nothing is cut off when people add space to text (source: 1.4.12).** Test with line height 1.5, paragraph spacing 2, letter spacing 0.12 and word spacing 0.16, each times the font size.

### Motion

1. **Reduced motion is always respected (ours).** [Motion](../../motion-design/references/rules.md#reduced-motion) says how.

---

## Components and patterns

1. **Every control has a name, a role and a state that a screen reader can read (source: 4.1.2).** Real HTML controls give most of this for free.
2. **Every field has a visible label (ours, from 3.3.2).** A placeholder is not a label, because it goes away when people type.
3. **An error says in words which field is wrong and what the problem is (source: 3.3.1).** A red edge alone does not.
4. **A tooltip can be closed without moving the pointer or focus, and the pointer can move onto it (source: 1.4.13).** We use Escape to close it (ours).
5. **People can review and correct before a legal or payment step (ours, from 3.3.4).** WCAG also accepts other ways, such as undo.
6. **Do not ask for the same thing twice in one process (source: 3.3.7).** Fill it in, or let people pick it. You may ask again if it is essential, needed for security, or no longer valid.
7. **Warn before time runs out, and let people extend it (ours, from 2.2.1).** Give at least 20 seconds to answer, with one simple action. WCAG also accepts turning the limit off or changing it.

---

## Tokens

| Token | Value | Used for |
| --- | --- | --- |
| `--size-target-minimum` | 24px | The smallest any target may be |
| `--size-target-default` | 44px | Main controls on touch |

They are the same for every brand. Components use the tokens in `packages/sizing`, which never go below these.

Contrast has no token. `packages/color/contrast.mjs` checks it, for our colours and for every brand.
