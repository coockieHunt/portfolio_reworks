import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import babel from '@rolldown/plugin-babel';
import svgr from 'vite-plugin-svgr';
import { fileURLToPath } from 'node:url';

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, process.cwd());
    const isProd = mode === 'production';

    return {
        define: {
            '__APP_BUILD_TIME__': JSON.stringify(Date.now()),
        },
        server: {
            port: 3000,
            strictPort: true,
            proxy: {

                '/sitemap.xml': {
                    target: env.VITE_FRONT_SEO_BASE_URL,
                    changeOrigin: true,
                    rewrite: () => '/api/sitemap.xml', 
                },
                '/robots.txt': {
                    target: env.VITE_FRONT_SEO_BASE_URL,
                    changeOrigin: true,
                    rewrite: () => '/api/robots.txt',
                },
                '/ai.txt': {
                    target: env.VITE_FRONT_SEO_BASE_URL,
                    changeOrigin: true,
                    rewrite: () => '/api/ai.txt',
                },
                '/manifest.json': {
                    target: env.VITE_FRONT_SEO_BASE_URL,
                    changeOrigin: true,
                    rewrite: () => '/api/manifest.json',
                },
                
            },
        },
        plugins: [
            svgr(),
            react(),
            babel({
                plugins: [
                    [
                        'babel-plugin-styled-components',
                        {
                            displayName: !isProd,
                            fileName: !isProd,
                            ssr: false,
                            pure: true,
                            minify: true,
                            transpileTemplateLiterals: true
                        }
                    ]
                ]
            }),
        ],
        resolve: {
            alias: {
                '@': fileURLToPath(new URL('./src', import.meta.url)),
            },
        },
        build: {
            target: 'esnext',
            cssCodeSplit: true,
            sourcemap: false,
            outDir: 'build',
            minify: 'terser',
            terserOptions: {
                compress: {
                    drop_debugger: isProd,
                    pure_funcs: ['console.info', 'console.debug', 'console.warn'],
                },
                format: {
                    comments: false, 
                },
            },
            rollupOptions: {
                output: {
                    codeSplitting: {
                        groups: [{
                            name: 'vendor',
                            test: /node_modules[\\/](react|react-dom|framer-motion|styled-components|scheduler)[\\/]/,
                        }],
                    },
                },
            },
        },
    };
});