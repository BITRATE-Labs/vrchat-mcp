import { describe, expect, it } from 'vitest';
import { useMockEval, EVAL_TIMEOUT_MS } from '../helpers/mock-mcp.js';
import { loadEvalConfig } from '../helpers/eval-config.js';
import { gradeWithOpenAI } from '../helpers/llm-grader.js';

const evalConfig = loadEvalConfig();
const describeEval = evalConfig ? describe : describe.skip;

describeEval('llm evals (mock writes)', () => {
  const mock = useMockEval({ allowWrites: true, debug: evalConfig?.debug });

  it(
    'profile update returns updated bio',
    async () => {
      const res = await mock.client.callTool({
        name: 'vrchat_profile_update',
        arguments: { bio: 'Mock bio update' },
      });
      const toolOutput = res.structuredContent ?? res.content ?? res;
      const result = await gradeWithOpenAI(evalConfig!, {
        toolName: 'vrchat_profile_update',
        toolInput: { bio: 'Mock bio update' },
        toolOutput,
        expectedFacts: ['user.bio is "Mock bio update".'],
      });
      if (evalConfig?.debug) {
        console.error('[eval] profile update returns updated bio:', result);
      }
      expect(result.pass).toBe(true);
    },
    EVAL_TIMEOUT_MS
  );
});
