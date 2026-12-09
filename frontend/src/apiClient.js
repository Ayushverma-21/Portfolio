export function createRequestTimeout(milliseconds) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), milliseconds);

  return {
    signal: controller.signal,
    clear: () => clearTimeout(timeoutId),
    abort: () => controller.abort(),
  };
}

export async function readJson(response) {
  try {
    return await response.json();
  } catch {
    return null;
  }
}
