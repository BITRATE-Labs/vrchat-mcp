import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { displayCatalog, readCatalog, verifyRelease } from './catalog.mjs';
import { buildTopics } from './topics.mjs';

const read = (file) => readFile(new URL('./dist/' + file, import.meta.url), 'utf8');
const manifest = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));
const pkg = manifest.name + '@' + manifest.version;
const minimumNode = manifest.engines.node.replace(/^>=/, '');
const home = 'https://bitrate-labs.github.io/vrchat-mcp/';
const standardEnv = {
  VRCHAT_MCP_COOKIE_STORE: 'memory',
  VRCHAT_MCP_PIPELINE_ENABLED: 'false',
};

test('the page offers standard and read-only instructions with and without JavaScript', async () => {
  const html = await read('index.html');
  assert(html.includes(`rel="canonical" href="${home}"`));
  assert.match(html, /Copy Agent Instructions/);
  assert.match(html, /Copy read-only version/);
  assert.match(html, /Just paste into your agent\./);
  assert.match(html, /<footer>[\s\S]*BASIC BIT LLC[\s\S]*<\/footer>/);
  assert.doesNotMatch(html, /<pre\b|<select\b|\{\{/);
  assert.doesNotMatch(html.split('</footer>')[0], /VRCHAT_MCP_/);
  for (const [prefix, embedded] of [
    ['', html.match(/<textarea[^>]*>\r?\n?([\s\S]*?)<\/textarea>/)?.[1]],
    ['read-only/', html.match(/<template id="read-only-text">([\s\S]*?)<\/template>/)?.[1]],
  ]) {
    const text = (await read(prefix + 'agent.txt')).trim();
    // WebKit can open local .txt files without a UTF-8 charset.
    assert.doesNotMatch(text, /[^\p{ASCII}]/u);
    assert(html.includes(`href="${prefix}agent.txt"`));
    assert(html.includes(`href="${prefix}llms.txt"`));
    assert.equal(embedded, text.replaceAll('&', '&amp;').replaceAll('<', '&lt;'));
    assert(text.includes(pkg));
    assert(text.includes('Node.js ' + minimumNode + ' or newer'));
    assert(text.includes(home + prefix + 'llms.txt'));
    assert(text.includes('vrchat_system_time'));
    assert(text.includes('Do not sign in'));
    if (prefix) assert.match(text, /Block VRChat writes/);
    else {
      assert.match(text.split('\n')[0], /can make changes in VRChat/);
      assert.doesNotMatch(text, /read-only|block VRChat writes/i);
    }
  }
});

test('the privacy link sits beside the release notes in the footer', async () => {
  const html = await read('index.html');
  const header = html.split('<header>')[1].split('</header>')[0];
  const footer = html.split('<footer>')[1].split('</footer>')[0];
  assert.doesNotMatch(header, /privacy/i);
  assert(
    footer.includes('href="https://github.com/BITRATE-Labs/vrchat-mcp/blob/main/docs/privacy.md"')
  );
  assert(footer.includes('Release notes'));
});

test('the operation summaries credit the bundled specification and include its license', async () => {
  const bundled = (file) => readFile(new URL('../src/generated/' + file, import.meta.url), 'utf8');
  const { info } = JSON.parse(await bundled('vrchat-openapi.json'));
  const html = (await read('index.html'))
    .split('How the MCP tools work</summary>')[1]
    .split('</details>')[0];
  assert(html.includes(info.contact.name));
  assert(html.includes(info.version));
  assert(html.includes(`href="vrchatapi-license.txt">${info.license.name} license</a>`));
  assert.equal(
    await read('vrchatapi-license.txt'),
    (await bundled('LICENSE.vrchatapi')).replaceAll('\r\n', '\n')
  );
});

test('each topic shows the tool names alongside the actions without a toggle', async () => {
  const html = await read('index.html');
  assert.match(html, /<a href="#tools">Tools<\/a>/);
  assert.match(html, /<section id="tools"/);
  assert.doesNotMatch(html, /Show tool names|type="checkbox"|With changes enabled/);
  assert.match(await read('site.css'), /\.names\s*\{\s*display: block/);
  assert.match(html, /<summary>How the MCP tools work<\/summary>/);
});

test('tool references and release notes stay on the version in the instructions', async () => {
  const release = 'https://github.com/BITRATE-Labs/vrchat-mcp/blob/v' + manifest.version;
  for (const file of ['index.html', 'llms.txt', 'read-only/llms.txt']) {
    const text = await read(file);
    assert(text.includes('Node.js ' + minimumNode + ' or newer'), file);
    for (const doc of ['tools-guide.md', 'tools.md']) {
      assert(text.includes(release + '/docs/' + doc), file + ' -> ' + doc);
    }
    assert(!text.includes('/blob/main/docs/tools'));
  }
  assert((await read('index.html')).includes(release + '/CHANGELOG.md'));
});

test('the catalog uses the site setup even with local overrides and restores them', async (t) => {
  const vars = {
    VRCHAT_MCP_CONFIG_FILE: 'does-not-exist.json',
    VRCHAT_MCP_ALLOW_WRITES: 'false',
    VRCHAT_MCP_ENABLE_RAW_CALL: 'true',
    VRCHAT_MCP_DISABLE_GENERATED_READ_TOOLS: 'true',
  };
  for (const [key, value] of Object.entries(vars)) {
    const original = process.env[key];
    t.after(() => {
      if (original === undefined) delete process.env[key];
      else process.env[key] = original;
    });
    process.env[key] = value;
  }
  const { tools, optional, hidden } = await readCatalog();
  assert(tools.some((t) => t.name === 'vrchat_read'));
  assert(optional.some((t) => t.name === 'vrchat_call'));
  assert(hidden.includes('vrchat_write'));
  for (const [key, value] of Object.entries(vars)) assert.equal(process.env[key], value);
});

test('the rendered directory matches the registered tools and the routable operations exactly once', async () => {
  const html = await read('index.html');
  const catalog = await readCatalog();
  const { tools, operations, tags, optional, hidden } = catalog;
  const { topics } = buildTopics(catalog);
  const categories = new Map();
  for (const [title, actions] of topics) {
    for (const action of actions) if (!action.via) categories.set(action.name, title);
  }
  const available = operations.filter((op) => op.generatedToolStatus === 'available');
  const labels = new Map(tags.map((t) => [t.name, t['x-displayName'] || t.name]));
  const decode = (text) => text.replaceAll('&lt;', '<').replaceAll('&amp;', '&');
  const directory = html.split('<section id="tools"')[1].split('</section>')[0];
  const actualTools = [];
  const actualOperations = [];
  const titles = [];
  for (const [, title, body] of directory.matchAll(
    /<summary>([^<]+)<\/summary>([\s\S]*?)<\/details>/g
  )) {
    titles.push(decode(title));
    for (const [, description, names] of body.matchAll(
      /<li>([^<]+)<span class="names">(.+?)<\/span><\/li>/g
    )) {
      const ids = [...names.matchAll(/<code>([^<]+)<\/code>/g)].map(([, id]) => decode(id));
      if (ids.length === 1) actualTools.push([ids[0], decode(description), decode(title)]);
      else {
        assert.equal(ids.length, 2);
        actualOperations.push([ids[1], ids[0], decode(description), decode(title)]);
      }
    }
  }
  const technical = 'How the MCP tools work';
  assert.deepEqual(titles, [...topics.keys(), technical]);
  const headings = [...directory.matchAll(/<h3>([^<]+)<\/h3>/g)].map(([, title]) => decode(title));
  assert.deepEqual(
    headings,
    [...topics.values()].flatMap((actions) => [
      ...new Set(actions.map((action) => action.heading).filter(Boolean)),
    ])
  );
  assert.deepEqual(
    actualTools.sort(),
    [...tools, ...optional]
      .map((t) => [t.name, t.description, categories.get(t.name) ?? technical])
      .sort()
  );
  assert.deepEqual(
    actualOperations.sort(),
    available
      .map((op) => [op.operationId, op.generatedToolName, op.summary.trim(), labels.get(op.tag)])
      .sort()
  );
  assert(directory.includes(`lists ${tools.length} tools`));
  assert(directory.includes(`${available.length} more API operations`));
  const readOnly = directory.split('The read-only setup hides ')[1].split('and blocks changes')[0];
  assert.deepEqual(
    [...readOnly.matchAll(/<code>([^<]+)<\/code>/g)].map(([, id]) => id),
    hidden
  );
  const allNames = new Set([...tools, ...optional].map((t) => t.name));
  for (const [name] of html.matchAll(/\b(?:vrchat|vrcx)_[a-z0-9_]+\b/g))
    assert(allNames.has(name), name);
});

test('a blank release path cannot compare the checkout with itself', async () => {
  const checkout = displayCatalog(await readCatalog());
  for (const path of ['', '   ']) {
    await assert.rejects(verifyRelease(path, manifest, checkout), /Missing release directory/);
  }
});

test('publication checks tool annotations without splitting the directory by access', async () => {
  const data = structuredClone(await readCatalog());
  const original = displayCatalog(data);
  const actions = original.sections.flatMap(([, items]) => items).filter((action) => !action.via);
  const annotations = new Map(data.tools.map((tool) => [tool.name, tool.readOnlyHint]));
  for (const action of actions) {
    assert.equal(typeof action.readOnlyHint, 'boolean', action.name);
    assert.equal(action.readOnlyHint, annotations.get(action.name));
  }
  const tool = data.tools.find((tool) => tool.name === actions[0].name);
  tool.readOnlyHint = !tool.readOnlyHint;
  assert.notDeepEqual(displayCatalog(data), original);
});

test('publication compares visible descriptions and routes while ignoring unused API notes', async () => {
  const data = structuredClone(await readCatalog());
  const original = displayCatalog(data);
  const op = data.operations.find((item) => item.generatedToolStatus === 'available');
  op.description = 'Internal API notes';
  data.tags[0].description = 'Internal category notes';
  data.operations.push({
    operationId: 'unlisted',
    generatedToolStatus: 'blocked_by_policy',
    blockedReason: 'Additional details',
  });
  assert.deepEqual(displayCatalog(data), original);
  const before = op.summary;
  op.summary += ' updated';
  assert.notDeepEqual(displayCatalog(data), original);
  op.summary = before;
  const other = data.operations.find(
    (item) =>
      item.generatedToolStatus === 'available' && item.generatedToolName !== op.generatedToolName
  );
  op.generatedToolName = other.generatedToolName;
  assert.notDeepEqual(displayCatalog(data), original);
});

test('new categories, replacements and metadata changes flow through without a site entry', () => {
  const tag = { name: 'new', 'x-displayName': 'New category' };
  const tools = [
    { name: 'vrchat_custom', description: 'A dedicated action' },
    { name: 'vrchat_read' },
  ];
  const op = {
    tag: 'new',
    operationId: 'newLookup',
    generatedToolStatus: 'available',
    generatedToolName: 'vrchat_read',
    summary: 'Look up a thing',
  };
  const replacement = {
    ...op,
    operationId: 'lookup',
    generatedToolStatus: 'curated_replacement',
    curatedToolName: 'vrchat_custom',
  };
  const blocked = {
    ...replacement,
    tag: 'unrelated',
    operationId: 'blocked',
    generatedToolStatus: 'blocked_by_policy',
  };
  const catalog = { tools, tags: [tag], operations: [op, replacement, blocked] };
  const { topics } = buildTopics(catalog);
  assert.deepEqual([...topics.keys()], ['New category']);
  assert.deepEqual(
    topics.get('New category').map((t) => t.name),
    ['vrchat_custom', 'newLookup']
  );
  tag['x-displayName'] = 'Renamed';
  tools[0].name = replacement.curatedToolName = 'vrchat_updated';
  op.operationId = 'newOperation';
  op.summary = 'Updated summary';
  tools[0].description = 'Updated action';
  assert.deepEqual(
    buildTopics(catalog)
      .topics.get('Renamed')
      .map((t) => [t.name, t.description]),
    [
      ['vrchat_updated', 'Updated action'],
      ['newOperation', 'Updated summary'],
    ]
  );
});

test('a family follows the API label unless the tool has a direct replacement tag', () => {
  const tags = [{ name: 'calendar', 'x-displayName': 'Event calendar' }, { name: 'groups' }];
  const tools = [{ name: 'vrchat_group_events_upcoming' }, { name: 'vrchat_groups_search' }];
  const operations = [];
  const catalog = { tags, tools, operations };
  assert.deepEqual([...buildTopics(catalog).topics.keys()], ['Event calendar', 'groups']);
  operations.push({
    tag: 'groups',
    operationId: 'futureOperation',
    generatedToolStatus: 'curated_replacement',
    curatedToolName: tools[0].name,
  });
  assert.deepEqual([...buildTopics(catalog).topics.keys()], ['groups']);
});

test('families need an exact tag or explicit alias, including both group event forms', () => {
  const tags = [{ name: 'groups' }, { name: 'calendar' }];
  const category = (name) => [
    ...buildTopics({ tags, tools: [{ name }], operations: [] }).topics.keys(),
  ];
  assert.deepEqual(category('vrchat_group_event_next'), ['calendar']);
  assert.deepEqual(category('vrchat_group_events_upcoming'), ['calendar']);
  assert.deepEqual(category('vrchat_groups_search'), ['groups']);
  assert.throws(() => category('vrchat_group_unknown'), /category/);
});

test('related paths share a heading without hiding new resources or repeating a tool', () => {
  const tools = [{ name: 'vrchat_read' }, { name: 'vrchat_group_example' }];
  const op = {
    tag: 'groups',
    generatedToolStatus: 'available',
    generatedToolName: 'vrchat_read',
    summary: 'Look up a resource',
  };
  const gallery = { ...op, operationId: 'inspect', path: '/groups/{id}/galleries/{imageId}' };
  const replacement = {
    ...gallery,
    operationId: 'createImage',
    generatedToolStatus: 'curated_replacement',
    curatedToolName: tools[1].name,
  };
  const catalog = {
    tools,
    tags: [{ name: 'groups' }],
    operations: [
      gallery,
      replacement,
      { ...op, operationId: 'other', path: '/groups/{id}/newResource' },
    ],
  };
  const actions = () => buildTopics(catalog).topics.get('groups');
  const [dedicated, routed, other] = actions();
  assert(dedicated.heading);
  assert.equal(dedicated.heading, routed.heading);
  assert.equal(other.heading, undefined);
  catalog.operations.push({
    ...replacement,
    operationId: 'blockedPost',
    path: '/groups/{id}/posts',
    generatedToolStatus: 'blocked_by_policy',
  });
  assert.deepEqual(actions(), [dedicated, routed, other]);
  catalog.operations.push({
    ...replacement,
    operationId: 'createPost',
    path: '/groups/{id}/posts',
  });
  assert.equal(actions().length, 3);
  assert.equal(actions()[0].heading, undefined);
});

test('the build refuses uncategorized entries and broken operation mappings', () => {
  const tools = [{ name: 'vrchat_read' }];
  const op = {
    tag: 'friends',
    operationId: 'lookup',
    generatedToolStatus: 'available',
    generatedToolName: 'vrchat_read',
    summary: 'Look up a friend',
  };
  const create = (overrides = {}) =>
    buildTopics({ tools, tags: [{ name: 'friends' }], operations: [op], ...overrides });
  assert.throws(() => create({ tools: [...tools, { name: 'vrchat_unknown_action' }] }), /category/);
  assert.throws(() => create({ tags: [] }), /category/);
  assert.throws(() => create({ tags: [{ name: 'a' }, { name: 'a' }] }), /Duplicate API category/);
  assert.throws(() => create({ tools: [] }), /router/);
  assert.throws(() => create({ operations: [{ ...op, operationId: '' }] }), /operation ID/);
  assert.throws(
    () => create({ operations: [{ ...op, generatedToolStatus: 'curated_replacement' }] }),
    /replacement/
  );
  assert.throws(() => create({ operations: [op, op] }), /Duplicate operation/);
  assert.throws(() => create({ operations: [{ ...op, summary: '' }] }), /summary/);
  assert.throws(
    () =>
      create({
        operations: [
          { ...op, generatedToolStatus: 'curated_replacement', curatedToolName: 'missing' },
        ],
      }),
    /replacement/
  );
});

test('standard examples keep the default tools on both platforms', () =>
  checkExamples('', standardEnv));

test('read-only examples disable writes on both platforms', () =>
  checkExamples('read-only/', {
    ...standardEnv,
    VRCHAT_MCP_ALLOW_WRITES: 'false',
    VRCHAT_MCP_DISABLE_GENERATED_WRITE_TOOLS: 'true',
  }));

function checkExampleBlock(id, block, command, expectedEnv) {
  if (id === 'codex') {
    assert(block.includes('[mcp_servers.vrchat.env]'));
    assert(block.includes('command = ' + JSON.stringify(command[0])));
    assert.deepEqual(JSON.parse(block.match(/^args = (.+)$/m)[1]), command.slice(1));
    const env = [...block.matchAll(/^(VRCHAT_MCP_\w+) = "([^"]+)"$/gm)];
    assert.deepEqual(Object.fromEntries(env.map(([, k, v]) => [k, v])), expectedEnv);
  } else {
    const config = JSON.parse(block);
    if (id === 'opencode') {
      assert.deepEqual(config.mcp.servers.vrchat.command, command);
      assert.deepEqual(config.mcp.servers.vrchat.environment, expectedEnv);
    } else {
      const server = id === 'claude-code' ? config : config.mcpServers.vrchat;
      assert.deepEqual([server.command, ...server.args], command);
      assert.deepEqual(server.env, expectedEnv);
    }
  }
}

async function checkExamples(prefix, expectedEnv) {
  const request = await read(prefix + 'agent.txt');
  const assignments = [...request.matchAll(/\b(VRCHAT_MCP_\w+)=(\w+)/g)];
  assert.deepEqual(
    Object.fromEntries(assignments.map(([, key, value]) => [key, value])),
    expectedEnv
  );
  assert(request.includes('npx -y ' + pkg));
  const index = await read(prefix + 'llms.txt');
  assert(index.includes(home + '#tools'));
  const ids = [...index.matchAll(/\((https:\/\/[^)]+\/examples\/([a-z-]+)\.md)\)/g)].map(
    ([, url, id]) => {
      assert.equal(url, home + prefix + 'examples/' + id + '.md');
      return id;
    }
  );
  assert.deepEqual(ids.sort(), [
    'claude-code',
    'claude-desktop',
    'codex',
    'copilot',
    'cursor',
    'gemini',
    'opencode',
    'stdio',
  ]);
  for (const id of ids) {
    const page = await read(prefix + 'examples/' + id + '.md');
    assert(page.includes('Node.js ' + minimumNode + ' or newer'), id);
    const blocks = [...page.matchAll(/```(?:toml|json)\n([\s\S]+?)\n```/g)].map((m) => m[1]);
    assert.equal(blocks.length, 2, id);
    for (const [i, block] of blocks.entries()) {
      const command = [...(i ? ['cmd', '/d', '/c'] : []), 'npx', '-y', pkg];
      checkExampleBlock(id, block, command, expectedEnv);
    }
  }
}
