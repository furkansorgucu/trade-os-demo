// The same data powers the customer view, event log and job tracker.
// All amounts are integer pence. Round the tax and deposit once apiece.
const TradeJourney = (() => {
  const example = [
    { label: 'Dormer structure and roof', units: 1, unitPence: 1680000 },
    { label: 'Structural beams', units: 2, unitPence: 160000 },
    { label: 'Staircase and fitting', units: 1, unitPence: 240000 },
    { label: 'First fix electrics', units: 1, unitPence: 140000 },
  ];

  function priceQuote(items, vatPercent = 20, depositPercent = 25) {
    if (!Array.isArray(items) || !items.length) throw new TypeError('Add a quote item');
    for (const rate of [vatPercent, depositPercent]) {
      if (!Number.isInteger(rate) || rate < 0 || rate > 100) {
        throw new RangeError('Use a whole percentage between 0 and 100');
      }
    }
    const lines = items.map(({ label, units, unitPence }) => {
      if (!Number.isSafeInteger(units) || units < 1 ||
          !Number.isSafeInteger(unitPence) || unitPence < 0) {
        throw new RangeError('Use positive whole quantities and non-negative integer pence');
      }
      return { label, units, amount: units * unitPence };
    });
    const net = lines.reduce((sum, item) => sum + item.amount, 0);
    // Even at 100% VAT, the multiplication for the deposit must stay exact.
    if (net > Number.MAX_SAFE_INTEGER / 200) throw new RangeError('Quote too large');
    const vat = Math.round(net * vatPercent / 100);
    const total = net + vat;
    const deposit = Math.round(total * depositPercent / 100);
    return { lines, net, vatPercent, vat, total, depositPercent, deposit, balance: total - deposit };
  }

  function gbp(pence) {
    return (pence / 100).toLocaleString('en-GB', {
      style: 'currency', currency: 'GBP', minimumFractionDigits: pence % 100 ? 2 : 0,
    });
  }

  function buildJourney(source, quote = priceQuote(example)) {
    if (source !== 'phone' && source !== 'form') throw new RangeError('Unknown enquiry source');
    const phone = source === 'phone';
    const steps = [
      ['Enquiry', 'Sam', phone
        ? 'Hi, I’m calling about turning our loft into a bedroom. Could you take a look?'
        : 'I’d like a quote for a loft conversion. Can you visit next week?',
        phone ? 'Phone enquiry logged' : 'Website enquiry logged'],
      ['Qualified', 'Builder', phone
        ? 'Of course. You mentioned a dormer and a new staircase. We can check the space on Tuesday.'
        : 'Thanks for your enquiry, Sam. We can measure up on Tuesday and talk through the staircase.',
        'Loft conversion selected'],
      ['Visit booked', 'Sam', 'Tuesday at 10 works for me. See you then.', 'Survey booked for Tuesday at 10 am'],
      ['Inspected', 'Builder', 'We’ve measured the loft and checked the access. I’ll include the staircase and electrics in the quote.', 'Survey complete'],
      ['Quote sent', 'Builder', 'Here’s the itemised quote. The deposit is part of the total.', 'Quote prepared for ' + gbp(quote.total)],
      ['Approved', 'Sam', 'The quote looks good. Let’s go ahead.', 'Quote approved'],
      ['Deposit paid', 'Builder', 'We’ve received your ' + gbp(quote.deposit) + ' deposit. That leaves ' + gbp(quote.balance) + ' to pay.', 'Deposit recorded at ' + gbp(quote.deposit)],
      ['Scheduled', 'Builder', 'We’ve booked the team for Monday. We’ll arrive at 8 am.', 'Start date agreed'],
      ['In progress', 'Builder', 'The dormer is in place. The staircase goes in next.', 'Work started'],
      ['Complete', 'Sam', 'I’ve checked the finished room. Everything looks good.', 'Customer signed off the work'],
      ['Balance paid', 'Builder', 'Thanks, Sam. We’ve received the final ' + gbp(quote.balance) + '.', 'Balance cleared'],
      ['Closed', 'Builder', 'Your receipt is ready. How did the project go?', 'Job closed and feedback requested'],
    ];
    return steps.map(([stage, who, text, event]) => ({
      stage, who, text, event, quote: stage === 'Quote sent' ? quote : null,
    }));
  }

  return { buildJourney, priceQuote, gbp, example };
})();

if (typeof module !== 'undefined') module.exports = TradeJourney;
