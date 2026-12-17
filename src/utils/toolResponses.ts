export interface TextContent {
  type: 'text';
  text: string;
}

export function textContent(text: string): TextContent[] {
  return [{ type: 'text', text }];
}

export function toolError(message: string, payload?: Record<string, unknown>) {
  const body = payload ?? { error: message };
  const text = payload ? JSON.stringify(body, null, 2) : message;
  return {
    isError: true,
    content: textContent(text),
  };
}

export function toolResult(payload: object) {
  return {
    content: textContent(JSON.stringify(payload, null, 2)),
    structuredContent: payload as Record<string, unknown>,
  };
}

type ToolResponse = ReturnType<typeof toolResult> | ReturnType<typeof toolError>;

export function withToolErrors<T>(run: (args: T) => Promise<ToolResponse>) {
  return async (args: T) => {
    try {
      return await run(args);
    } catch (err) {
      return toolError(err instanceof Error ? err.message : 'Unknown error');
    }
  };
}
