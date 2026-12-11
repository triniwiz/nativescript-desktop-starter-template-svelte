import { defineConfig, mergeConfig } from 'vite';
import { baseConfig, registerFrameworkFlavor } from '@nativescript/vite/framework';
import { protect, restore } from './postcss-masonkit.mjs';
import { nativescriptSvelte } from './svelte-plugin.mjs';
import svelteConfig from './svelte.config.mjs';

registerFrameworkFlavor({ flavor: 'svelte' });

export default defineConfig(({ mode }) =>
  mergeConfig(baseConfig({ mode, flavor: 'svelte' }), {
    plugins: [nativescriptSvelte(svelteConfig)],
    resolve: {
      // MasonKit's Svelte integration imports `svelte-native`, the package's
      // old name. Both names must load the same module, or MasonKit registers
      // its elements with a copy svelte-native never reads.
      alias: [{ find: /^svelte-native(?=\/|$)/, replacement: '@nativescript-community/svelte-native' }],
    },
    optimizeDeps: {
      exclude: [
        // Shares its element registry with MasonKit's Svelte integration, so
        // both must come from one copy.
        '@nativescript-community/svelte-native',
        // MasonKit must load as a single instance. A pre-bundled subpath
        // (e.g. `/svelte`) would carry its own copy of MasonKit, apart from
        // the one the app imports.
        '@triniwiz/nativescript-masonkit',
        '@triniwiz/nativescript-masonkit/svelte',
        '@triniwiz/nativescript-masonkit/web',
        '@triniwiz/nativescript-masonkit/elements',
      ],
    },
    css: {
      postcss: {
        // Lets Tailwind layout utilities (flex, grid, gap, max-w, ...) reach
        // MasonKit views instead of being stripped for core layouts.
        plugins: [protect(), restore()],
      },
    },
  }),
);
