export interface MarketSystemOrderSettlement {
  settlementOrderNo?: string
  systemOrderNo?: string
  /** @format int32 */
  curStatus?: number
  /** @format int32 */
  orderPayType?: number
  requestJson?: string
  payTitle?: string
  /** @format int64 */
  totalAmount?: number
  /** @format int32 */
  settlementType?: number
  /** @format date-time */
  createTime?: string
  responseJson?: string
  qrCode?: string
  callbackJson?: string
  thirdOrderNo?: string
  callbackCode?: string
  callbackMessage?: string
  /** @format date-time */
  callbackTime?: string
  receiptAmount?: string
  /**
   * 抵扣积分
   * @format int32
   */
  integralChange?: number
}

export type JsonNode = any

export interface LogisticsCalc {
  expressCode?: string
  /** @format int64 */
  weight?: number
  sellingWareCode?: string
  costDeliveryAreaRel?: LogisticsCostDeliveryAreaRel
}

export interface LogisticsCostDeliveryAreaRel {
  deliveryAddressId?: string
}

export interface BasePage {
  /** @format int32 */
  page?: number
  /** @format int32 */
  pageSize?: number
  /** 通用code */
  code?: string
  /** 通用条件如  name */
  conditions?: string
  /** 通用分类 */
  category?: string[]
  /** 通用类别 */
  type?: string
  /** 是否必选 */
  required?: string
  /** @format date-time */
  startTime?: string
  /** @format date-time */
  endTime?: string
}

export interface IntegralProduceDTO {
  /** 充值获取规则 */
  rechargeList?: MarketIntegralProduce[]
  /** 下单获取规则 */
  consumeList?: MarketIntegralProduce[]
}

/** 积分生成规则 */
export interface MarketIntegralProduce {
  /**
   * 主键
   * @format int32
   */
  id?: number
  /** 积分获取的方式 */
  integralProduceType?: string
  /**
   * 起始值
   * @format int32
   */
  startNum?: number
  /**
   * 截止值
   * @format int32
   */
  endNum?: number
  /**
   * 单位值
   * @format int32
   */
  perValue?: number
  /**
   * 起步值
   * @format int32
   */
  startValue?: number
}

export interface RObject {
  /** @format int32 */
  code?: number
  msg?: string
  data?: any
}

export interface IntegralConsumeDTO {
  /**
   * 主键
   * @format int32
   */
  id?: number
  /**
   * 抵扣积分单值
   * @format int32
   */
  integralPerDeduction?: number
  /**
   * 抵扣金额
   * @format int32
   */
  deductionAmount?: number
  /**
   * 订单金额限制
   * @format int32
   */
  orderAmountLimit?: number
  /**
   * 提现积分单值
   * @format int32
   */
  integralPerWithdrawal?: number
  /**
   * 提现金额
   * @format int32
   */
  withdrawalAmount?: number
  /**
   * 可提现的最低积分值
   * @format int32
   */
  withdrawalIntegralLimit?: number
}

export interface MarketUserRecvAddress {
  /**
   * 收货地址id
   * @format int64
   */
  recvId?: number
  /**
   * 所属用户
   * @format int64
   */
  userId?: number
  /**
   * 收货人姓名
   * @minLength 0
   * @maxLength 60
   */
  recvName: string
  /**
   * 收货人手机号
   * @minLength 0
   * @maxLength 15
   */
  recvPhone: string
  /**
   * 省市区编码信息
   * @minLength 0
   * @maxLength 30
   */
  recvAddressId: string
  /**
   * 省市区地址信息
   * @minLength 0
   * @maxLength 255
   */
  recvAddress: string
  /**
   * 街道地址
   * @minLength 0
   * @maxLength 255
   */
  recvArea: string
  /**
   * 是否默认地址 0 是 , -1 否
   * @format int32
   */
  isDefault?: number
  /**
   * 当前状态 0 启用 , -1 禁用 (前端展示)
   * @format int32
   */
  curStatus?: number
  /**
   * 分类状态 0 正常 , -1 软删除 (后端过滤)
   * @format int32
   */
  isDel?: number
  /**
   * 更新版本号(数据库同步锁)
   * @format int32
   */
  updateVersion?: number
  /**
   * 创建时间
   * @format date-time
   */
  createTime?: string
  /**
   * 更新时间
   * @format date-time
   */
  updateTime?: string
}

export interface MarketUserInfo {
  /**
   * 用户id
   * @format int64
   */
  userId?: number
  /**
   * 关联的系统用户
   * @format int64
   */
  systemUserId?: number
  systemUserName?: string
  /**
   * 用户名称
   * @minLength 0
   * @maxLength 60
   */
  userName: string
  /**
   * 用户手机号
   * @minLength 0
   * @maxLength 15
   */
  userPhone?: string
  /**
   * 密码
   * @minLength 0
   * @maxLength 100
   */
  userPassword?: string
  /**
   * 头像地址
   * @minLength 0
   * @maxLength 100
   */
  userAvatar?: string
  /**
   * 用户邮箱
   * @minLength 0
   * @maxLength 60
   */
  userEmail?: string
  /**
   * 用户简介
   * @minLength 0
   * @maxLength 255
   */
  userIntroduce?: string
  /**
   * 最后登录IP
   * @minLength 0
   * @maxLength 128
   */
  loginIp?: string
  /**
   * 最后登录时间
   * @format date-time
   */
  loginDate?: string
  /** @format int64 */
  userVisibleWares?: number
  userVisibleWareName?: string
  wxOpenId?: string
  /**
   * 用户账户余额
   * @format int32
   */
  userAmount?: number
  /**
   * 用户账户积分
   * @format int32
   */
  userIntegral?: number
  /**
   * 用户等级
   * @format int32
   */
  userLevel?: number
  /**
   * 当前状态 0 启用 , -1 禁用 (前端展示)
   * @format int32
   */
  curStatus: number
  /**
   * 分类状态 0 正常 , -1 软删除 (后端过滤)
   * @format int32
   */
  isDel?: number
  /**
   * 创建时间
   * @format date-time
   */
  createTime?: string
  /**
   * 更新时间
   * @format date-time
   */
  updateTime?: string
}

