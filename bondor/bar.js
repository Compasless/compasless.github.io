// the strip under the app: orders for the simulated vehicle
addEventListener('DOMContentLoaded', () => {
  const b = document.createElement('div'); b.className = 'cbar'; b.innerHTML = '<a href="../index.html">Compasless</a><p>The real Bondor, flying a simulated Arati.</p><div></div>'; document.body.append(b);
  const go = b.lastChild, add = (t, f) => { const x = document.createElement('button'); x.type = 'button'; x.textContent = t; x.onclick = () => f(x); go.append(x); };
  add('Dive', () => { if (!arati.s.armed) arati.arm(true); arati.move(5, arati.d.goal > .25 ? .8 : .3); arati.say('Dive to ' + arati.d.goal.toFixed(2) + ' m'); });
  add('Forward', () => { if (arati.move(0, 4)) arati.say('Forward 4 s'); }); add('Turn left', () => { if (arati.move(4, -90)) arati.say('Turn left 90'); }); add('Turn right', () => { if (arati.move(4, 90)) arati.say('Turn right 90'); });
  add('Bad gain', x => { const bad = arati.P.DEPTH_VEL_P < 1.5; arati.param('DEPTH_VEL_P', bad ? 2.2 : 1); x.textContent = bad ? 'Good gain' : 'Bad gain'; arati.say(bad ? 'Depth gain 2.2: watch it shake' : 'Depth gain 1.0', bad ? 4 : 6); });
  add('Surface', () => { arati.d.goal = 0; arati.s.mode = 9; arati.say('Surface'); });
  const open = [...document.querySelectorAll('*')].length; const t0 = performance.now(), tab = new URLSearchParams(location.search).get('tab') || 'Analyze';
  const w = setInterval(() => { const e = [...document.querySelectorAll('.MuiListItemButton-root,[role=tab],button,a')].find(x => x.textContent.trim() === tab); if (e) { e.click(); clearInterval(w); } else if (performance.now() - t0 > 9000) clearInterval(w); }, 150);
  setTimeout(() => { arati.move(5, .3); arati.say('Dive to 0.30 m'); }, 1500); setTimeout(() => { arati.move(4, 90); arati.say('Turn right 90'); }, 6000); setTimeout(() => { arati.move(0, 4); arati.say('Forward 4 s'); }, 9500);
});
