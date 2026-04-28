import React, { useState, useEffect, useCallback } from 'react';
import StatsCards from './components/StatsCards';
import TaskCard from './components/TaskCard';
import VolunteerSidebar from './components/VolunteerSidebar';
import CreateTaskModal from './components/CreateTaskModal';
import RegisterVolunteerModal from './components/RegisterVolunteerModal';
import {
  fetchTasks,
  fetchVolunteers,
  fetchStats,
  createTask,
  deleteTask,
  cycleTaskStatus,
  assignVolunteer,
  registerVolunteer,
} from './api';

const PRIORITY_TABS = ['all', 'critical', 'high', 'medium'];

export default function App() {
  // ── State ──────────────────────────────────────────────────────────────────
  const [tasks, setTasks] = useState([]);
  const [volunteers, setVolunteers] = useState([]);
  const [stats, setStats] = useState({});
  const [statsLoading, setStatsLoading] = useState(true);

  const [filterPriority, setFilterPriority] = useState('all');
  const [search, setSearch] = useState('');

  const [showTaskModal, setShowTaskModal] = useState(false);
  const [showVolModal, setShowVolModal] = useState(false);
  const [taskModalLoading, setTaskModalLoading] = useState(false);
  const [volModalLoading, setVolModalLoading] = useState(false);
  const [volModalError, setVolModalError] = useState('');

  const [removingIds, setRemovingIds] = useState([]);
  const [globalError, setGlobalError] = useState('');

  // ── Data loading ───────────────────────────────────────────────────────────
  const loadAll = useCallback(async () => {
    try {
      const [t, v, s] = await Promise.all([
        fetchTasks(),
        fetchVolunteers(),
        fetchStats(),
      ]);
      setTasks(t);
      setVolunteers(v);
      setStats(s);
    } catch (err) {
      setGlobalError('Failed to load data. Is the backend running?');
    } finally {
      setStatsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const refreshStats = useCallback(async () => {
    try {
      const s = await fetchStats();
      setStats(s);
    } catch (_) {}
  }, []);

  // ── Filtered task list (derived, no mutation) ──────────────────────────────
  const filteredTasks = tasks.filter((t) => {
    if (removingIds.includes(t._id)) return true; // keep during animation
    const matchP = filterPriority === 'all' || t.priority === filterPriority;
    const matchS = t.title.toLowerCase().includes(search.toLowerCase());
    return matchP && matchS;
  });

  // ── Handlers ───────────────────────────────────────────────────────────────

  async function handleStatusCycle(taskId) {
    try {
      const updated = await cycleTaskStatus(taskId);
      setTasks((prev) =>
        prev.map((t) => (t._id === taskId ? { ...t, status: updated.status } : t))
      );
      await refreshStats();
    } catch (err) {
      setGlobalError(err.message);
    }
  }

  async function handleDelete(taskId) {
    // Start removal animation
    setRemovingIds((prev) => [...prev, taskId]);

    // Wait for animation then call API and update state
    setTimeout(async () => {
      try {
        await deleteTask(taskId);
        setTasks((prev) => prev.filter((t) => t._id !== taskId));
        setVolunteers((prev) =>
          prev.map((v) => {
            const stillHasTasks = v.assignedTasks.filter((id) => id !== taskId);
            return {
              ...v,
              assignedTasks: stillHasTasks,
              availability: stillHasTasks.length === 0 ? 'available' : v.availability,
            };
          })
        );
        await refreshStats();
      } catch (err) {
        setGlobalError(err.message);
      } finally {
        setRemovingIds((prev) => prev.filter((id) => id !== taskId));
      }
    }, 300);
  }

  async function handleAssign(taskId, volunteerId) {
    try {
      const updatedTask = await assignVolunteer(taskId, volunteerId);
      setTasks((prev) =>
        prev.map((t) => (t._id === taskId ? updatedTask : t))
      );
      setVolunteers((prev) =>
        prev.map((v) =>
          v._id === volunteerId
            ? { ...v, availability: 'on_task', assignedTasks: [...v.assignedTasks, taskId] }
            : v
        )
      );
      await refreshStats();
    } catch (err) {
      setGlobalError(err.message);
    }
  }

  async function handleCreateTask(formData) {
    setTaskModalLoading(true);
    try {
      const newTask = await createTask(formData);
      setTasks((prev) => [newTask, ...prev]);
      setShowTaskModal(false);
      await refreshStats();
    } catch (err) {
      setGlobalError(err.message);
    } finally {
      setTaskModalLoading(false);
    }
  }

  async function handleRegisterVol(formData) {
    setVolModalLoading(true);
    setVolModalError('');
    try {
      const newVol = await registerVolunteer(formData);
      setVolunteers((prev) => [...prev, newVol]);
      setShowVolModal(false);
      await refreshStats();
    } catch (err) {
      setVolModalError(err.message);
    } finally {
      setVolModalLoading(false);
    }
  }

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-slate-900 text-slate-100">
      {/* Global error toast */}
      {globalError && (
        <div className="fixed top-4 right-4 z-[100] bg-red-500/90 text-white text-sm px-4 py-3 rounded-xl shadow-xl flex items-center gap-3 max-w-sm">
          <svg className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <span className="flex-1">{globalError}</span>
          <button onClick={() => setGlobalError('')} className="text-white/70 hover:text-white ml-1">✕</button>
        </div>
      )}

      {/* Header */}
      <header className="bg-slate-800 border-b border-slate-700 px-6 py-4 flex items-center justify-between sticky top-0 z-30">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-red-500 flex items-center justify-center shadow-lg">
            <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          <div>
            <h1 className="text-lg font-bold text-white tracking-tight leading-none">ResQLink</h1>
            <p className="text-xs text-slate-400 mt-0.5">Disaster Relief Coordination Portal</p>
          </div>
        </div>

        <button
          onClick={() => setShowVolModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-medium rounded-lg transition-colors shadow-sm"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Register Volunteer
        </button>
      </header>

      {/* Layout */}
      <div className="flex" style={{ height: 'calc(100vh - 65px)' }}>
        {/* Main content */}
        <main className="flex-1 overflow-y-auto px-6 py-6">
          {/* Stats */}
          <StatsCards stats={stats} loading={statsLoading} />

          {/* Filters + Search bar */}
          <div className="flex flex-col sm:flex-row gap-3 mb-6">
            {/* Priority filter tabs */}
            <div className="flex gap-1 bg-slate-800 border border-slate-700 rounded-xl p-1 flex-shrink-0">
              {PRIORITY_TABS.map((p) => (
                <button
                  key={p}
                  onClick={() => setFilterPriority(p)}
                  className={`px-3 py-1.5 rounded-lg text-sm capitalize font-medium transition-colors ${
                    filterPriority === p
                      ? 'bg-slate-600 text-white shadow-sm'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {p === 'all' ? 'All' : p.charAt(0).toUpperCase() + p.slice(1)}
                </button>
              ))}
            </div>

            {/* Search input */}
            <div className="relative flex-1">
              <svg
                className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500"
                fill="none" viewBox="0 0 24 24" stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                placeholder="Search tasks by title..."
                value={search}
                onInput={(e) => setSearch(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl pl-10 pr-4 py-2 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-slate-500 transition-colors"
              />
              {search && (
                <button
                  onClick={() => setSearch('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                >
                  ✕
                </button>
              )}
            </div>
          </div>

          {/* Task count */}
          <div className="flex items-center justify-between mb-4">
            <p className="text-xs text-slate-500">
              Showing <span className="text-slate-300 font-medium">{filteredTasks.filter(t => !removingIds.includes(t._id)).length}</span> task{filteredTasks.filter(t => !removingIds.includes(t._id)).length !== 1 ? 's' : ''}
              {filterPriority !== 'all' && <span> · <span className="capitalize">{filterPriority}</span> priority</span>}
              {search && <span> · matching "{search}"</span>}
            </p>
          </div>

          {/* Task grid */}
          {filteredTasks.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 text-slate-500">
              <svg className="w-12 h-12 mb-4 opacity-30" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                  d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
              <p className="text-sm mb-1">No tasks found</p>
              <p className="text-xs opacity-60">Try adjusting your filters or create a new task</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {filteredTasks.map((task) => (
                <TaskCard
                  key={task._id}
                  task={task}
                  volunteers={volunteers}
                  onStatusCycle={handleStatusCycle}
                  onDelete={handleDelete}
                  onAssign={handleAssign}
                  isRemoving={removingIds.includes(task._id)}
                />
              ))}
            </div>
          )}
        </main>

        {/* Volunteer Sidebar */}
        <VolunteerSidebar volunteers={volunteers} />
      </div>

      {/* Floating Action Button */}
      <button
        onClick={() => setShowTaskModal(true)}
        className="fixed bottom-6 right-6 w-14 h-14 bg-red-500 hover:bg-red-600 active:bg-red-700 text-white rounded-full shadow-2xl flex items-center justify-center text-2xl leading-none transition-all hover:scale-105 active:scale-95 z-20 focus:outline-none focus:ring-2 focus:ring-red-400 focus:ring-offset-2 focus:ring-offset-slate-900"
        aria-label="Create new task"
        title="Create new task"
      >
        +
      </button>

      {/* Modals */}
      {showTaskModal && (
        <CreateTaskModal
          onClose={() => setShowTaskModal(false)}
          onSubmit={handleCreateTask}
          loading={taskModalLoading}
        />
      )}

      {showVolModal && (
        <RegisterVolunteerModal
          onClose={() => { setShowVolModal(false); setVolModalError(''); }}
          onSubmit={handleRegisterVol}
          loading={volModalLoading}
          apiError={volModalError}
        />
      )}
    </div>
  );
}
