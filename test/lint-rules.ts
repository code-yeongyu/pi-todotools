import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";

// Run in `check`, not in the Node-only npm consumer suite. Never execute the fixture code.
function probe(args: string[], input: string, expectedStatus: number): string {
	const result = spawnSync("bun", args, { input, encoding: "utf8" });
	if (result.error) throw result.error;
	assert.equal(result.status, expectedStatus, result.stderr || result.stdout);
	return result.stdout;
}

const lint = [
	"lint",
	"--no-script",
	"--type-aware",
	"--deny-warnings",
	"--format",
	"unix",
	"--stdin",
	"--stdin-filename",
];
const syntax = "eslint(no-restricted-syntax)";

// Match each violation by line and rule, not just the process exit code.
type Violation = [rule: string, source: string];
const violations: Violation[] = [
	// Import ordering is checked at the top of the module.
	["eslint(sort-imports)", 'import { sep, join } from "node:path"; export const path = join(sep, sep);'],

	// Explicit errors in the former Biome configuration.
	[
		"typescript(consistent-type-imports)",
		'import { ExtensionAPI } from "@earendil-works/pi-coding-agent"; export type Api = ExtensionAPI;',
	],
	["eslint(prefer-const)", "let value = 1; export const copy = value;"],
	["typescript(no-explicit-any)", "export type Unsafe = any;"],
	["typescript(no-non-null-assertion)", "export const unwrap = (x?: number) => x!;"],

	// Type-aware diagnostics.
	["typescript(no-floating-promises)", "Promise.resolve(42);"],
	["typescript(no-misused-promises)", "if (Promise.resolve(true)) console.log(value);"],

	// Recommended correctness, suspicious, security and performance checks.
	["eslint(constructor-super)", "export class Derived extends Array { constructor() {} }"],
	["eslint(no-constant-condition)", "if (false) console.log(value);"],
	["eslint(no-compare-neg-zero)", "export const zero = (x: number) => x === -0;"],
	["eslint(no-self-compare)", "export const same = (x: number) => x === x;"],
	["eslint(no-unsafe-negation)", "export const negated = (x: string) => !x in {};"],
	["eslint(no-prototype-builtins)", 'export const direct = (x: object) => x.hasOwnProperty("key");'],
	["eslint(require-yield)", "export function* empty() { return 4; }"],
	["eslint(use-isnan)", "export const nan = (x: number) => x === NaN;"],
	["eslint(valid-typeof)", 'export const typo = (x: unknown) => typeof x === "strnig";'],
	["eslint(eqeqeq)", 'export const loose = value == "1";'],
	["eslint(no-debugger)", "debugger;"],
	["eslint(no-eval)", 'eval("value");'],
	["eslint(no-script-url)", 'export const url = "javascript:void(0)";'],
	["eslint(no-dupe-keys)", "export const duplicate = { key: 1, key: 2 };"],
	["eslint(no-unused-vars)", "const unused = 0;"],
	["eslint(no-use-before-define)", "console.log(later); const later = 1;"],
	["eslint(array-callback-return)", "[1].map(() => {});"],
	["eslint(default-case-last)", "switch (value) { default: break; case 1: break; }"],
	["eslint(radix)", 'Number.parseInt("12");'],
	["eslint(no-template-curly-in-string)", `export const placeholder = "\${value}";`],
	["eslint(no-proto)", "export const proto = duplicate.__proto__;"],
	["eslint(no-labels)", "label: console.log(value);"],
	["oxc(no-accumulating-spread)", "[1].reduce((all, item) => [...all, item], []);"],
	["oxc(approx-constant)", "export const pi = 3.141;"],
	["oxc(misrefactored-assign-op)", "let n = 1; n += n + 2;"],
	["typescript(ban-ts-comment)", "// @ts-ignore"],
	["typescript(ban-ts-comment)", "// @ts-expect-error: not allowed even with a description"],
	["typescript(consistent-type-exports)", "interface Shape { x: number } export { Shape };"],
	["typescript(no-empty-object-type)", "export type Anything = {};"],
	["typescript(no-wrapper-object-types)", "export type Boxed = String;"],
	["unicorn(no-array-for-each)", "[1].forEach(x => console.log(x));"],
	["unicorn(no-instanceof-array)", "export const isList = (x: unknown) => x instanceof Array;"],
	["unicorn(prefer-number-properties)", "isFinite(value);"],
	["unicorn(no-thenable)", "export const thenable = { then() {} };"],
	["promise(no-return-in-finally)", "export const p = Promise.resolve().finally(() => { return 1; });"],

	// Style, complexity and import organization.
	["eslint(no-array-constructor)", "export const arr = Array(1, 2);"],
	["eslint(no-extra-boolean-cast)", "export const cast = (x: unknown) => !!x ? 1 : 2;"],
	["eslint(no-new-wrappers)", "export const wrapper = new Boolean(false);"],
	["eslint(prefer-numeric-literals)", 'Number.parseInt("11", 2);'],
	["eslint(no-regex-spaces)", "export const spaces = /a   b/;"],
	["eslint(no-sequences)", "export const seq = (console.log(value), 1);"],
	["eslint(no-undef-init)", "let start = undefined; start = 1; console.log(start);"],
	["eslint(no-unneeded-ternary)", "export const bool = value ? true : false;"],
	["eslint(prefer-rest-params)", "export function args() { return arguments[0]; }"],
	["eslint(prefer-regex-literals)", 'export const regex = new RegExp("abc");'],
	["eslint(prefer-exponentiation-operator)", "export const power = Math.pow(2, 3);"],
	["eslint(prefer-template)", 'export const title = "value: " + value;'],
	["typescript(prefer-optional-chain)", "export const chain = (o?: {a: number}) => o && o.a;"],
	["unicorn(prefer-math-min-max)", "export const cap = (x: number) => x < 5 ? x : 5;"],
	["typescript(prefer-function-type)", "export interface Callback { (): string }"],
	["unicorn(prefer-array-flat-map)", "[1].map(x => [x]).flat();"],
	["unicorn(prefer-array-index-of)", "[1].findIndex(x => x === 1);"],
	["unicorn(prefer-date-now)", "new Date().getTime();"],

	// Native selectors for constructs without a dedicated Bun rule.
	[syntax, "export enum Mode { First }"],
	[syntax, "let implicit; implicit = 1; implicit++; console.log(implicit);"],
	[syntax, "export const nested = (x: number) => x + (x = 1);"],
	[syntax, "export class Static { static self() { return this; } }"],
	[syntax, "export function noop(): void { return undefined; }"],
	[syntax, 'React.createElement("img", {}, "child");'],
	[syntax, 'export const wrongCase = (s: string) => s.toUpperCase() === "Mixed";'],
	[syntax, "export const keys = { 0x1: 1 };"],
	[syntax, "export const xor = 2 ^ 10;"],
	[syntax, "export const fn = function() { return 1; };"],
	[syntax, "for (const item of [1]) { console.log(item); continue; }"],
	[syntax, "export const raw = String.raw`plain`;"],
	[syntax, "export const max = Math.max(1, Math.max(2, 3));"],
	[syntax, "[[1]].flatMap(items => items);"],
];

