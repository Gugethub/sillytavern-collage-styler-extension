const IDENT = /^-?(?:[A-Za-z_]|\\u[\da-fA-F]{1,6}\\s?|\\\\.)[A-Za-z\d_-]*(?:\\\\.[A-Za-z\d_-]*)*$/;

function scan(css) {
  const pairs = new Map();
  const opens = [];
  let quote = '';
  let comment = false;
  let escaped = false;
  let parens = 0;
  let brackets = 0;
  for (let i = 0; i < css.length; i += 1) {
    const c = css[i];
    const n = css[i + 1];
    if (comment) {
      if (c === '*' && n === '/') { comment = false; i += 1; }
      continue;
    }
    if (quote) {
      if (escaped) escaped = false;
      else if (c === '\\') escaped = true;
      else if (c === quote) quote = '';
      continue;
    }
    if (c === '/' && n === '*') { comment = true; i += 1; continue; }
    if (c === '"' || c === "'") { quote = c; continue; }
    if (c === '\\') { i += 1; continue; }
    if (c === '(') parens += 1;
    else if (c === ')') parens = Math.max(0, parens - 1);
    else if (c === '[') brackets += 1;
    else if (c === ']') brackets = Math.max(0, brackets - 1);
    else if (parens === 0 && brackets === 0 && c === '{') opens.push(i);
    else if (parens === 0 && brackets === 0 && c === '}' && opens.length) {
      pairs.set(opens.pop(), i);
    }
  }
  return pairs;
}

