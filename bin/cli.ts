#!/usr/bin/env node
// Local report commands must not initialize auth, the pipeline, or an MCP transport.
if (process.argv[2] === 'usage') {
  const { showUsage, resetUsage } = await import('../src/usage/local.js');
  const [action = 'show', ...extra] = process.argv.slice(3);
  if (extra.length || !['show', 'reset'].includes(action)) {
    process.stderr.write('Usage: vrchat-mcp usage [show|reset]\n');
    if (extra.length || !['--help', '-h'].includes(action)) process.exitCode = 1;
  } else {
    try {
      if (action === 'reset') {
        resetUsage();
        process.stderr.write('Local usage counts cleared.\n');
      } else {
        process.stdout.write(JSON.stringify(showUsage(), null, 2) + '\n');
      }
    } catch {
      process.stderr.write('Could not access local usage counts.\n');
      process.exitCode = 1;
    }
  }
} else {
  await import('../src/index.js');
}
