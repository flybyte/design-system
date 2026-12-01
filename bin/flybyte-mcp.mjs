#!/usr/bin/env node
// Flybyte UI as an MCP server (stdio, JSON-RPC 2.0). Same answers as the CLI (cli/core.mjs); no dependencies.
// Add it to an agent, e.g. Claude Code:  claude mcp add flybyte -- node /path/to/design-system/bin/flybyte-mcp.mjs
//                         Codex (~/.codex/config.toml):  [mcp_servers.flybyte] command = "node", args = ["/path/to/…/bin/flybyte-mcp.mjs"]
import readline from 'node:readline';
import { component, doctor, list, md, search, tokens } from '../cli/core.mjs';

const PLATFORM = { type: 'string', enum: ['web', 'desktop', 'mobile'], description: 'Where the UI runs: browser, Electron app, Capacitor app.' };
const TOOLS = [
  { name: 'search_components', description: 'Find Flybyte UI components, AI components, workflow patterns and screen templates for a need (e.g. "editable hierarchical table", "approve an agent action"). With a platform, components not used there come with their alternatives.',
    inputSchema: { type: 'object', properties: { query: { type: 'string' }, platform: PLATFORM, limit: { type: 'number' } }, required: ['query'] },
    run: (a) => md.search(search(a.query, { platform: a.platform, limit: a.limit }), a.query) },
  { name: 'get_component', description: 'Everything about one component or pattern: props (from the source), platform rules, when to use, behaviour, do / don\'t, accessibility. Use before writing code with it.',
    inputSchema: { type: 'object', properties: { name: { type: 'string' }, platform: PLATFORM }, required: ['name'] },
    run: (a) => md.component(component(a.name, { platform: a.platform })) },
  { name: 'list_components', description: 'List components and templates, optionally by section (components | templates), group or platform.',
    inputSchema: { type: 'object', properties: { section: { type: 'string', enum: ['components', 'templates'] }, group: { type: 'string' }, platform: PLATFORM } },
    run: (a) => md.list(list(a)) },
  { name: 'get_tokens', description: 'Design tokens (CSS variables) with values and usage. Use these instead of hard-coded colours or sizes.',
    inputSchema: { type: 'object', properties: { category: { type: 'string', enum: ['color', 'spacing', 'radius', 'size', 'shadow', 'type'] }, scheme: { type: 'string', enum: ['light', 'dark'] }, query: { type: 'string' } } },
    run: (a) => md.tokens(tokens(a)) },
  { name: 'check_code', description: 'Lint files or folders with the Flybyte UI rules (colours, variants, platform components, accessible names, tokens, spacing). Paths are relative to cwd.',
    inputSchema: { type: 'object', properties: { paths: { type: 'array', items: { type: 'string' } }, cwd: { type: 'string', description: 'Project folder; defaults to the server\'s working directory.' } }, required: ['paths'] },
    run: async (a) => md.doctor(await doctor(a.paths, { cwd: a.cwd || process.cwd() })) },
];

const send = (msg) => process.stdout.write(`${JSON.stringify(msg)}\n`);
const reply = (id, result) => send({ jsonrpc: '2.0', id, result });
const fail = (id, code, message) => send({ jsonrpc: '2.0', id, error: { code, message } });

async function handle(msg) {
  const { id, method, params = {} } = msg;
  if (id === undefined) return; // notifications (initialized, cancelled) need no answer
  switch (method) {
    case 'initialize':
      return reply(id, { protocolVersion: params.protocolVersion || '2025-06-18', capabilities: { tools: {} }, serverInfo: { name: 'flybyte-ui', version: '1.0.0' },
        instructions: 'Flybyte UI design system. Search before building UI, read a component (get_component) before using it, use tokens instead of literal values, and run check_code on what you wrote.' });
    case 'ping': return reply(id, {});
    case 'tools/list': return reply(id, { tools: TOOLS.map(({ run, ...t }) => t) });
    case 'tools/call': {
      const tool = TOOLS.find((t) => t.name === params.name);
      if (!tool) return fail(id, -32602, `Unknown tool: ${params.name}`);
      try { return reply(id, { content: [{ type: 'text', text: await tool.run(params.arguments || {}) }] }); } catch (e) { return reply(id, { content: [{ type: 'text', text: `Error: ${e.message}` }], isError: true }); }
    }
    default: return fail(id, -32601, `Method not found: ${method}`);
  }
}

readline.createInterface({ input: process.stdin }).on('line', (line) => {
  if (!line.trim()) return;
  let msg; try { msg = JSON.parse(line); } catch { return send({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } }); }
  handle(msg);
});
