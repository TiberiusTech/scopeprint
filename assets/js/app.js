// The whole tool is one live-updating form: any input change re-runs the
// estimate and rebuilds the proposal text.

const $ = id => document.getElementById(id);

function selectedFeatures() {
  return [...document.querySelectorAll('[data-feature]:checked')].map(el => el.value);
}

// Base days + (deliverables x complexity) + revision buffer. Deliberately
// simple: the number is a conversation starter, not a quote.
function estimate() {
  const complexity = Number($('complexity').value);
  const features = selectedFeatures().length;
  const days = 2 + features * complexity + Number($('revision').value);
  const risk = Math.min(100, 18 + features * 9 + complexity * 12);
  return { days, risk };
}

function proposal() {
  const client = $('client').value || 'Client';
  const project = $('project').value || 'Internal business tool';
  const goal = $('goal').value || 'Build a small, responsive tool that solves a concrete workflow problem.';
  const { days, risk } = estimate();

  const deliverables = selectedFeatures().map(f => `- ${f}`).join('\n')
    || '- Discovery and technical consultation';

  return `# Scope proposal - ${project}

Prepared for: ${client}

## Goal
${goal}

## Included deliverables
${deliverables}

## Estimate
- Delivery window: ${days} working days
- Scope risk: ${risk}/100
- Revision buffer: ${$('revision').value} day(s)

## Scope control
Features requested after approval are collected into a follow-up scope
with its own estimate. This keeps the original delivery date intact and
avoids silent scope creep on both sides.`;
}

function render() {
  const { days, risk } = estimate();
  $('days').textContent = days;
  $('risk').textContent = risk + '%';
  $('items').textContent = selectedFeatures().length;
  $('proposal').textContent = proposal();

  // Phase bars: rough weights, just to visualize where the effort goes.
  const phases = [
    ['Discovery', 35],
    ['Design', Math.min(92, 20 + selectedFeatures().length * 10)],
    ['Build', Math.min(96, 35 + days * 5)],
    ['Launch', Math.max(18, 80 - risk / 2)]
  ];
  $('map').innerHTML = phases.map(([name, value]) => `
    <div class="scope-row">
      <span class="muted">${name}</span>
      <div class="track"><span style="width:${value}%"></span></div>
    </div>`).join('');
}

document.querySelectorAll('input,textarea,select')
  .forEach(el => el.addEventListener('input', render));

$('copy').addEventListener('click', async () => {
  await navigator.clipboard.writeText(proposal());
  $('copy').textContent = 'Copied';
  setTimeout(() => { $('copy').textContent = 'Copy proposal'; }, 1200);
});

render();
