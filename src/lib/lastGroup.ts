const KEY = 'leaderboard:lastGroupId';

/** The group the user last looked at, so submitting can take them back to it. */
export function getLastGroupId(): string | null {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

export function setLastGroupId(id: string): void {
  try {
    localStorage.setItem(KEY, id);
  } catch {
    // Storage unavailable (private mode etc.); not important.
  }
}
