# Text styles in components and patterns

Status: approved. All choices here are ours.

A style covers every state of its part, because a state never changes size or weight. "+ medium" means the class `fw-medium`. The other additions are `font-numeric`, `font-link` and `font-previous`.

Most of these components are not built yet. This list is what to use when you build them.

## Components

| Component | Part | Style |
| --- | --- | --- |
| Button | Text, also while loading | `font-body` + medium |
| Text Input | Label | `font-body` + medium |
| | Typed text, placeholder, prefix, validation | `font-body` |
| | Hint, also of an option | `font-body-small` |
| Number Stepper | As Text Input. The number | `font-body` + numeric |
| Choice Card | Title | `font-body` + medium |
| | Description | `font-body-small` |
| Checkbox, Radio | Option, error | `font-body` |
| | Label of the group | `font-body` + medium |
| Select with Search | As Text Input. Options, empty, loading | `font-body` |
| | Name of a group of options | `font-body-small` + medium |
| Date Picker | As Text Input. Month | `font-heading-small` |
| | Weekdays | `font-body-small` |
| | Days | `font-body` + numeric |
| Alert | Title | `font-body` with `fw-medium` |
| | Message | `font-body` |
| | Action | `font-body` + medium |
| Card | Title | `font-heading-small` |
| | Description, content | `font-body` |
| Dialog, Drawer | Title | `font-heading-medium` |
| | Text, error | `font-body` |
| Progress Steps | Name | `font-body` + medium |
| | "Step 2 of 4" | `font-body` |
| | Description | `font-body-small` |
| | Number | `font-body` + medium + numeric |
| | "Skipped", error | `font-body-small` |
| Skeleton | No text | The line height of the style it replaces, so nothing jumps |
| Link | Words | As the words around it + link |
| Loader | Message | `font-body` |
| | Percentage | `font-body` + numeric |
| Price Display | Main price | `font-value-large` |
| | Smaller price | `font-value` |
| | Previous price | `font-body` + numeric + previous |
| | "Updating", "Out of date", error | `font-body` |
| Fact List | Name | `font-body` |
| | Value | `font-body` + medium + numeric. An amount that matters most: `font-value` |
| Status Tag, Selectable Tag, Tag Select | Text | `font-body-small` + medium. The large size: `font-body` + medium |
| Tooltip | Text | `font-body` |
| | Shortcut | `font-body-small` + medium |
| Accordion | Header | `font-heading-small`. In a Card: `font-body` + medium |
| Accordion | Header of a part inside a part | `font-body` + medium |
| | Content | `font-body` |
| Toast | Title, action | `font-body` + medium |
| | Message | `font-body-small`. For an error: `font-body` |
| Text Area | As Text Input. Character count | `font-body-small` + numeric |
| File Upload | Instruction, rejected, failed | `font-body` |
| | File name, Retry | `font-body` + medium |
| | Size, progress | `font-body-small` + numeric |
| Tabs | Tab | `font-body` + medium |
| | Counter | `font-body-small` + medium + numeric |

## Patterns

Components inside a pattern keep the styles above. These are the extra parts.

| Pattern | Part | Style |
| --- | --- | --- |
| Question Step | Question | `font-heading-xlarge` |
| | Explanation | `font-body-large` |
| Error Summary | Title | `font-heading-medium` |
| | Each error | `font-body` + link |
| Review Answers | Page title | `font-heading-xlarge` |
| | Groups | `font-heading-large` |
| | "Changed", "Unsaved" | Status Tag |
| Edit in Place | Value, "Saved", failure | `font-body` |
| Value Change | New value, with a "Changed" Status Tag | `font-body` |
| | Previous value | `font-body` + previous |
| Out-of-Date Lock | Title | `font-heading-small` |
| | Explanation | `font-body` |
| | Last updated | `font-body-small` + numeric |
| Async Action | Progress, result, failure | `font-body` |
| Save and Resume | Save status | `font-body` |
| | Restored, expired | Alert |
| Consent | Statement | `font-body-large` |
| | "Required", error | `font-body` |
| Checkout | Page title | `font-heading-xlarge` |
| | Sections | `font-heading-large` |
| | Total | `font-value-large` |
| | Declined | Alert |
| Confirmation | Message | `font-heading-xlarge` |
| | Explanation | `font-body-large` |
| | Reference number | `font-value` |
| | Next steps | `font-heading-large`, then `font-body` |
| Running Summary | Title | `font-heading-medium` |
| | Total in the sidebar | `font-value-large` |
| | Total in the phone bar | `font-value` |
| AI Fill | Request, source preview | `font-body` |
| | "Filled by AI" | `font-body-small` + medium |
| Demo Panel | Title | `font-heading-small` |
| | Controls | `font-body` + medium |
| | Notes | `font-body` |

## Code and tables

| Part | Style |
| --- | --- |
| Table caption | `font-heading-small` |
| Table text | `font-body` |
| Column heading | `font-body` + medium, in `color-text-secondary` |
| Row heading, total | `font-body` + medium |
| Amounts, dates and percentages in a table | `font-body` + numeric |
| IDs and hashes in a table | `font-code`, or `font-code-small` in a dense table |
| Code editor, code block | `font-code` |
| Line numbers | `font-code-small` |
| Code inside a sentence | `font-code-inline` |
| Keyboard shortcut | `font-body-small` + medium |
