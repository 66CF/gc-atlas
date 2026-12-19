import { useCallback, useEffect, useState } from 'react';

import { demoResponse, preview } from './demo';

export async function request(
  path: string,
  body?: object,
  method = body ? 'POST' : 'GET',
) {
  if (preview) return demoResponse(path, method);
  const headers: Record<string, string> = {};
  if (method !== 'GET') {
    const cookie = document.cookie
      .split('; ')
      .find((c) => c.startsWith('csrftoken='));
    if (cookie)
      headers['X-CSRFToken'] = decodeURIComponent(
        cookie.slice('csrftoken='.length),
      );
    if (!(body instanceof FormData))
      headers['Content-Type'] = 'application/json';
  }
  const response = await fetch(
    `${process.env.REACT_APP_API_BASE_URL || ''}/api/${path}`,
    {
      credentials: 'include',
      headers,
      method,
      body: body instanceof FormData ? body : JSON.stringify(body),
    },
  );
  if (!response.ok) {
    const data = await response.json().catch(() => null);
    throw new Error(
      data?.error ||
        data?.detail ||
        (data && Object.values(data).flat().join(' ')) ||
        `Request failed (${response.status})`,
    );
  }
  return response;
}

export async function api<T>(
  path: string,
  body?: object,
  method?: string,
): Promise<T> {
  const response = await request(path, body, method);
  return response.status === 204 ? undefined : response.json();
}

export function useData<T>(path: string) {
  const [revision, setRevision] = useState(0);
  const [result, setResult] = useState<{
    path: string;
    data?: T;
    error?: string;
  }>();
  useEffect(() => {
    let active = true;
    if (path)
      api<T>(path)
        .then((data) => {
          if (active) setResult({ path, data });
        })
        .catch((e) => {
          if (active) setResult({ path, error: e.message });
        });
    return () => {
      active = false;
    };
  }, [path, revision]);
  return {
    ...(result?.path === path ? result : {}),
    reload: useCallback(() => setRevision((n) => n + 1), []),
  };
}

export function useAction() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function run(task: () => Promise<void>) {
    setBusy(true);
    setError('');
    try {
      await task();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return { busy, error, run };
}
