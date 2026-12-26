# OTP Input

Status: approved on 2026-12-25. Built. Its [motion](#motion) after Bencho is approved too. "Approved" does not mean tested everywhere: see [Tests](#tests).

A field for a one-time code from a message, an email or an app. "Source" is shadcn/studio [Input OTP](https://shadcnstudio.com/docs/components/input-otp?base=base), 5 (outlined) and 9 (outline grouped). "Ours" is our own choice.

```tsx
<OtpInput
  label="Code from the message"
  hint={wrong ? "Check the message, or ask for a new code" : "We sent 6 digits to the number that ends in 42"}
  group={3}
  onComplete={check}
  loading={checking}
  loadingLabel="Checking code"
  status={wrong ? "danger" : undefined}
  statusLabel="Wrong code"
/>
```

## Options

| Option | Values | Default |
| --- | --- | --- |
| `label` | Required | |
| `hint` | Where the code went, and how long it is | |
| `length` | 4 to 8 | 6 |
| `group` | 2, 3 or 4: a line after every so many characters | None |
| `characters` | `digits`, `letters-and-digits` (always capitals) | `digits` |
| `size` | `small`, `medium`, `large` | `large` |
| `value`, `defaultValue`, `onValueChange` | Only the characters, without spaces or lines | |
| `onComplete` | The last place was filled | |
| `status`, `statusLabel`, `loading`, `loadingLabel` | As in [TextInput](../text-input/text-input.md), but shown as a [StatusTag](../status-tag/status-tag.md), so one to three words | |

## How it works

- **One real field, drawn as boxes (source).** Screen readers, password managers and the code from a message find one normal field.
- **The next key changes the box with the ring.** On a full box, it replaces the character.
- **Paste works anywhere (ours).** A whole code replaces everything. Spaces, lines and words such as "Your code is" are left out.
- **It always reads from left to right (ours),** also in right-to-left languages.

| Key | What it does |
| --- | --- |
| Left, Right | One box back or on, never past the first empty one |
| Home, End | First box, end of the code |
| Backspace | Removes the character in the box, or the one before an empty box |

## A full code

Source: the [Code input](https://goshi-nu.vercel.app/?block=code-input) of Gōshi, where the boxes run together into one pill. Here they become a large [StatusTag](../status-tag/status-tag.md) (owner, 2026-12-25). Loading and errors are ours.

| Moment | What people see |
| --- | --- |
| **Full, with `loading`** | A wave runs through the boxes. Then they melt into a neutral tag: a turning circle and `loadingLabel` |
| **`status="success"`** | The tag turns green and says `statusLabel`. It stays. |
| **`status="danger"`** | The tag turns red. Then the boxes come back with a red edge and the same characters, now red, and shake. The tag moves to its place below them. |
| **`status="warning"`** | Nothing runs together. The tag shows below. |

- **Nothing starts by itself.** Set `loading` in `onComplete`, and the boxes run together.
- **People can type at any moment.** Remove the status when they do, and the boxes come back.
- **The tag says what happened, the `hint` says what to do (ours).** Change the hint with an error, such as "Check the message, or ask for a new code".
- **Words too long for the place of the boxes:** the boxes stay, and the tag shows below them (ours).
- **While it checks, the tag is plain neutral grey** (owner, 2026-12-25). So it has no focus ring for that moment, though the field keeps the focus. The ring comes back with the boxes, or around the green tag.
- **No icon beside the boxes** (owner, 2026-12-25). The sign is always inside the tag, with its words.

## Rules

1. **Use the groups of the message (ours).** If it says "123 456", use `group={3}`.
2. **Check in `onComplete` (ours),** so nobody has to press a button. Keep a button on the page if there is more to do.
3. **Never empty the field after a wrong code (ours).** People may have one digit wrong. Remove the error when they change something.
4. **Offer a new code below the field (ours),** with a ghost `Button`. It is not part of this component.
5. **Not for a password.** Use `PasswordInput`.

## Motion

Source: the [One-time code](https://bencho.dev/blocks/one-time-code) of Bencho, for everything but the melting.

| Moment | What moves | Tokens |
| --- | --- | --- |
| A character goes in, typed or pasted | It rises and gets sharp. The field has it at once. | `duration-popup`, `distance-enter`, `blur-swap` |
| The same moment | Its box dips and bounces back, as a pressed control does | `scale-press`, `duration-bounce` |
| The next box | The cursor glides there and stretches on its way, also back when people remove something | `duration-move`, and half of it for its front |
| The code is full, with `loading` | A wave of dips runs through the boxes, for 1.5 times `duration-move` | `scale-press`, `stagger-max` |
| Then | The boxes run together, and the tag opens to its words | `duration-move` |
| The tag is there | It lands a little too wide, then right | `scale-near`, `duration-bounce` |
| A wrong code comes back | The boxes shake, each a little later than the one before | `distance-exit`, `duration-bounce` |

- **The arrow keys move nothing,** as [Motion](../../../.claude/skills/motion-design/references/rules.md#when-to-use-no-motion) asks. Typing does, because the owner chose this reference.
- **An error that is there when the page opens does not shake.**
- The cursor blinks once per `motion-duration-wait`.
- The red tag stays for `motion-duration-bounce`. Then it moves down with `motion-duration-move` while the boxes return.
- With reduced motion, characters only fade in, the cursor stands still, and nothing dips, waves or shakes. The boxes change into the tag at once, and the red tag is below at once.
- The melting is an SVG filter in `gather.tsx`. It only runs on the way.

**Not taken from Bencho (ours):**

- **It empties the field after a wrong code.** Ours keeps the characters, so people can repair one.
- **Its boxes stay while it checks, without words.** Ours says "Checking code" in the tag.
- **Its sounds.**

## Sizes

The boxes are as high as a button of the same size. On a small phone they get narrower, not lower. With very large text they go on in a second row.

## Tests

- 11 tests.
- Seen in one desktop browser: typing, paste, arrows, select all, the way into the tag and back, results, light, dark, right to left, reduced motion, 320px, and 200% text at 320px.
- **Not checked:** the code from a real message, a screen reader, a real phone, Safari, Firefox, Windows high contrast, the Lime brand.
