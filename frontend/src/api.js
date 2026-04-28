const BASE = '/api';

async function handleResponse(res) {
  const data = await res.json();
  if (!res.ok) {
    const msg = data.error || data.errors?.[0]?.msg || 'Request failed';
    throw new Error(msg);
  }
  return data;
}

// ── Tasks ──────────────────────────────────────────────────────────────────
export async function fetchTasks(priority = '') {
  const url = priority ? `${BASE}/tasks?priority=${priority}` : `${BASE}/tasks`;
  return handleResponse(await fetch(url));
}

export async function createTask(payload) {
  return handleResponse(
    await fetch(`${BASE}/tasks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
  );
}

export async function cycleTaskStatus(id) {
  return handleResponse(
    await fetch(`${BASE}/tasks/${id}/status`, { method: 'PATCH' })
  );
}

export async function deleteTask(id) {
  return handleResponse(
    await fetch(`${BASE}/tasks/${id}`, { method: 'DELETE' })
  );
}

export async function assignVolunteer(taskId, volunteerId) {
  return handleResponse(
    await fetch(`${BASE}/tasks/${taskId}/assign`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ volunteerId }),
    })
  );
}

// ── Volunteers ─────────────────────────────────────────────────────────────
export async function fetchVolunteers() {
  return handleResponse(await fetch(`${BASE}/volunteers`));
}

export async function registerVolunteer(payload) {
  return handleResponse(
    await fetch(`${BASE}/volunteers`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
  );
}

// ── Stats ──────────────────────────────────────────────────────────────────
export async function fetchStats() {
  return handleResponse(await fetch(`${BASE}/stats`));
}
