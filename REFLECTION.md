# Reflection

## Observations

I spent most of my time on the moment when Alex changes 2 employees to 4 and the price goes from £65 to £82. Nobody likes seeing a price go up after they've already read it. Alex will want to know how much more it is and why, and will probably wonder if the cover changed too.

My early quote pages made this worse. I had the same numbers in several boxes, and the price got lost among them.

The order of the questions also mattered more than I expected. At first, turnover and past claims were on a fourth page, after cover, and they seemed to come from nowhere. I moved them to the first page, next to the question about what the business does.

Some problems only showed up when I used it at phone size. The text on the cover cards was too small to read comfortably, and the bar at the bottom moved when I pressed the button. I fixed both.

I didn't interview or test with any business owners. All of this comes from the brief and from going through the prototype many times myself.

## Reasoning

Alex edits the answers in a drawer on the quote page, so the quote is still there and Cancel really does change nothing. After saving, £82 appears with "Before: £65 a month" and one line that says why. I kept that line on the page because a toast could disappear while Alex is still reading it.

If Alex accepts the quote and then edits an answer, the acceptance is cancelled. Otherwise they could pay for a quote that no longer matches their business.

I mention stock spoilage while Alex is choosing cover, since a bakery could easily assume it's included. The quote also says that claims from staff aren't covered. Alex has employees, and most UK employers need separate insurance for that by law.

## How I worked

I built this with Claude Code. I made the design decisions and reviewed the pages one at a time. Claude wrote most of the code and helped draft this reflection.

I didn't want to explain the same decisions in every prompt, so I built the project around skills. A skill is a short file of rules that Claude reads before it starts a task. If I change my mind about a rule, I change it there, and the next piece of work follows it.

The 14 design system skills decide how things look and behave. Colour, typography, spacing, sizing, shape, borders, elevation and icons keep a new page looking like the ones before it. Layout and responsive decide what moves where on a phone. Interaction covers focus, errors and what Cancel does. Accessibility sets minimums, such as 44px for buttons on a touch screen. Motion is why the rows of businesses on the 404 page stand still: anything that moves for longer than five seconds needs a pause button. Theming gives the dark mode.

The seven engineering skills decide how Atap works:

- User flow has the order of the screens, what happens when something fails, and the sentences that must stay word for word.
- System design keeps the price rules in one place and makes sure two presses on Pay still give one policy.
- Clean code says where code goes, and when to leave it alone.
- Performance limits each page to 200KB of JavaScript and doesn't let it jump while it loads.
- Security keeps card details out of the browser's storage and stops other sites from showing Atap inside their own page.
- Testing asks me to see a test fail before I trust it.
- Quality review scores every page and has to show proof for each score.

The quality review marked the quote page down because the line about what isn't covered was only 12px on a phone. Claude had added that line earlier and we'd both missed the size. It's 16px now.

Skills are still only instructions, and Claude can miss one. The rules I care about most also have automatic tests, which run on GitHub each time I push.

## Trade-offs

The brief gives two prices, so the demo has two. If you try 3 employees, it tells you there's no demo price. I didn't want to make one up, but it does mean there's less for you to play with.

Answers are saved in the browser. Alex can close the tab and come back without an account, but can't start on a laptop and finish on a phone.

Payment is pretend. PayPal and Apple Pay are there to show the choice, and they skip the sign-in a real customer would go through.

I also built a design system, which is more than a prototype this size needs. It took time. In return, errors, keyboard focus and dark mode work the same way on every page.

## Next steps

First I'd sit down with five or six small business owners and ask them to change the number of employees. Then I'd ask why the price changed and what isn't covered. If they can't tell me, the quote page needs more work.

I've been through it on my own phone and it went smoothly, but that's one phone. It still needs checking on others and with a screen reader.

Someone who knows UK insurance rules should read the wording, especially the note about staff claims.

After that, I'd look at where people give up. My guess is turnover, because you may have to go and look it up.
