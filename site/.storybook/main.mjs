import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

import { createMainConfig } from '@ai-ds/core/storybook/createMainConfig';

const require = createRequire(import.meta.url);
const corePackage = require('@ai-ds/core/package.json');

const storybookDir = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(storybookDir, '..');
const productRoot = path.join(projectRoot, 'product');
const coreRoot = path.join(projectRoot, 'node_modules/@ai-ds/core');
const coreNodeModules = path.join(coreRoot, 'node_modules');
const marketingBlocksRoot = path.join(coreRoot, 'blocks/marketing');

const coreDependencyAliases = Object.fromEntries(
  Object.keys(corePackage.dependencies).map((dependency) => [
    dependency,
    path.join(coreNodeModules, dependency),
  ]),
);

const base = createMainConfig({
  mode: 'consumer',
  storybookDir,
  projectRoot,
  extraStories: ['../product/**/*.stories.@(ts|tsx)'],
});

const baseViteFinal = base.viteFinal;

/** @type {import('@storybook/react-vite').StorybookConfig} */
export default {
  ...base,
  async viteFinal(config, env) {
    const cfg = baseViteFinal ? await baseViteFinal(config, env) : config;

    cfg.resolve = cfg.resolve ?? {};
    cfg.resolve.alias = {
      ...(cfg.resolve.alias ?? {}),
      '@damiat/product': productRoot,
      '@damiat/core': productRoot,
      ...coreDependencyAliases,
    };

    const sharedRoot = path.join(coreRoot, 'blocks/_shared');
    const aliasEntries = Object.entries(cfg.resolve.alias);
    cfg.resolve.alias = [
      ...aliasEntries.map(([find, replacement]) => ({ find, replacement })),
      {
        find: /^@ai-ds\/core\/blocks\/_shared\/(.+)$/,
        replacement: `${sharedRoot}/$1`,
      },
      {
        find: /^@ai-ds\/core\/blocks\/([^/]+)\/(.+)$/,
        replacement: `${marketingBlocksRoot}/$1/$2`,
      },
      {
        find: /^@ai-ds\/core\/blocks\/([^/]+)$/,
        replacement: `${marketingBlocksRoot}/$1`,
      },
    ];

    cfg.server = cfg.server ?? {};
    cfg.server.fs = cfg.server.fs ?? {};
    cfg.server.fs.allow = [...(cfg.server.fs.allow ?? []), projectRoot, coreRoot, productRoot];

    return cfg;
  },
};
