# Trade OS Demo

A browser simulator for a small building firm’s job workflow. Follow a fictional loft conversion from the first phone call or web enquiry to a site visit, an itemised quote, a deposit and the final payment. The customer conversation and the job log advance together.

Use it to walk through an office process with a team, teach a booking workflow or prototype the order of events without connecting a customer database. Every message and payment is simulated. The quote arithmetic runs locally.

## Run it

Download the project, extract it and open [index.html](index.html) in a modern browser. No installation, server, account or network connection is needed.

1. Choose **Phone call** or **Web form**.
2. Select **Play demo** or advance manually with **Next step**.
3. Select a segment in the progress bar to pause at any of the 12 stages. The fifth segment shows the itemised quote.
4. Open **How does the quote work?** to inspect the totals at any time.

Changing the source starts a fresh example. Reset returns to the first enquiry. All controls work with the keyboard using Tab and Enter or Space.

## Adapt the example

Edit the example items and the two opening conversations in [journey.js](journey.js). Prices are integer pence, so `unitPence: 12500` means £125 per unit. The example uses 20% VAT and a 25% deposit. Prices and percentages are illustrative.

The same file can be loaded from Node.js to exercise a custom quote without a browser.

```js
const { priceQuote, buildJourney, gbp } = require('./journey.js');
const quote = priceQuote([{ label: 'Fitting', units: 2, unitPence: 12500 }], 20, 25);
console.log(gbp(quote.total), gbp(quote.deposit)); // £300 £75
console.log(buildJourney('form', quote).map(step => step.stage));
```

[app.js](app.js) handles playback and rendering. [styles.css](styles.css) controls the desktop and mobile layouts. The interface uses system fonts and has no third-party scripts, analytics, storage or external service integrations.

## Tests and contributions

Run `node --test journey.test.js` with Node.js 20 or newer. The tests cover quote rounding, input validation, stage order and the two enquiry routes.

For a UI change, check both enquiry sources, pause and reset during playback, and verify that the final stage is **Closed**. Include those checks in a pull request. Use fictional examples only and leave customer records, credentials and live endpoints out of issues and contributions.

## Licence

The files in this repository are available under the [MIT licence](LICENSE).
