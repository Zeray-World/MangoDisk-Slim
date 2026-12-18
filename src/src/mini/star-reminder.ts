/**
 * Launch-milestone policy for the Star reminder.
 *
 * The native shell owns the persisted launch counter; this module only decides
 * when a recorded launch should surface the prompt and how a choice changes
 * the state. Milestones are launch numbers: the first prompt happens on launch
 * 3, then again at 20 and 100 unless the user already said they starred.
 */

export const STAR_REMINDER_MILESTONES: readonly number[] = [3, 20, 100];
export const STAR_REMINDER_SCHEMA_VERSION = 1;

export interface StarReminderState {
  schemaVersion: typeof STAR_REMINDER_SCHEMA_VERSION;
  /** Total application launches recorded by the native shell. */
  launchCount: number;
  /** Set by "点过啦"; permanent once either primary choice is made. */
  starred: boolean;
}

export type StarReminderAction = 'later' | 'starred';
export type StarReminderChoice = StarReminderAction | 'open';
export const STAR_REMINDER_PROJECT_URL = 'https://github.com/Zeray-World/MangoDisk-Slim';

export function emptyStarReminderState(): StarReminderState {
  return {
    schemaVersion: STAR_REMINDER_SCHEMA_VERSION,
    launchCount: 0,
    starred: false,
  };
}

/** True only on a reminder milestone while the user has not dismissed forever. */
export function shouldShowStarReminder(state: StarReminderState): boolean {
  return !state.starred && STAR_REMINDER_MILESTONES.includes(state.launchCount);
}

/** "下次再说" keeps future milestones; "点过啦"/"现在就去点" disable them permanently. */
export function applyStarReminderAction(
  state: StarReminderState,
  action: StarReminderAction | 'open'
): StarReminderState {
  if (action === 'later' || state.starred) return state;
  return { ...state, starred: true };
}
