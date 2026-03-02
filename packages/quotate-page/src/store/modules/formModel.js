const formModel = defineStore(
  'state', {
  state: () => ({
    List: [],
    selectrow: '',
    formCode: '',
    quote: false,
    loading: false

  }),
  actions: {
    setselectrow(val) {
      this.selectrow = val
    },
    setFormCode(val) {
      this.formCode = val
    },
    reset() {

    }
  }

}
)
export default formModel
