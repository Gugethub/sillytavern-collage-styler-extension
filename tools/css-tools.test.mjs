import test from 'node:test';
import assert from 'node:assert/strict';
import { findCssMatches, findRuleRange, insertDeclaration, insertRule } from '../css-tools.js';

test('handles empty CSS and appends a first rule', () => {
  assert.deepEqual(findCssMatches('', 'x'), []);
  assert.equal(findRuleRange('', '.x'), null);
  assert.equal(insertDeclaration('', '.x', 'color', 'red'), '.x {\n  color: red;\n}');
});

test('inserts into an existing rule without rewriting its original text', () => {
  const css = '/* keep */\n.x { color: blue; }\n';
  const result = insertDeclaration(css, '.x', 'margin', '0');
  assert.ok(result.startsWith('/* keep */\n.x { color: blue; '));
  assert.match(result, /margin: 0;/);
  assert.ok(result.endsWith('\n'));
});

test('overwrites the first matching property and preserves the rest', () => {
  const css = '.x { color: blue; color: green; padding: 2px; }';
  const result = insertDeclaration(css, '.x', 'color', 'red');
  assert.equal((result.match(/color:/g) ?? []).length, 2);
  assert.match(result, /color: red;/);
  assert.match(result, /color: green;/);
  assert.match(result, /padding: 2px;/);
});

test('ignores braces in comments and strings while finding rule boundaries', () => {
  const css = '/* { fake } */\n.a::before { content: "}"; color: red; }\n.b { color: blue; }';
  const range = findRuleRange(css, '.a::before');
  assert.ok(range);
  assert.equal(css[range.open], '{');
  assert.equal(css[range.close], '}');
  assert.equal(findRuleRange(css, '.b')?.selector, '.b');
  assert.equal(insertDeclaration(css, '.a::before', 'display', 'block').includes('content: "}";'), true);
});

test('finds matching text with offset, selector and nearby line', () => {
  const css = '.a {\n  color: red;\n}\n';
  const match = findCssMatches(css, 'color')[0];
  assert.equal(match.offset, css.indexOf('color'));
  assert.equal(match.selector, '.a');
  assert.equal(match.line, '  color: red;');
  assert.equal(match.lineNumber, 2);
});

test('matches pseudo-element selectors exactly and inserts rules', () => {
  const css = insertRule('', '.card::after', [{ property: 'content', value: '"!"' }, { property: 'display', value: 'block' }]);
  assert.ok(findRuleRange(css, '.card::after'));
  assert.equal(findRuleRange(css, '.card') , null);
});

test('rejects rule injection through selector, property, value, or declarations', () => {
  assert.throws(() => insertRule('', '.x } body', [{ property: 'color', value: 'red' }]));
  assert.throws(() => insertDeclaration('', '.x', 'color; } body { x', 'red'));
  assert.throws(() => insertDeclaration('', '.x', 'color', 'red; } body { x: y'));
  assert.throws(() => insertRule('', '.x', ['color:red; } body { x:y']));
});

test('inserts a non-empty rule with preserved existing CSS', () => {
  const css = '/* unchanged */\n.old {x:y}\n';
  const result = insertRule(css, '.new:hover', [{ property: 'opacity', value: '0.5' }]);
  assert.ok(result.startsWith(css));
  assert.match(result, /\.new:hover \{\n  opacity: 0\.5;\n\}$/);
});
