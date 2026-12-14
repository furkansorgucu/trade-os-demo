'use strict';

const { buildJourney, gbp, priceQuote, example } = TradeJourney;
const byId = id => document.getElementById(id);
const sources = document.querySelectorAll('[data-source]');
const run = byId('run');
const speed = byId('speed');
const chat = byId('chat');
const log = byId('log');
const pipeline = byId('pipeline');
const quote = priceQuote(example);
let steps;
let current = 0;
let timer = null;

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function quoteTable(q) {
  const table = element('table');
  table.append(element('caption', 'Example quote'));
  const row = (label, pence, style) => {
    const tr = element('tr', undefined, style);
    const th = element('th', label);
    th.scope = 'row';
    tr.append(th, element('td', gbp(pence)));
    table.append(tr);
  };
  for (const item of q.lines) {
    row(item.label + (item.units > 1 ? ' × ' + item.units : ''), item.amount);
  }
  row('Subtotal', q.net);
  row('VAT (' + q.vatPercent + '%)', q.vat);
  row('Total', q.total, 'total');
  row('Deposit (' + q.depositPercent + '%)', q.deposit);
  row('Balance', q.balance);
  return table;
}

function display() {
  const finished = current === steps.length - 1;
  const playing = timer !== null;
  byId('status').textContent = steps[current].stage;
  byId('count').textContent = 'Step ' + (current + 1) + ' of ' + steps.length;
  byId('state').textContent = finished ? 'Complete' : playing ? 'Playing' : current ? 'Paused' : 'Ready';
  run.textContent = finished ? 'Replay' : playing ? 'Pause' : current ? 'Resume' : 'Play demo';
  byId('next').disabled = finished;
  byId('reset').disabled = !playing && !current;

  chat.replaceChildren();
  log.replaceChildren();
  steps.forEach((step, i) => {
    const marker = pipeline.children[i];
    marker.setAttribute('aria-current', i === current ? 'step' : 'false');
    marker.classList.toggle('passed', i < current);
    if (i > current) return;
    const message = element('article', undefined, step.who === 'Sam' ? 'customer' : 'builder');
    message.append(element('b', step.who), element('p', step.text));
    if (step.quote) message.append(quoteTable(step.quote));
    chat.append(message);
    const event = element('li');
    event.append(element('span', String(i + 1).padStart(2, '0')), element('span', step.event));
    log.append(event);
  });
  chat.scrollTop = chat.scrollHeight;
  log.scrollTop = log.scrollHeight;
}

function stop() {
  clearInterval(timer);
  timer = null;
}

function jumpTo(index) {
  stop();
  current = index;
  display();
}

function play() {
  stop();
  if (current === steps.length - 1) current = 0;
  timer = setInterval(() => {
    current++;
    if (current === steps.length - 1) stop();
    display();
  }, Number(speed.value));
  display();
}

function selectSource(source) {
  steps = buildJourney(source, quote);
  sources.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.source === source)));
  byId('channel').textContent = source === 'phone' ? 'Phone call' : 'Web form';
  pipeline.replaceChildren();
  steps.forEach((step, i) => {
    const button = element('button');
    button.title = step.stage;
    button.setAttribute('aria-label', 'Step ' + (i + 1) + ', ' + step.stage);
    button.addEventListener('click', () => jumpTo(i));
    pipeline.append(button);
  });
  jumpTo(0);
}

sources.forEach(button => button.addEventListener('click', () => selectSource(button.dataset.source)));
run.addEventListener('click', () => timer === null ? play() : jumpTo(current));
byId('reset').addEventListener('click', () => jumpTo(0));
byId('next').addEventListener('click', () => jumpTo(Math.min(current + 1, steps.length - 1)));
speed.addEventListener('change', () => { if (timer !== null) play(); });
byId('breakdown').append(quoteTable(quote));
selectSource('phone');
