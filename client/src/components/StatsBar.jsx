import { BadgeCheck, BriefcaseBusiness, CircleX, MessagesSquare } from 'lucide-react';

const cards = [
  { key: 'total', label: 'Total Applications', icon: <BriefcaseBusiness size={16} aria-hidden="true" />, colors: 'bg-blue-50 text-blue-700' },
  { key: 'Interviewing', label: 'Interviewing', icon: <MessagesSquare size={16} aria-hidden="true" />, colors: 'bg-amber-50 text-amber-800' },
  { key: 'Offer', label: 'Offers', icon: <BadgeCheck size={16} aria-hidden="true" />, colors: 'bg-emerald-50 text-emerald-700' },
  { key: 'Rejected', label: 'Rejected', icon: <CircleX size={16} aria-hidden="true" />, colors: 'bg-red-50 text-red-700' },
];

const countFormat = new Intl.NumberFormat();

export default function StatsBar({ stats }) {
  return (
    <dl aria-label="Application summary" className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-5">
      {cards.map(({ key, label, icon, colors }) => (
        <div key={key} className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
          <dt className="flex items-center gap-2.5 text-xs font-medium text-slate-600 sm:gap-3 sm:text-sm">
            <span className={'grid size-8 shrink-0 place-items-center rounded-lg sm:size-9 ' + colors}>
              {icon}
            </span>
            {label}
          </dt>
          <dd className="mt-3 text-3xl leading-none font-semibold tracking-tight tabular-nums sm:mt-4">
            {stats ? countFormat.format(stats[key]) : '—'}
          </dd>
        </div>
      ))}
    </dl>
  );
}
