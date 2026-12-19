import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

import {
  ContentWrapper,
  Header,
  SwapModalWrapper,
  Wrapper,
} from 'components/auth/styles/AuthForm';
import Textbox from 'components/input/Textbox';
import { Button } from 'components/ui/button';
import { chinese, t } from 'utils/locale';

import { api, useAction } from './api';
import { panel } from './catalog';

const key = process.env.REACT_APP_TURNSTILE_SITE_KEY;
type Widget = {
  render: (el: HTMLElement, options: object) => string;
  remove: (id: string) => void;
};
function Challenge({ onToken }: { onToken: (token: string) => void }) {
  const host = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (!key) return undefined;
    const global = window as Window & { turnstile?: Widget };
    let id: string;
    const render = () => {
      if (host.current && global.turnstile)
        id = global.turnstile.render(host.current, {
          sitekey: key,
          size: 'flexible',
          callback: onToken,
          'expired-callback': () => onToken(''),
          'error-callback': () => {
            onToken('');
            setFailed(true);
          },
        });
    };
    const script = document.createElement('script');
    if (global.turnstile) render();
    else {
      script.onload = render;
      script.onerror = () => setFailed(true);
      script.src =
        'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      document.head.appendChild(script);
    }
    return () => {
      script.remove();
      script.onload = null;
      if (id) global.turnstile?.remove(id);
    };
  }, [onToken]);
  if (!key) return <small>{t('Sign-in requires a Turnstile site key.')}</small>;
  return (
    <div>
      {failed && (
        <p role="alert">{t('Verification failed. Refresh to retry.')}</p>
      )}
      <div ref={host} />
    </div>
  );
}

function Callback() {
  const { search } = useLocation();
  const [error, setError] = useState('');
  useEffect(() => {
    const params = new URLSearchParams(search);
    const action = params.get('action'),
      account = params.get('account'),
      answer = params.get('answer_id');
    if (
      !action ||
      !account ||
      !answer ||
      !['login', 'signup', 'reset_password'].includes(action)
    ) {
      setError(t('Invalid verification link.'));
      return;
    }
    api<{ is_logged_in: boolean; expires_at: number; action: string }>(
      'auth/verify/',
      { action, account, answer_id: answer },
    )
      .then((data) => {
        if (data.is_logged_in) {
          window.location.replace('/');
          return;
        }
        if (data.action !== action)
          throw new Error(t('Invalid verification response.'));
        sessionStorage.setItem(
          'atlas-' + action,
          String(data.expires_at * 1000),
        );
        window.location.replace(action === 'signup' ? '/signup' : '/reset');
      })
      .catch((e) => setError(e.message));
  }, [search]);
  return (
    <div className={panel}>
      {error || t('Verifying account…')}{' '}
      {error && <Link to="/login">{t('Try again')}</Link>}
    </div>
  );
}

