const formulaStore = defineStore('formula', {
  state: () => ({
    ExternalList: [],
    FormList: [],
    CalculationList: [],
    FormulaList: [],
    PublicVariablesList: [],
    CustomizedList: [],
    BoxVariablesList: [],
    CustomFunList: []
  }),
  actions: {
    setExternalList(val) {
      this.ExternalList = val
    },
    setFormList(val) {
      this.FormList = val
    },

    setCalculationList(val) {
      this.CalculationList = val
    },
    setFormulaList(val) {
      this.FormulaList = val
    },

    setPublicVariablesList(val) {
      this.PublicVariablesList = val
    },
    setCustomizedList(val) {
      this.CustomizedList = val
    },

    setBoxVariablesList(val) {
      this.BoxVariablesList = val
    },
    setCustomFunList(val) {
      this.CustomFunList = val
    },
    reset() {
      // const defaultState = this.$store.$withDefaults()  error withddefai not find
      // Object.assign(this, defaultState)
      // const defaultState = this.$withDefaults()
      // Object.assign(store.state, defaultState)

      ;((this.ExternalList = []),
        (this.FormList = []),
        (this.CalculationList = []),
        (this.FormulaList = []),
        (this.PublicVariablesLis = []),
        (this.CustomizedList = []),
        (this.BoxVariablesList = []),
        (this.CustomFunList = []))
    }
  }
})
export default formulaStore
