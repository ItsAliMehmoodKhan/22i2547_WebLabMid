import React, { useState, useEffect, useRef } from 'react';

const PRIORITY_CONFIG = {
  critical: {
    border: 'border-red-500',
    badge: 'bg-red-500/20 text-red-300 border border-red-500/40',
    header: 'bg-red-500/10',
    label: 'Critical',
    dot: 'bg-red-500',
  },
  high: {
    border: 'border-amber-400',
    badge: 'bg-amber-500/20 text-amber-300 border border-amber-500/40',
    header: 'bg-amber-500/10',
    label: 'High',
    dot: 'bg-amber-400',
  },
  medium: {
    border: 'border-emerald-500',
    badge: 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40',
    header: 'bg-emerald-500/10',
    label: 'Medium',
    dot: 'bg-emerald-500',
  },
};

const STATUS_CONFIG = {
  pending: {
    label: 'Pending',
    classes: 'bg-yellow-500/20 text-yellow-300 border border-yellow-500/40 hover:bg-yellow-500/30',
    next: 'active',
  },
  active: {
    label: 'Active',
    classes: 'bg-blue-500/20 text-blue-300 border border-blue-500/40 hover:bg-blue-500/30',
    next: 'completed',
  },
  completed: {
    label: 'Completed',
    classes: 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-500/30',
    next: 'pending',
  },
};

export default function TaskCard({
  task,
  volunteers,
  onStatusCycle,
  onDelete,
  onAssign,
  isRemoving,
}) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  const pc = PRIORITY_CONFIG[task.priority];
  const sc = STATUS_CONFIG[task.status];
  const isCompleted = task.status === 'completed';

  // Assigned volunteer IDs — handle both populated objects and raw IDs
  const assignedIds = task.assignedVolunteers.map((v) =>
    typeof v === 'object' ? v._id || v.id : v
  );

  const availableForAssign = volunteers.filter(
    (v) =>
      v.availability === 'available' &&
      !assignedIds.includes(v._id || v.id)
  );

  // Close dropdown on outside click
  useEffect(() => {
    function handler(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    }
    if (dropdownOpen) document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [dropdownOpen]);

  return (
    <div
      className={`task-card ${isRemoving ? 'removing' : ''} bg-slate-800 rounded-xl border-l-4 ${pc.border} border border-slate-700 flex flex-col`}
    >
      {/* Card header */}
      <div className={`${pc.header} px-4 pt-4 pb-3 rounded-t-xl flex items-start justify-between gap-2`}>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${pc.badge} flex items-center gap-1`}>
              <span className={`w-1.5 h-1.5 rounded-full ${pc.dot} inline-block`} />
              {pc.label}
            </span>
          </div>
          <h3 className="text-sm font-semibold text-slate-100 leading-tight line-clamp-2">
            {task.title}
          </h3>
        </div>

        {/* Delete button */}
        <button
          onClick={() => onDelete(task._id || task.id)}
          className="flex-shrink-0 w-6 h-6 flex items-center justify-center rounded-md text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition-colors"
          title="Delete task"
          aria-label="Delete task"
        >
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      {/* Body */}
      <div className="px-4 py-3 flex-1 flex flex-col gap-3">
        <p className="text-xs text-slate-400 leading-relaxed line-clamp-3">
          {task.description}
        </p>

        {/* Required skills */}
        {task.requiredSkills?.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {task.requiredSkills.map((s) => (
              <span key={s} className="text-xs bg-slate-700 text-slate-300 px-1.5 py-0.5 rounded">
                {s}
              </span>
            ))}
          </div>
        )}

        {/* Volunteer count */}
        <div className="flex items-center gap-1.5 text-xs text-slate-400">
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          <span>
            <span className="font-medium text-slate-200">{assignedIds.length}</span>
            {task.minVolunteers ? ` / ${task.minVolunteers} min` : ' assigned'}
          </span>
        </div>
      </div>

      {/* Footer actions */}
      <div className="px-4 pb-4 flex items-center justify-between gap-2">
        {/* Status cycle button */}
        <button
          onClick={() => onStatusCycle(task._id || task.id)}
          className={`text-xs font-medium px-3 py-1.5 rounded-lg transition-colors ${sc.classes}`}
        >
          {sc.label}
        </button>

        {/* Assign dropdown */}
        <div className="relative" ref={dropdownRef} data-dropdown>
          <button
            onClick={() => !isCompleted && setDropdownOpen((o) => !o)}
            style={isCompleted ? { opacity: 0.4, pointerEvents: 'none' } : {}}
            className="text-xs font-medium px-3 py-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-200 border border-slate-600 transition-colors flex items-center gap-1"
            aria-expanded={dropdownOpen}
            title={isCompleted ? 'Cannot assign to a completed task' : 'Assign volunteer'}
          >
            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Assign
          </button>

          {dropdownOpen && (
            <div className="dropdown-menu absolute right-0 bottom-full mb-1 z-20 bg-slate-700 border border-slate-600 rounded-lg shadow-xl min-w-[180px] max-h-48 overflow-y-auto">
              {availableForAssign.length === 0 ? (
                <p className="text-xs text-slate-400 px-3 py-3 text-center">
                  No available volunteers
                </p>
              ) : (
                availableForAssign.map((v) => (
                  <button
                    key={v._id || v.id}
                    onClick={() => {
                      onAssign(task._id || task.id, v._id || v.id);
                      setDropdownOpen(false);
                    }}
                    className="w-full text-left px-3 py-2.5 hover:bg-slate-600 transition-colors border-b border-slate-600/50 last:border-0"
                  >
                    <p className="text-xs font-medium text-slate-200">{v.name}</p>
                    <p className="text-xs text-slate-400 mt-0.5 truncate">
                      {v.skills?.join(', ') || 'No skills listed'}
                    </p>
                  </button>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
