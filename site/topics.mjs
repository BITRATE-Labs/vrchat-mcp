import assert from 'node:assert/strict';

// A dedicated tool normally inherits the primary tags of the operations
// it replaces. For tools without an operation, match the tool family to
// the API tag. Only families without a matching tag need an alias.
const aliases = {
  friend: 'friends',
  world: 'worlds',
  group_event: 'calendar',
  group_events: 'calendar',
  status_page: 'miscellaneous',
  status: 'users',
  gallery: 'files',
  auth: 'authentication',
  cache: 'miscellaneous',
};

// These headings only sort long lists. Unmatched actions stay at the top.
// Match path segments so every operation on a resource stays together.
const headings = {
  groups: [
    ['Members and roles', ['members', 'roles', 'roleTemplates', 'permissions']],
    ['Invites and join requests', ['invites', 'requests', 'join', 'leave']],
    ['Posts', ['posts']],
    ['Galleries and nameplates', ['galleries', 'nameplate']],
    ['Moderation and audit logs', ['bans', 'block', 'auditLogs', 'auditLogTypes']],
    ['Ownership', ['transfer']],
  ],
  users: [
    ['Mutual friends and groups', ['mutuals']],
    ['Group memberships', ['groups']],
    ['Themes, badges and tags', ['theme', 'badges', 'addTags', 'removeTags']],
    ['Notes and feedback', ['userNotes', 'feedback']],
    ['Settings and saved data', ['clientConfig', 'tutorial', 'persist']],
  ],
  economy: [
    ['Product listings', ['listing', 'listings']],
    ['Stores and products', ['store', 'stores', 'products']],
    ['Purchases and transactions', ['purchases', 'transactions']],
    ['Subscriptions and licenses', ['subscription', 'subscriptions', 'licenses', 'licenseGroups']],
    ['Earnings and payouts', ['payouts', 'earnings']],
  ],
};

function resourceHeading({ tag, path }) {
  const parts = path?.split('/') ?? [];
  return headings[tag]?.find(([, segments]) => segments.some((part) => parts.includes(part)))?.[0];
}

function dedicatedCategory(name, operations, tags) {
  const replaced = new Set(operations.map((op) => tags.get(op.tag)));
  if (replaced.size === 1) return [...replaced][0];
  if (name.startsWith('vrcx_')) return 'VRCX history';
  const [, family, subfamily] = name.split('_');
  const tag = aliases[family + '_' + subfamily] ?? aliases[family] ?? family;
  const category = tags.get(tag);
  assert(
    category && (!replaced.size || replaced.has(category)),
    'No unambiguous website category for ' + name
  );
  return category;
}

function groupOperations(operations, names, labels) {
  const replaced = new Map();
  const routers = new Set();
  const generated = [];
  const ids = new Set();
  for (const op of operations) {
    const { operationId, generatedToolName, curatedToolName, generatedToolStatus } = op;
    assert(operationId?.trim(), 'Missing operation ID');
    assert(!ids.has(operationId), 'Duplicate operation ' + operationId);
    ids.add(operationId);
    // Blocked operations can still name a related tool. They must not supply its category.
    const replacement = generatedToolStatus === 'curated_replacement';
    if (!replacement && generatedToolStatus !== 'available') continue;
    const category = labels.get(op.tag);
    assert(category, 'Missing API category for ' + operationId);
    if (replacement) {
      assert(names.has(curatedToolName), 'Missing replacement for ' + operationId);
      if (!replaced.has(curatedToolName)) replaced.set(curatedToolName, []);
      replaced.get(curatedToolName).push(op);
      continue;
    }
    assert(names.has(generatedToolName), 'Unregistered router for ' + operationId);
    assert(op.summary?.trim(), 'Missing operation summary for ' + operationId);
    routers.add(generatedToolName);
    generated.push({
      category,
      heading: resourceHeading(op),
      name: operationId,
      via: generatedToolName,
      description: op.summary.trim(),
    });
  }
  return { replaced, routers, generated };
}

export function buildTopics({ tools, system = [], operations, tags, optional, hidden }) {
  const labels = new Map(tags.map((tag) => [tag.name, tag['x-displayName'] || tag.name]));
  assert(
    labels.size === tags.length && new Set(labels.values()).size === tags.length,
    'Duplicate API category'
  );
  const names = new Set(tools.map((tool) => tool.name));
  const { replaced, routers, generated } = groupOperations(operations, names, labels);

  const dedicated = [];
  const technical = [];
  for (const tool of tools) {
    if (routers.has(tool.name) || (system.includes(tool.name) && !replaced.has(tool.name))) {
      technical.push(tool);
    } else {
      const operations = replaced.get(tool.name) ?? [];
      const category = dedicatedCategory(tool.name, operations, labels);
      // If a tool spans several resources, leave it at the top of its category.
      const matches = new Set(operations.map(resourceHeading));
      const heading = matches.size === 1 ? [...matches][0] : undefined;
      dedicated.push({ ...tool, category, heading });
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
