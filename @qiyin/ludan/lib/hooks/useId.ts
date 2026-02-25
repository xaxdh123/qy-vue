import { onBeforeUnmount, watch } from 'vue'
// import { useRoute } from 'vue-router'

let scopeId = 0
let globalId = 0

export default function (id?: string | number) {
  // const route = useRoute()
  const resetScopeId = () => {
    scopeId = 0
  }

  // watch(
  //   () => route.path,
  //   () => {
  //     resetScopeId()
  //   }
  // )

  onBeforeUnmount(() => {
    resetScopeId()
  })

  return {
    scopeId: id ?? scopeId++,
    globalId: id ?? globalId++,
    getId(isScope: boolean = true) {
      if (isScope) {
        return scopeId++
      } else {
        return globalId++
      }
    }
  }
}
