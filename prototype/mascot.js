// The A Tavola mascot: the red food truck itself, with moods (face) and poses (arms). Decorative, so always aria-hidden.
// mascot(mood, pose, prop) returns an SVG string. Motion lives in the .pm rules in index.html.
(() => {
  const I = '#241511', R = '#E8402A', G = '#2F8A45', W = '#fff';
  const L = (d) => `<path d="${d}" fill="none" stroke="${I}" stroke-width="8" stroke-linecap="round"/>`;
  const s = `stroke="${I}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;
  const open = (x, y, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r})" fill="${W}" ${s}><path d="M-11 6C-22 2-21-7-14-6l4 4-3-16c-1-7 7-8 8-2l2 10 1-13c1-7 9-6 9 0l-1 14 5-10c3-6 10-2 7 4l-7 15C6 14-4 14-11 6z"/></g>`;
  const fist = (x, y) => `<g fill="${W}" ${s}><circle cx="${x}" cy="${y}" r="12"/><path d="M${x - 5} ${y - 4}v7M${x + 1} ${y - 5}v8" stroke-width="3"/></g>`;
  const arm = (c, a, h) => `<g class="${c}">${L(a)}${h}</g>`;
  const ARMS = {
    down: () => arm('al', 'M44 112Q18 124 25 146', fist(25, 151)) + arm('ar', 'M156 112Q182 124 175 146', fist(175, 151)),
    wave: () => arm('al', 'M44 112Q12 122 38 142', fist(42, 143)) + arm('ar wv', 'M156 108Q188 100 182 70', open(183, 58, 10)),
    up: () => arm('al wv', 'M44 108Q12 100 18 70', `<g transform="translate(34 0) scale(-1 1)">${open(17, 58, 10)}</g>`) + arm('ar wv', 'M156 108Q188 100 182 70', open(183, 58, 10)),
    hide: () => { const h = `<path d="M-15 12C-22-2-20-14-15-14s6 5 5 9c-1-9 0-20 5-20s5 11 5 19c0-9 1-18 6-18s5 11 4 19c2-7 5-11 9-9s2 16-3 26C10 24-9 24-15 12z" fill="${W}" ${s}/>`; return arm('al', 'M44 118Q22 134 60 108', `<g transform="translate(77 92) rotate(12)">${h}</g>`) + arm('ar', 'M156 118Q178 134 140 108', `<g transform="translate(123 92) scale(-1 1) rotate(12)">${h}</g>`); },
    think: () => arm('al', 'M44 114Q10 128 42 142', fist(46, 142)) + arm('ar', 'M156 114Q186 142 134 138', fist(126, 134)),
    hold: () => arm('al', 'M44 114Q14 146 58 150', fist(63, 149)) + arm('ar', 'M156 114Q186 146 142 150', fist(137, 149)),
  };
  const eyes = (d = '') => `<g class="ey"><ellipse cx="80" cy="90" rx="13" ry="16" fill="${W}" ${s}/><ellipse cx="120" cy="90" rx="13" ry="16" fill="${W}" ${s}/><g class="pu"><circle cx="82" cy="93" r="7" fill="${I}"/><circle cx="118" cy="93" r="7" fill="${I}"/><circle cx="84.500" cy="90" r="2.500" fill="${W}"/><circle cx="120.500" cy="90" r="2.500" fill="${W}"/></g></g>${d}`;
  const arcs = (d) => `<path d="${d}" fill="none" ${s} stroke-width="5"/>`;
  const smile = `<path d="M82 118Q100 135 118 118" fill="none" ${s}/>`;
  const grin = `<path d="M79 111Q100 117 121 111Q118 134 100 134Q82 134 79 111z" fill="#7d1a12" ${s}/><path d="M89 129Q100 121 111 129Q106 133 100 133Q94 133 89 129z" fill="#ff8d7a"/>`;
  const star = (x) => `<path transform="translate(${x} 89)" d="M0-16l5 10 11 1.500-8 8 2 11.500-10-5.500-10 5.500 2-11.500-8-8 11-1.500z" fill="#FFC83D" ${s}/>`;
  const FACE = {
    happy: () => eyes() + smile,
    grin: () => eyes() + grin,
    joy: () => arcs('M68 93Q80 76 92 93M108 93Q120 76 132 93') + grin,
    love: () => `<g class="st">${star(80)}${star(120)}</g>` + grin,
    meh: () => eyes() + `<path d="M86 123h28" fill="none" ${s}/>`,
    worry: () => eyes(arcs('M66 70l20-6M134 70l-20-6')) + `<path d="M84 121q5-7 10 0t10 0 10 0" fill="none" ${s}/>`,
    sad: () => eyes(arcs('M66 73l20-9M134 73l-20-9')) + `<path d="M84 124Q100 108 116 124" fill="none" ${s}/><path class="tear" d="M66 106q-7 11 0 14 7-3 0-14z" fill="#8fd3f0" ${s} stroke-width="3"/>`,
    sleep: () => arcs('M68 90Q80 101 92 90M108 90Q120 101 132 90') + `<ellipse cx="100" cy="118" rx="7" ry="6" fill="#7d1a12" ${s}/>`,
  };
  const rot = (r, b) => `<g transform="rotate(${r} 100 146)">${b}</g>`;
  const PROP = {
    letter: () => rot(-5, `<rect x="64" y="124" width="72" height="46" rx="5" fill="${W}" ${s}/><path d="M66 128l34 24 34-24" fill="none" ${s}/><circle cx="100" cy="151" r="8" fill="${R}" ${s} stroke-width="3"/>`),
    board: () => rot(4, `<rect x="68" y="112" width="64" height="66" rx="6" fill="#C98B4E" ${s}/><rect x="75" y="121" width="50" height="50" rx="2" fill="${W}"/><rect x="88" y="106" width="24" height="12" rx="4" fill="#d9d4cd" ${s}/><path d="M82 134l4 4 6-8M82 148l4 4 6-8M82 162l4 4 6-8" fill="none" stroke="${G}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M99 135h18M99 149h18M99 163h12" stroke="#cdbfb2" stroke-width="4" stroke-linecap="round"/>`),
    ballot: () => `<path d="M86 110l30-5 5 28-30 5z" fill="${W}" ${s}/><path d="M96 120l5 5 8-11" fill="none" stroke="${G}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><rect x="62" y="128" width="76" height="50" rx="6" fill="#FFC83D" ${s}/><path d="M80 138h40" ${s} stroke-width="6"/><path d="M100 150l3 7 8 1-6 5 2 8-7-4-7 4 2-8-6-5 8-1z" fill="${R}"/>`,
    coupon: () => rot(-7, `<path d="M56 124h88v14a8 8 0 0 0 0 16v14H56v-14a8 8 0 0 0 0-16z" fill="#FFC83D" ${s}/><path d="M118 130v32" ${s} stroke-width="3" stroke-dasharray="4 6"/><path d="M78 156l22-20" ${s} stroke-width="5"/><circle cx="80" cy="139" r="5" fill="none" ${s}/><circle cx="98" cy="153" r="5" fill="none" ${s}/>`),
    phone: () => rot(6, `<rect x="76" y="104" width="48" height="76" rx="9" fill="${I}"/><rect x="82" y="112" width="36" height="58" rx="4" fill="#FDF5EA"/><circle cx="100" cy="134" r="12" fill="${G}"/><path d="M94 134l4 5 8-9" fill="none" stroke="${W}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M89 154h22M92 162h16" stroke="#dbcbbb" stroke-width="4" stroke-linecap="round"/>`),
    card: () => rot(-8, `<rect x="58" y="122" width="84" height="52" rx="8" fill="${G}" ${s}/><path d="M60 137h80" stroke="${I}" stroke-width="9"/><rect x="68" y="152" width="17" height="12" rx="3" fill="#FFC83D" ${s} stroke-width="3"/>`),
    bag: () => `<path d="M84 122q0-16 16-16t16 16" fill="none" ${s}/><path d="M66 120h68l5 60H61z" fill="#D9A566" ${s}/><path d="M66 120l8 9 8-9 9 9 9-9 9 9 9-9 8 9 8-9" fill="#c08a4c" ${s} stroke-width="3"/><circle cx="100" cy="155" r="12" fill="${R}" ${s} stroke-width="3"/><path d="M93 146l7 4 7-4" fill="none" stroke="${G}" stroke-width="5" stroke-linecap="round"/>`,
    pan: () => `<g class="pan"><g class="toss"><path d="M80 134l12-8 5 9-12 8z" fill="#FFC83D" ${s} stroke-width="3"/><circle cx="120" cy="130" r="8" fill="${R}" ${s} stroke-width="3"/><path d="M98 122q9-8 13 0-5 8-13 0z" fill="${G}" ${s} stroke-width="3"/></g><path d="M56 142h88q-3 26-24 26H80q-21 0-24-26z" fill="#4b4340" ${s}/><path d="M144 146l42-8" stroke="${I}" stroke-width="10" stroke-linecap="round"/><path d="M66 152q3 9 12 9" fill="none" stroke="#8a7f7a" stroke-width="4" stroke-linecap="round"/></g>`,
    ticket: () => rot(-4, `<path d="M74 106h52v70l-8.700-6-8.600 6-8.700-6-8.700 6-8.600-6-8.700 6z" fill="${W}" ${s}/><path d="M84 120h32M84 132h32M84 144h20" stroke="#cdbfb2" stroke-width="4" stroke-linecap="round"/>`),
  };
  const hat = `<g class="hat"><path d="M66 38C48 40 42 14 64 12 68-8 92-14 101-2 112-14 136-8 137 12c22 2 16 28-2 26l-3 16H69z" fill="${W}" ${s}/><path d="M69 41q31 9 62 0l-2 15q-29 8-58 0z" fill="#F4E6D6" ${s}/><path d="M86 16l3 14M114 16l-3 14" fill="none" stroke="#dccab8" stroke-width="4" stroke-linecap="round"/></g>`;
  const P = (d, f, w = 4) => `<path d="${d}" fill="${f}" ${s.replace('width="4"', `width="${w}"`)}/>`;
  const lamp = (x, on) => `<circle class="glow" cx="${x}" cy="134" r="19" fill="#FFE48A"/><circle cx="${x}" cy="134" r="9" fill="${on ? '#FFC83D' : '#b9aea3'}" ${s}/>`;
  const AWN = 'M42 38H158L166 54Q160 64 150 56 142 66 132 56 124 66 116 56 108 66 100 56 92 66 84 56 76 66 68 56 58 66 50 56 40 64 34 54z';
  // asleep: lights off and a dark windscreen; sad: the wipers wipe
  const body = (mood) => P('M52 44H148Q160 44 162 58L168 140Q168 158 152 158H48Q32 158 32 140L38 58Q40 44 52 44z', '#FDF1DF', 5)
    + `<path d="M34.500 108H165.500L167 140Q166 155.500 152 155.500H48Q34 155.500 33.500 140z" fill="${R}"/>`
    + P('M54 62H146Q151 62 152 67L156 104Q156 110 150 110H50Q44 110 44 104L48 67Q49 62 54 62z', mood === 'sleep' ? '#8FB3C9' : '#BFE3E8')
    + '<path d="M60 70l-6 26M71 70l-3 12" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".9"/>'
    + lamp(50, mood !== 'sleep') + lamp(150, mood !== 'sleep') + P('M42 149h116q6 0 6 6t-6 6H42q-6 0-6-6t6-6z', '#d9d4cd')
    + `<path d="${AWN}" fill="${W}"/><path d="M54 40h15l-1 16q-9 7-17 0zM86 40h14v16q-8 7-16 0zM115 40h15l3 16q-9 7-17 0zM145 40h12l7 14q-6 7-13 2z" fill="${R}"/><path d="${AWN}" fill="none" ${s}/>`
    + `<g transform="translate(100 40) scale(.82) translate(-100 -56)">${hat}</g><g fill="#ff8d7a" opacity=".8"><circle cx="62" cy="113" r="8"/><circle cx="138" cy="113" r="8"/></g>`;
  const wipers = `<g class="wip"><path d="M76 106H50" fill="none" ${s}/><path d="M136 106H110" fill="none" ${s}/></g>`;
  window.mascot = (mood = 'happy', pose = 'wave', prop = '') => `<svg class="pm pm-${mood}" viewBox="0 -18 200 250" aria-hidden="true" focusable="false">
<ellipse class="sh" cx="100" cy="222" rx="52" ry="6" fill="#241511" opacity=".14"/>
<g class="puff" fill="#d9cfc6"><circle cx="34" cy="212" r="9"/><circle cx="20" cy="216" r="6"/><circle cx="166" cy="212" r="9"/><circle cx="180" cy="216" r="6"/></g>
<g class="legs">${L('M82 150Q80 184 80 206')}${L('M118 150Q120 184 120 206')}<path d="M88 220H56q-6 0-5-7 3-12 22-11 6 7 15 6z" fill="#4b4340" ${s}/><path d="M112 220h32q6 0 5-7-3-12-22-11-6 7-15 6z" fill="#4b4340" ${s}/></g>
<g class="bod">${body(mood)}
${prop ? `<g transform="translate(0 -5)">${FACE[mood]()}</g><g transform="translate(0 17)">${PROP[prop]()}${ARMS[pose]()}</g>` : FACE[mood]() + (mood === 'sad' ? wipers : '') + ARMS[pose]()}</g>${mood === 'sleep' ? `<g class="zz" fill="${I}" font-family="Outfit,sans-serif" font-weight="700"><text x="150" y="52" font-size="20">z</text><text x="164" y="32" font-size="26">z</text><text x="180" y="8" font-size="32">z</text></g>` : ''}</svg>`;
})();
