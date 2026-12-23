import { ChevronDown, ExternalLink, Inbox, Pencil, Trash2 } from 'lucide-react';
import { isJobLink, statuses } from '../applicationFields.js';

const statusColors = {
  Applied: 'border-blue-200 bg-blue-50 text-blue-800',
  Interviewing: 'border-amber-200 bg-amber-50 text-amber-900',
  Offer: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  Rejected: 'border-red-200 bg-red-50 text-red-800',
};

const columns = ['Company', 'Role', 'Location', 'Applied date', 'Status', 'Job link', 'Actions'];
const dateFormat = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeZone: 'UTC' });
const cellPadding = ' lg:px-4 lg:py-3';

export default function ApplicationList({ applications, filtered, busyIds, onStatus, onEdit, onDelete }) {
  if (!applications.length) {
    return (
      <div className="px-5 py-16 text-center sm:py-20">
        <span className="mx-auto grid size-12 place-items-center rounded-xl border border-slate-200 bg-slate-50 text-slate-600">
          <Inbox aria-hidden="true" size={22} />
        </span>
        <p className="mt-4 font-semibold">{filtered ? 'No matching applications' : 'No applications yet'}</p>
        <p className="mt-1 text-sm text-slate-600">
          {filtered ? 'Try a different search or status.' : 'Add an application to start tracking it here.'}
        </p>
      </div>
    );
  }

  return (
    <table aria-label="Applications" role="table" className="block w-full text-left text-sm lg:table lg:table-fixed">
      <colgroup className="hidden lg:table-column-group">
        <col className="w-[17%]" />
        <col className="w-[19%]" />
        <col className="w-[14%]" />
        <col className="w-[13%]" />
        <col className="w-[16%]" />
        <col className="w-[10%]" />
        <col className="w-[11%]" />
      </colgroup>
      <thead role="rowgroup" className="hidden border-b border-slate-200 bg-slate-50/80 text-slate-600 lg:table-header-group">
        <tr role="row">
          {columns.map((column) => (
            <th key={column} role="columnheader" scope="col" className={'px-4 py-3 text-xs font-semibold ' + (column === 'Actions' ? 'text-right' : '')}>
              {column}
            </th>
          ))}
        </tr>
      </thead>
      <tbody role="rowgroup" className="block divide-y divide-slate-200 lg:table-row-group">
        {applications.map((application) => {
          const { _id, company, role, location, appliedDate, status, jobLink } = application;
          const busy = busyIds.has(_id);
          const date = new Date(appliedDate);
          const validDate = appliedDate && !Number.isNaN(date.getTime());
          const record = role + ' at ' + company;

          return (
            <tr
              key={_id}
              role="row"
              aria-busy={busy}
              className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 px-4 py-4 lg:table-row lg:hover:bg-slate-50/50"
            >
              <td role="cell" className={'col-start-1 row-start-1 font-semibold [overflow-wrap:anywhere]' + cellPadding}>
                {company}
              </td>
              <td role="cell" className={'col-span-2 row-start-2 text-slate-700 [overflow-wrap:anywhere]' + cellPadding}>
                {role}
              </td>
              <td role="cell" className={'col-start-1 row-start-3 text-slate-600 [overflow-wrap:anywhere]' + cellPadding}>
                <span className="block text-xs font-medium lg:hidden">Location</span>
                {location || '—'}
              </td>
              <td role="cell" className={'col-start-2 row-start-3 text-slate-600' + cellPadding}>
                <span className="block text-xs font-medium lg:hidden">Applied date</span>
                {validDate ? <time dateTime={date.toISOString().slice(0, 10)}>{dateFormat.format(date)}</time> : '—'}
              </td>
              <td role="cell" className={'col-start-2 row-start-1' + cellPadding}>
                <div className="relative inline-block max-w-full">
                  <select
                    aria-label={'Status for ' + record}
                    value={status}
                    onChange={(event) => onStatus(_id, event.target.value)}
                    disabled={busy}
                    className={'min-h-9 max-w-full appearance-none rounded-full border py-1 pr-7 pl-3 text-xs font-semibold disabled:opacity-60 ' + statusColors[status]}
                  >
                    {statuses.map((item) => <option key={item}>{item}</option>)}
                  </select>
                  <ChevronDown aria-hidden="true" size={14} className="pointer-events-none absolute top-2.5 right-2.5" />
                </div>
              </td>
              <td role="cell" className={'col-start-1 row-start-4' + cellPadding}>
                {jobLink && isJobLink(jobLink) ? (
                  <a href={jobLink} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-9 items-center gap-1.5 font-medium text-blue-700 hover:underline">
                    Job post <ExternalLink aria-hidden="true" size={13} />
                  </a>
                ) : <span className="hidden text-slate-500 lg:inline">—</span>}
              </td>
              <td role="cell" className={'col-start-2 row-start-4' + cellPadding}>
                <div className="flex justify-end gap-1">
                  <button type="button" className="icon-button" aria-label={'Edit ' + record} title="Edit" disabled={busy} onClick={() => onEdit(application)}>
                    <Pencil aria-hidden="true" size={16} />
                  </button>
                  <button type="button" className="icon-button enabled:hover:bg-red-50 enabled:hover:text-red-700" aria-label={'Delete ' + record} title="Delete" disabled={busy} onClick={() => onDelete(application)}>
                    <Trash2 aria-hidden="true" size={16} />
                  </button>
                </div>
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
