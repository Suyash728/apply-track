import { BriefcaseBusiness, LoaderCircle, TriangleAlert, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import {
  createApplication,
  deleteApplication,
  getApiError,
  listApplications,
  updateApplication,
} from './api/applications.js';
import ApplicationList from './components/ApplicationList.jsx';
import ApplicationModal from './components/ApplicationModal.jsx';
import FilterBar from './components/FilterBar.jsx';
import StatsBar from './components/StatsBar.jsx';

export default function App() {
  const [query, setQuery] = useState({ search: '', status: 'All', revision: 0 });
  const [result, setResult] = useState({ applications: [], stats: null, revision: -1, error: '' });
  const [dismissedRevision, setDismissedRevision] = useState(null);
  const [actionError, setActionError] = useState('');
  const [busyIds, setBusyIds] = useState(() => new Set());
  const [modal, setModal] = useState(null);
  const addButtonRef = useRef(null);

  const { search, status, revision } = query;
  const loading = revision !== result.revision;
  const filtered = Boolean(search.trim() || status !== 'All');
  const fetchError = !loading && dismissedRevision !== revision ? result.error : '';
  const visibleError = actionError || fetchError;

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      try {
        const data = await listApplications({ search, status, signal: controller.signal });
        if (!controller.signal.aborted) {
          setResult({ applications: data.applications, stats: data.stats, revision, error: '' });
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          const { message } = getApiError(error, 'Could not load applications. Check the connection and try again.');
          setResult((current) => ({ ...current, applications: [], revision, error: message }));
        }
      }
    }

    load();
    return () => controller.abort();
  }, [search, status, revision]);

  function changeFilter(field, value) {
    setQuery((current) => ({ ...current, [field]: value, revision: current.revision + 1 }));
  }

  function refresh() {
    setQuery((current) => ({ ...current, revision: current.revision + 1 }));
  }

  async function runRowAction(id, action, fallback) {
    setActionError('');
    setBusyIds((current) => new Set(current).add(id));

    try {
      await action();
      refresh();
    } catch (error) {
      setActionError(getApiError(error, fallback).message);
    } finally {
      setBusyIds((current) => {
        const next = new Set(current);
        next.delete(id);
        return next;
      });
    }
  }

  function changeStatus(id, nextStatus) {
    return runRowAction(
      id,
      () => updateApplication(id, { status: nextStatus }),
      'Could not update the status. Try again.',
    );
  }

  function removeApplication(application) {
    const confirmed = window.confirm('Delete the application for ' + application.role + ' at ' + application.company + '?');
    if (!confirmed) return;

    return runRowAction(
      application._id,
      () => deleteApplication(application._id),
      'Could not delete the application. Try again.',
    );
  }

  async function saveApplication(values) {
    if (modal.application) {
      await updateApplication(modal.application._id, values);
    } else {
      await createApplication(values);
    }
    setModal(null);
    setActionError('');
    refresh();
  }

  return (
    <>
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-4 sm:px-6 lg:px-8">
          <span className="grid size-9 place-items-center rounded-lg bg-blue-700 text-white">
            <BriefcaseBusiness aria-hidden="true" size={20} />
          </span>
          <span className="text-lg font-semibold tracking-tight">ApplyTrack</span>
        </div>
      </header>
      <main className="mx-auto max-w-6xl space-y-6 px-4 pt-8 pb-12 sm:px-6 sm:pt-10 lg:px-8">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Applications</h1>
          <p className="mt-2 text-sm text-slate-600 sm:text-base">Track your job and internship applications.</p>
        </div>

        <StatsBar stats={result.stats} />

        {visibleError ? (
          <div role="alert" className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-900">
            <TriangleAlert aria-hidden="true" size={18} className="shrink-0 text-red-700" />
            <p className="flex-1">{visibleError}</p>
            <button
              type="button"
              aria-label="Dismiss error"
              className="icon-button enabled:hover:bg-red-100"
              onClick={() => {
                if (actionError) setActionError('');
                else setDismissedRevision(revision);
              }}
            >
              <X aria-hidden="true" size={17} />
            </button>
          </div>
        ) : null}

        <section aria-label="Application list" className="rounded-xl border border-slate-200 bg-white shadow-xs">
          <FilterBar
            search={search}
            status={status}
            onSearch={(value) => changeFilter('search', value)}
            onStatus={(value) => changeFilter('status', value)}
            onAdd={() => setModal({ application: null })}
            addButtonRef={addButtonRef}
          />

          <div aria-busy={loading}>
            {loading ? (
              <p role="status" className="flex items-center justify-center gap-2 px-5 py-16 text-sm text-slate-600">
                <LoaderCircle aria-hidden="true" size={17} className="motion-safe:animate-spin" />
                Loading applications…
              </p>
            ) : result.error ? (
              <div className="space-y-3 px-5 py-14 text-center">
                <p className="text-sm text-slate-700">Applications are currently unavailable.</p>
                <button type="button" onClick={refresh} className="button button-secondary">Try again</button>
              </div>
            ) : (
              <ApplicationList
                applications={result.applications}
                filtered={filtered}
                busyIds={busyIds}
                onStatus={changeStatus}
                onEdit={(application) => setModal({ application })}
                onDelete={removeApplication}
              />
            )}
          </div>
        </section>
      </main>

      {modal ? (
        <ApplicationModal
          application={modal.application}
          onSave={saveApplication}
          onClose={() => setModal(null)}
          fallbackFocus={addButtonRef}
        />
      ) : null}
    </>
  );
}
