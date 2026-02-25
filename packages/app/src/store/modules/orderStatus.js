const orderStatus = defineStore('state', {
  state: () => ({
    status: {
      0:'全部订单',
      1: '待付款',
      2: '已付款',
      3: '生产中',
      4: '已发货',
      5: '已收货',
      6: '已取消',
      7: '售后处理中',
      8: '已完成',
      15: '异常'
    }
  })
})
export default orderStatus
