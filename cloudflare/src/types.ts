export interface Dish {
  id: number;
  pickable: boolean;
  [key: string]: unknown;
}

export interface Preset {
  id: number;
  name: string;
  dishes: number[];
}

export type Tray = "metal" | "bamboo";
export type Seasoning = "oil" | "onion" | "chili";

export interface Topping {
  kind: Seasoning;
  x: number;
  z: number;
}

export interface Plate {
  key: string;
  dish: number;
  x: number;
  z: number;
  radius: number;
  rotation: number;
  toppings: Topping[];
}

export interface Meal {
  id: string;
  schema: number;
  tray: Tray;
  seats: Array<number | null>;
  plates: Plate[];
  title: string;
  message: string;
  date: string;
}

export interface Draft {
  version: number;
  meal: Meal | null;
}

export interface CatalogIndex {
  dishes: Dish[];
  byId: Map<number, Dish>;
}
