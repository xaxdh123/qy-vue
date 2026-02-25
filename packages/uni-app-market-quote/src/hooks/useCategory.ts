import { useRequest } from 'vue-request'
import { ref, type Ref } from 'vue'
import { addPropertyToTree, arrayToTree } from '@/utils/dataProcess'

interface Options<D> {
  CateKey: string
  /**
   *
   * @param args
   * @returns
   */
  service: (...args: any[]) => D extends { data: infer R } ? Promise<{ data: R }> : Promise<any>
}

export default function <D = any, T = any> (opts: Options<D>) {
  const categories: Ref<T[]> = ref([])
  const { service, CateKey } = opts
  const { loading, run, error } = useRequest(service)

  const getCategory = async () => {
    const res = await run() as any
    if (error.value) return
    const data = res.data
    const tree = arrayToTree(data, CateKey)
    addPropertyToTree(tree, 'cateName', CateKey)
    categories.value = tree
  }

  return {
    loading,
    error,
    categories,
    getCategory
  }
}
