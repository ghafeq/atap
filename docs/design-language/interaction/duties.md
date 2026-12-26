# Duties from the motion documents

Status: approved.

Every duty that the motion documents give to interaction. "Where" is the motion document. "Covered in" is the interaction rules: a section of [rules.md](rules.md), or a table in [patterns.md](patterns.md).

## For all patterns

| Duty | Where | Covered in |
| --- | --- | --- |
| Own the state. Motion only reads it. | principles, all specs | States 1 |
| Decide that the user cancelled, and set the state back | principles, all specs | Cancel 1 |
| Never wait for motion before accepting input | principles 3 | States 4 |
| Pass `none` for shortcuts, arrow keys, command menus and frequent actions, but not for Enter or Space on a button | rules, all usage notes | Triggers 3 |
| Pass `none` with Escape, and let the component decide | rules, Pop, Move, Reveal | Cancel 4 |
| Show press feedback before slow-starting motion | rules, Easing 4 | Triggers 4 |
| Keep the state clear without motion | rules, Reduced motion 1 | States 10 |
| Turn on an in-app reduced-motion setting on a parent | rules, all usage notes | Pausing 5 |
| Load `tokens.css` once for the whole app | all usage notes | Here: without it, nothing moves as designed |
| Do not ship the slow-playback setting | rules, usage of Move, Track, Reveal, Loop | Here: it is only for checking |

## Pop

| Duty | Where | Covered in |
| --- | --- | --- |
| Set `shown` | specs, usage | Pop: States |
| Keep Pop mounted, and give each item its own key | usage, Incorrect | States 6. Here: a wrong key gives an item the wrong identity |
| Move the focus if a focused item gets hidden | usage | Pop: Focus |
| Put `dir="rtl"` on Pop or a parent for right-to-left text | specs | Here: Pop cannot see the direction in another way |

## Roll

| Duty | Where | Covered in |
| --- | --- | --- |
| Change the value and `direction` in one update | usage | Roll: States |
| Pass the direction, because motion cannot know what "more" means | specs | Triggers 6 |
| Cancel by setting the old value and flipping the direction | specs, usage | Roll: Cancel |
| Format the number, with the same number of decimals | specs, usage | Roll: States |
| Show errors and changed buttons at once, outside Roll | specs, usage | Errors 1 |
| Announce the value if people must know | usage | Roll: Announcement |
| Pass `none` for real typing and values that tick | specs, usage | Roll: Trigger |

## Move

| Duty | Where | Covered in |
| --- | --- | --- |
| Set `open`, and keep Move mounted | specs, usage | Move: States |
| Move the focus in, and back | specs, usage | Focus 1 and 2 |
| Make the page behind `inert`, but no parent of Move | specs, usage | Focus 3 and 4 |
| Stop the page behind from scrolling | specs, usage | Focus 3 |
| Handle Escape | specs, usage | Move: Cancel |
| Put the button inside the card, not around Move | specs, usage | Triggers 5 |
| Give the dialog a role and a label | usage, Correct | Announcements 5 |
| Keep the detail's content until Move removes it | usage, Incorrect | States 6 |

## Sequence

| Duty | Where | Covered in |
| --- | --- | --- |
| Set `done` only when the work is finished, and as soon as it is | specs, usage | States 7 |
| Pass `none` when the page loads already finished | specs, usage | States 8 |
| Act at once when a button is pressed midway | specs | Sequence: Keyboard |
| Announce the result separately | specs, usage | Sequence: Announcement |
| Move the focus if a part that leaves has it | usage | Focus 5 |
| Never use it for errors | specs, usage | Errors 2 |
| Keep Sequence mounted | usage | States 6 |
| Give `reveal` a fixed height, or put nothing after it. Center it. | specs, usage | Sequence: layout duties |

## Track

| Duty | Where | Covered in |
| --- | --- | --- |
| Listen to `scrollend`, read `restingIndex`, skip `null`, set `selectedIndex` | specs, usage | Touch 4 |
| Change content at once, and do not wait for the row | specs, usage | Track: States |
| Always answer a swipe. Reject with the new index, then the old one. | specs | Touch 5 |
| Start two or three items away for a first arrival | specs, usage | Track: States |
| Make the row work with the keyboard | usage | Track: Keyboard |
| Turn ArrowLeft and ArrowRight around in right-to-left rows | usage | Keyboard 6 |
| Show the selected item with more than size | specs, usage | States 10 |
| Give Track, or a parent, a width | usage | Track: last line |
| Turn `linked` parts around in right-to-left rows | specs | Here: their CSS belongs to the page |

## Reveal

| Duty | Where | Covered in |
| --- | --- | --- |
| Set `revealed` as soon as the new scene is ready | usage | Reveal: States |
| Never use it to hide a wait | specs, usage | Loading 3 |
| Work out `origin` from the tap. Leave it out for a key. | specs, usage | Reveal: Trigger |
| Move the focus into the new scene | usage | Focus 6 |
| Give the new scene a solid background | specs, usage | Reveal: last line |
| Use a picture that the browser may read, and give it an `alt` | specs, usage | Reveal: Announcement and last line |

No longer a duty: holding the origin while the circle moves, and working out if Reveal is still moving. Reveal does both.

## Loop

| Duty | Where | Covered in |
| --- | --- | --- |
| Set `active` when work starts. Clear it when work ends, fails or is cancelled. | specs, usage | Loop: States |
| Offer a pause, and set `paused` | specs, usage | Pausing 1 to 4 |
| Say in words that work is going on | specs, usage | Loading 1 |
| Show an error at once | specs, usage | Errors 1 |
| Show progress when it is known. Use nothing for short waits. | specs, usage | Loading 2 and 6 |
| Use one Loop on a screen | specs, usage | Loading 4 |
| Check the contrast of anything on top | specs, usage | Loop: last line |

## No longer a duty for Pop

Passing `transition="together"` when the group is shown again midway. Pop does it by itself.
