import { ChevronDown, Plus, Search } from 'lucide-react';
import { statuses } from '../applicationFields.js';

export default function FilterBar({ search, status, onSearch, onStatus, onAdd, addButtonRef }) {
  return (
    <div className="grid gap-3 border-b border-slate-200 p-4 sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:p-5">
      <label className="relative block min-w-0">
        <span className="sr-only">Search by company or role</span>
        <Search aria-hidden="true" size={17} className="pointer-events-none absolute top-3 left-3 text-slate-500" />
        <input
          type="search"
          value={search}
          onChange={(event) => onSearch(event.target.value)}
          placeholder="Search company or role"
          className="control w-full pl-9"
        />
      </label>
      <label className="relative block">
        <span className="sr-only">Filter by status</span>
        <select value={status} onChange={(event) => onStatus(event.target.value)} className="control w-full appearance-none pr-9">
          <option value="All">All statuses</option>
          {statuses.map((item) => <option key={item}>{item}</option>)}
        </select>
        <ChevronDown aria-hidden="true" size={16} className="pointer-events-none absolute top-3 right-3 text-slate-500" />
      </label>
      <button ref={addButtonRef} type="button" onClick={onAdd} className="button button-primary">
        <Plus aria-hidden="true" size={17} />
        Add Application
      </button>
    </div>
  );
}