export interface RListMarketUserRecvAddress {
  /** @format int32 */
  code?: number
  msg?: string
  data?: MarketUserRecvAddress[]
}

export interface LoginInfo {
  /** @pattern ^1[3-9]\d{9}$ */
  userPhone: string
  smsCode?: string
  charCode?: string
  uuid?: string
  inviteCode?: string
}

export interface LogisticsCalcBach {
  expressCode?: string
  costDeliveryAreaRel?: LogisticsCostDeliveryAreaRel
  weightList?: LogisticsWareWeight[]
}

export interface LogisticsWareWeight {
  /** @format int64 */
  weight?: number
  sellingWareCode?: string
}

export interface ProductSellingWareQo {
  /** @format int32 */
  page?: number
  /** @format int32 */
  pageSize?: number
  /** 通用code */
  code?: string
  /** 通用条件如  name */
  conditions?: string
  /** 通用分类 */
  category?: string[]
  /** 通用类别 */
  type?: string
  /** 是否必选 */
  required?: string
  /** @format date-time */
  startTime?: string
  /** @format date-time */
  endTime?: string
  /** 时间排序 */
  timeSort?: string
  /** 销量排序 */
  sellNumSort?: string
  /** 价格排序 */
  perPriceSort?: string
  /** 商品详情 */
  sellingWareIntroduce?: string
  sellingWareTypeCode?: string
  waresList?: string
  curStatus?: string
}

export interface MarketManagePicQo {
  /** @format int32 */
  page?: number
  /** @format int32 */
  pageSize?: number
  /** 通用code */
  code?: string
  /** 通用条件如  name */
  conditions?: string
  /** 通用分类 */
  category?: string[]
  /** 通用类别 */
  type?: string
  /** 是否必选 */
  required?: string
  /** @format date-time */
  startTime?: string
  /** @format date-time */
  endTime?: string
  /** @format int64 */
  picId?: number
  picBelongType?: string
}

export interface MarketManageJump {
  /**
   * 序号
   * @format int64
   */
  jumpId?: number
  /**
   * pic id
   * @format int64
   */
  picId?: number
  /**
   * 属性值
   * @minLength 0
   * @maxLength 255
   */
  jumpAttrValue?: string
  /**
   * 跳转类型
   * @minLength 0
   * @maxLength 15
   */
  jumpType?: string
  /**
   * 跳转内容
   * @minLength 0
   * @maxLength 15
   */
  jumpContent?: string
  /**
   * 当前状态 0 启用 , -1 禁用 (前端展示)
   * @format int32
   */
  curStatus?: number
  /**
   * 排序
   * @format int32
   */
  sortNo?: number
  /**
   * 软删除
   * @format int32
   */
  isDel?: number
}

export interface MarketManagePicVo {
  /**
   * 序号
   * @format int64
   */
  picId?: number
  /**
   * 所属类型
   * @minLength 0
   * @maxLength 15
   */
  picBelongType?: string
  /**
   * 图片
   * @minLength 0
   * @maxLength 100
   */
  picUrl?: string
  /**
   * 当前状态 0 启用 , -1 禁用 (前端展示)
   * @format int32
   */
  curStatus?: number
  /**
   * 排序
   * @format int32
   */
  sortNo?: number
  /**
   * 软删除
   * @format int32
   */
  isDel?: number
  /**
   * 文本
   * @minLength 0
   * @maxLength 255
   */
  picText?: string
  jump?: MarketManageJump
}

export interface RMapStringListMarketManagePicVo {
  /** @format int32 */
  code?: number
  msg?: string
  data?: Record<string, MarketManagePicVo[]>
}

export interface MarketSystemOrderMain {
  /** 主订单号 */
  systemOrderNo?: string
  /**
   * 订单状态
   * @format int32
   */
  systemOrderStatus?: number
  /**
   * 下单用户id
   * @format int64
   */
  userId?: number
  userName?: string
  /**
   * 地址
   * @format int64
   */
  userAddressId?: number
  /**
   * 收货人姓名
   * @minLength 0
   * @maxLength 60
   */
  recvName?: string
  /**
   * 收货人手机号
   * @minLength 0
   * @maxLength 15
   */
  recvPhone?: string
  /**
   * 省市区编码信息
   * @minLength 0
   * @maxLength 30
   */
  recvAddressId: string
  /**
   * 省市区地址信息
   * @minLength 0
   * @maxLength 255
   */
  recvAddress?: string
  /** 街道地址 */
  recvArea?: string
  /**
   * 物流费用（分）
   * @format int64
   */
  logisticsCostAmount: number
  /**
   * 订单预估价格（分）
   * @format int64
   */
  orderEstimatePayAmount: number
  /**
   * 订单将付价格（分）
   * @format int64
   */
  orderAdvancePayAmount: number
  /**
   * 订单实付价格（分）
   * @format int64
   */
  orderActualPayAmount?: number
  /**
   * 订单优惠金额（分）
   * @format int64
   */
  orderDiscountAmount?: number
  /**
   * 订单使用积分
   * @format int64
   */
  orderUseIntegral?: number
  /**
   * 备注
   * @minLength 0
   * @maxLength 255
   */
  remark?: string
  /**
   * 状态 0 正常 , -1 软删除 (后端过滤)
   * @format int32
   */
  isDel?: number
  /**
   * 更新版本号(数据库同步锁)
   * @format int32
   */
  updateVersion?: number
  orderDetail?: string
  logisticsOrderNo?: string
  sellingWareImg?: string
  orderShareNo?: string
  /**
   * 执行时间
   * @format date-time
   */
  createTime?: string
}

