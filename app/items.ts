// The original five object IDs stay stable for the camera and pointer routes.
export const Action = {
  Achievements: 0,
  Lamp: 1,
  Study: 2,
  Growth: 3,
  Planner: 4,
  Community: 5,
  Settings: 6,
} as const;
export const items = [
  "Achievements",
  "Daylight",
  "Study",
  "Growth",
  "Planner",
  "Community",
  "Room settings",
];
export const dock = [
  Action.Planner,
  Action.Study,
  Action.Growth,
  Action.Community,
];
export const objectName = (id: number, day: boolean) =>
  id === Action.Lamp && day ? "Night mode" : items[id];
export type View = "desk" | "shelf";
export type Destination = { view: View; seq: number; replay?: boolean };
