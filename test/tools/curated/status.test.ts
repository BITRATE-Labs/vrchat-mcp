import { describe, it, expect, vi, beforeEach } from 'vitest';
import { registerCuratedStatusTools } from '../../../src/tools/curated/status.js';
import { registeredTool } from '../../helpers/fake-server.js';
import { getCurrentStatus, updateStatus } from '../../../src/services/status/index.js';

vi.mock('../../../src/services/status/index.js', () => ({
  getCurrentStatus: vi.fn(),
  updateStatus: vi.fn(),
}));

describe('curated status tools', () => {
  beforeEach(() => {
    vi.mocked(getCurrentStatus).mockReset();
    vi.mocked(updateStatus).mockReset();
  });

  it('maps status get from current user', async () => {
    vi.mocked(getCurrentStatus).mockResolvedValue({
      userId: 'usr_1',
      status: 'active',
      statusDescription: 'Hello',
    });

    const tool = registeredTool(registerCuratedStatusTools, 'vrchat_status_get');
    expect(tool).toBeTruthy();
    const result = await tool!.handler({});
    expect(getCurrentStatus).toHaveBeenCalled();
    expect(result).toMatchObject({
      structuredContent: {
        userId: 'usr_1',
        status: 'active',
        statusDescription: 'Hello',
      },
    });
  });

  it('maps color to status for status set', async () => {
    vi.mocked(updateStatus).mockResolvedValue({
      userId: 'usr_1',
      status: 'busy',
      statusDescription: 'Testing',
    });
    const tool = registeredTool(registerCuratedStatusTools, 'vrchat_status_set');
    expect(tool).toBeTruthy();
    const result = await tool!.handler({ color: 'red', description: 'Testing' });

    expect(updateStatus).toHaveBeenCalledWith({
      color: 'red',
      description: 'Testing',
    });
    expect(result).toMatchObject({
      structuredContent: {
        userId: 'usr_1',
        status: 'busy',
        statusDescription: 'Testing',
      },
    });
  });

  it('returns tool error when status get fails', async () => {
    vi.mocked(getCurrentStatus).mockRejectedValue(new Error('Boom'));
    const tool = registeredTool(registerCuratedStatusTools, 'vrchat_status_get');
    const result = await tool!.handler({});

    expect(result).toMatchObject({
      isError: true,
    });
    const content = (result as { content: { text?: string }[] }).content;
    expect(content[0]?.text).toContain('Boom');
  });

  it('returns tool error when status set fails', async () => {
    vi.mocked(updateStatus).mockRejectedValue(new Error('Nope'));
    const tool = registeredTool(registerCuratedStatusTools, 'vrchat_status_set');
    const result = await tool!.handler({ status: 'active' });

    expect(result).toMatchObject({
      isError: true,
    });
    const content = (result as { content: { text?: string }[] }).content;
    expect(content[0]?.text).toContain('Nope');
  });

  for (const { title, args, message } of [
    {
      title: 'rejects description-only status set at schema level',
      args: { description: '' },
      message: 'Provide status or color.',
    },
    {
      title: 'rejects conflicting status and color at schema level',
      args: { status: 'active', color: 'red' },
      message: 'maps to status',
    },
  ]) {
    it(title, async () => {
      const tool = registeredTool(registerCuratedStatusTools, 'vrchat_status_set');
      const result = (await tool!.handler(args)) as {
        isError?: boolean;
        content: { type: string; text?: string }[];
      };

      expect(result).toMatchObject({ isError: true });
      expect(result.content[0]?.text).toContain(message);
      expect(updateStatus).not.toHaveBeenCalled();
    });
  }
});
