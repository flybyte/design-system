#!/usr/bin/env node
// flybyte — query Flybyte UI from the terminal or from an AI agent. Answers come from the same files as the docs site.
//
//   flybyte search "editable hierarchical table" [--platform mobile]
//   flybyte component DataGrid [--platform mobile]
//   flybyte list [--section components|templates] [--group "AI & messaging"] [--platform mobile]
//   flybyte patterns                      application patterns (workflows)
//   flybyte templates                     example screens
//   flybyte tokens [--category color|spacing|radius|size|shadow|type] [--scheme light|dark] [--query border]
//   flybyte doctor [paths…]               lint app code with the Flybyte rules
//   add --json to any command for structured output
import { component, doctor, list, md, search, tokens } from '../cli/core.mjs';

const argv = process.argv.slice(2);
const flags = {}; const args = [];
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a.startsWith('--')) { const k = a.slice(2); const next = argv[i + 1]; if (next === undefined || next.startsWith('--')) flags[k] = true; else { flags[k] = next; i++; } } else args.push(a);
}
const [cmd, ...rest] = args;
const out = (data, text) => { process.stdout.write(`${flags.json ? JSON.stringify(data, null, 2) : text}\n`); };
const HELP = `flybyte — Flybyte UI for people and agents

  search <words…> [--platform web|desktop|mobile]   find components and patterns
  component <Name> [--platform …]                   props, platform rules and the usage guide
  list [--section components|templates] [--group …] [--platform …]
  patterns | templates                              application patterns, example screens
  tokens [--category color|spacing|radius|size|shadow|type] [--scheme light|dark] [--query …]
  doctor [paths…]                                   check app code against the Flybyte lint rules

  --json   structured output instead of Markdown`;

switch (cmd) {
  case 'search': { const q = rest.join(' '); if (!q) { console.error('Usage: flybyte search <words…>'); process.exit(2); } const r = search(q, { platform: flags.platform, limit: Number(flags.limit) || 8 }); out(r, md.search(r, q)); break; }
  case 'component': case 'show': { if (!rest[0]) { console.error('Usage: flybyte component <Name>'); process.exit(2); } const r = component(rest[0], { platform: flags.platform }); out(r, md.component(r)); if (r.error) process.exitCode = 1; break; }
  case 'list': { const r = list({ section: flags.section, group: flags.group, platform: flags.platform }); out(r, md.list(r)); break; }
  case 'patterns': { const r = list({ group: 'Application patterns' }); out(r, md.list(r)); break; }
  case 'templates': { const r = list({ group: 'Example screens' }); out(r, md.list(r)); break; }
  case 'tokens': { const r = tokens({ category: flags.category, scheme: flags.scheme, query: flags.query }); out(r, md.tokens(r)); break; }
  case 'doctor': { const r = await doctor(rest.length ? rest : ['.']); out(r, md.doctor(r)); if (r.errors) process.exitCode = 1; break; }
  default: console.log(HELP); if (cmd && cmd !== 'help' && !flags.help) process.exitCode = 2;
}
