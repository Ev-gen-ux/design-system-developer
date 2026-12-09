import { readFileSync } from 'node:fs';
import { safePath, identifier } from './project.js';

// Deliberately bounded TOML profile: JSON-compatible scalar/array header,
// followed by one literal multiline instruction block. No client runtime fields.
export function roleContract(text) {
  const match = /^([\s\S]*?)developer_instructions = """\n([\s\S]+?)\n"""\s*$/.exec(
    text.replaceAll('\r\n', '\n'),
  );
  if (!match || !match[2].trim())
    throw Error('Missing role instruction block or unsupported trailing fields');
  const allowed = [
    'name',
    'description',
    'contract_version',
    'input_keys',
    'output_keys',
    'stop_conditions',
  ];
  const contract = {};
  for (const line of match[1].split('\n').filter((s) => s.trim())) {
    const pair = /^(\w+) = (.+)$/.exec(line);
    if (!pair || !allowed.includes(pair[1]) || Object.hasOwn(contract, pair[1]))
      throw Error('Unsupported or duplicate role field');
    contract[pair[1]] = JSON.parse(pair[2]);
  }
  identifier(contract.name);
  if (
    typeof contract.description !== 'string' ||
    !contract.description.trim() ||
    contract.contract_version !== 1
  )
    throw Error('Invalid role metadata or contract version');
  for (const key of ['input_keys', 'output_keys', 'stop_conditions']) {
    const values = contract[key];
    if (!Array.isArray(values) || !values.length || new Set(values).size !== values.length)
      throw Error('Missing or duplicate role contract: ' + key);
    values.forEach(identifier);
  }
  for (const key of ['root', 'question', 'scope', 'sources', 'constraints'])
    if (!contract.input_keys.includes(key)) throw Error('Missing common role input: ' + key);
  for (const key of ['summary', 'unknowns', 'checked-scope'])
    if (!contract.output_keys.includes(key)) throw Error('Missing common role output: ' + key);
  if (contract.name === 'ds-reviewer')
    for (const key of ['changed-paths', 'verification'])
      if (!contract.input_keys.includes(key)) throw Error('Missing reviewer input: ' + key);
  return { ...contract, developer_instructions: match[2] };
}

export function readRole(root, path) {
  return roleContract(readFileSync(safePath(root, path), 'utf8'));
}