function AuthInput({
  name,
  label,
  type = 'text',
  autoComplete,
}: {
  name: string;
  label: string;
  type?: string;
  autoComplete: string;
}) {
  const [value, setValue] = useState('');
  return (
    <Textbox
      name={name}
      required
      autoComplete={autoComplete}
      text={value}
      setText={setValue}
      placeholder={label}
      options={{ width: '100%', type }}
    />
  );
}
export default function Auth({ modal = false }: { modal?: boolean }) {
  const location = useLocation();
  const pathname = modal ? '/login' : location.pathname;
  const action =
    pathname === '/signup'
      ? 'signup'
      : pathname === '/reset'
      ? 'reset_password'
      : 'login';
  const login = action === 'login';
  const [passwordMode, setMode] = useState(login);
  const [visible, setVisible] = useState(false);
  const [token, setToken] = useState('');
  const [attempt, setAttempt] = useState(0);
  const [otp, setOtp] = useState<{ otp: string; redirect_url: string }>();
  const { busy, error, run } = useAction();
  const verified =
    !login && Number(sessionStorage.getItem('atlas-' + action)) > Date.now();
  if (pathname === '/callback') return <Callback />;
  async function submit(form: FormData) {
    const password = form.get('password');
    if (verified) {
      if (
        typeof password !== 'string' ||
        password.length < 10 ||
        password.length > 32 ||
        !/[a-z]/i.test(password) ||
        !/[0-9]/.test(password)
      )
        throw new Error(
          t('Use 10–32 characters including letters and numbers.'),
        );
      if (password !== form.get('confirm'))
        throw new Error(t('Passwords do not match.'));
      await api(action === 'signup' ? 'auth/signup/' : 'auth/password/', {
        password,
      });
      sessionStorage.removeItem('atlas-' + action);
      window.location.replace(action === 'signup' ? '/' : '/login');
      return;
    }
    try {
      if (passwordMode) {
        await api('auth/login/', {
          account: form.get('account'),
          password,
          turnstile_token: token,
        });
        window.location.replace('/');
      } else {
        setOtp(
          await api<{ otp: string; redirect_url: string }>('auth/init/', {
            action,
            turnstile_token: token,
          }),
        );
      }
    } finally {
      setToken('');
      setAttempt((n) => n + 1);
    }
  }
  return (
    <Wrapper margin="auto">
      <ContentWrapper>
        <Header>
          {login
            ? t('Log in')
            : action === 'signup'
            ? t('Create account')
            : t('Reset password')}
        </Header>
        {otp ? (
          <>
            <p>{t('Enter this code on the SJTU questionnaire.')}</p>
            <small>
              {chinese ? '请在' : 'Use the code within'}{' '}
              {Number(process.env.REACT_APP_AUTH_OTP_TIMEOUT) || 120}{' '}
              {chinese ? '秒内使用验证码。' : 'seconds.'}
            </small>
            <strong className="text-2xl tracking-widest">{otp.otp}</strong>
            <Button
              onClick={() =>
                run(async () => {
                  const url = new URL(otp.redirect_url);
                  if (url.protocol !== 'https:')
                    throw new Error(t('Invalid questionnaire address.'));
                  url.searchParams.set('otp_hint', otp.otp);
                  await navigator.clipboard
                    ?.writeText(otp.otp)
                    .catch(() => undefined);
                  window.location.assign(url.href);
                })
              }
            >
              {t('Copy and continue')}
            </Button>
            <Button variant="subtle" onClick={() => setOtp(undefined)}>
              {t('Request another code')}
            </Button>
          </>
        ) : (
          <form
            className="grid w-full min-w-0 gap-md"
            onSubmit={(e) => {
              e.preventDefault();
              const form = new FormData(e.currentTarget);
              run(() => submit(form));
            }}
          >
            {passwordMode && (
              <AuthInput
                name="account"
                label={t('SJTU account')}
                autoComplete="username"
              />
            )}
            {(passwordMode || verified) && (
              <AuthInput
                name="password"
                label={t('Password')}
                type={visible ? 'text' : 'password'}
                autoComplete={verified ? 'new-password' : 'current-password'}
              />
            )}
            {(passwordMode || verified) && (
              <label className="text-sm">
                <input
                  type="checkbox"
                  checked={visible}
                  onChange={(e) => setVisible(e.target.checked)}
                />{' '}
                Show password
              </label>
            )}
            {verified ? (
              <AuthInput
                name="confirm"
                label={t('Confirm password')}
                type={visible ? 'text' : 'password'}
                autoComplete="new-password"
              />
            ) : (
              <Challenge key={attempt} onToken={setToken} />
            )}
            <Button disabled={busy || (!verified && !token)}>
              {verified
                ? t('Save password')
                : passwordMode
                ? t('Log in')
                : t('Continue with SJTU')}
            </Button>
            {login && (
              <Button
                variant="subtle"
                type="button"
                onClick={() => setMode(!passwordMode)}
              >
                {passwordMode ? t('Use SJTU questionnaire') : t('Use password')}
              </Button>
            )}
          </form>
        )}
        {error && (
          <p role="alert" className="text-darkRed">
            {error}
          </p>
        )}
      </ContentWrapper>
      <SwapModalWrapper className="flex-wrap gap-md">
        {login ? (
          <>
            <Link to="/signup">{t('Create account')}</Link>
            <Link to="/reset">{t('Forgot password?')}</Link>
          </>
        ) : (
          <Link to="/login">{t('Back to sign in')}</Link>
        )}
      </SwapModalWrapper>
    </Wrapper>
  );
}
