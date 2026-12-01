import { expect, test } from '@playwright/test';
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

// The CLI and the MCP server answer from the same files as the docs (registry, api.json, guides, tokens).
const cli = (...args: string[]) => spawnSync('node', ['bin/flybyte.mjs', ...args], { cwd: process.cwd(), encoding: 'utf8' });

test('search finds AI components and patterns; on mobile it names the alternative', () => {
  expect(cli('search', 'approve', 'agent', 'action').stdout.split('\n')[0]).toContain('ApprovalRequest');
  const r = cli('search', 'context', 'menu', '--platform', 'mobile');
  expect(r.stdout).toMatch(/ContextMenu[\s\S]*Not used on mobile\. Use instead: ActionSheet/);
});

test('component: props come from the source; unknown names get suggestions', () => {
  const j = JSON.parse(cli('component', 'ToolExecution', '--json').stdout);
  const props = j.api[0].props.map((p: { name: string }) => p.name);
  expect(props).toEqual(expect.arrayContaining(['name', 'state', 'input', 'output', 'defaultOpen']));
  expect(j.api[0].props.find((p: { name: string }) => p.name === 'defaultOpen').default).toBe('false');
  const miss = cli('component', 'Buton');
  expect(miss.status).toBe(1);
  expect(miss.stdout).toContain('Did you mean: Button');
});

test('tokens: filtered by category and text', () => {
  const j = JSON.parse(cli('tokens', '--category', 'color', '--query', 'input-border', '--json').stdout);
  expect(j[0]).toMatchObject({ name: 'fb-input-border', css: 'var(--fb-input-border)' });
});

test('doctor: lints app code with the Flybyte rules and fails on errors', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'fb-doctor-'));
  fs.writeFileSync(path.join(dir, 'Page.tsx'), 'export const P = () => <><Text c="#ff0000">x</Text><Box style={{ color: "var(--fb-dimed)" }} /></>;\n');
  const r = spawnSync('node', [path.join(process.cwd(), 'bin/flybyte.mjs'), 'doctor', '.'], { cwd: dir, encoding: 'utf8' });
  expect(r.status).toBe(1);
  expect(r.stdout).toContain('no-hardcoded-colors');
  expect(r.stdout).toContain('Did you mean --fb-dimmed?');
});

test('MCP server: initialize, list tools, call a tool', () => {
  const input = [
    { jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2025-06-18' } },
    { jsonrpc: '2.0', method: 'notifications/initialized' },
    { jsonrpc: '2.0', id: 2, method: 'tools/list' },
    { jsonrpc: '2.0', id: 3, method: 'tools/call', params: { name: 'get_component', arguments: { name: 'AgentPlan' } } },
  ].map((m) => JSON.stringify(m)).join('\n') + '\n';
  const out = execFileSync('node', ['bin/flybyte-mcp.mjs'], { input, encoding: 'utf8' }).trim().split('\n').map((l) => JSON.parse(l));
  expect(out[0].result.serverInfo.name).toBe('flybyte-ui');
  expect(out[1].result.tools.map((t: { name: string }) => t.name)).toEqual(['search_components', 'get_component', 'list_components', 'get_tokens', 'check_code']);
  expect(out[2].result.content[0].text).toMatch(/^# AgentPlan \(beta\)[\s\S]*\| `steps` \(required\)/);
});
