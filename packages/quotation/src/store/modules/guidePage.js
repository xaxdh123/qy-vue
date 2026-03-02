const guidePageStore = defineStore('guidePage', {
  state: () => ({
    productCode: '', // 产品编码
    productName: '', // 产品编码
    stepList: [],
    nowStep: 0
  }),
  actions: {
    setProductCode(val) {
      this.productCode = val
    },
    setStepList(val) {
      this.stepList = val
    },
    setProductName(val) {
      this.productName = val
    },
    setNowStep(val) {
      this.nowStep = val
    },

    reset() {}
  }
})
export default guidePageStore
