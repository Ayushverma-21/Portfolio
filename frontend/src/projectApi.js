import { projects as configuredProjects, safeUrl } from './profile.js';

export function parseProjects(data) {
  if (!Array.isArray(data)) throw new Error('Invalid project response.');
  const ids = new Set();
  return data.map((project) => {
    if (
      !project ||
      typeof project !== 'object' ||
      typeof project.id !== 'string' ||
      !/^[a-z0-9-]{1,64}$/.test(project.id) ||
      ids.has(project.id) ||
      !['title', 'category', 'description'].every(
        (key) => typeof project[key] === 'string' && project[key].trim(),
      ) ||
      !['stack', 'features'].every(
        (key) =>
          Array.isArray(project[key]) &&
          project[key].every((item) => typeof item === 'string' && item.trim()),
      )
    ) {
      throw new Error('Invalid project response.');
    }
    ids.add(project.id);
    const assets = configuredProjects.find((entry) => entry.id === project.id);
    return {
      id: project.id,
      title: project.title,
      category: project.category,
      description: project.description,
      stack: project.stack,
      features: project.features,
      screenshot: safeUrl(assets?.screenshot),
      liveUrl: safeUrl(assets?.liveUrl),
      sourceUrl: safeUrl(assets?.sourceUrl),
    };
  });
}

export async function fetchProjects(signal) {
  const response = await fetch('/api/projects', {
    signal,
    headers: { Accept: 'application/json' },
  });
  if (!response.ok) throw new Error('Project request failed.');
  return parseProjects(await response.json());
}
