import { api } from './api';

const original = global.fetch;
const send = jest.fn();
beforeEach(() => {
  global.fetch = send;
  document.cookie = 'csrftoken=example';
});
afterEach(() => {
  global.fetch = original;
  document.cookie = 'csrftoken=;max-age=0';
  send.mockReset();
});
it('sends a session and Django CSRF header on votes', async () => {
  send.mockResolvedValue({
    ok: true,
    status: 200,
    json: async () => ({ new_score: 4 }),
  });
  await expect(
    api('courses/7/vote/', { value: 4, forLayup: false }),
  ).resolves.toEqual({ new_score: 4 });
  expect(send).toHaveBeenCalledWith('/api/courses/7/vote/', {
    method: 'POST',
    credentials: 'include',
    headers: { 'X-CSRFToken': 'example', 'Content-Type': 'application/json' },
    body: '{"value":4,"forLayup":false}',
  });
});
it('leaves multipart boundaries to the browser', async () => {
  const form = new FormData();
  form.append('instructor', '22');
  send.mockResolvedValue({ ok: true, status: 204 });
  await api('courses/7/syllabi/', form);
  expect(send.mock.calls[0][1].body).toBe(form);
  expect(send.mock.calls[0][1].headers).toEqual({ 'X-CSRFToken': 'example' });
});
it('surfaces field errors from Django', async () => {
  send.mockResolvedValue({
    ok: false,
    json: async () => ({ term: ['Invalid term'] }),
  });
  await expect(api('courses/7/reviews/', { term: 'invalid' })).rejects.toThrow(
    'Invalid term',
  );
});
