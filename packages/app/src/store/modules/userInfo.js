const orderStatus = defineStore('userInfo', {
  state: () => ({
    userInfo: {}
  }),
  actions: {
    getUserInfo(val) {
      this.userInfo = val
    },
    removeUserInfo(){
        this.userInfo = {}
    }
  }
})
export default orderStatus
