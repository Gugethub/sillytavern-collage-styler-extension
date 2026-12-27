import { TARGETS as CURATED_TARGETS } from './targets.js';
import { OFFICIAL_SOURCE_TARGETS } from './targets-official.js';
import { translateOfficialTarget } from './target-translate.js';

// 官方源码候选只做静态翻译：label 换成中文白话，猜不准时带“推测：”，并附来源文件与页面位置。
// 原始标签保留在 rawLabel，方便排查。
const TRANSLATED_OFFICIAL_TARGETS = OFFICIAL_SOURCE_TARGETS.map((target) => {
  const translated = translateOfficialTarget(target);
  return {
    ...target,
    rawLabel: target.label,
    label: translated.label,
    plain: translated.plain,
    guess: translated.guess,
    pageLocation: translated.pageLocation,
    translatedWords: translated.translatedWords,
    unknownWords: translated.unknownWords,
    wordBreakdown: translated.wordBreakdown,
    guessedUse: translated.guessedUse,
  };
});

export const TARGETS = [...CURATED_TARGETS, ...TRANSLATED_OFFICIAL_TARGETS];
export const TARGET_BY_ID = new Map(TARGETS.map((target) => [target.id, target]));
export const TARGET_COUNT = TARGETS.length;
export const CURATED_TARGET_COUNT = CURATED_TARGETS.length;
export const OFFICIAL_SOURCE_TARGET_COUNT = OFFICIAL_SOURCE_TARGETS.length;
export const CURATED_TARGETS_LIST = CURATED_TARGETS;
export const OFFICIAL_TARGETS_LIST = TRANSLATED_OFFICIAL_TARGETS;
