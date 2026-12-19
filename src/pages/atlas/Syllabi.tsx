import React, { useEffect } from 'react';
import Markdown from 'markdown-to-jsx';

import { Button } from 'components/ui/button';
import { chinese, t } from 'utils/locale';

import { api, request, useAction, useData } from './api';
import { field, panel } from './catalog';

interface Instructor {
  id: number;
  name: string;
}
interface DocumentRow {
  id: number;
  instructor: Instructor;
  file: { original_filename: string; size: number };
  summary_md: string;
  status: string;
  created_at: string;
  is_primary: boolean;
  verdict?: object;
}

export function Content({ text }: { text: string }) {
  return (
    <div className="my-md overflow-auto whitespace-pre-wrap break-words leading-relaxed [&_img]:max-w-full">
      <Markdown options={{ disableParsingRawHTML: true }}>
        {text || ''}
      </Markdown>
    </div>
  );
}

export default function Syllabi({
  path,
  signed,
  staff,
}: {
  path: string;
  signed: boolean;
  staff: boolean;
}) {
  const url = path + 'syllabi/';
  const { data, error, reload } = useData<DocumentRow[]>(url);
  const instructors = useData<{ instructors: Instructor[] }>(
    signed ? path + 'instructors' : '',
  );
  const action = useAction();
  useEffect(() => {
    if (!data?.some((d) => ['pending', 'processing'].includes(d.status)))
      return undefined;
    const timer = setTimeout(reload, 5000);
    return () => clearTimeout(timer);
  }, [data, reload]);
  return (
    <section className={panel}>
      <h2 className="mt-0">{t('Syllabi')}</h2>
      {signed && (
        <form
          className="flex flex-wrap items-center gap-md"
          onSubmit={(e) => {
            e.preventDefault();
            const form = e.currentTarget;
            action.run(async () => {
              await api(url, new FormData(form));
              form.reset();
              reload();
            });
          }}
        >
          <select
            className={field + ' max-w-xs'}
            required
            name="instructor"
            aria-label="Instructor"
          >
            <option value="">{t('Select instructor')}</option>
            {instructors.data?.instructors.map((i) => (
              <option key={i.id} value={i.id}>
                {i.name}
              </option>
            ))}
          </select>
          <input
            className="max-w-full"
            type="file"
            name="file"
            aria-label={t('Syllabus file')}
            required
          />
          <Button disabled={action.busy}>{t('Upload syllabus')}</Button>
        </form>
      )}
      {(error || action.error || instructors.error) && (
        <p role="alert">{error || action.error || instructors.error}</p>
      )}
      {data?.length === 0 && <p>{t('No syllabi available.')}</p>}
      {data?.map((d) => {
        const endpoint = 'syllabi/' + d.id + '/';
        return (
          <div key={d.id} className="mt-md break-words rounded bg-light1 p-md">
            <strong>
              {d.instructor.name} {d.is_primary && t('· Primary')}
            </strong>{' '}
            · {d.file.original_filename} · {Math.ceil(d.file.size / 1024)} KB ·{' '}
            {new Date(d.created_at).toLocaleDateString(
              chinese ? 'zh-CN' : 'en-US',
            )}{' '}
            · {t(d.status)}
            {d.summary_md && (
              <details>
                <summary className="cursor-pointer text-primary">
                  {t('Summary')}
                </summary>
                <Content text={d.summary_md} />
              </details>
            )}
            {staff && (
              <details>
                <summary className="cursor-pointer text-primary">
                  {t('Manage syllabus')}
                </summary>
                <form
                  className="grid gap-sm"
                  onSubmit={(e) => {
                    e.preventDefault();
                    const form = new FormData(e.currentTarget);
                    action.run(async () => {
                      const verdict = String(form.get('verdict')).trim();
                      await api(
                        endpoint,
                        {
                          is_primary: form.has('primary'),
                          summary_md: form.get('summary'),
                          verdict: verdict ? JSON.parse(verdict) : undefined,
                        },
                        'PATCH',
                      );
                      reload();
                    });
                  }}
                >
                  <label>
                    {t('Summary')}
                    <textarea
                      name="summary"
                      className={field}
                      defaultValue={d.summary_md}
                    />
                  </label>
                  <label>
                    {t('Verdict (JSON)')}
                    <textarea
                      name="verdict"
                      className={field}
                      defaultValue={d.verdict ? JSON.stringify(d.verdict) : ''}
                    />
                  </label>
                  <label>
                    <input
                      name="primary"
                      type="checkbox"
                      defaultChecked={d.is_primary}
                    />{' '}
                    Primary
                  </label>
                  <div className="flex flex-wrap gap-sm">
                    <Button disabled={action.busy}>{t('Save')}</Button>
                    <Button
                      type="button"
                      variant="subtle"
                      onClick={() =>
                        action.run(async () => {
                          const response = await request(
                            endpoint + 'download/',
                          );
                          const link = document.createElement('a');
                          link.href = URL.createObjectURL(
                            await response.blob(),
                          );
                          link.download = d.file.original_filename;
                          link.click();
                          setTimeout(
                            () => URL.revokeObjectURL(link.href),
                            1000,
                          );
                        })
                      }
                    >
                      {t('Download')}
                    </Button>
                    <Button
                      type="button"
                      variant="destructive"
                      disabled={action.busy}
                      onClick={() => {
                        if (window.confirm(t('Delete this syllabus?')))
                          action.run(async () => {
                            await api(endpoint, undefined, 'DELETE');
                            reload();
                          });
                      }}
                    >
                      {t('Delete')}
                    </Button>
                  </div>
                </form>
              </details>
            )}
          </div>
        );
      })}
    </section>
  );
}
