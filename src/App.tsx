import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { EMPTY, map, of, switchMap } from 'rxjs';
import { fromFetch } from 'rxjs/fetch';

import { useStorage } from './hooks';
import { encrypt } from './utils';

import './App.css';

function App() {
  const [apiKey, setApiKey] = useState('');
  const [secretKey, setSecretKey] = useState('');
  const [hashHex, setHashHex] = useState('');
  const [apiRequestId, setApiRequestId] = useState('');
  const [apiTimestamp, setApiTimestamp] = useState('');
  const [token, setToken] = useState('');

  const useInput = useStorage();
  const [key, handleKeyChange] = useInput('key');
  const [secret, handleSecretChange] = useInput('secret');
  const [username, handleUsernameChange] = useInput('username');

  const handleGenerateClientInfo = useCallback((form: HTMLFormElement) => {
    const txtKey = form.elements.namedItem('key') as HTMLInputElement;
    const txtSecret = form.elements.namedItem('secret') as HTMLInputElement;

    const apiKey = txtKey.value.trim();
    const secretKey = txtSecret.value.trim();

    const res = encrypt(apiKey, secretKey);
    setApiKey(res.apiKey);
    setSecretKey(res.secretKey);
    setHashHex(res.hashHex);
    setApiRequestId(res.apiRequestId);
    setApiTimestamp(res.apiTimestamp.toString());

    return res;
  }, []);

  const handleSubmit = useCallback(
    (e: FormEvent<HTMLFormElement>) => {
      e.preventDefault();

      handleGenerateClientInfo(e.target as HTMLFormElement);
    },
    [handleGenerateClientInfo],
  );

  const [tokenCopyed, setTokenChanged] = useState(false);
  useEffect(() => {
    if (tokenCopyed) {
      setTimeout(() => {
        setTokenChanged(false);
      }, 1_000);
    }
  }, [tokenCopyed]);

  const handleSelect = useCallback((e: React.MouseEvent<HTMLSpanElement, MouseEvent>) => {
    const el = e.target as HTMLElement;
    const selection = window.getSelection();
    if (selection) {
      const range = document.createRange();
      range.selectNode(el);
      selection.removeAllRanges();
      selection.addRange(range);
    }
    navigator.clipboard.writeText(el.innerText).then(() => setTokenChanged(true));
  }, []);

  const handleRefreshCode = useCallback(() => {
    const form = document.getElementById('form-key') as HTMLFormElement;
    const txtUsername = form.elements.namedItem('username') as HTMLInputElement;

    const res = handleGenerateClientInfo(form);

    const username = txtUsername.value.trim();
    txtUsername.value = '';

    fromFetch('/api/admin/api/third/login/v2', {
      method: 'post',
      headers: {
        'API-KEY': res.apiKey,
        'API-SECRET-KEY': res.secretKey,
        'API-SIGN': res.hashHex,
        'API-REQUEST-ID': res.apiRequestId,
        'API-TIMESTAMP': res.apiTimestamp.toString(),
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ username }),
    })
      .pipe(
        switchMap((v) => (v.ok ? v.json() : EMPTY)),
        switchMap((v) => (v.success ? of(v.data as { accessUrl?: string }) : EMPTY)),
        map((v) => v.accessUrl ?? ''),
        map((url) => new URLSearchParams(url.split('?')[1]).get('token')),
        switchMap((v) => (v ? of(v) : EMPTY)),
      )
      .subscribe(setToken);
  }, [handleGenerateClientInfo]);

  return (
    <div>
      <form id="form-key" onSubmit={handleSubmit}>
        <div style={{ display: 'flex' }}>
          <label htmlFor="txtKey" style={{ width: 80, marginRight: 8, textAlign: 'right' }}>
            Key:
          </label>
          <input id="txtKey" name="key" value={key} onChange={handleKeyChange} style={{ width: 240 }} />
        </div>
        <div style={{ display: 'flex', marginTop: 8 }}>
          <label htmlFor="txtSecret" style={{ width: 80, marginRight: 8, textAlign: 'right' }}>
            Secret:
          </label>
          <input id="txtSecret" name="secret" value={secret} onChange={handleSecretChange} style={{ width: 240 }} />
        </div>
        <div style={{ display: 'flex', marginTop: 8 }}>
          <label htmlFor="txtUsername" style={{ width: 80, marginRight: 8, textAlign: 'right' }}>
            Username:
          </label>
          <input
            id="txtUsername"
            name="username"
            value={username}
            onChange={handleUsernameChange}
            style={{ width: 240 }}
          />
        </div>
        <div style={{ marginTop: 8 }}>
          <button type="submit">Calculate</button>
          <button type="button" style={{ marginLeft: '8px' }} onClick={handleRefreshCode}>
            RefreshCode
          </button>
        </div>
      </form>
      <p className="read-the-docs">Click the Calculate button to refresh the result.</p>
      <table>
        <thead>
          <tr>
            <th style={{ width: 120 }}>Key</th>
            <th>Value</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Token</td>
            <td>
              <span onClick={handleSelect} style={{ cursor: 'pointer' }}>
                {token}
              </span>
              {!tokenCopyed ? null : <span style={{ marginLeft: 8, color: 'green' }}>Copyed!</span>}
            </td>
          </tr>
          <tr>
            <td>API-KEY</td>
            <td>
              <span>{apiKey}</span>
            </td>
          </tr>
          <tr>
            <td>API-SECRET-KEY</td>
            <td>
              <span>{secretKey}</span>
            </td>
          </tr>
          <tr>
            <td>API-SIGN</td>
            <td>
              <span>{hashHex}</span>
            </td>
          </tr>
          <tr>
            <td>API-REQUEST-ID</td>
            <td>
              <span>{apiRequestId}</span>{' '}
            </td>
          </tr>
          <tr>
            <td>API-TIMESTAMP</td>
            <td>
              <span onClick={handleSelect}>{apiTimestamp}</span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}

export default App;