export interface MarketAfterSaleDealExpress {
  /** @format int64 */
  expressId?: number
  systemOrderNo?: string
  /** @format int32 */
  orderAmount?: number
  /** @format date-time */
  createTime?: string
  /** @format int64 */
  createUser?: number
  /** @format int64 */
  factoryAddressId?: number
  expressNo?: string
  /** @format int32 */
  expressFee?: number
  /** @format int32 */
  repoChecked?: number
  /** @format int64 */
  dealId?: number
  factoryAddress?: JsonNode
}

export interface OrderSettlementDTO {
  /** 主订单号 */
  sysOrderNo?: string
  /** 结算单号 */
  settlementNo?: string
  /**
   * 支付渠道
   * @format int32
   */
  payChannel?: number
  /**
   * 结算单类型
   * @format int32
   */
  settlementType?: number
}

export interface MarketLogisticsOrder {
  /**
   * 物流单号
   * @minLength 0
   * @maxLength 100
   */
  logisticsOrderNo?: string
  /**
   * 主订单号
   * @minLength 0
   * @maxLength 100
   */
  systemOrderNo: string
  /**
   * 快递面单号
   * @minLength 0
   * @maxLength 100
   */
  expressOrderNo?: string
  /**
   * 快递公司编码
   * @minLength 0
   * @maxLength 30
   */
  expressCode: string
  /**
   * 快递公司名称
   * @minLength 0
   * @maxLength 60
   */
  expressName: string
  /**
   * 收货人姓名
   * @minLength 0
   * @maxLength 60
   */
  recvName?: string
  /**
   * 收货人手机号
   * @minLength 0
   * @maxLength 15
   */
  recvPhone?: string
  /**
   * 用户id
   * @format int64
   */
  userId?: number
  /**
   * 街道地址
   * @minLength 0
   * @maxLength 255
   */
  recvArea?: string
  /**
   * 省市区编码信息
   * @minLength 0
   * @maxLength 30
   */
  recvAddressId?: string
  /**
   * 省市区地址信息
   * @minLength 0
   * @maxLength 255
   */
  recvAddress?: string
  /**
   * 创建时间
   * @format date-time
   */
  createTime?: string
  /**
   * 物流包裹总数量
   * @format int32
   */
  packageNum?: number
  expressCompany?: string
}

export interface MarketSystemOrderMainDto {
  /** 主订单号 */
  systemOrderNo?: string
  /**
   * 订单状态
   * @format int32
   */
  systemOrderStatus?: number
  /**
   * 下单用户id
   * @format int64
   */
  userId?: number
  userName?: string
  /**
   * 地址
   * @format int64
   */
  userAddressId?: number
  /**
   * 收货人姓名
   * @minLength 0
   * @maxLength 60
   */
  recvName?: string
  /**
   * 收货人手机号
   * @minLength 0
   * @maxLength 15
   */
  recvPhone?: string
  /**
   * 省市区编码信息
   * @minLength 0
   * @maxLength 30
   */
  recvAddressId: string
  /**
   * 省市区地址信息
   * @minLength 0
   * @maxLength 255
   */
  recvAddress?: string
  /** 街道地址 */
  recvArea?: string
  /**
   * 物流费用（分）
   * @format int64
   */
  logisticsCostAmount: number
  /**
   * 订单预估价格（分）
   * @format int64
   */
  orderEstimatePayAmount: number
  /**
   * 订单将付价格（分）
   * @format int64
   */
  orderAdvancePayAmount: number
  /**
   * 订单实付价格（分）
   * @format int64
   */
  orderActualPayAmount?: number
  /**
   * 订单优惠金额（分）
   * @format int64
   */
  orderDiscountAmount?: number
  /**
   * 订单使用积分
   * @format int64
   */
  orderUseIntegral?: number
  /**
   * 备注
   * @minLength 0
   * @maxLength 255
   */
  remark?: string
  /**
   * 状态 0 正常 , -1 软删除 (后端过滤)
   * @format int32
   */
  isDel?: number
  /**
   * 更新版本号(数据库同步锁)
   * @format int32
   */
  updateVersion?: number
  orderDetail?: string
  logisticsOrderNo?: string
  sellingWareImg?: string
  orderShareNo?: string
  /**
   * 执行时间
   * @format date-time
   */
  createTime?: string
  orderWareList?: MarketSystemOrderWareDto[]
  logisticsOrder?: MarketLogisticsOrder
}

export interface MarketSystemOrderWareDto {
  /**
   * 子单号
   * @format int64
   */
  orderWareId?: number
  /** 主订单号 */
  systemOrderNo?: string
  /**
   * 子订单名称（上传的文件名）
   * @minLength 0
   * @maxLength 255
   */
  subOrderName: string
  /**
   * 订单文件
   * @minLength 0
   * @maxLength 255
   */
  subOrderFileUrl: string
  /**
   * 商品编码
   * @minLength 0
   * @maxLength 30
   */
  sellingWareCode: string
  /**
   * @minLength 0
   * @maxLength 255
   */
  sellingWareImage: string
  /**
   * 商品名称
   * @minLength 0
   * @maxLength 60
   */
  sellingWareName: string
  /**
   * 商品数量
   * @format int32
   */
  sellingWareNum: number
  /**
   * 商品重量（克）
   * @format int32
   */
  sellingWareWeight: number
  /**
   * 商品类型 （categroy=19）
   * @minLength 0
   * @maxLength 15
   */
  sellingWareTypeCode?: string
  /**
   * 商品定价（分）
   * @format int32
   */
  sellingWarePerPrice?: number
  /**
   * 报价单号
   * @minLength 0
   * @maxLength 30
   */
  quoteOrderNo?: string
  /**
   * 报价单金额（分）
   * @format int32
   */
  quoteOrderAmount: number
  /**
   * 报价单概要
   * @minLength 0
   * @maxLength 1200
   */
  quoteOrderSummary: string
  /**
   * 产品快照id、
   * @format int64
   */
  prodSnapId?: number
  /**
   * 商品快照id
   * @format int64
   */
  wareSnapId?: number
  /**
   * 排序
   * @format int32
   */
  sortNo: number
  /**
   * 状态 0 正常 , -1 软删除 (后端过滤)
   * @format int32
   */
  isDel?: number
  sellingWareCateName?: string
  sellingWareCateCode?: string
  /** 产品快照 */
  orderProdSnapshot: string
  /** 商品快照 */
  orderWareSnapshot: string
}

