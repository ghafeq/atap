# File Upload

Status: approved on 2026-12-25. Built. "Approved" does not mean tested everywhere: see "Checked". The movement is based on [File dropzone](https://transitions.dev/detail.html?t=file-dropzone) of transitions.dev.

A field where people choose files or drop them. It checks the files and shows how far they are. **It does not send them: your product does.**

```tsx
<FileUpload
  label="Photos of the damage"
  hint="PNG or JPG, up to 10 MB"
  multiple
  accept="image/png,image/jpeg"
  maxSize={10_000_000}
  files={files}          // [{ id, name, size, status: "uploading", progress: 0.4 }]
  onAdd={upload}         // the files that passed the checks
  onRemove={remove}
  onRetry={retry}
/>
```

The page needs `styles.css` from `packages/typography`, and `tokens.css` from `color`, `spacing`, `sizing`, `shape`, `border`, `elevation` and `motion`. The project serves `packages/icon/icons.svg` as `/icons.svg`.

## Props

| Prop | What it does |
| --- | --- |
| `label` | Required. What the files are. |
| `hint` | Which files work. Always say it if there is a limit. |
| `files` | All files that people see. Each has an `id`, a `name`, a `size` in bytes and a `status`. |
| `onAdd`, `onRemove`, `onRetry` | Without `onRetry` there is no Retry button |
| `multiple`, `maxFiles` | Without `multiple`, a new file takes the place of the old one: set `files` to only the new one |
| `accept`, `maxSize` | The checks. `accept` is written as in HTML. |
| `status`, `statusLabel` | About the whole field, such as "Add at least one photo" |
| `required`, `disabled` | As in our other fields |
| `labels` | Our words, for another language |

## A file

| `status` | What people see |
| --- | --- |
| `uploading` | The bar and a percentage. Without `progress`, a bar that moves, because nobody knows how much is left. |
| `success` | A filled tick. The bar folds away. |
| `warning` | A filled triangle and your words. The file was uploaded. |
| `danger` | A filled octagon, your words, and Retry. The file was not uploaded. |

## What moves

| When | What happens |
| --- | --- |
| Files are over the area | It takes the colour of a choice, the icon rises 4px, and the words become "Drop to add" |
| A file is added | Its row opens, and what is below slides down |
| It is done | The bar reaches its end, the percentage becomes the tick, and then the bar folds away |
| A file is removed | It fades, and its row closes |
| Reduced motion | Only colours and fades |

## Rules

1. **The server checks every file again.** People can get around the checks here, and the browser does not know the type of every file.
2. **Say in `danger` what happened and what to do:** "The connection was lost. Try again."
3. **Only show real progress.** Without it, leave `progress` out.
4. **People can always choose files with a press.** Dropping is a second way, and it is not offered on touch.
5. **The form does not send the files by itself.** Send the ids of the uploaded files with it.
6. **Refused files are named with the reason.** The others are still added.
7. **A file that is dropped beside the area does nothing.** Without this, the browser would open it and leave the page, and people would lose what they typed.

## Different from transitions.dev

| | transitions.dev | Ours | Why |
| --- | --- | --- | --- |
| Files | One at a time, and a new one replaces the last | A list, or one | Claims often need several |
| Tick | A line | Filled | [Icons](../../../.claude/skills/iconography-design/references/rules.md): the sign for how work ended |
| Area while dragging | Grows by 1% | Keeps its size and changes colour | We have no token for it, and the colour says more |
| Percentage to tick | Blurs | Fades and shrinks | As in our other statuses |
| Corners | 16px | 8px, or the brand's | [Shape](../../../.claude/skills/shape-design/references/rules.md) |
| Failed, warning, removing, Retry | Not there | There | Uploads fail often |

## Screen readers and keys

- Tab goes to the area, and Space or Enter opens the window of the device. Then Tab goes to Retry and to the cross of each file.
- Announced: uploading, uploaded, failed and refused. Never each step of the progress.
- After a file is removed, the focus goes to the next one, or back to the area. After Retry, it goes to the cross of the same file.

## Checked

- 11 tests. In one desktop browser: light and dark, contrast with our brand, Berry and Lime (words 5.7 or higher, edges and signs 3.3 or higher), a played upload, a failed one with Retry, a drop started by a script, removing, the focus, right to left, reduced motion, 320px, and text at 200%.
- **Not checked:** dragging a real file with the mouse, the file window of the device, a screen reader, a real phone, Safari, Firefox, Windows high contrast.

## To change it

In `packages/components`, run `npm run typecheck` and `npm test`. Then run `npm run example:file-upload` and look at the page in light and dark, at 320px and 1024px or wider.