function cleanPrelude(text) {
  return text.replace(/\/\*[\s\S]*?\*\//g, ' ').trim();
}

function rules(css) {
  const pairs = scan(css);
  const out = [];
  for (const [open, close] of [...pairs.entries()].sort((a, b) => a[0] - b[0])) {
    const before = css.slice(0, open);
    let boundary = -1, quote = '', comment = false, escaped = false;
    for (let i = 0; i < before.length; i += 1) {
      const c = before[i], n = before[i + 1];
      if (comment) { if (c === '*' && n === '/') { comment = false; i += 1; } continue; }
      if (quote) { if (escaped) escaped = false; else if (c === '\\') escaped = true; else if (c === quote) quote = ''; continue; }
      if (c === '/' && n === '*') { comment = true; i += 1; continue; }
      if (c === '"' || c === "'") { quote = c; continue; }
      if (c === '\\') { i += 1; continue; }
      if (c === '}' || c === '{' || c === ';') boundary = i;
    }
    const selector = cleanPrelude(before.slice(boundary + 1));
    if (selector && !selector.startsWith('@')) out.push({ start: boundary + 1, open, close, end: close + 1, selector });
  }
  return out;
}

function validBalanced(input) {
  const pairs = scan(input);
  let quote = '';
  let comment = false;
  let escaped = false;
  let parens = 0;
  let brackets = 0;
  for (let i = 0; i < input.length; i += 1) {
    const c = input[i], n = input[i + 1];
    if (comment) { if (c === '*' && n === '/') { comment = false; i += 1; } continue; }
    if (quote) { if (escaped) escaped = false; else if (c === '\\') escaped = true; else if (c === quote) quote = ''; continue; }
    if (c === '/' && n === '*') { comment = true; i += 1; continue; }
    if (c === '"' || c === "'") { quote = c; continue; }
    if (c === '\\') { i += 1; continue; }
    if (c === '(') parens += 1;
    if (c === ')') { if (--parens < 0) return false; }
    if (c === '[') brackets += 1;
    if (c === ']') { if (--brackets < 0) return false; }
    if (c === '{' || c === '}') return false;
    if (c === ';' && parens === 0 && brackets === 0) return false;
  }
  return !quote && !comment && parens === 0 && brackets === 0 && pairs.size === 0;
}

function validateSelector(selector) {
  if (typeof selector !== 'string' || !selector.trim() || !validBalanced(selector)) throw new TypeError('Invalid CSS selector');
}
function validateProperty(property) {
  if (typeof property !== 'string' || !IDENT.test(property.trim())) throw new TypeError('Invalid CSS property');
}
function validateValue(value) {
  if (typeof value !== 'string' || !value.trim() || !validBalanced(value)) throw new TypeError('Invalid CSS value');
}

export function findCssMatches(css, query) {
  if (typeof css !== 'string' || typeof query !== 'string' || !query) return [];
  const found = [];
  let from = 0;
  while (true) {
    const offset = css.indexOf(query, from);
    if (offset < 0) break;
    const lineStart = css.lastIndexOf('\n', offset - 1) + 1;
    let lineEnd = css.indexOf('\n', offset);
    if (lineEnd < 0) lineEnd = css.length;
    const rule = rules(css).find(r => offset >= r.start && offset <= r.close);
    found.push({ offset, selector: rule?.selector ?? null, line: css.slice(lineStart, lineEnd), lineNumber: css.slice(0, offset).split('\n').length });
    from = offset + Math.max(1, query.length);
  }
  return found;
}

export function findRuleRange(css, selector) {
  if (typeof css !== 'string' || typeof selector !== 'string') return null;
  const wanted = cleanPrelude(selector);
  const rule = rules(css).find(r => r.selector === wanted);
  return rule ? { start: rule.start, open: rule.open, close: rule.close, end: rule.end, selector: rule.selector } : null;
}

function indentationAt(css, index) {
  const lineStart = css.lastIndexOf('\n', index - 1) + 1;
  const match = css.slice(lineStart, index).match(/^[\t ]*/);
  return match?.[0] ?? '';
}

export function insertDeclaration(css, selector, property, value) {
  if (typeof css !== 'string') throw new TypeError('CSS must be a string');
  validateSelector(selector); validateProperty(property); validateValue(value);
  const prop = property.trim(), val = value.trim(), range = findRuleRange(css, selector);
  if (!range) return insertRule(css, selector, [{ property: prop, value: val }]);
  const body = css.slice(range.open + 1, range.close);
  const pairs = scan(body);
  // Walk declarations at the rule's direct level; quoted/commented delimiters remain inert.
  let quote = '', comment = false, escaped = false, start = 0;
  const declarations = [];
  for (let i = 0; i <= body.length; i += 1) {
    const c = body[i], n = body[i + 1];
    if (comment) { if (c === '*' && n === '/') { comment = false; i += 1; } continue; }
    if (quote) { if (escaped) escaped = false; else if (c === '\\') escaped = true; else if (c === quote) quote = ''; continue; }
    if (c === '/' && n === '*') { comment = true; i += 1; continue; }
    if (c === '"' || c === "'") { quote = c; continue; }
    if (c === '\\') { i += 1; continue; }
    if (c === ';' || i === body.length) {
      const part = body.slice(start, i);
      const colon = part.indexOf(':');
      if (colon >= 0 && part.slice(0, colon).trim().toLowerCase() === prop.toLowerCase()) declarations.push([start, i]);
      start = i + 1;
    }
  }
  void pairs;
  const closeIndent = indentationAt(css, range.close);
  const existingIndent = body.match(/\n([\t ]+)\S/)?.[1] ?? `${closeIndent}  `;
  if (declarations.length) {
    const [from, to] = declarations[0];
    const absoluteFrom = range.open + 1 + from;
    const absoluteTo = range.open + 1 + to;
    const old = css.slice(absoluteFrom, absoluteTo);
    const lead = old.match(/^\s*/)?.[0] ?? '';
    const replacement = `${lead}${prop}: ${val}`;
    return css.slice(0, absoluteFrom) + replacement + css.slice(absoluteTo);
  }
  const prefix = body.trim() ? (body.endsWith('\n') ? '' : '\n') : '\n';
  const insertion = `${prefix}${existingIndent}${prop}: ${val};\n${closeIndent}`;
  return css.slice(0, range.close) + insertion + css.slice(range.close);
}

export function insertRule(css, selector, declarations) {
  if (typeof css !== 'string') throw new TypeError('CSS must be a string');
  validateSelector(selector);
  if (!Array.isArray(declarations) || declarations.length === 0) throw new TypeError('Declarations must be a non-empty array');
  const lines = declarations.map(item => {
    const property = typeof item === 'string' ? item.slice(0, item.indexOf(':')) : item?.property;
    const value = typeof item === 'string' ? item.slice(item.indexOf(':') + 1).replace(/;\s*$/, '') : item?.value;
    validateProperty(property); validateValue(value);
    return `  ${property.trim()}: ${value.trim()};`;
  });
  const block = `${selector.trim()} {\n${lines.join('\n')}\n}`;
  if (!css) return block;
  const separator = css.endsWith('\n') ? '' : '\n';
  return `${css}${separator}${block}`;
}
