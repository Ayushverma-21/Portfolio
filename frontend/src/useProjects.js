import { useEffect, useState } from 'react';
import { createRequestTimeout } from './apiClient.js';
import { fetchProjects } from './projectApi.js';

export function useProjects() {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState({ status: 'loading', projects: [] });
  useEffect(() => {
    let active = true;
    const request = createRequestTimeout(10000);
    setState({ status: 'loading', projects: [] });
    fetchProjects(request.signal)
      .then((projects) => { if (active) setState({ status: 'success', projects }); })
      .catch(() => { if (active) setState({ status: 'error', projects: [] }); })
      .finally(request.clear);
    return () => { active = false; request.clear(); request.abort(); };
  }, [attempt]);
  return { ...state, retry: () => setAttempt((value) => value + 1) };
}
