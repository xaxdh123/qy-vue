const refundStatus = [
    { value: 'NONE', label: '未知' },
    { value: 'NO_REFUND', label: '无退款' },
    { value: 'REFUNDING', label: '申请退款' },
    { value: 'PART_REFUNDED', label: '部分退款完成' },
    { value: 'REFUNDED', label: '退款完成' },
    { value: 'WAIT_BUYER_RETURN_GOODS', label: '等待买家退货' },
    { value: 'REJECT_REFUNDED', label: '拒绝退货' },
]
const status = [
    { value: 'UNKNOWN', label: '未知' },
    { value: 'CLOSE', label: '已关闭' },
    { value: 'CANCEL', label: '已取消' },
    { value: 'DELETED', label: '已删除' },
    { value: 'UNPAID', label: '未付款' },
    { value: 'PART_PAID', label: '部分付款' },
    { value: 'NOT_SHIPPED', label: '未发货' },
    { value: 'PART_SHIPPED', label: '部分发货' },
    { value: 'SHIPPED', label: '已发货' },
    { value: 'REJECTED', label: '已拒收' },
    { value: 'BILL_SHIPPED', label: '已寄票' },
    { value: 'BILL_COMPLETE', label: '已收票' },
    { value: 'PAUSE', label: '暂停' },
    { value: 'LOCKED', label: '锁定' },
    { value: 'COMPLETE', label: '已完成' },
]
const mark2 = [
    { value: 'DELIVERED', label: '已发货' },
    { value: 'GIFT', label: '赠品' },
    { value: 'YANG', label: '样品' },
    { value: 'SHUN_YOU', label: '顺丰包邮' },
    { value: 'ORDER_SUPPLY', label: '供应商发货' },
    { value: 'QIC', label: '质检商品' },
]
//NONE("无", 0), DELIVERY_DOOR("送货上门", 1), 
// LARGE_GOODS_DELIVERY_DOOR("大件送货上门", 2), MEDIUM_SMALL_GOODS_DELIVERY_DOOR("中小
const deliveryDoorType = [
    { value: 'NONE', label: '无' },
    { value: 'DELIVERY_DOOR', label: '送货上门' },
    { value: 'LARGE_GOODS_DELIVERY_DOOR', label: '大件送货上门' },
    { value: 'MEDIUM_SMALL_GOODS_DELIVERY_DOOR', label: '中小件送货上门' },
]
const outPlatform = [
    { value: 'TB', label: '淘宝' },
    { value: 'JD', label: '京东' },
    { value: 'PDD', label: '拼多多' },
    { value: 'WPH', label: '唯品会' },
    { value: 'YZ', label: '有赞' },
    { value: 'DY', label: '抖音' },
    { value: 'KS', label: '快手' },
    { value: 'SN', label: '苏宁' },
    { value: 'ALI', label: '阿里巴巴' },
    { value: 'GM', label: '国美' },
    { value: 'MEITUAN', label: '美团' },
    { value: 'XIAOMI', label: '小米' },
    { value: 'ELE', label: '饿了么' },
    { value: 'WM', label: '微盟' },
    { value: 'HW', label: '华为' },
    { value: 'XHS', label: '小红书' },
    { value: 'WD', label: '微店' },
    { value: 'WX', label: '微信' }
  ]
  const outWaybillType = [
    { value: 'WB_TB', label: '淘宝菜鸟-WB_TB' },
    { value: 'WB_JD_ALPHA', label: '京东无界' },
    { value: 'WB_JD_ETMS', label: '京东快递' },
    { value: 'WB_PDD', label: '拼多多' },
    { value: 'WB_DY', label: '抖音' },
    { value: 'WB_VIP', label: '唯品会' },
    { value: 'WB_KS', label: '快手' },
    { value: 'WB_JD_YUN', label: '京东' },
  ]
export { 
    mark2,
    status,
    refundStatus,
    outPlatform,
    deliveryDoorType,
    outWaybillType
}
  