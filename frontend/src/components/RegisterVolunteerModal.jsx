import React, { useState, useEffect, useRef } from 'react';

const SKILLS_LIST = ['First Aid', 'Medical', 'Logistics', 'Engineering', 'Search & Rescue'];

export default function RegisterVolunteerModal({ onClose, onSubmit, loading, apiError }) {
  const [form, setForm] = useState({ name: '', email: '', skills: [] });
  const [errors, setErrors] = useState({});
  const firstInputRef = useRef(null);

  useEffect(() => {
    firstInputRef.current?.focus();

    function trapFocus(e) {
      if (e.key !== 'Tab') return;
      const focusable = document.querySelector('.vol-modal-panel')
        ?.querySelectorAll('button, input, [tabindex]:not([tabindex="-1"])');
      if (!focusable?.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey) {
        if (document.activeElement === first) { e.preventDefault(); last.focus(); }
      } else {
        if (document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    }
    function handleEsc(e) { if (e.key === 'Escape') onClose(); }

    document.addEventListener('keydown', trapFocus);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('keydown', trapFocus);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [onClose]);

  function validate() {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Full name is required';
    if (!form.email.trim()) {
      errs.email = 'Email is required';
    } else if (!/^\S+@\S+\.\S+$/.test(form.email)) {
      errs.email = 'Please enter a valid email address';
    }
    return errs;
  }

  function handleSkillToggle(skill) {
    setForm((f) => ({
      ...f,
      skills: f.skills.includes(skill)
        ? f.skills.filter((s) => s !== skill)
        : [...f.skills, skill],
    }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).some((k) => errs[k])) {
      setErrors(errs);
      return;
    }
    onSubmit({ name: form.name.trim(), email: form.email.trim().toLowerCase(), skills: form.skills });
  }

  return (
    <div
      className="modal-backdrop fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(0,0,0,0.7)' }}
      onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}
      aria-modal="true"
      role="dialog"
      aria-labelledby="vol-modal-title"
    >
      <div className="vol-modal-panel modal-panel bg-slate-800 rounded-2xl shadow-2xl w-full max-w-md border border-slate-700">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-700">
          <h2 id="vol-modal-title" className="text-base font-semibold text-slate-100">
            Register Volunteer
          </h2>
          <button
            onClick={onClose}
            className="w-7 h-7 flex items-center justify-center rounded-md text-slate-400 hover:text-slate-200 hover:bg-slate-700 transition-colors"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-5" noValidate>
          {/* API error */}
          {apiError && (
            <div className="bg-red-500/10 border border-red-500/40 rounded-lg px-4 py-3 text-sm text-red-400">
              {apiError}
            </div>
          )}

          {/* Full Name */}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Full Name <span className="text-red-400">*</span>
            </label>
            <input
              ref={firstInputRef}
              type="text"
              value={form.name}
              onChange={(e) => {
                setForm((f) => ({ ...f, name: e.target.value }));
                if (errors.name) setErrors((er) => ({ ...er, name: '' }));
              }}
              placeholder="e.g. Ahmad Khan"
              className={`w-full bg-slate-700 border rounded-lg px-3 py-2 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors ${
                errors.name ? 'border-red-500' : 'border-slate-600'
              }`}
            />
            {errors.name && <p className="text-xs text-red-400 mt-1">{errors.name}</p>}
          </div>

          {/* Email */}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Email Address <span className="text-red-400">*</span>
            </label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => {
                setForm((f) => ({ ...f, email: e.target.value }));
                if (errors.email) setErrors((er) => ({ ...er, email: '' }));
              }}
              placeholder="volunteer@example.org"
              className={`w-full bg-slate-700 border rounded-lg px-3 py-2 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors ${
                errors.email ? 'border-red-500' : 'border-slate-600'
              }`}
            />
            {errors.email && <p className="text-xs text-red-400 mt-1">{errors.email}</p>}
          </div>

          {/* Skills */}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-2">
              Skills (select all that apply)
            </label>
            <div className="space-y-2">
              {SKILLS_LIST.map((skill) => {
                const checked = form.skills.includes(skill);
                return (
                  <label
                    key={skill}
                    className="flex items-center gap-3 cursor-pointer group"
                  >
                    <div
                      className={`w-4 h-4 rounded border-2 flex items-center justify-center flex-shrink-0 transition-colors ${
                        checked ? 'bg-blue-500 border-blue-500' : 'border-slate-500 group-hover:border-slate-400'
                      }`}
                    >
                      {checked && (
                        <svg className="w-2.5 h-2.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                        </svg>
                      )}
                    </div>
                    <input
                      type="checkbox"
                      className="sr-only"
                      checked={checked}
                      onChange={() => handleSkillToggle(skill)}
                    />
                    <span className={`text-sm ${checked ? 'text-slate-200' : 'text-slate-400 group-hover:text-slate-300'} transition-colors`}>
                      {skill}
                    </span>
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
              className="flex-1 py-2.5 rounded-lg text-sm font-medium text-white bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? 'Registering...' : 'Register Volunteer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
