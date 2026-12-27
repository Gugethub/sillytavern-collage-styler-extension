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

// 序号只用于界面标注、目录查找和 AI 指路，绝不会写进生成的 CSS、选择器或导出代码。
// 按当前目录顺序固定分配，整理项在前、官方源码候选在后；目录顺序不变，序号就不变。
export const TARGETS = [...CURATED_TARGETS, ...TRANSLATED_OFFICIAL_TARGETS].map((target, index) => {
  const serial = index + 1;
  return {
    ...target,
    serial,
    serialLabel: `#${String(serial).padStart(3, '0')}`,
  };
});
export const TARGET_BY_ID = new Map(TARGETS.map((target) => [target.id, target]));
export const TARGET_BY_SERIAL = new Map(TARGETS.map((target) => [target.serial, target]));
export const TARGET_COUNT = TARGETS.length;
export const CURATED_TARGET_COUNT = CURATED_TARGETS.length;
export const OFFICIAL_SOURCE_TARGET_COUNT = OFFICIAL_SOURCE_TARGETS.length;
export const CURATED_TARGETS_LIST = CURATED_TARGETS;
export const OFFICIAL_TARGETS_LIST = TRANSLATED_OFFICIAL_TARGETS;

// 把“123”“#123”“序号123”都解析成同一个序号；解析不到返回 0。
export function parseTargetSerial(value) {
  const match = String(value ?? '').trim().match(/^(?:序号\s*)?#?\s*(\d{1,5})$/);
  if (!match) return 0;
  const serial = Number.parseInt(match[1], 10);
  return serial >= 1 && serial <= TARGETS.length ? serial : 0;
}

export function targetBySerial(value) {
  const serial = typeof value === 'number' ? value : parseTargetSerial(value);
  return serial ? TARGET_BY_SERIAL.get(serial) || null : null;
}

export function targetSerialLabel(targetOrId) {
  const target = typeof targetOrId === 'string'
    ? TARGET_BY_ID.get(targetOrId)
    : targetOrId;
  return target?.serialLabel || '';
}
