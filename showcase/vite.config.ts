import { readFileSync } from 'node:fs';
import { defineConfig, loadEnv } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';

export default defineConfig(({ mode }) => {
    // VITE_API_PROXY lets the hot-reload stack (make dev) point the /api proxy
    // at the caddy service instead of localhost, see the proxy below.
    const env = loadEnv(mode, false, ['BUILDER_OUTPUT_DIR']);
    const buildDir = env.BUILDER_OUTPUT_DIR;

    return {
        plugins: [
            svelte(),
            {
                name: 'material-icons-license',
                apply: 'build',
                generateBundle() {
                    const url = new URL(import.meta.resolve('@material-design-icons/svg/LICENSE'));
                    const heading =
                        'Google Material Icons: account_tree (@material-design-icons/svg)';
                    this.emitFile({
                        type: 'asset',
                        fileName: 'third-party-licenses.txt',
                        source: `${heading}\n\n${readFileSync(url, 'utf8')}`,
                    });
                },
            },
        ],
        resolve: { dedupe: ['svelte'] },
        server: {
            host: '127.0.0.1',
            port: 8000,
            strictPort: true,
            fs: { allow: ['.', '../svelte/build', '../tokens.json'] },
        },
        build: {
            outDir: buildDir || 'build',
            emptyOutDir: true,
        },
    };
});
