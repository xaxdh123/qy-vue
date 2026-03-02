export function injectDeps(module, deps) {
  if (!module) return {}
  if (typeof module === 'object') return module
  if (typeof module === 'function') return module(deps)
}
