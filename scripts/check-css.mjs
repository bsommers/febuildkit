// Run from a source checkout without installing dependencies or building dist.
import { deepStrictEqual } from "node:assert";
import { isSafeCssValue, toLength } from "../src/core/css.ts";

const result = [toLength(12), isSafeCssValue("url(example)")];
deepStrictEqual(result, ["12px", false]);
console.log(JSON.stringify(result));
