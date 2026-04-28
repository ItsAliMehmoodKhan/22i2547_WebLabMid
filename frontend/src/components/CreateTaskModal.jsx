import React, { useState, useEffect, useRef } from 'react';

const SKILLS_LIST = ['First Aid', 'Medical', 'Logistics', 'Engineering', 'Search & Rescue'];
const MAX_DESC = 200;

const PRIORITY_STYLES = {
  critical: 'text-red-400 bg-red-500/10 border-red-500/40',
  high: 'text-amber-400 bg-amber-500/10 border-amber-500/40',
  medium: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/40',
};

export default function CreateTaskModal({ onClose, onSubmit, loading }) {
  const [form, setForm] = useState({
    title: '',
    priority: 'medium',
    minVolunteers: 1,
    description: '',
    requiredSkills: [],
  });
  const [errors, setErrors] = useState({});
  const firstInputRef = useRef(null);

  // Trap focus inside modal
  useEffect(() => {
    firstInputRef.current?.focus();

    function trapFocus(e) {
      if (e.key !== 'Tab') return;
      const focusable = document.querySelector('.modal-panel')
        ?.querySelectorAll('button, input, select, textarea, [tabindex]:not([tabindex="-1"])');
      if (!focusable || focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey) {
        if (document.activeElement === first) { e.preventDefault(); last.focus(); }
      } else {
        if (document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    }

    function handleEsc(e) {
      if (e.key === 'Escape') onClose();
    }

    document.addEventListener('keydown', trapFocus);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('keydown', trapFocus);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [onClose]);

  function validate() {
    const errs = {};
    if (!form.title.trim()) {
      errs.title = 'Title is required';
    } else if (form.title.trim().length < 5) {
      errs.title = 'Title must be at least 5 characters';
    }
    if (!form.description.trim()) {
      errs.description = 'Description is required';
    }
    return errs;
  }

  function handleTitleChange(e) {
    const val = e.target.value;
    setForm((f) => ({ ...f, title: val }));
    // Remove error instantly on typing
    if (errors.title) setErrors((er) => ({ ...er, title: '' }));
  }

  function handleDescChange(e) {
    const val = e.target.value;
    if (val.length > MAX_DESC) return; // Prevent exceeding limit
    setForm((f) => ({ ...f, description: val }));
    if (errors.description) setErrors((er) => ({ ...er, description: '' }));
  }

  function handleSkillToggle(skill) {
    setForm((f) => ({
      ...f,
      requiredSkills: f.requiredSkills.includes(skill)
        ? f.requiredSkills.filter((s) => s !== skill)
        : [...f.requiredSkills, skill],
    }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).some((k) => errs[k])) {
      setErrors(errs);
      return;
    }
    onSubmit({
      title: form.title.trim(),
      priority: form.priority,
      minVolunteers: Number(form.minVolunteers),
      description: form.description.trim(),
      requiredSkills: form.requiredSkills,
    });
  }

  return (
    <div
      className="modal-backdrop fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(0,0,0,0.7)' }}
      onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}
      aria-modal="true"
      role="dialog"
      aria-labelledby="modal-title"
    >
      <div className="modal-panel bg-slate-800 rounded-2xl shadow-2xl w-full max-w-lg border border-slate-700 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-700">
          <h2 id="modal-title" className="text-base font-semibold text-slate-100">
            Create New Task
          </h2>
          <button
            onClick={onClose}
            className="w-7 h-7 flex items-center justify-center rounded-md text-slate-400 hover:text-slate-200 hover:bg-slate-700 transition-colors"
            aria-label="Close modal"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-5" noValidate>
          {/* Title */}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Title <span className="text-red-400">*</span>
            </label>
            <input
              ref={firstInputRef}
              type="text"
              value={form.title}
              onChange={handleTitleChange}
              placeholder="e.g. Emergency Food Distribution"
              className={`w-full bg-slate-700 border rounded-lg px-3 py-2 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors ${
                errors.title ? 'border-red-500' : 'border-slate-600'
              }`}
            />
            {errors.title && (
              <p className="text-xs text-red-400 mt-1">{errors.title}</p>
            )}
          </div>

          {/* Priority */}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Priority <span className="text-red-400">*</span>
            </label>
            <select
              value={form.priority}
              onChange={(e) => setForm((f) => ({ ...f, priority: e.target.value }))}
              className={`w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors ${
                PRIORITY_STYLES[form.priority]
              }`}
            >
              <option value="critical" className="text-red-400 bg-slate-800">Critical</option>
              <option value="high" className="text-amber-400 bg-slate-800">High</option>
              <option value="medium" className="text-emerald-400 bg-slate-800">Medium</option>
            </select>
          </div>

          {/* Min Volunteers */}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Minimum Volunteers
            </label>
            <input
              type="number"
              min={1}
              value={form.minVolunteers}
              onChange={(e) => setForm((f) => ({ ...f, minVolunteers: e.target.value }))}
              className="w-24 bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
            />
          </div>

          {/* Description */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-medium text-slate-300">
                Description <span className="text-red-400">*</span>
              </label>
              <span
                className={`text-xs tabular-nums ${
                  form.description.length >= MAX_DESC
                    ? 'text-red-400'
                    : form.description.length >= MAX_DESC * 0.85
                    ? 'text-amber-400'
                    : 'text-slate-500'
                }`}
              >
                {form.description.length} / {MAX_DESC}
              </span>
            </div>
            <textarea
              value={form.description}
              onChange={handleDescChange}
              rows={3}
              maxLength={MAX_DESC}
              placeholder="Describe the task objectives and requirements..."
              className={`w-full bg-slate-700 border rounded-lg px-3 py-2 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none transition-colors ${
                errors.description ? 'border-red-500' : 'border-slate-600'
              }`}
            />
            {errors.description && (
              <p className="text-xs text-red-400 mt-1">{errors.description}</p>
            )}
          </div>

          {/* Required Skills */}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-2">
              Required Skills
            </label>
            <div className="flex flex-wrap gap-2">
              {SKILLS_LIST.map((skill) => {
                const checked = form.requiredSkills.includes(skill);
                return (
                  <label
                    key={skill}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs cursor-pointer border transition-colors ${
                      checked
                        ? 'bg-blue-500/20 text-blue-300 border-blue-500/40'
                        : 'bg-slate-700 text-slate-400 border-slate-600 hover:border-slate-500'
                    }`}
                  >
                    <input
                      type="checkbox"
                      className="sr-only"
                      checked={checked}
                      onChange={() => handleSkillToggle(skill)}
                    />
                    {checked && (
                      <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                    {skill}
                  </label>
                );
              })}
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-lg text-sm text-slate-400 bg-slate-700 hover:bg-slate-600 border border-slate-600 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-2.5 rounded-lg text-sm font-medium text-white bg-blue-600 hover:bg-blue-500 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? 'Creating...' : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
