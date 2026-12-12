/**
 * FIXME: remove this comments and import when below issue is fixed.
 * This import is necessary for type generation due to a bug in the TypeScript compiler.
 * See: https://github.com/microsoft/TypeScript/issues/42873
 */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
import type { TSESLint } from "@typescript-eslint/utils";

import type { TSESTree as T } from "@typescript-eslint/utils";
import { createRule } from "../compat";
import {
  getSolidSourceRegex,
  ignoreTransparentWrappers,
  isSolidV2,
  trace,
  trackImports,
} from "../utils";

type MessageIds = "ignoredEquals";
type Options = [];

const EFFECT_APIS = ["createEffect", "createRenderEffect", "createTrackedEffect"] as const;

/*
 * EffectOptions has no `equals`. Passing one is silently ignored — the apply
 * / cleanup still re-run whenever a tracked read changes. Put a memo in front
 * when equality gating is needed (#242, solidjs/solid#4184).
 */
export default createRule<Options, MessageIds>({
  meta: {
    type: "problem",
    docs: {
      description:
        "Disallow an `equals` option on `createEffect`, `createRenderEffect`, or `createTrackedEffect`, which is silently ignored.",
      url: "https://github.com/solidjs/eslint-plugin-solid/blob/main/packages/eslint-plugin-solid/docs/no-equals-in-effect-options.md",
    },
    schema: [],
    messages: {
      ignoredEquals:
        "{{name}} ignores `equals`. Put a `createMemo` in front when you need equality gating, then pass that memo to the effect.",
    },
  },
  defaultOptions: [],
  create(context) {
    // EffectOptions without `equals` is a Solid 2 shape; 1.x createEffect
    // options also lack it, but the two-arg form this habit targets is 2.0.
    if (!isSolidV2(context)) return {};

    const { matchImport, handleImportDeclaration } = trackImports(getSolidSourceRegex(context));

    const findEqualsProperty = (options: T.Node): T.Node | null => {
      const resolved = ignoreTransparentWrappers(
        trace(ignoreTransparentWrappers(options), context)
      );
      if (resolved.type !== "ObjectExpression") return null;
      for (const prop of resolved.properties) {
        if (prop.type !== "Property" || prop.computed) continue;
        if (prop.key.type === "Identifier" && prop.key.name === "equals") {
          return prop.key;
        }
        if (prop.key.type === "Literal" && prop.key.value === "equals") {
          return prop.key;
        }
      }
      return null;
    };

    return {
      ImportDeclaration: handleImportDeclaration,
      CallExpression(node) {
        if (node.callee.type !== "Identifier") return;
        const apiName = matchImport([...EFFECT_APIS], node.callee.name);
        if (!apiName) return;

        // createEffect / createRenderEffect: options are the last argument when
        // it is (or resolves to) an object. createTrackedEffect(fn, options?).
        for (let i = node.arguments.length - 1; i >= 0; i--) {
          const arg = node.arguments[i];
          if (!arg || arg.type === "SpreadElement") continue;
          const equalsKey = findEqualsProperty(arg);
          if (equalsKey) {
            context.report({
              node: equalsKey,
              messageId: "ignoredEquals",
              data: { name: apiName },
            });
            return;
          }
          // Only inspect the trailing options-shaped argument; earlier
          // function args are compute/effect, not options.
          break;
        }
      },
    };
  },
});
