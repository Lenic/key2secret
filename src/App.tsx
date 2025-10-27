import { useCallback, useState, type FormEvent } from 'react';

import { encrypt } from './utils';

import './App.css';

function App() {
  const [apiKey, setApiKey] = useState('');
  const [secretKey, setSecretKey] = useState('');
  const [hashHex, setHashHex] = useState('');
  const [apiRequestId, setApiRequestId] = useState('');
  const [apiTimestamp, setApiTimestamp] = useState('');

  const handleSubmit = useCallback((e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const form = e.target as HTMLFormElement;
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
  }, []);

  const handleSelect = useCallback(
    (e: React.MouseEvent<HTMLSpanElement, MouseEvent>) => {
      const el = e.target as HTMLElement;
      const selection = window.getSelection();
      if (selection) {
        const range = document.createRange();
        range.selectNode(el);
        selection.removeAllRanges();
        selection.addRange(range);
      }
    },
    []
  );

  return (
    <div>
      <form onSubmit={handleSubmit}>
        <div style={{ display: 'flex' }}>
          <label
            htmlFor="txtKey"
            style={{ width: 50, marginRight: 8, textAlign: 'right' }}
          >
            Key:
          </label>
          <input id="txtKey" name="key" />
        </div>
        <div style={{ display: 'flex', marginTop: 8 }}>
          <label
            htmlFor="txtSecret"
            style={{ width: 50, marginRight: 8, textAlign: 'right' }}
          >
            Secret:
          </label>
          <input id="txtSecret" name="secret" />
        </div>
        <div style={{ marginTop: 8 }}>
          <button type="submit">Calculate</button>
        </div>
      </form>
      <p className="read-the-docs">
        Click the Calculate button to refresh the result.
      </p>
      <table>
        <thead>
          <tr>
            <th style={{ width: 120 }}>Key</th>
            <th>Value</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>ApiKey</td>
            <td>
              <span onClick={handleSelect}>{apiKey}</span>
            </td>
          </tr>
          <tr>
            <td>SecretKey</td>
            <td>
              <span onClick={handleSelect}>{secretKey}</span>
            </td>
          </tr>
          <tr>
            <td>HashHex</td>
            <td>
              <span onClick={handleSelect}>{hashHex}</span>
            </td>
          </tr>
          <tr>
            <td>ApiRequestId</td>
            <td>
              <span onClick={handleSelect}>{apiRequestId}</span>{' '}
            </td>
          </tr>
          <tr>
            <td>ApiTimestamp</td>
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
