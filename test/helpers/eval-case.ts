import type { McpHarness } from './mcp-harness.js';
import type { EvalConfig } from './eval-config.js';
import { gradeWithOpenAI } from './llm-grader.js';

export interface EvalCase {
  name: string;
  tool: string;
  args: Record<string, unknown>;
  expectedFacts: string[];
  expectPass: boolean;
}

export async function gradeToolCase(
  harness: McpHarness,
  evalConfig: EvalConfig,
  testCase: EvalCase
) {
  const res = await harness.client.callTool({
    name: testCase.tool,
    arguments: testCase.args,
  });
  const toolOutput = res.structuredContent ?? res.content ?? res;
  return gradeWithOpenAI(evalConfig, {
    toolName: testCase.tool,
    toolInput: testCase.args,
    toolOutput,
    expectedFacts: testCase.expectedFacts,
  });
}
