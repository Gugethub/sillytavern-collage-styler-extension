import { TARGETS as CURATED_TARGETS } from './targets.js';
import { OFFICIAL_SOURCE_TARGETS } from './targets-official.js';

export const TARGETS = [...CURATED_TARGETS, ...OFFICIAL_SOURCE_TARGETS];
export const TARGET_BY_ID = new Map(TARGETS.map((target) => [target.id, target]));
export const TARGET_COUNT = TARGETS.length;
export const CURATED_TARGET_COUNT = CURATED_TARGETS.length;
export const OFFICIAL_SOURCE_TARGET_COUNT = OFFICIAL_SOURCE_TARGETS.length;
