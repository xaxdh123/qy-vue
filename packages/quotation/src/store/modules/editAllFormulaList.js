import { defineStore } from 'pinia'
import { reactive } from 'vue'

const editAllFormulaListStore = defineStore('editAllFormulaList', {
  state: () => ({
    formulaCombinationList: [],
    actuallyInputList: [],
    formList: [],
    formModelList: [],

    // 请求缓存锁
    requestCache: reactive(new Map())
  }),

  actions: {
    // 通用请求去重方法
    async fetchOnce(key, requestFn) {
      if (this.requestCache.has(key)) {
        return this.requestCache.get(key)
      }

      const p = requestFn().then((res) => {
        this.requestCache.set(key, res)
        return res
      })

      this.requestCache.set(key, p)
      return p
    },

    // 公式入参列表
    setFormulaCombination(item) {
      const exist = this.formulaCombinationList.find(
        (i) => i.value === item.value
      )
      if (exist) return exist
      this.formulaCombinationList.push(item)
      return true
    },
    getFormulaCombinationByValue(value) {
      return (
        this.formulaCombinationList.find((item) => item.value === value) || null
      )
    },

    // 实际入参列表
    setActuallyInput(item) {
      const exist = this.actuallyInputList.find((i) => i.value === item.value)
      if (exist) return exist
      this.actuallyInputList.push(item)
      return true
    },
    getActuallyInputByValue(value) {
      return this.actuallyInputList.find((item) => item.value === value) || null
    },

    // 表单入参列表
    setFormListItem(item) {
      const exist = this.formList.find((i) => i.value === item.value)
      if (exist) return exist
      this.formList.push(item)
      return true
    },
    getFormListItemByValue(value) {
      return this.formList.find((item) => item.value === value) || null
    },

    // 计算模型列表
    setFormModelListItem(item) {
      const exist = this.formModelList.find((i) => i.value === item.value)
      if (exist) return exist
      this.formModelList.push(item)
      return true
    },
    getFormModelListItemByValue(value) {
      return this.formModelList.find((item) => item.value === value) || null
    },

    // 重置
    reset() {
      this.formulaCombinationList = []
      this.actuallyInputList = []
      this.formList = []
      this.formModelList = []
      this.requestCache.clear()
    }
  }
})

export default editAllFormulaListStore
