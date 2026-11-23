type Listener = (count: number) => void;

// Tiny event bus so the tab badge stays in sync with the inbox screen
// without adding a global state library.
const listeners = new Set<Listener>();

export function onUnreadCountChange(listener: Listener) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function emitUnreadCount(count: number) {
  listeners.forEach((listener) => {
    try {
      listener(count);
    } catch {
      // A broken listener must not break the others.
    }
  });
}