export interface MarketAfterSaleOrderDto {
  /**
   * 售后单号
   * @minLength 0
   * @maxLength 100
   */
  afterSaleOrderNo?: string
  /**
   * 用户id
   * @format int64
   */
  userId?: number
  /**
   * 售后单状态（category=5）
   * @minLength 0
   * @maxLength 15
   */
  afterSaleStatus?: string
  /**
   * 主订单号
   * @minLength 0
   * @maxLength 100
   */
  systemOrderNo?: string
  /**
   * 订单原状态
   * @format int32
   */
  systemOrderStatus?: number
  systemOrderStatusName?: string
  afterSaleStatusName?: string
  /**
   * 售后原因（category=3）
   * @minLength 0
   * @maxLength 15
   */
  afterSaleReason?: string
  afterSaleReasonName?: string
  /**
   * 售后描述
   * @minLength 0
   * @maxLength 1200
   */
  afterSaleDesc?: string
  /**
   * 备注
   * @minLength 0
   * @maxLength 255
   */
  remark?: string
  /**
   * 创建人
   * @format int64
   */
  createSysUser?: number
  createSysUserName?: string
  /**
   * 创建时间
   * @format date-time
   */
  createTime?: string
  /**
   * 更新时间
   * @format date-time
   */
  updateTime?: string
  /** @format int32 */
  isDel?: number
  userName?: string
  /** 图片链接 */
  imageList?: string[]
  /** 商品订单id */
  orderWareIdList?: number[]
}

export interface RechargeDTO {
  /**
   * 充值金额
   * @format int32
   */
  amount?: number
  /**
   * 赠送积分
   * @format int32
   */
  giveIntegral?: number
}

export interface MarketAfterSaleDealMore {
  /** @format int64 */
  moreId?: number
  systemOrderNo?: string
  /** @format int32 */
  orderAmount?: number
  /** @format int32 */
  dealAmount?: number
  /** @format date-time */
  createTime?: string
  /** @format int64 */
  createUser?: number
  moreSettlementNo?: string
  /** @format int64 */
  dealId?: number
}

export interface MarketAfterSaleOrder {
  /**
   * 售后单号
   * @minLength 0
   * @maxLength 100
   */
  afterSaleOrderNo?: string
  /**
   * 用户id
   * @format int64
   */
  userId?: number
  /**
   * 售后单状态（category=5）
   * @minLength 0
   * @maxLength 15
   */
  afterSaleStatus?: string
  /**
   * 主订单号
   * @minLength 0
   * @maxLength 100
   */
  systemOrderNo?: string
  /**
   * 订单原状态
   * @format int32
   */
  systemOrderStatus?: number
  systemOrderStatusName?: string
  afterSaleStatusName?: string
  /**
   * 售后原因（category=3）
   * @minLength 0
   * @maxLength 15
   */
  afterSaleReason?: string
  afterSaleReasonName?: string
  /**
   * 售后描述
   * @minLength 0
   * @maxLength 1200
   */
  afterSaleDesc?: string
  /**
   * 备注
   * @minLength 0
   * @maxLength 255
   */
  remark?: string
  /**
   * 创建人
   * @format int64
   */
  createSysUser?: number
  createSysUserName?: string
  /**
   * 创建时间
   * @format date-time
   */
  createTime?: string
  /**
   * 更新时间
   * @format date-time
   */
  updateTime?: string
  /** @format int32 */
  isDel?: number
  userName?: string
}

export interface EventOrder {
  systemOrderNo?: string
  orderEnum?:
    | 'USER_ORDER_CREATE'
    | 'USER_ORDER_PAY'
    | 'USER_ORDER_CANCEL'
    | 'USER_INFO_CHANGE'
    | 'USER_SALE_APPLY'
    | 'USER_WARE_RECEIVED'
    | 'PAY_OVER_TIME'
    | 'SHOP_PRODUCE_SUBMIT'
    | 'SHOP_WARE_DELIVER'
    | 'SHOP_INFO_CHANGE'
    | 'RECEIVED_OVER_TIME'
    | 'SHOP_WARE_PACKAGE'
    | 'SHOP_SALE_CREATE'
    | 'SHOP_SALE_REFUSE'
    | 'SHOP_SALE_AGREE'
    | 'SHOP_SALE_FINISH'
    | 'SYS_ORDER_FINISH'
}

export interface MarketSystemOrderQo {
  /** @format int32 */
  page?: number
  /** @format int32 */
  pageSize?: number
  /** 通用code */
  code?: string
  /** 通用条件如  name */
  conditions?: string
  /** 通用分类 */
  category?: string[]
  /** 通用类别 */
  type?: string
  /** 是否必选 */
  required?: string
  /** @format date-time */
  startTime?: string
  /** @format date-time */
  endTime?: string
  /** 主订单号 */
  systemOrderNo?: string
  orderNoList?: string[]
  userId?: string
  userName?: string
  /** 商品编码 */
  sellingWareCode?: string
  sellingWareName?: string
  orderShareNo?: string
  /** @format int32 */
  sellingWareWeight?: number
  /**
   * 订单状态
   * @format int32
   */
  systemOrderStatus?: number
  /** @format int32 */
  sellingWareTypeCode?: number
  sellingWareCate?: string[]
}

export interface OrderItem {
  column?: string
  asc?: boolean
}

export interface PageMarketSystemOrderMain {
  records?: MarketSystemOrderMain[]
  /** @format int64 */
  total?: number
  /** @format int64 */
  size?: number
  /** @format int64 */
  current?: number
  /** @deprecated */
  orders?: OrderItem[]
  /** @deprecated */
  optimizeCountSql?: boolean
  /** @deprecated */
  searchCount?: boolean
  optimizeJoinOfCountSql?: boolean
  /** @deprecated */
  countId?: string
  /**
   * @deprecated
   * @format int64
   */
  maxLimit?: number
  /** @format int64 */
  pages?: number
}

