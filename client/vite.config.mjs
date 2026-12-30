import { defineConfig, transformWithOxc } from 'vite'

export default defineConfig({
  plugins: [{
    name: 'ave-jsx',
    enforce: 'pre',
    transform(code, id) {
      if (id.includes('/src/') && id.endsWith('.js') && !id.includes('/node_modules/')) {
        return transformWithOxc(code, id, { lang: 'jsx', jsx: { runtime: 'automatic' } })
      }
    }
  }],
  optimizeDeps: { rolldownOptions: { moduleTypes: { '.js': 'jsx' } } },
  server: {
    host: '127.0.0.1',
    port: Number(process.env.PORT || 3000),
    proxy: { '/api': 'http://127.0.0.1:8000' }
  },
  build: { outDir: 'build', sourcemap: false, target: ['es2020', 'safari14'] }
})
