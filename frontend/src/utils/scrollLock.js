// Reference-counted body scroll lock so stacked dialogs (e.g. the owner
// password prompt over the resume preview) restore scrolling exactly once,
// when the last dialog closes — regardless of mount/unmount ordering.
let lockCount = 0;
let previousOverflow = null;

export function acquireScrollLock() {
  if (typeof document === 'undefined') return;
  if (lockCount === 0) {
    previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
  }
  lockCount += 1;
}

export function releaseScrollLock() {
  if (typeof document === 'undefined' || lockCount === 0) return;
  lockCount -= 1;
  if (lockCount === 0) {
    document.body.style.overflow = previousOverflow ?? '';
    previousOverflow = null;
  }
}
