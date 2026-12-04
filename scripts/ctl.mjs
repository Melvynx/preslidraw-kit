#!/usr/bin/env node
// Remote control for the open preslidraw tabs (the dev server relays commands over SSE).
//   npm run ctl -- state | next | prev | goto <slide> [step] | grid [on|off] | present [on|off]
//                  open <project-id> [slide] | home | reload | tool <name>
const base = process.env.PRESLIDRAW_URL ?? 'http://localhost:4810';
const [cmd = 'state', a, b] = process.argv.slice(2);
const onOff = (v) => (v == null ? undefined : v === 'on');

const body = {
  next: { cmd },
  prev: { cmd },
  home: { cmd },
  reload: { cmd },
  goto: { cmd, slide: Number(a), step: b == null ? undefined : Number(b) },
  grid: { cmd, on: onOff(a) },
  present: { cmd, on: onOff(a) },
  open: { cmd, project: a, slide: b == null ? undefined : Number(b) },
  tool: { cmd, tool: a },
}[cmd];

try {
  if (cmd === 'state') {
    console.log(JSON.stringify(await (await fetch(`${base}/api/state`)).json(), null, 2));
  } else if (!body) {
    console.error(`unknown command: ${cmd}`);
    process.exit(1);
  } else {
    const r = await (await fetch(`${base}/api/control`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })).json();
    if (!r.tabs) console.error('no preslidraw tab is open');
    await new Promise((res) => setTimeout(res, 250));
    console.log(JSON.stringify(await (await fetch(`${base}/api/state`)).json(), null, 2));
  }
} catch (e) {
  console.error(`preslidraw is not running on ${base} (${e.message})`);
  process.exit(1);
}
