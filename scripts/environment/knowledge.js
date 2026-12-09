import { readFileSync } from 'node:fs';
import { safePath, identifier } from './project.js';
import { localLink, linked } from './links.js';

// The small index is a Markdown table: ID | When | Source | Status.
// Only confirmed entries may guide work; observations remain investigatory.
export function knowledgeIndex(root, path) {
  const text = readFileSync(safePath(root, path), 'utf8');
  linked(root, path);
  const entries = [];
  const sections = new Map();
  for (const line of text.split('\n').filter((s) => s.trim().startsWith('|'))) {
    const cells = line
      .trim()
      .split('|')
      .slice(1, -1)
      .map((s) => s.trim());
    if (cells[0]?.toLowerCase() === 'id' || cells.every((s) => /^:?-+:?$/.test(s))) continue;
    const [id, when, source, status] = cells;
    if (cells.length !== 4 || !when || !['confirmed', 'observation'].includes(status))
      throw Error('Invalid knowledge index row: ' + path);
    identifier(id);
    if (entries.some((e) => e.id === id)) throw Error('Duplicate knowledge ID: ' + id);
    const link = /^\[[^\]]+\]\(([^)#]+\.md)#([a-z0-9-]+)\)$/.exec(source);
    if (!link || link[2] !== id) throw Error('Knowledge entry needs its own stable section: ' + id);
    const target = localLink(root, path, link[1]);
    if (!target) throw Error('Knowledge sources must be local');
    if (!sections.has(target)) {
      const body = readFileSync(safePath(root, target), 'utf8');
      const prose = body.replace(/^\s*(`{3,}|~{3,})[^\n]*\n[\s\S]*?^\s*\1\s*$/gm, '');
      const headings = [...prose.matchAll(/^##[ \t]+(.+?)[ \t]*$/gm)].map((m) => m[1]);
      headings.forEach(identifier);
      if (new Set(headings).size !== headings.length) throw Error('Duplicate knowledge section');
      sections.set(target, headings);
      linked(root, target);
    }
    if (!sections.get(target).includes(id)) throw Error('Missing knowledge section: ' + id);
    entries.push({ id, when, status, path: target, section: id });
  }
  if (!entries.length) throw Error('Empty knowledge index: ' + path);
  for (const [target, headings] of sections)
    if (headings.some((id) => !entries.some((e) => e.path === target && e.id === id)))
      throw Error('Unindexed knowledge section: ' + target);
  return entries;
}
