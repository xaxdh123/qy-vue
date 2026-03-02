module.exports = {
  plugins: {
    tailwindcss: {},
    autoprefixer: {}
  },
  optimizeDeps: {
    dynamicImportTargets: ['vue', 'vue-router']
  }
}