export interface RPageMarketSystemOrderMain {
  /** @format int32 */
  code?: number
  msg?: string
  data?: PageMarketSystemOrderMain
}

export interface MarketLogisticsSubOrder {
  /**
   * 物流单号
   * @minLength 0
   * @maxLength 100
   */
  logisticsOrderNo?: string
  /**
   * 快递面单号
   * @minLength 0
   * @maxLength 100
   */
  expressOrderNo?: string
  /** 主订单号 */
  systemOrderNo?: string
  /**
   * 快递公司编码
   * @minLength 0
   * @maxLength 30
   */
  expressCode?: string
  /**
   * 快递公司名称
   * @minLength 0
   * @maxLength 60
   */
  expressName?: string
  /**
   * 收货人姓名
   * @minLength 0
   * @maxLength 60
   */
  recvName?: string
  /**
   * 收货人手机号
   * @minLength 0
   * @maxLength 15
   */
  recvPhone?: string
  /**
   * 街道地址
   * @minLength 0
   * @maxLength 255
   */
  recvArea?: string
  /**
   * 省市区编码信息
   * @minLength 0
   * @maxLength 30
   */
  recvAddressId?: string
  /**
   * 省市区地址信息
   * @minLength 0
   * @maxLength 255
   */
  recvAddress?: string
  /**
   * 创建时间
   * @format date-time
   */
  createTime?: string
  sellingWareName?: string
}

export interface MarketOrderSnapProd {
  /** @format int64 */
  orderProdId?: number
  orderProdSnapshot?: string
}

export interface MarketOrderSnapQuote {
  quoteOrderNo?: string
  systemOrderNo?: string
  sellingWareCode?: string
  sellingWareName?: string
  /** @format int32 */
  sellingWareNum?: number
  /** @format int32 */
  sellingWareWeight?: number
  /** @format int32 */
  quoteOrderAmount?: number
  quoteOrderSummary?: string
  quoteOrderDetail?: string
  /** @format int64 */
  userId?: number
  /** @format date-time */
  createTime?: string
}

export interface MarketOrderSnapWare {
  /** @format int64 */
  orderWareId?: number
  orderWareSnapshot?: string
}

export interface MarketSystemOrderEvent {
  systemOrderNo?: string
  /** @format int64 */
  userId?: number
  /** @format int64 */
  systemUserId?: number
  execEvent?: string
  /** @format date-time */
  createTime?: string
  originalOrderAttr?: string
  currentOrderAttr?: string
  /** @format int32 */
  visible?: number
  infor?: string
}

export interface MarketSystemOrderMainVo {
  /** 主订单号 */
  systemOrderNo?: string
  /**
   * 订单状态
   * @format int32
   */
  systemOrderStatus?: number
  /**
   * 下单用户id
   * @format int64
   */
  userId?: number
  userName?: string
  /**
   * 地址
   * @format int64
   */
  userAddressId?: number
  /**
   * 收货人姓名
   * @minLength 0
   * @maxLength 60
   */
  recvName?: string
  /**
   * 收货人手机号
   * @minLength 0
   * @maxLength 15
   */
  recvPhone?: string
  /**
   * 省市区编码信息
   * @minLength 0
   * @maxLength 30
   */
  recvAddressId: string
  /**
   * 省市区地址信息
   * @minLength 0
   * @maxLength 255
   */
  recvAddress?: string
  /** 街道地址 */
  recvArea?: string
  /**
   * 物流费用（分）
   * @format int64
   */
  logisticsCostAmount: number
  /**
   * 订单预估价格（分）
   * @format int64
   */
  orderEstimatePayAmount: number
  /**
   * 订单将付价格（分）
   * @format int64
   */
  orderAdvancePayAmount: number
  /**
   * 订单实付价格（分）
   * @format int64
   */
  orderActualPayAmount?: number
  /**
   * 订单优惠金额（分）
   * @format int64
   */
  orderDiscountAmount?: number
  /**
   * 订单使用积分
   * @format int64
   */
  orderUseIntegral?: number
  /**
   * 备注
   * @minLength 0
   * @maxLength 255
   */
  remark?: string
  /**
   * 状态 0 正常 , -1 软删除 (后端过滤)
   * @format int32
   */
  isDel?: number
  /**
   * 更新版本号(数据库同步锁)
   * @format int32
   */
  updateVersion?: number
  orderDetail?: string
  logisticsOrderNo?: string
  sellingWareImg?: string
  orderShareNo?: string
  /**
   * 执行时间
   * @format date-time
   */
  createTime?: string
  orderWareList?: MarketSystemOrderWareVo[]
  settlement?: MarketSystemOrderSettlement
  eventList?: MarketSystemOrderEvent[]
  afterSaleList?: MarketAfterSaleOrder[]
  logisticsOrder?: MarketLogisticsOrder
  subOrderList?: MarketLogisticsSubOrder[]
  /** @format int32 */
  systemOrderStatusName?: number
  /** 订单抵扣金额(元) */
  discountPrice?: number
}

