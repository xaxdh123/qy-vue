import type { ElTable } from 'element-plus'
import { ref, type Ref } from 'vue'

interface Options<D> {
  tableRef?: Ref<InstanceType<typeof ElTable> | null>
  /**
   * 默认选中的code列表
   */
  defaultCodes: string[]
  codes: string
  /**
   * 获取详情的接口
   * @param args
   * @returns
   */
  service?: (
    ...args: any[]
  ) => D extends { data: infer R } ? Promise<{ data: R }> : Promise<any>
}

/**
 * 翻页表格的多选
 */
export default function <D = any, T = any>(opts: Options<D>) {
  const { tableRef, defaultCodes, service, codes } = opts

  const defaultSelection: Ref<D[]> = ref([])
  const selection: Ref<T[]> = ref([])

  async function setDefaultSelect() {
    if (!service) return
    const res = await Promise.all(defaultCodes.map((code) => service({ code })))
    defaultSelection.value.push(...res.filter((i) => i.data).map((i) => i.data))
    if (tableRef) {
      for (const item of defaultSelection.value) {
        tableRef.value?.toggleRowSelection(item, true)
      }
    }
  }

  function handleSelect(selectedRows: T[]) {
    selection.value = selectedRows
  }

  function pushRow(row: T) {
    const indexTag = selection.value.findIndex((val) => val === row)
    if (indexTag === -1) {
      ;(tableRef.value as InstanceType<typeof ElTable>).toggleRowSelection(
        row,
        true
      )
    }
  }

  return {
    defaultSelection,
    selection,
    /**
     * 获取默认选中的详情并设置选中，请在初始化后调用
     */
    setDefaultSelect,
    /**
     * 触发表格handle-select事件时调用
     */
    handleSelect,
    /**
     * 点击行后选中
     */
    pushRow
  }
}
