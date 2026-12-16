/** The analytics events the game records. Shared by the client and the /api/events route. */
export const EVENTS = ["visit", "game_start", "game_complete", "replay", "share", "signup", "daily_play", "create_submit", "vote", "predict"] as const;
export type EventName = (typeof EVENTS)[number];
