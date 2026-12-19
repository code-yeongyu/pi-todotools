import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";

// Run with the dev toolchain in `check`, not in the Node-only npm consumer suite.
const input = `
import { ExtensionAPI } from "@earendil-works/pi-coding-agent";
import { it } from "vitest";
export type Api = ExtensionAPI;
let value: any = 1;
export const result = value!;
Promise.resolve(42);
if (Promise.resolve(true)) console.log(result);
it.only("focused", () => {});
it.skip("ignored", () => {});
`;

const lint = spawnSync(
	"bun",
	["lint", "--no-script", "--type-aware", "--stdin", "--stdin-filename", "test/probe.test.ts", "--format", "unix"],
	{ input, encoding: "utf8" },
);
if (lint.error) throw lint.error;
assert.equal(lint.status, 1, lint.stderr || "Expected Bun to reject the lint fixture");
for (const rule of [
	"eslint(prefer-const)",
	"typescript(consistent-type-imports)",
	"typescript(no-explicit-any)",
	"typescript(no-non-null-assertion)",
	"typescript(no-floating-promises)",
	"typescript(no-misused-promises)",
	"vitest(no-focused-tests)",
	"vitest(no-disabled-tests)",
]) {
	assert.ok(lint.stdout.includes(`[Error/${rule}]`), `Missing ${rule}:\n${lint.stdout}`);
}
