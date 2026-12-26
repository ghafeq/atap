# Reflection

> Draft. It is based on the decisions recorded in this project. Edit it into your own words before you hand it in.

## Observations

- **The price correction is the hardest moment.** Alex has a price in mind, changes one number and sees a higher one. Three questions follow: how much more, why, and is my cover still the same?
- **People cannot judge a price without its limits.** The cover, the excess and what is not covered matter as much as the £65.
- **A long form feels longer when its order makes no sense.** An early version asked for business details on a fourth page, after cover. They seemed to come from nowhere.
- **Repeating a fact does not make it clearer.** Early quote pages showed the same numbers in several boxes, and the price no longer stood out.

No users were interviewed or tested. These observations come from the brief and from reviewing the prototype again and again.

## Reasoning

| Decision | Why |
| --- | --- |
| Three question pages, then one page to check the answers | Each page has one topic. Alex can correct a mistake before asking for a price. |
| Edit in a drawer on the quote page | The quote stays in sight, and Cancel changes nothing. |
| Show £82 with "Before: £65" and one line with the reason | It answers how much, why and what stayed the same, in one place. |
| Keep the reason on the page, not in a toast | A toast goes away while Alex is still deciding. |
| Any saved edit ends the acceptance | Nobody can pay for a quote that no longer matches the answers. |
| Name "Not covered: Stock spoilage" while choosing cover | A bakery may expect it. It should not be a surprise on the quote. |
| Point out that staff claims are not covered | Alex has employees, and most UK employers need separate insurance by law. |

## Trade-offs

- **Only two prices exist.** Other answers show "No demo price" instead of an invented one. That is honest, but it limits what a reviewer can try.
- **Answers stay in one browser.** Alex can close the tab and come back without an account, but cannot continue on another device.
- **Payment is simulated.** Card, PayPal and Apple Pay show the choice, not the real sign-in or bank checks.
- **A design system took time.** It keeps the pages consistent and handles focus, errors and dark mode in one place, but it is larger than one prototype needs.
- **Some movement is only for feel.** The rolling price and the glow after paying support the moment. With reduced motion they only fade.

## Next steps

1. **Test with five or six small business owners.** Can they say why the price changed, and what is not covered?
2. **Test on real phones, in Safari and with a screen reader.** So far it was only checked in one desktop browser.
3. **Have the insurance wording checked** by someone who knows UK rules, above all the note about staff claims.
4. **Measure where people stop,** especially at turnover and earlier claims, which are the hardest questions.
5. **Connect a real price service,** and offer to save a quote and continue on another device.
