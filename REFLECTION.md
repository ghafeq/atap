# Reflection

## Observations

I spent most of my time on the moment when Alex changes 2 employees to 4 and the price goes from £65 to £82. Nobody likes seeing a price go up after they've already read it. Alex will want to know why, and whether the cover changed too.

My early quote pages made this worse. I had the same numbers in several boxes, and the price got lost among them.

Some problems only showed up when I used it at phone size. The text on the cover cards was too small to read comfortably, and the bar at the bottom moved when I pressed the button. I fixed both.

I didn't interview or test with any business owners. All of this comes from the brief and from going through the prototype many times myself.

## Reasoning

There are three pages of questions and then a page to check the answers. I started with four. Turnover and past claims came last, after cover, and by then Alex would think the questions about the business were finished. I moved them to the first page. That page is longer now, but everything on it is about the business. The check page adds a click, and I kept it because a wrong answer is easier to fix before there's a price attached to it.

<img src="docs/images/reflection/question-pages.gif" width="800" alt="Recording: the three pages of questions, then the page to check the answers.">

To correct the quote, Alex opens a drawer. The other option was to send them back to the question page. But then they'd leave the price they were trying to fix and have to find their way back. With the drawer, Cancel puts them exactly where they were.

<img src="docs/images/reflection/edit-drawer.gif" width="800" alt="Recording: Alex opens the drawer, types 4 employees and presses Cancel. The quote still says 2 employees and £65.">

The old price took a few tries. I first put £65 beside £82, and it looked like part of the new price. Then I moved it below in small grey text, which was too easy to miss for something Alex needs to decide. Now it's below in normal size, followed by one line with the difference and the reason. That line stays on the page. A message that fades after a few seconds could be gone before Alex has finished reading.

<img src="docs/images/reflection/old-price.gif" width="800" alt="Recording: Alex opens Edit employees, types 4 and saves. The price changes from £65 to £82, with the old price and the reason below it.">

I also built a separate page for accepting the quote, then deleted it. It repeated what the quote page had just said. Alex now accepts on the quote page, where the price and the cover are. If they edit an answer after that, they have to accept again, because the quote they agreed to no longer matches the business.

<img src="docs/images/reflection/accept-on-quote.gif" width="800" alt="Recording: Alex presses Accept £82 a month on the quote page and goes straight to payment.">

Stock spoilage isn't covered, and a bakery could easily assume it is. I say so while Alex is choosing cover, and again on the quote, before they accept. Finding out after paying would be much worse.

<img src="docs/images/reflection/not-covered.gif" width="800" alt="Recording: stock spoilage is named as not covered on the Cover page, and again in the quote document beside the price.">

## Trade-offs

The brief gives two prices, so the demo has two. If you try 3 employees, it tells you there's no demo price. I could have made up a formula and let you try any number, but then you'd be judging prices I invented.

Answers are saved in the browser, so Alex can start without an account. The cost is that they can't begin on a laptop and finish on a phone, and anyone using the same browser can see the answers. If I learned that people often stop halfway and switch devices, I'd offer to email a link. I still wouldn't ask for an account before showing a price.

The form asks for everything before it shows a price. A rough price after two questions would keep more people interested, but it could change by the end, and a price that changes is the problem I was trying to handle carefully. I'd test the rough price if many people left before the quote.

I built a design system for a prototype with seven pages, which is more than it needs. For a quick test of one idea I'd use an existing library. Here I wanted errors, keyboard focus and dark mode to work the same way everywhere, and I wanted to show how I'd set it up for a team.

## Next steps

First I'd sit down with five or six small business owners and ask them to change the number of employees. Then I'd ask why the price changed and what isn't covered. If they can't tell me, the quote page needs more work.

I've been through it on my own phone and it went smoothly, but that's one phone. It still needs checking on others and with a screen reader. Someone who knows UK insurance rules should read the wording, especially the note about staff claims.

After that, I'd look at where people give up. My guess is turnover, because you may have to go and look it up.

## How I worked

I built this with Claude Code. I made the design decisions and reviewed the pages one at a time. Claude wrote most of the code and helped draft this reflection.

I didn't want to repeat myself in every prompt, so my decisions are written down as skills: short rule files that Claude reads before a task. The design system skills cover how things look and behave, such as colour, spacing and motion. The engineering skills cover clean code, performance, quality review, security, system design, testing and user flow.

The one I'd use again first is quality review, because it has to show proof for every score. It marked down my quote page because the line about what isn't covered was only 12px on a phone. We'd both missed it.

Claude can still skip a rule, so the ones that matter most also have automatic tests.
