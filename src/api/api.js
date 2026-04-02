const BASE_URL = 'http://127.0.0.1:8000/api';

const getToken = () => localStorage.getItem('access_token');

const request = async (url, options = {}) => {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const res = await fetch(`${BASE_URL}${url}`, { ...options, headers });

  if (res.status === 401) {
    const refreshed = await refreshToken();
    if (refreshed) {
      headers.Authorization = `Bearer ${getToken()}`;
      return fetch(`${BASE_URL}${url}`, { ...options, headers });
    } else {
      localStorage.clear();
      window.location.href = '/';
    }
  }

  return res;
};

const refreshToken = async () => {
  const refresh = localStorage.getItem('refresh_token');
  if (!refresh) return false;
  try {
    const res = await fetch(`${BASE_URL}/auth/refresh/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh }),
    });
    if (res.ok) {
      const data = await res.json();
      localStorage.setItem('access_token', data.access);
      return true;
    }
  } catch {}
  return false;
};

// ── AUTH ──────────────────────────────────────────
export const login = async (username, password) => {
  const res = await fetch(`${BASE_URL}/auth/login/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });
  const data = await res.json();
  if (res.ok) {
    localStorage.setItem('access_token', data.access);
    localStorage.setItem('refresh_token', data.refresh);
  }
  return { ok: res.ok, data };
};

export const register = async (userData) => {
  const res = await fetch(`${BASE_URL}/auth/register/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(userData),
  });
  const data = await res.json();
  if (res.ok) {
    localStorage.setItem('access_token', data.access);
    localStorage.setItem('refresh_token', data.refresh);
  }
  return { ok: res.ok, data };
};

export const logout = () => {
  localStorage.removeItem('access_token');
  localStorage.removeItem('refresh_token');
};

export const isLoggedIn = () => !!getToken();

// ── USER ──────────────────────────────────────────
export const getMe = async () => {
  const res = await request('/users/me/');
  return res.ok ? res.json() : null;
};

// ── SUBJECTS ─────────────────────────────────────
export const getSubjects = async () => {
  const res = await request('/subjects/');
  if (!res.ok) return [];
  const data = await res.json();
  // API возвращает пагинированный результат {count, results: [...]}
  return data.results ?? data;
};

export const getSubject = async (slug) => {
  const res = await request(`/subjects/${slug}/`);
  return res.ok ? res.json() : null;
};

export const getLesson = async (id) => {
  const res = await request(`/subjects/lessons/${id}/`);
  return res.ok ? res.json() : null;
};

export const checkTask = async (taskId, answer) => {
  const res = await request(`/subjects/tasks/${taskId}/check/`, {
    method: 'POST',
    body: JSON.stringify({ answer }),
  });
  return res.ok ? res.json() : null;
};

// ── PROGRESS ─────────────────────────────────────
export const getProgress = async () => {
  const res = await request('/progress/');
  if (!res.ok) return [];
  const data = await res.json();
  // API возвращает пагинированный результат
  return data.results ?? data;
};

export const getStats = async () => {
  const res = await request('/progress/stats/');
  return res.ok ? res.json() : null;
};
export const getMistakes = async () => {
  const res = await request('/progress/mistakes/');
  if (!res.ok) return { mistakes: [], total: 0, unsolved: 0 };
  return res.json();
};

// ── RECOMMENDATIONS ──────────────────────────────
export const getRecommendations = async (n = 5) => {
  const res = await request(`/recommendations/?n=${n}`);
  if (!res.ok) return [];
  const data = await res.json();
  // API возвращает {recommendations: [...], count: N}
  return data.recommendations ?? (Array.isArray(data) ? data : []);
};

// Получить адаптивное задание по теме
export const getAdaptiveTask = async (topicId) => {
  const res = await request(`/recommendations/task/?topic_id=${topicId}`);
  return res.ok ? res.json() : null;
};
// Отправить ответ и получить обратную связь
export const submitAnswer = async (taskId, answer, timeSpent = 0) => {
  const res = await request('/recommendations/submit/', {
    method: 'POST',
    body: JSON.stringify({ task_id: taskId, answer, time_spent: timeSpent }),
  });
  return res.ok ? res.json() : null;
};

// Генерация задания через YandexGPT
export const getAITask = async (topicId, askedQuestions = []) => {
  const params = new URLSearchParams({ topic_id: topicId })
  if (askedQuestions.length > 0) {
    params.append('exclude', askedQuestions.slice(-3).join('|||'))
  }
  const res = await request(`/recommendations/ai-task/?${params}`)
  return res.ok ? res.json() : null
}
export const submitAIAnswer = async (topicId, isCorrect, question, taskId = null) => {
  const res = await request('/recommendations/submit-ai/', {
    method: 'POST',
    body: JSON.stringify({ topic_id: topicId, is_correct: isCorrect, question, task_id: taskId }),
  });
  return res.ok ? res.json() : null;
};
// ── PARENT ────────────────────────────────────────
export const getChildren = async () => {
  const res = await request('/users/children/');
  if (!res.ok) return [];
  const data = await res.json();
  return data.results ?? data;
};

export const getChildProgress = async (childId) => {
  const res = await request(`/users/children/${childId}/progress/`);
  return res.ok ? res.json() : null;
};

export const addChild = async (username) => {
  const res = await request('/users/add-child/', {
    method: 'POST',
    body: JSON.stringify({ invite_code: username }),
  });
  return { ok: res.ok, data: await res.json() };
};
// ── INVITE CODE ───────────────────────────────────
export const getInviteCode = async () => {
  const res = await request('/users/invite-code/');
  return res.ok ? res.json() : null;
};

export const regenerateInviteCode = async () => {
  const res = await request('/users/invite-code/regenerate/', { method: 'POST' });
  return res.ok ? res.json() : null;
};