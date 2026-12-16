import assert from 'node:assert/strict';

// A dedicated tool normally inherits the primary tags of the operations
// it replaces. For tools without an operation, match the tool family to
// the API tag. Only families without a matching tag need an alias.
const aliases = {
  group_events: 'calendar',
  status_page: 'miscellaneous',
  status: 'users',
  gallery: 'files',
  auth: 'authentication',
  cache: 'miscellaneous',
};

function dedicatedCategory(name, replaced, tags) {
  if (replaced?.size === 1) return [...replaced][0];
  if (name.startsWith('vrcx_')) return 'VRCX history';
  const [, family, subfamily] = name.split('_');
  const tag =
    aliases[family + '_' + subfamily] ??
    aliases[family] ??
    (tags.has(family) ? family : family + 's');
  const category = tags.get(tag);
  assert(
    category && (!replaced || replaced.has(category)),
    'No unambiguous website category for ' + name
  );
  return category;
}

export function buildTopics({ tools, system = [], operations, tags, optional, hidden }) {
  const labels = new Map(tags.map((tag) => [tag.name, tag['x-displayName'] || tag.name]));
  assert(
    labels.size === tags.length && new Set(labels.values()).size === tags.length,
    'Duplicate API category'
  );
  const names = new Set(tools.map((tool) => tool.name));
  const replaced = new Map();
  const routers = new Set();
  const generated = [];
  const ids = new Set();
  for (const op of operations) {
    const { operationId, generatedToolName, curatedToolName, generatedToolStatus } = op;
    assert(operationId?.trim(), 'Missing operation ID');
    assert(!ids.has(operationId), 'Duplicate operation ' + operationId);
    ids.add(operationId);
    if (generatedToolStatus === 'curated_replacement') {
      assert(curatedToolName, 'Missing replacement for ' + operationId);
    }
    if (generatedToolStatus !== 'available' && !curatedToolName) continue;
    const category = labels.get(op.tag);
    assert(category, 'Missing API category for ' + operationId);
    if (curatedToolName) {
      assert(names.has(curatedToolName), 'Missing replacement ' + curatedToolName);
      if (!replaced.has(curatedToolName)) replaced.set(curatedToolName, new Set());
      replaced.get(curatedToolName).add(category);
      continue;
    }
    assert(names.has(generatedToolName), 'Unregistered router for ' + operationId);
    assert(op.summary?.trim(), 'Missing operation summary for ' + operationId);
    routers.add(generatedToolName);
    generated.push({
      category,
      name: operationId,
      via: generatedToolName,
      description: op.summary.trim(),
    });
  }

  const dedicated = [];
  const technical = [];
  for (const tool of tools) {
    if (routers.has(tool.name) || (system.includes(tool.name) && !replaced.has(tool.name))) {
      technical.push(tool);
    } else {
      const category = dedicatedCategory(tool.name, replaced.get(tool.name), labels);
      dedicated.push({ ...tool, category });
    }
  }
  const topics = Map.groupBy([...dedicated, ...generated], (action) => action.category);
  return {
    topics,
    technical,
    optional,
    hidden,
    toolCount: tools.length,
    operationCount: generated.length,
  };
}