export interface MarketSystemOrderWareVo {
  /**
   * 子单号
   * @format int64
   */
  orderWareId?: number
  /** 主订单号 */
  systemOrderNo?: string
  /**
   * 子订单名称（上传的文件名）
   * @minLength 0
   * @maxLength 255
   */
  subOrderName: string
  /**
   * 订单文件
   * @minLength 0
   * @maxLength 255
   */
  subOrderFileUrl: string
  /**
   * 商品编码
   * @minLength 0
   * @maxLength 30
   */
  sellingWareCode: string
  /**
   * @minLength 0
   * @maxLength 255
   */
  sellingWareImage: string
  /**
   * 商品名称
   * @minLength 0
   * @maxLength 60
   */
  sellingWareName: string
  /**
   * 商品数量
   * @format int32
   */
  sellingWareNum: number
  /**
   * 商品重量（克）
   * @format int32
   */
  sellingWareWeight: number
  /**
   * 商品类型 （categroy=19）
   * @minLength 0
   * @maxLength 15
   */
  sellingWareTypeCode?: string
  /**
   * 商品定价（分）
   * @format int32
   */
  sellingWarePerPrice?: number
  /**
   * 报价单号
   * @minLength 0
   * @maxLength 30
   */
  quoteOrderNo?: string
  /**
   * 报价单金额（分）
   * @format int32
   */
  quoteOrderAmount: number
  /**
   * 报价单概要
   * @minLength 0
   * @maxLength 1200
   */
  quoteOrderSummary: string
  /**
   * 产品快照id、
   * @format int64
   */
  prodSnapId?: number
  /**
   * 商品快照id
   * @format int64
   */
  wareSnapId?: number
  /**
   * 排序
   * @format int32
   */
  sortNo: number
  /**
   * 状态 0 正常 , -1 软删除 (后端过滤)
   * @format int32
   */
  isDel?: number
  sellingWareCateName?: string
  sellingWareCateCode?: string
  snapProd?: MarketOrderSnapProd
  snapQuote?: MarketOrderSnapQuote
  snapWare?: MarketOrderSnapWare
}

export interface RMarketSystemOrderMainVo {
  /** @format int32 */
  code?: number
  msg?: string
  data?: MarketSystemOrderMainVo
}

export interface GlobalConfig {
  /** @format int32 */
  idConfig?: number
  /** @format int32 */
  category?: number
  globalKey?: string
  globalValue?: string
}

export interface MarketAfterSaleDealRefund {
  /** @format int64 */
  refundId?: number
  systemOrderNo?: string
  /** @format int32 */
  orderAmount?: number
  /** @format int32 */
  dealAmount?: number
  /** @format date-time */
  createTime?: string
  /** @format int64 */
  createUser?: number
  orderSettlementNo?: string
  outRefundNo?: string
  refundReason?: string
  refundReasonName?: string
  requestJson?: string
  refundStatus?: string
  responseJson?: string
  thirdRefundNo?: string
  refundFee?: string
  returnCode?: string
  returnMsg?: string
  /** @format int64 */
  dealId?: number
}

export interface MarketVisibleWaresVo {
  /**
   * id
   * @format int64
   */
  visibleId?: number
  /**
   * 创建人
   * @format int64
   */
  createUser?: number
  /**
   * 是否默认
   * @format int32
   */
  isDefault: number
  /**
   * 关联商品列表
   * @minLength 0
   * @maxLength 500
   */
  waresList: string
  /**
   * 关联商品名称列表
   * @minLength 0
   * @maxLength 500
   */
  wareNameList: string
  /**
   * 名称
   * @minLength 0
   * @maxLength 30
   */
  visibleName?: string
  /**
   * 描述
   * @minLength 0
   * @maxLength 100
   */
  visibleDesc?: string
  /**
   * 起用/禁用
   * @format int32
   */
  curStatus: number
  /**
   * 是否删除
   * @format int32
   */
  isDel: number
  /**
   * 创建时间
   * @format date-time
   */
  createTime?: string
  /**
   * 更新时间
   * @format date-time
   */
  updateTime?: string
  sellingWareList?: JsonNode
  category?: string[]
  createUserName?: string
}

export interface MarketSystemOrderWare {
  /**
   * 子单号
   * @format int64
   */
  orderWareId?: number
  /** 主订单号 */
  systemOrderNo?: string
  /**
   * 子订单名称（上传的文件名）
   * @minLength 0
   * @maxLength 255
   */
  subOrderName: string
  /**
   * 订单文件
   * @minLength 0
   * @maxLength 255
   */
  subOrderFileUrl: string
  /**
   * 商品编码
   * @minLength 0
   * @maxLength 30
   */
  sellingWareCode: string
  /**
   * @minLength 0
   * @maxLength 255
   */
  sellingWareImage: string
  /**
   * 商品名称
   * @minLength 0
   * @maxLength 60
   */
  sellingWareName: string
  /**
   * 商品数量
   * @format int32
   */
  sellingWareNum: number
  /**
   * 商品重量（克）
   * @format int32
   */
  sellingWareWeight: number
  /**
   * 商品类型 （categroy=19）
   * @minLength 0
   * @maxLength 15
   */
  sellingWareTypeCode?: string
  /**
   * 商品定价（分）
   * @format int32
   */
  sellingWarePerPrice?: number
  /**
   * 报价单号
   * @minLength 0
   * @maxLength 30
   */
  quoteOrderNo?: string
  /**
   * 报价单金额（分）
   * @format int32
   */
  quoteOrderAmount: number
  /**
   * 报价单概要
   * @minLength 0
   * @maxLength 1200
   */
  quoteOrderSummary: string
  /**
   * 产品快照id、
   * @format int64
   */
  prodSnapId?: number
  /**
   * 商品快照id
   * @format int64
   */
  wareSnapId?: number
  /**
   * 排序
   * @format int32
   */
  sortNo: number
  /**
   * 状态 0 正常 , -1 软删除 (后端过滤)
   * @format int32
   */
  isDel?: number
  sellingWareCateName?: string
  sellingWareCateCode?: string
}

export interface MarketAfterSaleDealRecord {
  /** @format int64 */
  dealId?: number
  /** @format int32 */
  dealType?: number
  dealEventReason?: string
  dealRemark?: string
  afterSaleOrderNo?: string
  /** @format int32 */
  dealStatus?: number
  /** @format date-time */
  createTime?: string
  /** @format int64 */
  createUser?: number
  /** @format int64 */
  userId?: number
  dealJson?: string
}

