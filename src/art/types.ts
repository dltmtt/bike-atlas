import type { ReactNode } from 'react';

export interface SceneItem {
  part: string;
  node: ReactNode;
  /** Offset the item animates in from, for exploded views. */
  from?: [number, number];
}

/** `at` is the number's position; `to` is the point its leader line touches. */
export interface ScenePin {
  part: string;
  at: [number, number];
  to?: [number, number];
}

export interface Scene {
  id: string;
  /** True for a view of a whole bike, where numbers are hidden on phones. */
  whole?: boolean;
  viewBox: [number, number, number, number];
  items: SceneItem[];
  pins: ScenePin[];
  guides?: string;
  /** Parts outside this set are dimmed and not clickable. */
  focus?: string[];
}
