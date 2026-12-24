import { afterEach, describe, expect, it, vi } from 'vitest';
import { NoAnswerError, resetDemo } from '../web/src/api';

const answer = (status: number, body: string) => vi.stubGlobal('fetch', async () => new Response(body, { status }));

afterEach(() => vi.unstubAllGlobals());

describe('ошибки запросов в интерфейсе', () => {
  it('показывает объяснение сервера', async () => {
    answer(400, '{"message":["Укажите дату","Укажите товар"]}');

    await expect(resetDemo()).rejects.toThrow('Укажите дату. Укажите товар');
  });

  it.each([
    [502, '{"error":"Bad Gateway"}'],
    [502, '<html></html>'],
    [504, '{"message":"Gateway Timeout"}'],
    [500, '{"message":[]}'],
  ])('считает результат неизвестным, если ответил прокси или причины нет: %i %s', async (status, body) => {
    answer(status, body);

    const error = await resetDemo().catch((reason) => reason);
    expect(error).toBeInstanceOf(NoAnswerError);
    expect(error.message).toMatch(/^Сервер не отвечает/);
  });
});
