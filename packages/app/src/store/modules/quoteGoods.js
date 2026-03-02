export const quoteGoods = defineStore('quoteGoods', {
  state: () => ({
    quoteGoodsList: []
  }),
  actions: {
    addGoods(goods) {
      this.quoteGoodsList.push(goods)
    },
    delGoods(arr) {
      arr.forEach((item) => {
        this.quoteGoodsList = this.quoteGoodsList.filter(
          (i) => i.quoteSnapshotCode !== item.quoteSnapshotCode
        )
      })
    },
    setGoods() {
      this.quoteGoodsList = []
    }
  }
})

export default quoteGoods
