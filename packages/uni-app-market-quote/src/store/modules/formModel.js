const formModel = defineStore(
  'state', {
    state: () => ({
      List: [],
      selectrow: '',
      formCode: ''
    }),
    actions: {
      setselectrow (val) {
        this.selectrow = val
      },
      setFormCode (val) {
        this.formCode = val
      },
      reset () {

      }
    }

  }
)
export default formModel
