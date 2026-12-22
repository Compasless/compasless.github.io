// Headings are clockwise from magnetic north. Each cell holds a published
// angular change. Keep the reported precision even if display rounding differs.
const $ = selector => document.querySelector(selector);
const tickLayer = $('#ticks');
for (let step = 0; step < 180; step++) {
  const tick = document.createElementNS(tickLayer.namespaceURI, 'path');
  const major = step % 15 === 0;
  const minor = step % 5 === 0;
  tick.setAttribute('d', 'M250 18v' + (major ? 23 : minor ? 16 : 8));
  tick.setAttribute('transform', 'rotate(' + step * 2 + ' 250 250)');
  tick.setAttribute('stroke-width', major ? '3' : '1.5');
  tick.setAttribute('stroke', major ? '#fafaf8' : minor ? '#9a9a9a' : '#626266');
  tickLayer.append(tick);
}

const readings = [];
let selected;
function show(reading) {
  const {name, turn, start, finish, degrees, button} = reading;
  if (selected) selected.setAttribute('aria-pressed', 'false');
  button.setAttribute('aria-pressed', 'true');
  selected = button;
  $('#dial-label').textContent = name.toUpperCase() + ' / ' + turn;
  $('#angle').textContent = degrees.toFixed(1) + '°';
  $('#error').textContent = degrees === 90 ? 'On target' : (90 - degrees).toFixed(1) + '° short';
  $('#sector').setAttribute('transform', 'rotate(' + start + ' 250 250)');
  const rad = degrees * Math.PI / 180;
  const x = 250 + 159 * Math.sin(rad);
  const y = 250 - 159 * Math.cos(rad);
  const trace = $('#trace');
  trace.setAttribute('d', 'M250 91 A159 159 0 0 1 ' + x + ' ' + y);
  $('#needle').setAttribute('transform', 'rotate(' + degrees + ' 250 250)');
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches && trace.animate) {
    const length = 159 * rad;
    trace.animate([{strokeDasharray:'0 1000'}, {strokeDasharray:length + ' 1000'}],
                  {duration:360,easing:'ease-out'});
  }
  $('figcaption').textContent = name + ' · Turn ' + turn + ' · ' + start.toFixed(1) + '° → ' + finish.toFixed(1) + '°';
}

for (const row of document.querySelectorAll('tbody tr')) {
  const headings = row.dataset.headings.split(' ').map(Number);
  for (const [index, cell] of [...row.querySelectorAll('td')].entries()) {
    const button = document.createElement('button');
    const entry = {
      button, name: row.cells[0].textContent, turn: index + 2,
      start: headings[index], finish: headings[index + 1],
      degrees: parseFloat(cell.textContent)
    };
    button.textContent = cell.textContent;
    button.setAttribute('aria-pressed', 'false');
    button.setAttribute('aria-label', entry.name + ', turn ' + entry.turn + ', ' + entry.degrees + ' degrees');
    button.addEventListener('click', () => show(entry));
    button.addEventListener('keydown', e => {
      const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -3, ArrowDown: 3 }[e.key];
      if (!step) return;
      e.preventDefault();
      const next = readings[readings.indexOf(entry) + step];
      if (next) {
        next.button.focus();
        show(next);
      }
    });
    cell.replaceChildren(button);
    readings.push(entry);
  }
}
$('figure').hidden = false;
$('#hint').hidden = false;
show(readings[1]);