export interface MarketAfterSaleDealRecordVo {
  /** @format int64 */
  dealId?: number
  /** @format int32 */
  dealType?: number
  dealEventReason?: string
  dealRemark?: string
  afterSaleOrderNo?: string
  /** @format int32 */
  dealStatus?: number
  /** @format date-time */
  createTime?: string
  /** @format int64 */
  createUser?: number
  /** @format int64 */
  userId?: number
  dealJson?: string
  dealExpress?: MarketAfterSaleDealExpress
  dealMore?: MarketAfterSaleDealMore
  dealRefund?: MarketAfterSaleDealRefund
  dealEventReasonName?: string
  afterSaleStatus?: string
}

export interface IntegralTransactionDTO {
  /**
   * 提现用户id
   * @format int64
   */
  userId?: number
  /**
   * 交易记录单id
   * @format int64
   */
  amountTransactionId?: number
  /** 主订单号 */
  systemOrderNo?: string
  /**
   * 结算单类型
   * @format int32
   */
  settlementType?: number
  /** 三方订单号 */
  thirdOrderNo?: string
  /** 凭证地址 */
  thirdOrderUrl?: string
  /**
   * 记录生成时间
   * @format date-time
   */
  addTime?: string
  /** 交易金额 */
  amount?: string
  /** 交易类型 */
  transactionType?: string
  /**
   * 变更积分
   * @format int32
   */
  integralChange?: number
  /** 备注 */
  remark?: string
}

export interface MarketVisibleWaresQo {
  /** @format int32 */
  page?: number
  /** @format int32 */
  pageSize?: number
  /** 通用code */
  code?: string
  /** 通用条件如  name */
  conditions?: string
  /** 通用分类 */
  category?: string[]
  /** 通用类别 */
  type?: string
  /** 是否必选 */
  required?: string
  /** @format date-time */
  startTime?: string
  /** @format date-time */
  endTime?: string
  /** @format int64 */
  createUser?: number
  /** @format int32 */
  isDefault?: number
  waresList?: string
  visibleName?: string
  visibleDesc?: string
}

export interface MarketUserInfoQo {
  /** @format int32 */
  page?: number
  /** @format int32 */
  pageSize?: number
  /** 通用code */
  code?: string
  /** 通用条件如  name */
  conditions?: string
  /** 通用分类 */
  category?: string[]
  /** 通用类别 */
  type?: string
  /** 是否必选 */
  required?: string
  /** @format date-time */
  startTime?: string
  /** @format date-time */
  endTime?: string
  userName?: string
  userPhone?: string
  curStatus?: string
}

export interface RJsonNode {
  /** @format int32 */
  code?: number
  msg?: string
  data?: JsonNode
}

export interface MarketAfterSaleOrderQo {
  /** @format int32 */
  page?: number
  /** @format int32 */
  pageSize?: number
  /** 通用code */
  code?: string
  /** 通用条件如  name */
  conditions?: string
  /** 通用分类 */
  category?: string[]
  /** 通用类别 */
  type?: string
  /** 是否必选 */
  required?: string
  /** @format date-time */
  startTime?: string
  /** @format date-time */
  endTime?: string
  afterSaleOrderNo?: string
  saleOrderNoList?: string[]
  afterSaleStatus?: string
  systemOrderNo?: string
  afterSaleReason?: string
  userName?: string
  userId?: string
}

export interface MarketOrderQuoteQo {
  /** @format int32 */
  page?: number
  /** @format int32 */
  pageSize?: number
  /** 通用code */
  code?: string
  /** 通用条件如  name */
  conditions?: string
  /** 通用分类 */
  category?: string[]
  /** 通用类别 */
  type?: string
  /** 是否必选 */
  required?: string
  /** @format date-time */
  startTime?: string
  /** @format date-time */
  endTime?: string
  quoteOrderNo?: string
  systemOrderNo?: string
  /** 商品编码 */
  sellingWareCode?: string
  /** 商品名称 */
  sellingWareName?: string
}

export interface MarketCount {
  /**
   * 用户数
   * @format int64
   */
  userCount?: number
  /**
   * 总订单数
   * @format int64
   */
  orderCount?: number
  /** 总交易金额 */
  payAmount?: string
  /**
   * 总售后数
   * @format int64
   */
  afterSaleCount?: number
  /**
   * 今日订单
   * @format int64
   */
  todayOrder?: number
  /**
   * 昨日订单
   * @format int64
   */
  yesterdayOrder?: number
  /**
   * 本周订单
   * @format int64
   */
  sevenDaysOrder?: number
  /**
   * 本月订单
   * @format int64
   */
  monthOrder?: number
  /**
   * 待付款订单
   * @format int64
   */
  createdOrderCount?: number
  /**
   * 待生产订单
   * @format int64
   */
  producingOrderCount?: number
  /**
   * 已发货订单
   * @format int64
   */
  expressOrderCount?: number
  /**
   * 待处理售后单
   * @format int64
   */
  waitingAfterSaleOrder?: number
}

export interface RMarketCount {
  /** @format int32 */
  code?: number
  msg?: string
  data?: MarketCount
}

export interface MarketLogisticsOrderQo {
  /** @format int32 */
  page?: number
  /** @format int32 */
  pageSize?: number
  /** 通用code */
  code?: string
  /** 通用条件如  name */
  conditions?: string
  /** 通用分类 */
  category?: string[]
  /** 通用类别 */
  type?: string
  /** 是否必选 */
  required?: string
  /** @format date-time */
  startTime?: string
  /** @format date-time */
  endTime?: string
  logisticsOrderNo?: string
  systemOrderNo?: string
  expressOrderNo?: string
  expressCode?: string
}

