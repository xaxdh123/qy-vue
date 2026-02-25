
const refPlatform = [
    {value: 'TB', label: '淘宝'},
    {value: 'JD', label: '京东'},
    {value: 'PDD', label: '拼多多'},
    {value: 'WPH', label: '唯品会'},
    {value: 'YZ', label: '有赞'},
    {value: 'DY', label: '抖音'},
    {value: 'KS', label: '快手'},
    {value: 'SN', label: '苏宁'},
    {value: 'ALI', label: '阿里巴巴'},
    {value: 'GM', label: '国美'},
    {value: 'MEITUAN', label: '美团'},
    {value: 'XIAOMI', label: '小米'},
    {value: 'ELE', label: '饿了么'},
    {value: 'WM', label: '微盟'},
    {value: 'HW', label: '华为'},
    {value: 'XHS', label: '小红书'},
    {value: 'WD', label: '微店'},
    {value: 'WX', label: '微信'},
]
const refType = [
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
const afterStatus = [
    { value: 'CLOSED', label: '售后关闭' },
    { value: 'CREATED', label: '申请售后' },
    { value: 'PROCESSING', label: '申请售后' },
    { value: 'CLOSED', label: '售后处理中' },
    { value: 'SUCCESS', label: '售后成功' },
]
const refundPhase = [
    { value: 'ON_SALE', label: '售中' },
    { value: 'AFTER_SALE', label: '售后' },
]
const orderStatus = [
    { value: 'UNKNOWN', label: '未知' },
    { value: 'CLOSE', label: '已关闭' },
    { value: 'CANCEL', label: '已取消' },
    { value: 'DELETED', label: '已删除' },
    { value: 'UNPAID', label: '未付款' },
    { value: 'PART_PAID', label: '部分付款' },
    { value: 'DELETED', label: '已删除' },
    { value: 'PART_SHIPPED', label: '部分发货' },
    { value: 'SHIPPED', label: '已发货' },
    { value: 'NOT_SHIPPED', label: '未发货' },
    { value: 'REJECTED', label: '已拒收' },
    { value: 'BILL_SHIPPED', label: '已寄票' },
    { value: 'BILL_COMPLETE', label: '已收票' },
    { value: 'PAUSE', label: '暂停' },
    { value: 'LOCKED', label: '锁定' },
    { value: 'COMPLETE', label: '已完成' },
]
const mafterStatus = [
    { value: 'CLOSED', label: '售后关闭' },
    { value: 'CREATED', label: '申请售后' },
    { value: 'PROCESSING', label: '售后处理中' },
    { value: 'SUCCESS', label: '售后成功' },
]
const refundStatus = [
    { value: 'WAIT_SELLER_AGREE', label: '买家已经申请退款，等待卖家同意' },
    { value: 'WAIT_BUYER_RETURN_GOODS', label: '卖家已经同意退款 ，等待买家退货' },
    { value: 'WAIT_SELLER_CONFIRM_GOODS', label: '买家已经退货，等待卖家确认收货' },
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
    { value: 'EXCHANGE_WAIT_REFUND', label: '请退款' },
]
const interceptStatus = [
    { value: 'NONE', label: '无' },
    { value: 'CLOSED', label: '售后关闭' },
    { value: 'CREATED', label: '申请售后' },
    { value: 'PROCESSING', label: '售后处理中' },
    { value: 'SUCCESS', label: '售后成功' },
]
const type = [
    { value: 'UNKOWN', label: '未知' },
    { value: 'REFUND', label: '退款' },
    { value: 'REFUND_NON_GOODS', label: '退款不退货' },
    { value: 'REFUND_GOODS', label: '退货' },
    { value: 'REISSUE_GOODS', label: '补发' },
    { value: 'REISSUE_MONEY', label: '补款' },
    { value: 'CASH_BACK', label: '返现' },
    { value: 'REPAIR', label: '维修' },
    { value: 'EXCHANGE', label: '换货' },
]
const interceptInvestor = [
    { value: 'NONE', label: '无' },
    { value: 'PLATFORM', label: '平台' },
    { value: 'SELLER', label: '商家' },
    
]
export { 
    type,
    refType,
    orderStatus,
    refPlatform,
    refundStatus,
    afterStatus,
    refundPhase,
    mafterStatus,
    interceptStatus,
    interceptInvestor
}
