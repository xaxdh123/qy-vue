const employeeType = [
  { label: '美工', value: '美工' },
  { label: '客服', value: '客服' },
  { label: '生产', value: '生产' },
  { label: '供应商', value: '供应商'}
]
// 来自不同来源的接口  0 点三
const orderSourceArray = {
  D3: {
    // D3
    afterSale: [
      { key: 'handleMethod', origin: 'handleMethod' },
      { key: 'relationCode', origin: 'relationCode'},
      { key: 'operateAmount', origin: 'operateAmount' },
      { key: 'exchangeOrResendQty', origin: 'exchangeOrResendQty' },
      { key: 'deliveryStatus', origin: 'deliveryStatus' },
      { key: 'deliveryQty', origin: 'deliveryQty' },
      { key: 'employeeType', origin: 'employeeType' },
      { key: 'employeeName', origin: 'employeeName' },
      { key: 'auditorName', origin: 'auditorName' },
      { key: 'auditorId', origin: 'auditorId' },
      { key: 'auditTime', origin: 'auditTime' },
      { key: 'reason', origin: 'reason' },
      { key: 'remarkReason', origin: 'remarkReason' },
      { key: 'originalOrderNo', origin: 'originalOrderNo' }
    ],
    orderInfo: [
      { key: 'shopName', origin: 'storeName' },
      { key: 'orderAmount', origin: 'totalPay' },
      { key: 'wwId', origin: 'openBuyerNick' },
      { key: 'supplementOrderNo', origin: '' },
      { key: 'relatedAfterOrderNo', origin: '' },
      { key: 'relatedFlowNo', origin: '' }
    ],
    orderVo: [
      { key: 'shopName', origin: 'storeName' },
      { key: 'orderAmount', origin: 'totalPay' },
      { key: 'wwId', origin: 'openBuyerNick' },
      { key: 'supplementOrderNo', origin: '' },
      { key: 'relatedAfterOrderNo', origin: '' },
      { key: 'relatedFlowNo', origin: '' }
    ]
  },
  S3: {
    afterSale: [
      // 售后
      { key: 'handleMethod', origin: 'type' },
      { key: 'operateAmount', origin: 'refundFee' },
      { key: 'exchangeOrResendQty', origin: '' },
      { key: 'deliveryStatus', origin: '' },
      { key: 'deliveryQty', origin: '' },
      { key: 'employeeType', origin: '' },
      { key: 'employeeName', origin: '' },
      { key: 'auditorName', origin: '' },
      { key: 'auditTime', origin: '' },
      { key: 'reason', origin: '' },
      { key: 'remarkReason', origin: '' },
      { key: 'originalOrderNo', origin: '' }
    ],
    orderInfo: [
      //  订单
      { key: 'shopName', origin: 'posName' },
      { key: 'orderAmount', origin: 'totalPrice' },
      { key: 'wwId', origin: 'openBuyerNick' },
      { key: 'supplementOrderNo', origin: '' },
      { key: 'relatedAfterOrderNo', origin: '' },
      { key: 'relatedFlowNo', origin: '' }
    ]
  }
}
export { orderSourceArray, employeeType }
