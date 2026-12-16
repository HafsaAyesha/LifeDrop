import { useEffect, useState } from 'react';
import { getHealth } from '../api/api.js';

export default function HealthPage() {
  const [check, setCheck] = useState({ state: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    getHealth({ signal: controller.signal })
      .then((data) => {
        if (!controller.signal.aborted) setCheck({ state: 'ready', data });
      })
      .catch(() => {
        if (!controller.signal.aborted) setCheck({ state: 'error' });
      });

    return () => controller.abort();
  }, [attempt]);

  function refresh() {
    setCheck({ state: 'loading' });
    setAttempt((current) => current + 1);
  }

  return (
    <section className="health-panel bg-white border rounded-4 p-4 p-md-5">
      <h1 className="h2 mb-3">Development status</h1>
      <div role="status" className="mb-4">
        {check.state === 'loading' && <p className="mb-0">Checking the API and database…</p>}
        {check.state === 'ready' && (
          <dl className="row mb-0">
            <dt className="col-5">Express API</dt>
            <dd className="col-7 text-success">Online</dd>
            <dt className="col-5">MongoDB</dt>
            <dd className="col-7 mb-0 text-success">
              {check.data.database === 'connected' ? 'Connected' : 'Unavailable'}
            </dd>
          </dl>
        )}
        {check.state === 'error' && (
          <p className="text-danger mb-0">The API or database is unavailable. Start both services and try again.</p>
        )}
      </div>
      <button className="btn btn-outline-danger" type="button" onClick={refresh} disabled={check.state === 'loading'}>
        Check again
      </button>
    </section>
  );
}
