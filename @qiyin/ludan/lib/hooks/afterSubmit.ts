import {
  computed,
  getCurrentInstance,
  watch,
  type Ref,
  defineExpose
} from 'vue'
// import { useRoute, useRouter } from 'vue-router'

const REFRESH_FLAG = '$$$_refresh_flag'

type Opts = {
  to: string
}   

export default function afterSubmit(useTagViews: Function) {
  console.log(231)
  // const router = useRouter()
  // const route = useRoute()
  const tagViews = useTagViews()

  return function (opts: Opts) {
    const visitedViews = computed(() => tagViews.visitedViews)
    // const targetTag = visitedViews.value.find((r) => r.path === route.path)

    // tagViews.delView(targetTag)

    // router.push({
    //   name: opts.to,
    //   params: {
    //     [REFRESH_FLAG]: 1
    //   }
    // })
  }
}

export function useReloadContent(useTagViews: Function, viewRef: Ref<any>) {
  const { proxy } = getCurrentInstance()
  // const route = useRoute()
  // const router = useRouter()
  const visitedViews = computed(() => useTagViews().visitedViews)
  
  function refreshSelectedTag(view) {
    ;(proxy as any).$tab.refreshPage(view)
    // if (route.meta.link) {
    //   useTagViews().delIframeView(route)
    // }
  }

  function refreshView() {
    // if (route.params[REFRESH_FLAG]) {
    //   viewRef.value?.afterSubmit?.()
    //   router.replace(route.path)
    // }
  }
  // watch(() => route.path, refreshView)
}

export function useAfterSubmit(afterSubmitHandler) {
  // const route = useRoute()
  // const router = useRouter()
  // watch(
  //   () => route.path,
  //   () => {
  //     if (route.params[REFRESH_FLAG]) {
  //       afterSubmitHandler?.()
  //       router.replace(route.path)
  //     }
  //   }
  // )
}
