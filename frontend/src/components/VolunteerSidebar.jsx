import React from 'react';

function getInitials(name) {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

export default function VolunteerSidebar({ volunteers }) {
  const available = volunteers.filter((v) => v.availability === 'available');
  const onTask = volunteers.filter((v) => v.availability === 'on_task');

  return (
    <aside className="w-72 flex-shrink-0 bg-slate-800 border-l border-slate-700 flex flex-col overflow-hidden">
      <div className="px-4 py-4 border-b border-slate-700">
        <h2 className="text-sm font-semibold text-slate-300 uppercase tracking-widest">
          Volunteers
          <span className="ml-2 text-slate-500 font-normal normal-case tracking-normal">
            ({volunteers.length})
          </span>
        </h2>
        <div className="flex gap-3 mt-2 text-xs text-slate-400">
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
            {available.length} available
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-amber-400 inline-block" />
            {onTask.length} on task
          </span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {volunteers.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10 text-slate-500">
            <svg className="w-8 h-8 mb-2 opacity-40" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <p className="text-xs">No volunteers yet</p>
          </div>
        ) : (
          volunteers.map((v) => (
            <div
              key={v._id || v.id}
              className="bg-slate-700/50 rounded-lg p-3 border border-slate-700 hover:border-slate-600 transition-colors"
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2 min-w-0">
                  {/* Avatar */}
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${
                      v.availability === 'available'
                        ? 'bg-emerald-500/20 text-emerald-400'
                        : 'bg-amber-500/20 text-amber-400'
                    }`}
                  >
                    {getInitials(v.name)}
                  </div>
                  <span className="text-sm font-medium text-slate-200 truncate">
                    {v.name}
                  </span>
                </div>

                {/* Availability badge */}
                <span
                  className={`text-xs px-1.5 py-0.5 rounded-full flex-shrink-0 ml-1 ${
                    v.availability === 'available'
                      ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                      : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                  }`}
                >
                  {v.availability === 'available' ? 'Available' : 'On Task'}
                </span>
              </div>

              {/* Skills */}
              {v.skills?.length > 0 ? (
                <div className="flex flex-wrap gap-1">
                  {v.skills.map((s) => (
                    <span
                      key={s}
                      className="text-xs bg-slate-600 text-slate-300 px-1.5 py-0.5 rounded"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-500 italic">No skills listed</p>
              )}
            </div>
          ))
        )}
      </div>
    </aside>
  );
}
