import { expect, test } from 'bun:test';
import { sumSession } from './usage';

test('counts each response once and prices cache writes by TTL', () => {
  const usage = { input_tokens: 1000, output_tokens: 100, cache_read_input_tokens: 10000, cache_creation_input_tokens: 2000, cache_creation: { ephemeral_5m_input_tokens: 1000, ephemeral_1h_input_tokens: 1000 } };
  const block = (content: object) => JSON.stringify({ type: 'assistant', message: { id: 'msg_1', model: 'claude-opus-5-5', usage, content: [content] } });
  const text = [block({ type: 'text', text: 'hi' }), block({ type: 'tool_use', name: 'Edit', input: { new_string: 'a\nb' } })].join('\n');
  const t = sumSession(text);
  expect(t.input).toBe(1000);
  expect(t.cacheWrite).toBe(2000);
  expect(t.lines).toBe(2);
  // 1000×4 + 100×20 + 10000×0.2 + 1000×5 + 1000×8, per million
  expect(t.cost).toBeCloseTo(0.021, 6);
});