export interface MarketLogisticsOrderVo {
  /**
   * 物流单号
   * @minLength 0
   * @maxLength 100
   */
  logisticsOrderNo?: string
  /**
   * 主订单号
   * @minLength 0
   * @maxLength 100
   */
  systemOrderNo: string
  /**
   * 快递面单号
   * @minLength 0
   * @maxLength 100
   */
  expressOrderNo?: string
  /**
   * 快递公司编码
   * @minLength 0
   * @maxLength 30
   */
  expressCode: string
  /**
   * 快递公司名称
   * @minLength 0
   * @maxLength 60
   */
  expressName: string
  /**
   * 收货人姓名
   * @minLength 0
   * @maxLength 60
   */
  recvName?: string
  /**
   * 收货人手机号
   * @minLength 0
   * @maxLength 15
   */
  recvPhone?: string
  /**
   * 用户id
   * @format int64
   */
  userId?: number
  /**
   * 街道地址
   * @minLength 0
   * @maxLength 255
   */
  recvArea?: string
  /**
   * 省市区编码信息
   * @minLength 0
   * @maxLength 30
   */
  recvAddressId?: string
  /**
   * 省市区地址信息
   * @minLength 0
   * @maxLength 255
   */
  recvAddress?: string
  /**
   * 创建时间
   * @format date-time
   */
  createTime?: string
  /**
   * 物流包裹总数量
   * @format int32
   */
  packageNum?: number
  sellingWareName?: string
  subOrderList?: MarketLogisticsSubOrder[]
  expressCompany?: string
}

export interface PageMarketLogisticsOrderVo {
  records?: MarketLogisticsOrderVo[]
  /** @format int64 */
  total?: number
  /** @format int64 */
  size?: number
  /** @format int64 */
  current?: number
  /** @deprecated */
  orders?: OrderItem[]
  /** @deprecated */
  optimizeCountSql?: boolean
  /** @deprecated */
  searchCount?: boolean
  optimizeJoinOfCountSql?: boolean
  /** @deprecated */
  countId?: string
  /**
   * @deprecated
   * @format int64
   */
  maxLimit?: number
  /** @format int64 */
  pages?: number
}

export interface RPageMarketLogisticsOrderVo {
  /** @format int32 */
  code?: number
  msg?: string
  data?: PageMarketLogisticsOrderVo
}

export interface RMarketLogisticsOrder {
  /** @format int32 */
  code?: number
  msg?: string
  data?: MarketLogisticsOrder
}

export interface PageMarketManagePicVo {
  records?: MarketManagePicVo[]
  /** @format int64 */
  total?: number
  /** @format int64 */
  size?: number
  /** @format int64 */
  current?: number
  /** @deprecated */
  orders?: OrderItem[]
  /** @deprecated */
  optimizeCountSql?: boolean
  /** @deprecated */
  searchCount?: boolean
  optimizeJoinOfCountSql?: boolean
  /** @deprecated */
  countId?: string
  /**
   * @deprecated
   * @format int64
   */
  maxLimit?: number
  /** @format int64 */
  pages?: number
}

export interface RPageMarketManagePicVo {
  /** @format int32 */
  code?: number
  msg?: string
  data?: PageMarketManagePicVo
}

export interface MarketManagePic {
  /**
   * 序号
   * @format int64
   */
  picId?: number
  /**
   * 所属类型
   * @minLength 0
   * @maxLength 15
   */
  picBelongType?: string
  /**
   * 图片
   * @minLength 0
   * @maxLength 100
   */
  picUrl?: string
  /**
   * 当前状态 0 启用 , -1 禁用 (前端展示)
   * @format int32
   */
  curStatus?: number
  /**
   * 排序
   * @format int32
   */
  sortNo?: number
  /**
   * 软删除
   * @format int32
   */
  isDel?: number
  /**
   * 文本
   * @minLength 0
   * @maxLength 255
   */
  picText?: string
}

export interface MarketUserInfoVo {
  /**
   * 用户id
   * @format int64
   */
  userId?: number
  /**
   * 关联的系统用户
   * @format int64
   */
  systemUserId?: number
  systemUserName?: string
  /**
   * 用户名称
   * @minLength 0
   * @maxLength 60
   */
  userName: string
  /**
   * 用户手机号
   * @minLength 0
   * @maxLength 15
   */
  userPhone?: string
  /**
   * 密码
   * @minLength 0
   * @maxLength 100
   */
  userPassword?: string
  /**
   * 头像地址
   * @minLength 0
   * @maxLength 100
   */
  userAvatar?: string
  /**
   * 用户邮箱
   * @minLength 0
   * @maxLength 60
   */
  userEmail?: string
  /**
   * 用户简介
   * @minLength 0
   * @maxLength 255
   */
  userIntroduce?: string
  /**
   * 最后登录IP
   * @minLength 0
   * @maxLength 128
   */
  loginIp?: string
  /**
   * 最后登录时间
   * @format date-time
   */
  loginDate?: string
  /** @format int64 */
  userVisibleWares?: number
  userVisibleWareName?: string
  wxOpenId?: string
  /**
   * 用户账户余额
   * @format int32
   */
  userAmount?: number
  /**
   * 用户账户积分
   * @format int32
   */
  userIntegral?: number
  /**
   * 用户等级
   * @format int32
   */
  userLevel?: number
  /**
   * 当前状态 0 启用 , -1 禁用 (前端展示)
   * @format int32
   */
  curStatus: number
  /**
   * 分类状态 0 正常 , -1 软删除 (后端过滤)
   * @format int32
   */
  isDel?: number
  /**
   * 创建时间
   * @format date-time
   */
  createTime?: string
  /**
   * 更新时间
   * @format date-time
   */
  updateTime?: string
  /**
   * 当天订单数
   * @format int64
   */
  orderTodayCount?: number
  /**
   * 待付款
   * @format int64
   */
  toBePaidCount?: number
  /**
   * 待生产
   * @format int64
   */
  toBeProducedCount?: number
  /**
   * 生产中
   * @format int64
   */
  inProductionCount?: number
  /**
   * 已发货
   * @format int64
   */
  shippedCount?: number
  marketRole?: JsonNode
  marketStrategy?: JsonNode
}

export interface RMarketUserInfoVo {
  /** @format int32 */
  code?: number
  msg?: string
  data?: MarketUserInfoVo
}

export interface RMapStringObject {
  /** @format int32 */
  code?: number
  msg?: string
  data?: Record<string, any>
}

export interface RListGlobalConfig {
  /** @format int32 */
  code?: number
  msg?: string
  data?: GlobalConfig[]
}
