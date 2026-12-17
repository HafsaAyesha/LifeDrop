import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { getDonationHistory, logDonation } from '../api/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { formatCalendarDate } from '../utils/calendarDate.js';

const emptyForm = { donationDate: '', place: '' };

function DonationHistory() {
  const [form, setForm] = useState(emptyForm);
  const [selection, setSelection] = useState({ page: 1 });
  const [history, setHistory] = useState(null);
  const [loadError, setLoadError] = useState(null);
  const [saveError, setSaveError] = useState(null);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    getDonationHistory(selection.page, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setHistory(data);
      })
      .catch((error) => {
        if (!controller.signal.aborted) setLoadError(error);
      });
    return () => controller.abort();
  }, [selection]);

  function showPage(page) {
    setHistory(null);
    setLoadError(null);
    setSelection({ page });
  }

  function change(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setNotice('');
    setSaveError(null);
  }

  async function save(event) {
    event.preventDefault();
    setNotice('');
    setSaveError(null);
    if (!form.place.trim()) {
      setSaveError({ message: 'Enter the place where you donated.' });
      return;
    }

    setSaving(true);
    try {
      await logDonation({ donationDate: form.donationDate, place: form.place.trim() });
      setForm(emptyForm);
      setNotice('Donation saved as self-reported.');
      showPage(1);
    } catch (error) {
      const fieldMessage = error.errors?.find(({ field }) => field === 'body.donationDate' || field === 'body.place');
      setSaveError({ message: fieldMessage?.message ?? error.message, field: fieldMessage?.field });
    } finally {
      setSaving(false);
    }
  }

  if (loadError?.status === 404) {
    return <p className="account-section"><Link to="/donor-profile">Create your donor profile</Link> to log and view donations.</p>;
  }
  if (loadError) {
    return (
      <div className="account-section">
        <p className="alert alert-danger" role="alert">{loadError.message}</p>
        <button type="button" className="btn btn-outline-danger" onClick={() => showPage(selection.page)}>Try again</button>
      </div>
    );
  }

  return (
    <>
      <section className="account-section mb-3" aria-labelledby="log-donation-heading">
        <h2 className="h5 mb-3" id="log-donation-heading">Log a donation</h2>
        <p className="text-secondary">Use the date and place where you donated. Records are saved as self-reported.</p>
        {saveError && <p id="donation-error" className="alert alert-danger" role="alert">{saveError.message}</p>}
        {notice && <p className="alert alert-success" role="status">{notice}</p>}
        <form onSubmit={save} aria-busy={saving}>
          <fieldset disabled={saving || !history}>
            <div className="row g-3 mb-3">
              <div className="col-sm-5">
                <label htmlFor="donationDate" className="form-label fw-semibold">Donation date</label>
                <input className="form-control" type="date" id="donationDate" name="donationDate"
                  value={form.donationDate} onChange={change} required
                  aria-invalid={saveError?.field === 'body.donationDate'}
                  aria-describedby={saveError?.field === 'body.donationDate' ? 'donation-error' : undefined} />
              </div>
              <div className="col-sm-7">
                <label htmlFor="place" className="form-label fw-semibold">Place</label>
                <input className="form-control" id="place" name="place"
                  value={form.place} onChange={change} maxLength={120} required
                  aria-invalid={saveError?.field === 'body.place'}
                  aria-describedby={saveError?.field === 'body.place' ? 'donation-error' : undefined} />
              </div>
            </div>
            <button type="submit" className="btn btn-danger">{saving ? 'Saving…' : 'Save donation'}</button>
          </fieldset>
        </form>
      </section>

      <section className="account-section" aria-labelledby="donation-history-heading">
        <h2 className="h5 mb-3" id="donation-history-heading">Donation history</h2>
        {!history ? <p role="status" className="mb-0">Loading donation history…</p> :
          history.donations.length === 0 ? (
            <p className="text-secondary mb-0">{selection.page === 1 ? 'No donations logged yet.' : 'No donations on this page.'}</p>
          ) : (
            <ul className="list-group list-group-flush">
              {history.donations.map((donation) => (
                <li className="list-group-item px-0 py-3 d-flex flex-wrap justify-content-between align-items-start gap-2" key={donation.id}>
                  <div className="text-break">
                    <div className="fw-semibold">{donation.place}</div>
                    <time className="text-secondary" dateTime={donation.donationDate}>
                      {formatCalendarDate(donation.donationDate)}
                    </time>
                  </div>
                  <span className="badge rounded-pill text-bg-light">
                    {donation.confirmationStatus === 'confirmed' ? 'Confirmed' : 'Self-reported'}
                  </span>
                </li>
              ))}
            </ul>
          )}
        {history && (selection.page > 1 || history.hasMore) && (
          <nav className="d-flex gap-2 mt-3" aria-label="Donation history pages">
            <button type="button" className="btn btn-outline-secondary" disabled={saving || selection.page === 1}
              onClick={() => showPage(selection.page - 1)}>Previous</button>
            <button type="button" className="btn btn-outline-secondary" disabled={saving || !history.hasMore}
              onClick={() => showPage(selection.page + 1)}>Next</button>
          </nav>
        )}
      </section>
    </>
  );
}

export default function DonationsPage() {
  const { user } = useAuth();
  return (
    <div className="account-panel mx-auto">
      <div className="mb-4">
        <Link to="/donor-profile">Donor profile</Link>
        <h1 className="mt-2 mb-0">Your donations</h1>
      </div>
      {user.roles.includes('donor') ? (
        <DonationHistory />
      ) : <p className="account-section">Your account needs the donor role to log or view donations.</p>}
    </div>
  );
}