function rejectViolations(file: string, cases: Violation[]): void {
	const input = cases.map(([, source]) => source).join("\n");
	const diagnostics = probe([...lint, file], input, 1).split("\n");
	for (const [index, [rule, source]] of cases.entries()) {
		assert.ok(
			diagnostics.some((line) => line.startsWith(`${file}:${index + 1}:`) && line.includes(`[Error/${rule}]`)),
			`Missing ${rule} for ${source}`,
		);
	}
}

// Exercise both paths independently: test-specific rules must not mask source regressions.
const testViolations: Violation[] = [
	...violations,
	["vitest(no-focused-tests)", 'import { it } from "vitest"; it.only("focused", () => {});'],
	["vitest(no-disabled-tests)", 'it.skip("ignored", () => {});'],
];
rejectViolations("src/probe.ts", violations);
rejectViolations("test/probe.test.ts", testViolations);

// The old policy explicitly allowed bare Node imports, literal keys, empty interfaces and control regexes.
probe(
	[...lint, "test/lint-rules.ts"],
	String.raw`
import { join } from "path";
export interface Empty {}
export const controls = /[\u0000-\u001F\u007F-\u009F]/g;
export const literal = (obj: Record<string, string>) => join(obj["key"] ?? "");
export const nullable = (value?: string) => value == null;
export const validCase = (s: string) => s.toLowerCase() === "abc";
export const clamp = (n: number) => Math.max(0, Math.min(10, n));
export const tasks = (items: { tasks: string[] }[]) => items.flatMap(item => item.tasks);
export function increment(items: number[]) { for (let item of items) { item++; console.log(item); } }
`,
	0,
);

// Check import grouping and formatter settings, not just the formatter's exit status.
const fmt = ["fmt", "--no-script", "--stdin-filepath", "src/probe.ts"];
probe(fmt, "export type Empty<> = string;", 2);
const formatted = probe(
	fmt,
	`import { local } from './local.js';\nimport { join } from 'node:path';\nexport function path(){return join(local,'file')}`,
	0,
);
assert.equal(
	formatted,
	`import { join } from "node:path";

import { local } from "./local.js";
export function path() {
	return join(local, "file");
}
`,
);

console.log(
	`Bun lint: ${violations.length} source and ${testViolations.length} test violations rejected; allowed cases and formatter verified.`,
);
