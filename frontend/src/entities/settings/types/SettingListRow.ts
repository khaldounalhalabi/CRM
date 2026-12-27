import type { Setting } from "./Setting";
export type SettingListRow = Pick<Setting, "key" | "value" | "updated_at">;
