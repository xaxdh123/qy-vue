const platform = [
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
const refType = [
  { value: 'ALI', label: '阿里巴巴' },
  { value: 'TB', label: '淘宝' },
  { value: 'TMALL', label: '天猫' },
  { value: 'JD', label: '京东pop店' },
  { value: 'PDD', label: '拼多多三方店' },
  { value: 'MP', label: '唯品会MP' },
  { value: 'YZ', label: '有赞' },
  { value: 'DY', label: '抖音小店' },
  { value: 'KS', label: '快手小店' },
  { value: 'DPS', label: '京东厂送' },
  { value: 'KTT', label: '拼多多快团团' },
  { value: 'SN', label: '苏宁厂送' },
  { value: 'YOUPIN', label: '小米有品' },
  { value: 'WM', label: '微盟微商城' },
  { value: 'WM_ZHLS', label: '微盟-智慧零售' },
  { value: 'HW_MALL', label: '华为商城' },
  { value: 'XHS', label: '小红书' },
  { value: 'WD', label: '微店' },
  { value: 'WX', label: '微信' }
]
const type = [
  { value: 'SALE', label: '线上零售' },
  { value: 'WHOLESALE', label: '批发订单' },
  { value: 'STORE', label: '门店零售' },
  { value: 'DISTRIBUTION', label: '线上分销' },
  { value: 'O2O', label: 'O2O' }
]
const status = [
  { value: 'VALID', label: '有效' },
  { value: 'INVALID', label: '禁用' },
  { value: 'DELETED', label: '删除' }
]
const refAuthStatus = [
  { value: 'NOT', label: '未授权' },
  { value: 'ALREADY', label: '已授权' },
  { value: 'INVALID', label: '授权失效' },
  { value: 'UNWANTED', label: '无需授权' }
]
const orderStatus = [
  { value: 'UNKNOWN', label: '未知' },
  { value: 'DELETED', label: '已删除', color: '' },
  { value: 'CLOSE', label: '已关闭' },
  { value: 'CANCEL', label: '已取消' },
  { value: 'UNKNOWN', label: '未知' },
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
  { value: 'COMPLETE', label: '已完成' }
]
//  NONE-未知,NO_REFUND-无退款,PART_REFUNDED-部分退款,ALL_REFUNDED-全部退款
const refundStatus = [
  { value: 'NONE', label: '未知', color: '' },
  { value: 'NO_REFUND', label: '无退款' },
  { value: 'PART_REFUNDED', label: '部分退款' },
  { value: 'ALL_REFUNDED', label: '全部退款' }
]
const businessType = [
  { value: 'GUARANTEE', label: '担保交易', color: '' },
  { value: 'GUARANTEE_CASH_ON_DELIVERY', label: '担保交易货到付款', color: '' },
  { value: 'CASH_AFTER_DELIVERY', label: '先款后货', color: '' },
  { value: 'CASH_ON_DELIVERY', label: '货到付款', color: '' },
  { value: 'DEPOSIT_AND_TAIL', label: '定金+尾款', color: '' },
  { value: 'CASH_AND_CARRY', label: '现款现货', color: '' },
  { value: 'ACCOUNT_PERIOD', label: '预收信用', color: '' },
  { value: 'ETICKET', label: '阿里新零售定金', color: '' },
  { value: 'O2O', label: 'O2O', color: '' },
  { value: 'RECEIPT', label: '小额收款', color: '' }
]
//  售后状态
const refundStatus111111 = [
  {
    value: 'WAIT_SELLER_AGREE',
    label: '买家已经申请退款，等待卖家同意',
    color: ''
  },
  {
    value: 'WAIT_BUYER_RETURN_GOODS',
    label: '卖家已经同意退款 ，等待买家退货'
  },
  {
    value: 'WAIT_SELLER_CONFIRM_GOODS',
    label: '买家已经退货，等待卖家确认收货'
  },
  { value: 'SELLER_REFUSE_BUYER', label: '卖家拒绝退款' },
  { value: 'CLOSED', label: '退款关闭' },
  { value: 'SUCCESS', label: '退款成功' },
  { value: 'FAILED', label: '退款失败' },
  { value: 'REFUNDING', label: '退款处理中' },
  { value: 'EXCHANGE_APPLY', label: '换货待处理' },
  { value: 'EXCHANGE_WAIT_OUT_GOODS', label: '待买家退货' },
  { value: 'EXCHANGE_WAIT_CONFIRM_OUT_GOODS', label: '买家已退货待收货' },
  { value: 'EXCHANGE_CLOSE', label: '换货关闭' },
  { value: 'EXCHANGE_SUCCESS', label: '换货成功' },
  { value: 'EXCHANGE_WAIT_MODIFY', label: '待买家修改' },
  { value: 'EXCHANGE_WAIT_SEND_GOODS', label: '待发出换货商品' },
  { value: 'EXCHANGE_WAIT_IN_GOODS', label: '待买家收货' },
  { value: 'EXCHANGE_WAIT_REFUND', label: '请退款' }
]
const orderSource = [
  { value: 'SYNC', label: '接口同步' },
  { value: 'MANUAL', label: '手动建单' }
]
const deliveryType = [
  { value: 'NONE', label: '未知' },
  { value: 'ONLINE', label: '在线发货' },
  { value: 'OFFLINE', label: '线下发货' },
  { value: 'DUMMY', label: '虚拟发货' },
  { value: 'JIA_ZHUANG', label: '家装发货' },
  { value: 'CUSTOMER_PICK', label: '客户自提' }
]
const flag = [
  { value: 'NONE', label: '无' },
  { value: 'RED', label: '红' },
  { value: 'YELLOW', label: '黄' },
  { value: 'GREEN', label: '绿' },
  { value: 'BLUE', label: '蓝' },
  { value: 'PURPLE', label: '紫' },
  { value: 'ORANGE', label: '橙' },
  { value: 'LIGHT_BLUE', label: '浅蓝' },
  { value: 'GREY', label: '灰' }
]
const mark2 = [
  { value: 'THIRD_WAREHOUSE', label: '平台仓订单' },
  { value: 'PART_TRANSFER', label: '系统存在部分货品' },
  { value: 'RECEIVER_MODIFIED', label: '收件人信息已修改' },
  { value: 'GIFT', label: '赠品订单' },
  { value: 'NOT_CLOSE', label: '不打烊订单' },
  { value: 'YANG', label: '样品订单' },
  { value: 'CHENG', label: '同城配送订单' },
  { value: 'YI_QING', label: '未登记疫情的订单' },
  { value: 'SHUN', label: '顺丰加价订单' },
  { value: 'YOU', label: '补贴运费红包订单' },
  { value: 'URGENT', label: '加急订单' },
  { value: 'PRESCRIPTION', label: '处方订单' },
  { value: 'EXCEPTION', label: '异常订单' },
  { value: 'SHI_YONG', label: '先试后付' },
  { value: 'ADVANCED_LOGISTICS', label: '物流服务升级' },
  { value: 'JING_PEI', label: '京配订单' },
  { value: 'SELF_DELIVERY', label: 'O2O自配送订单' },
  { value: 'JI_YUN', label: '集运订单' },
  { value: 'MING', label: '过敏包退' },
  { value: 'JIAN', label: '专业鉴定' },
  { value: 'DELAYED_SHIPMENT', label: '发货时间可延迟' },
  { value: 'KUA_JING', label: '跨境全托管发货单' },
  { value: 'ZI_TI', label: '自提订单' },
  { value: 'ZAN_TING', label: '暂停发货' },
  { value: 'PRIORITY_DELIVER', label: '优先发货' },
  { value: 'AOX', label: '翱象' },
  { value: 'SHUN_YOU', label: '顺丰包邮' },
  { value: 'PEI', label: '晚发赔' },
  { value: 'QUE', label: '订单缺货' },
  { value: 'QIC', label: '抖音质检' },
  { value: 'REISSUE', label: '补发订单' },
  { value: 'ZHI_YOU', label: '直邮活动' },
  { value: 'PLATFORM_CARRIER', label: '平台承运订单' },
  { value: 'DI', label: '指定快递' }
]

export {
  mark2,
  platform,
  type,
  status,
  refAuthStatus,
  orderStatus,
  refundStatus,
  businessType,
  orderSource,
  deliveryType,
  flag,
  refType
}
