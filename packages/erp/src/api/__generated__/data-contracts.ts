export type MonoResponseEntityByte = any

export interface ErpTOrderAudit {
  /** @format int64 */
  id?: number
  serviceProviderNo?: string
  serviceProvider?: string
  keyword?: string
  wechatAccount?: string
  /** @format int64 */
  commission?: number
  /** @format int64 */
  refundAmount?: number
  gift?: string
  /** @format int64 */
  giftNum?: number
  /** @format int32 */
  auditStatus?: number
  auditRemark?: string
  auditor?: string
  /** @format date-time */
  auditTime?: string
  createUser?: string
  /** @format date-time */
  createTime?: string
  platformSpuCode?: string
  relatedOrderNo?: string
  auditorName?: string
  torderNo?: string
  createUserName?: string
}

export interface RObject {
  /** @format int32 */
  code?: number
  msg?: string
  data?: any
  success?: boolean
}

export interface ErpDeliveryTracking {
  /** @format int64 */
  id?: number
  /** 物流单号 */
  trackingNo?: string
  /** 母单号(子单必填) */
  parentTrackingNo?: string
  /**
   * 单号类型(0母单,1子单,2普通单)
   * @format int32
   */
  trackingType?: number
  /**
   * 状态(0待发货,1已发货,2运输中,3已签收,4异常,5已回收)
   * @format int32
   */
  trackingStatus?: number
  /** 物流面单图片地址 */
  trackingImg?: string
  /**
   * 重量(kg)
   * @format int32
   */
  weight?: number
  /**
   * 体积(m³)
   * @format int32
   */
  volume?: number
  /** 省 */
  province?: string
  /** 市 */
  city?: string
  /** 区县 */
  district?: string
  /** 街道名称 */
  town?: string
  /** 详细地址 */
  detail?: string
  /** 手机 */
  mobile?: string
  /** 电话 */
  phone?: string
  /** 收件人姓名 */
  receiverName?: string
  /** 快递公司编码 */
  expressCode?: string
  /** 快递公司名称 */
  expressName?: string
  /** 回收失败原因 */
  recycleReason?: string
  /** 备注 */
  remark?: string
  /**
   * 更新时间
   * @format date-time
   */
  updateTime?: string
  /** 更新人 */
  updateId?: string
  /** 创建人 */
  createId?: string
  posCode?: string
  /**
   * 创建时间
   * @format date-time
   */
  createTime?: string
  /** 自定义编码 */
  outerCode?: string
  templateUrl?: string
  platForm?: string
  /**
   * 出库原因
   * @maxLength 200
   */
  outReason?: string
  updateUseName?: string
  createUseName?: string
}

export interface ErpTOrderAuditQo {
  /** @format int64 */
  id?: number
  serviceProviderNo?: string
  serviceProvider?: string
  keyword?: string
  wechatAccount?: string
  /** @format int64 */
  commission?: number
  /** @format int64 */
  refundAmount?: number
  gift?: string
  /** @format int64 */
  giftNum?: number
  /** @format int32 */
  auditStatus?: number
  auditRemark?: string
  auditor?: string
  /** @format date-time */
  auditTime?: string
  createUser?: string
  /** @format date-time */
  createTime?: string
  platformSpuCode?: string
  relatedOrderNo?: string
  /** @format int32 */
  page?: number
  /** @format int32 */
  pageSize?: number
  /** @format date-time */
  createStartTime?: string
  /** @format date-time */
  createEndTime?: string
  /** @format date-time */
  auditStartTime?: string
  /** @format date-time */
  auditEndTime?: string
  auditorName?: string
  torderNo?: string
  createUserName?: string
}

export interface RErpTOrderAudit {
  /** @format int32 */
  code?: number
  msg?: string
  data?: ErpTOrderAudit
  success?: boolean
}

export interface ErpDesignStrategyLimit {
  /**
   * 主键
   * @format int64
   */
  strategyLimitId?: number
  /** 分配策略条件限制名 */
  strategyLimitName?: string
  /**
   * 分配策略的限制类型
   * @format int32
   */
  strategyLimitType?: number
  /** 产品选中列表 */
  productList?: string
  /**
   * 起始金额(分)
   * @format int32
   * @min 0
   * @max 999999999
   */
  startPrice?: number
  /**
   * 结束金额(分)
   * @format int32
   * @min 0
   * @max 999999999
   */
  endPrice?: number
  /** 稿件类型列表 */
  fileTypeList?: string
  /**
   * 当前状态 0 启用, -1 禁用
   * @format int32
   */
  curStatus?: number
  /**
   * 排序
   * @format int32
   */
  sortNo?: number
  /**
   * 是否删除
   * @format int32
   */
  isDel?: number
  /**
   * 更新版本号(数据库同步锁)
   * @format int32
   */
  updateVersion?: number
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
  productCodes?: string[]
  /** @format date-time */
  createStartTime?: string
  /** @format date-time */
  createEndTime?: string
  isDel?: string
  codes?: string[]
}

export interface ErpShopDto {
  /**
   * id
   * @format int64
   */
  id?: number
  /**
   * 店铺编码
   * @minLength 0
   * @maxLength 255
   */
  shopCode?: string
  /**
   * 店铺名称
   * @minLength 0
   * @maxLength 255
   */
  shopName?: string
  /**
   * 店铺类型
   * @minLength 0
   * @maxLength 255
   */
  type?: string
  /**
   * 授权状态
   * @minLength 0
   * @maxLength 255
   */
  alipayAuthStatus?: string
  /**
   * 售后单下载类型
   * @minLength 0
   * @maxLength 255
   */
  afterOrderDownloadType?: string
  /**
   * 平台名称
   * @minLength 0
   * @maxLength 255
   */
  platform?: string
  /**
   * 子平台名称
   * @minLength 0
   * @maxLength 255
   */
  platformType?: string
  /**
   * 联系人
   * @minLength 0
   * @maxLength 255
   */
  contacts?: string
  /**
   * 联系电话
   * @minLength 0
   * @maxLength 255
   */
  mobile?: string
  /**
   * 平台账号
   * @minLength 0
   * @maxLength 255
   */
  refUserNick?: string
  /**
   * 创建人
   * @minLength 0
   * @maxLength 255
   */
  createByName?: string
  /**
   * 创建时间
   * @format date-time
   */
  createTime?: string
  /**
   * 店铺到期时间
   * @format date-time
   */
  expireDate?: string
  /**
   * 归属商家
   * @minLength 0
   * @maxLength 255
   */
  merchName?: string
  /**
   * 店铺佣金系数
   * @format int64
   */
  shopRatio?: number
  /**
   * 三方id
   * @format int64
   */
  thirdStoreId?: number
  /**
   * 店长id
   * @format int64
   */
  storeManager?: number
  storeManagerName?: string
  userId?: number[]
}

export interface ErpShopEmployeeExpireRel {
  /** @format int64 */
  id?: number
  /** @format int64 */
  shopId?: number
  employeeId?: string
  /** @format date-time */
  expireTime?: string
  /** @format date-time */
  createTime?: string
}

export interface ErpUserShop {
  /** @format int64 */
  userId?: number
  /** @format int64 */
  shopId?: number
  userName?: string
}

export interface RListErpUserShop {
  /** @format int32 */
  code?: number
  msg?: string
  data?: ErpUserShop[]
  success?: boolean
}

export interface ErpShopOrderCountDTO {
  /** 统计类型（年/月） */
  countType?: string
  /** 店铺编码 */
  shopCode?: string
  /**
   * 统计时间
   * @format date-time
   */
  countDate?: string
}

export interface ErpShopQo {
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
  /** 店铺类型 */
  type?: string
  /** 是否必选 */
  required?: string
  productCodes?: string[]
  /** @format date-time */
  createStartTime?: string
  /** @format date-time */
  createEndTime?: string
  isDel?: string
  codes?: string[]
  /** @format int32 */
  id?: number
  /** 店铺编码 */
  shopCode?: string
  /** 店铺名称 */
  shopName?: string
  /** 授权状态 */
  alipayAuthStatus?: string
  /** 售后单下载类型 */
  afterOrderDownloadType?: string
  /** 平台名称 */
  platform?: string
  /**
   * 三方id
   * @format int64
   */
  thirdStoreId?: number
  merchName?: string
}

export interface ErpShop {
  /**
   * id
   * @format int64
   */
  id?: number
  /**
   * 店铺编码
   * @minLength 0
   * @maxLength 255
   */
  shopCode?: string
  /**
   * 店铺名称
   * @minLength 0
   * @maxLength 255
   */
  shopName?: string
  /**
   * 店铺类型
   * @minLength 0
   * @maxLength 255
   */
  type?: string
  /**
   * 授权状态
   * @minLength 0
   * @maxLength 255
   */
  alipayAuthStatus?: string
  /**
   * 售后单下载类型
   * @minLength 0
   * @maxLength 255
   */
  afterOrderDownloadType?: string
  /**
   * 平台名称
   * @minLength 0
   * @maxLength 255
   */
  platform?: string
  /**
   * 子平台名称
   * @minLength 0
   * @maxLength 255
   */
  platformType?: string
  /**
   * 联系人
   * @minLength 0
   * @maxLength 255
   */
  contacts?: string
  /**
   * 联系电话
   * @minLength 0
   * @maxLength 255
   */
  mobile?: string
  /**
   * 平台账号
   * @minLength 0
   * @maxLength 255
   */
  refUserNick?: string
  /**
   * 创建人
   * @minLength 0
   * @maxLength 255
   */
  createByName?: string
  /**
   * 创建时间
   * @format date-time
   */
  createTime?: string
  /**
   * 店铺到期时间
   * @format date-time
   */
  expireDate?: string
  /**
   * 归属商家
   * @minLength 0
   * @maxLength 255
   */
  merchName?: string
  /**
   * 店铺佣金系数
   * @format int64
   */
  shopRatio?: number
  /**
   * 三方id
   * @format int64
   */
  thirdStoreId?: number
  /**
   * 店长id
   * @format int64
   */
  storeManager?: number
  storeManagerName?: string
}

export interface OrderItem {
  column?: string
  asc?: boolean
}

export interface PageErpShop {
  records?: ErpShop[]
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

export interface RPageErpShop {
  /** @format int32 */
  code?: number
  msg?: string
  data?: PageErpShop
  success?: boolean
}

export interface ErpShopVo {
  /**
   * id
   * @format int64
   */
  id?: number
  /**
   * 店铺编码
   * @minLength 0
   * @maxLength 255
   */
  shopCode?: string
  /**
   * 店铺名称
   * @minLength 0
   * @maxLength 255
   */
  shopName?: string
  /**
   * 店铺类型
   * @minLength 0
   * @maxLength 255
   */
  type?: string
  /**
   * 授权状态
   * @minLength 0
   * @maxLength 255
   */
  alipayAuthStatus?: string
  /**
   * 售后单下载类型
   * @minLength 0
   * @maxLength 255
   */
  afterOrderDownloadType?: string
  /**
   * 平台名称
   * @minLength 0
   * @maxLength 255
   */
  platform?: string
  /**
   * 子平台名称
   * @minLength 0
   * @maxLength 255
   */
  platformType?: string
  /**
   * 联系人
   * @minLength 0
   * @maxLength 255
   */
  contacts?: string
  /**
   * 联系电话
   * @minLength 0
   * @maxLength 255
   */
  mobile?: string
  /**
   * 平台账号
   * @minLength 0
   * @maxLength 255
   */
  refUserNick?: string
  /**
   * 创建人
   * @minLength 0
   * @maxLength 255
   */
  createByName?: string
  /**
   * 创建时间
   * @format date-time
   */
  createTime?: string
  /**
   * 店铺到期时间
   * @format date-time
   */
  expireDate?: string
  /**
   * 归属商家
   * @minLength 0
   * @maxLength 255
   */
  merchName?: string
  /**
   * 店铺佣金系数
   * @format int64
   */
  shopRatio?: number
  /**
   * 三方id
   * @format int64
   */
  thirdStoreId?: number
  /**
   * 店长id
   * @format int64
   */
  storeManager?: number
  storeManagerName?: string
  userShopList?: ErpUserShop[]
  formula?: Record<string, any>
}

export interface RErpShopVo {
  /** @format int32 */
  code?: number
  msg?: string
  data?: ErpShopVo
  success?: boolean
}

export interface ErpSd2000MatchCraft {
  /** @format int64 */
  matchId?: number
  matchSdCraftName?: string
  matchDiansanCraftName?: string
  /** @format int64 */
  matchDiansanCraftId?: number
  matchSdStandValue?: string
  /** @format int32 */
  matchExtraAttrType?: number
  matchSdAttrCode?: string
  matchSdAttrValueCode?: string
  /** @format int32 */
  sortNo?: number
}

export interface ErpSd2000MatchCraftOwn {
  /** @format int64 */
  matchId?: number
  matchSd2000CraftName?: string
  /** @format int32 */
  matchExtraAttrType?: number
  matchOwnCraftCode?: string
  matchOwnCraftName?: string
  matchSd2000StandValue?: string
  matchSd2000AttrCode?: string
  matchSd2000AttrValueCode?: string
  matchOwnAttrCode?: string
  matchOwnAttrValueCode?: string
  /** @format int32 */
  sortNo?: number
}

export interface ErpSd2000MatchSku {
  /** @format int64 */
  matchId?: number
  matchProductSkuName?: string
  /** @format int64 */
  matchDiansanSkuId?: number
  matchDiansanSkuName?: string
  /** @format int32 */
  sortNo?: number
}

export interface ErpSd2000MatchSkuOwn {
  /** @format int64 */
  matchId?: number
  matchSd2000SkuName?: string
  matchOwnSkuCode?: string
  matchOwnSkuName?: string
  /** @format int32 */
  sortNo?: number
}

export interface ErpSdMatchMainOwnVo {
  /** @format int64 */
  matchId?: number
  matchSdCode?: string
  matchSdName?: string
  matchProductCode?: string
  /** @format int32 */
  isDel?: number
  /** @format date-time */
  createTime?: string
  matchLengthAttrCode?: string
  matchWidthAttrCode?: string
  matchKindAttrCode?: string
  matchCountAttrCode?: string
  matchCraftList?: ErpSd2000MatchCraftOwn[]
  matchSkuList?: ErpSd2000MatchSkuOwn[]
}

export interface ErpSdMatchMainVo {
  /** @format int64 */
  matchId?: number
  matchSdCode?: string
  matchSdName?: string
  matchDiansanCategoryIds?: string
  productUiPropertys?: string
  papers?: string
  crafts?: string
  sizes?: string
  hierarchyPropertyItems?: string
  remark?: string
  /** @format int32 */
  sortNo?: number
  /** @format int32 */
  curStatus?: number
  /** @format int32 */
  isDel?: number
  /** @format int32 */
  updateVersion?: number
  /** @format date-time */
  createTime?: string
  mainOwnVo?: ErpSdMatchMainOwnVo
  matchCraftList?: ErpSd2000MatchCraft[]
  matchSkuList?: ErpSd2000MatchSku[]
}

export type JsonNode = any

export interface FinishedProduct {
  category?: string
  /** 长边咬口 */
  cutLongLayer?: string
  /** 短边咬口 */
  cutShortLayer?: string
  /** 默认出血 */
  cutSpace?: string
  prod_code?: string
  prod_name?: string
  prod_type?: string
  display_image?: string
  tiny_logo?: string
  own_attr?: SelectAttr[]
  mate_attr?: SelectAttr[]
  craft_attr?: SelectAttr[]
  widget_list?: FinishedProduct[]
  __model?: Record<string, any>
}

export interface SelectAttr {
  attr_code?: string
  attr_name?: string
  attr_type?: string
  attr_value?: string
  /** @format int32 */
  attr_is_multi?: number
  /** 属性单位 */
  attr_unit?: string
  select_item_list?: SelectItem[]
  select_attr_list?: SelectAttr[]
  select_sku_list?: SelectSku[]
  select_craft_list?: SelectCraft[]
  select_product_list?: FinishedProduct[]
}

export interface SelectCraft {
  remark?: string
  effect_craft_code?: string
  effect_craft_name?: string
  /** @format int32 */
  craft_required?: number
  required_attr?: SelectAttr[]
  own_attr?: SelectAttr[]
  mate_attr?: SelectAttr[]
}

export interface SelectItem {
  attr_limit_display_value?: string
  attr_limit_develop_value?: string
}

export interface SelectSku {
  origin_material_sku_code?: string
  material_sku_name?: string
  material_spu_code?: string
  material_spu_name?: string
}

export interface ErpSdMatchMainQo {
  /** @format int64 */
  matchId?: number
  matchSdCode?: string
  matchSdName?: string
  matchDiansanCategoryIds?: string
  productUiPropertys?: string
  papers?: string
  crafts?: string
  sizes?: string
  hierarchyPropertyItems?: string
  remark?: string
  /** @format int32 */
  sortNo?: number
  /** @format int32 */
  curStatus?: number
  /** @format int32 */
  isDel?: number
  /** @format int32 */
  updateVersion?: number
  /** @format date-time */
  createTime?: string
  /** @format int32 */
  page?: number
  /** @format int32 */
  pageSize?: number
  /** @format date-time */
  createStartTime?: string
  /** @format date-time */
  createEndTime?: string
}

export interface ErpSd2000MatchMain {
  /** @format int64 */
  matchId?: number
  matchSdCode?: string
  matchSdName?: string
  matchDiansanCategoryIds?: string
  productUiPropertys?: string
  papers?: string
  crafts?: string
  sizes?: string
  hierarchyPropertyItems?: string
  remark?: string
  /** @format int32 */
  sortNo?: number
  /** @format int32 */
  curStatus?: number
  /** @format int32 */
  isDel?: number
  /** @format int32 */
  updateVersion?: number
  /** @format date-time */
  createTime?: string
}

/** 策略执行步骤表 */
export interface ErpS3StrategyStep {
  /**
   * 主键ID
   * @format int64
   */
  id?: number
  /**
   * 执行顺序（数值越小优先执行）
   * @format int32
   */
  stepNo?: number
  /** 步骤处理器编码（如 CHECK_STOCK、VERIFY_ORDER） */
  stepCode?: string
  /** 步骤名称/说明 */
  stepName?: string
  /**
   * 是否启用（1=启用，0=禁用）
   * @format int32
   */
  enabled?: number
  /**
   * 创建时间
   * @format date-time
   */
  createdTime?: string
  /** 执行方式(0:手动,1:自动) */
  executionMethod?: string
}

export interface ErpS3StrategyMappingVo {
  /**
   * 主键ID
   * @format int64
   */
  id?: number
  /**
   * 规则命中的标志码ID
   * @format int64
   */
  flagRuleId?: number
  /** 策略编码（执行类名或策略标识） */
  strategyCode?: string
  /** 策略名称 */
  strategyName?: string
  stepList?: ErpS3StrategyStep[]
  stepNameList?: string
  /** 策略说明 */
  description?: string
  /**
   * 是否启用（1=启用，0=禁用）
   * @format int32
   */
  enabled?: number
  /**
   * 是否删除（1=启用，0=禁用）
   * @format int32
   */
  isDel?: number
  flagRuleName?: string
  /** @format date-time */
  createTime?: string
  createUser?: string
  stepIdList?: number[]
  createUserName?: string
}

/** 订单标志规则条件实体 */
export interface ErpS3FlagRuleCondition {
  /**
   * 主键ID
   * @format int64
   */
  id?: number
  /**
   * 关联的规则ID
   * @format int64
   */
  ruleId?: number
  /** 字段名称，例如：sku、shop_code、order_time */
  fieldName?: string
  /** 字段 */
  field?: string
  /** 操作符，例如：=, !=, >, <, IN, LIKE */
  operator?: string
  /** 条件值（可存字符串、范围、正则、JSON等） */
  value?: string
  /**
   * 逻辑分组（保留扩展）
   * @format int32
   */
  logicGroup?: number
  /**
   * 创建时间
   * @format date-time
   */
  createdTime?: string
  /** 关联表 */
  relationTable?: string
  matchValue?: string
}

export interface ErpS3FlagRuleVo {
  /**
   * 主键ID
   * @format int64
   */
  id?: number
  /** 规则名称 */
  ruleName?: string
  /** 规则类型（1=订单标志，2=订单属性） */
  ruleType?: string
  /** 命中的标志码 */
  flagCode?: string
  /**
   * 优先级（数值越小优先级越高）
   * @format int32
   */
  priority?: number
  /**
   * 是否启用（1=启用，0=禁用）
   * @format int32
   */
  enabled?: number
  /**
   * 创建时间
   * @format date-time
   */
  createdTime?: string
  /**
   * 创建人ID
   * @format int64
   */
  createUser?: number
  /** 备注 */
  remark?: string
  /**
   * 是否已删除（0=正常，-1=已删除）
   * @format int32
   */
  isDel?: number
  /**
   * 订单超时时间（单位：分钟）
   * @format int64
   */
  timeOut?: number
  conditionList?: ErpS3FlagRuleCondition[]
  /** 策略映射配置表（flagRuleId 对应的策略处理类） */
  mapping?: ErpS3StrategyMapping
}

/** 策略映射配置表（flagRuleId 对应的策略处理类） */
export interface ErpS3StrategyMapping {
  /**
   * 主键ID
   * @format int64
   */
  id?: number
  /**
   * 规则命中的标志码ID
   * @format int64
   */
  flagRuleId?: number
  /** 策略编码（执行类名或策略标识） */
  strategyCode?: string
  /** 策略名称 */
  strategyName?: string
  stepList?: ErpS3StrategyStep[]
  stepNameList?: string
  /** 策略说明 */
  description?: string
  /**
   * 是否启用（1=启用，0=禁用）
   * @format int32
   */
  enabled?: number
  /**
   * 是否删除（1=启用，0=禁用）
   * @format int32
   */
  isDel?: number
  flagRuleName?: string
  /** @format date-time */
  createTime?: string
  createUser?: string
  createUserName?: string
}

export interface ErpS3ProductMatch {
  /** @format int64 */
  id?: number
  productCode?: string
  refSpuId?: string
  refSkuId?: string
  createId?: string
  /** @format date-time */
  createTime?: string
  createName?: string
}

export interface ErpS3ProductMatchQo {
  posCode?: string
  outerIds?: string
  /** @format int32 */
  pageNo?: number
  /** @format int32 */
  page?: number
  /** @format int32 */
  pageSize?: number
  refSpuIds?: string
  refSkuIds?: string
  productCode?: string
}

export interface ErpS3StrategyStepQo {
  /**
   * 主键ID
   * @format int64
   */
  id?: number
  /**
   * 执行顺序（数值越小优先执行）
   * @format int32
   */
  stepNo?: number
  /** 步骤处理器编码（如 CHECK_STOCK、VERIFY_ORDER） */
  stepCode?: string
  /** 步骤名称/说明 */
  stepName?: string
  /**
   * 是否启用（1=启用，0=禁用）
   * @format int32
   */
  enabled?: number
  /**
   * 创建时间
   * @format date-time
   */
  createdTime?: string
  /** 执行方式(0:手动,1:自动) */
  executionMethod?: string
  /** @format int32 */
  page?: number
  /** @format int32 */
  pageSize?: number
  /** @format date-time */
  createStartTime?: string
  /** @format date-time */
  createEndTime?: string
}

export interface ErpS3RefundOrderQo {
  /**
   * 主键ID
   * @format int64
   */
  id?: number
  /**
   * 订单总金额（单位：分）
   * @format int64
   */
  totalFee?: number
  /** 物流包裹拦截状态 */
  interceptStatus?: string
  /** 物流包裹拦截出资者 */
  interceptInvestor?: string
  /** 店铺编码 */
  posCode?: string
  /** 平台类型（如：TB-淘宝，JD-京东等） */
  refPlatform?: string
  /** 子平台类型（如：TMALL-天猫、DY-抖音小店等） */
  refType?: string
  /** 平台商家昵称 */
  openSellerNick?: string
  /** 平台买家昵称 */
  openBuyerNick?: string
  /** 平台售后单号 */
  refAid?: string
  /** 平台订单号 */
  refOid?: string
  /** 售后类型（如：REFUND） */
  type?: string
  /** 订单状态（如：COMPLETE） */
  orderStatus?: string
  /** 售后阶段（如：ON_SALE） */
  refundPhase?: string
  /**
   * 退款金额（单位：分）
   * @format int64
   */
  refundFee?: number
  /** 物流公司 */
  logisticsCompany?: string
  /** 物流单号 */
  logisticsOrderNo?: string
  /**
   * 创建时间（时间戳，毫秒）
   * @format date-time
   */
  createTime?: string
  /**
   * 修改时间（时间戳，毫秒）
   * @format date-time
   */
  updateTime?: string
  /**
   * 平台退款申请时间（时间戳，毫秒）
   * @format date-time
   */
  refundCreateTime?: string
  /**
   * 平台退款更新时间（时间戳，毫秒）
   * @format date-time
   */
  refundUpdateTime?: string
  /** 售后原因 */
  reason?: string
  /** 退款说明 */
  description?: string
  /** 售后状态（如：REFUNDING、SUCCESS等） */
  afterStatus?: string
  /** 平台售后状态编码 */
  statusCode?: string
  /** 平台售后状态描述 */
  statusName?: string
  /**
   * 退款成功时间（时间戳，毫秒）
   * @format date-time
   */
  refundTime?: string
  /** @format int32 */
  page?: number
  /** @format int32 */
  pageSize?: number
  /** @format date-time */
  createStartTime?: string
  /** @format date-time */
  createEndTime?: string
  rdesc?: string
}

/** ERP S3 售后退款主单实体 */
export interface ErpS3RefundOrder {
  /**
   * 主键ID
   * @format int64
   */
  id?: number
  /**
   * 订单总金额（单位：分）
   * @format int64
   */
  totalFee?: number
  /** 物流包裹拦截状态 */
  interceptStatus?: string
  /** 物流包裹拦截出资者 */
  interceptInvestor?: string
  /** 店铺编码 */
  posCode?: string
  /** 平台类型（如：TB-淘宝，JD-京东等） */
  refPlatform?: string
  /** 子平台类型（如：TMALL-天猫、DY-抖音小店等） */
  refType?: string
  /** 平台商家昵称 */
  openSellerNick?: string
  /** 平台买家昵称 */
  openBuyerNick?: string
  /** 平台售后单号 */
  refAid?: string
  /** 平台订单号 */
  refOid?: string
  /** 售后类型（如：REFUND） */
  type?: string
  /** 订单状态（如：COMPLETE） */
  orderStatus?: string
  /** 售后阶段（如：ON_SALE） */
  refundPhase?: string
  /**
   * 退款金额（单位：分）
   * @format int64
   */
  refundFee?: number
  /** 物流公司 */
  logisticsCompany?: string
  /** 物流单号 */
  logisticsOrderNo?: string
  /**
   * 创建时间（时间戳，毫秒）
   * @format date-time
   */
  createTime?: string
  /**
   * 修改时间（时间戳，毫秒）
   * @format date-time
   */
  updateTime?: string
  /**
   * 平台退款申请时间（时间戳，毫秒）
   * @format date-time
   */
  refundCreateTime?: string
  /**
   * 平台退款更新时间（时间戳，毫秒）
   * @format date-time
   */
  refundUpdateTime?: string
  /** 售后原因 */
  reason?: string
  /** 退款说明 */
  description?: string
  /** 售后状态（如：REFUNDING、SUCCESS等） */
  afterStatus?: string
  /** 平台售后状态编码 */
  statusCode?: string
  /** 平台售后状态描述 */
  statusName?: string
  /**
   * 退款成功时间（时间戳，毫秒）
   * @format date-time
   */
  refundTime?: string
  rdesc?: string
}

export interface ErpS3PushOrderQo {
  /**
   * 主键ID
   * @format int64
   */
  id?: number
  /** 订单ID */
  refOid?: string
  /** 店铺编码 */
  posCode?: string
  /** 店铺名称 */
  posName?: string
  /** 平台类型（如 TB、JD、PDD 等） */
  refType?: string
  /**
   * 应收金额
   * @format int64
   */
  totalFee?: number
  /**
   * 实付金额
   * @format int64
   */
  payment?: number
  /**
   * 实收金额
   * @format int64
   */
  receivedPayment?: number
  /**
   * 原价合计
   * @format int64
   */
  totalPrice?: number
  /**
   * 售价合计
   * @format int64
   */
  totalSellPrice?: number
  /**
   * 快递费用
   * @format int64
   */
  postFee?: number
  /**
   * 服务费
   * @format int64
   */
  serviceFee?: number
  /**
   * 优惠金额
   * @format int64
   */
  discountFee?: number
  /**
   * 下单时间（时间戳）
   * @format date-time
   */
  orderTime?: string
  /**
   * 修改时间（时间戳）
   * @format date-time
   */
  modifyTime?: string
  /**
   * 支付时间（时间戳）
   * @format date-time
   */
  payTime?: string
  /**
   * 发货时间（时间戳）
   * @format date-time
   */
  shippingTime?: string
  /**
   * 完成时间（时间戳）
   * @format date-time
   */
  finishTime?: string
  /**
   * 创建时间（时间戳）
   * @format date-time
   */
  createTime?: string
  /**
   * 预计发货时间（时间戳）
   * @format date-time
   */
  deliveryTime?: string
  /**
   * 最晚发货时间（时间戳）
   * @format date-time
   */
  latestDeliveryTime?: string
  /** 收件人国家 */
  receiverCountry?: string
  /** 收件人省 */
  receiverState?: string
  /** 收件人市 */
  receiverCity?: string
  /** 收件人区/县 */
  receiverDistrict?: string
  /** 镇 */
  receiverTown?: string
  /** 收件人手机号码 */
  receiverMobile?: string
  /** 收件人电话 */
  receiverPhone?: string
  /** 收件人名称 */
  receiverName?: string
  /** 收件人详细地址 */
  receiverAddress?: string
  /** 收件人ID */
  receiverId?: string
  /** 订单状态（如 SHIPPED、COMPLETE 等） */
  orderStatus?: string
  /** 订单类型（如 SALE、O2O、STORE 等） */
  type?: string
  /** 售后状态（如 NO_REFUND） */
  refundStatus?: string
  /** 订单旗帜（如 RED、GREEN） */
  flag?: string
  /** 卖家备注 */
  sellerMemo?: string
  /** 买家备注 */
  buyerMemo?: string
  /** 卖家昵称 */
  openSellerNick?: string
  /** 买家昵称 */
  openBuyerNick?: string
  /** 平台买家ID */
  openBuyerId?: string
  /** 物流公司编码 */
  logisticsPartnerCode?: string
  /** 物流单号 */
  logisticsOrderNo?: string
  /** 平台仓库编码 */
  refWhsCode?: string
  /** 交易类型（如 GUARANTEE） */
  businessType?: string
  /** 订单来源（如 SYNC、MANUAL） */
  orderSource?: string
  /** 发货方式（如 ONLINE、OFFLINE） */
  deliveryType?: string
  /** 集运类型（如 新疆） */
  consolidateType?: string
  /**
   * 平台服务费
   * @format int64
   */
  platServiceFee?: number
  /** 扩展属性 */
  props?: string
  /** 订单标记 */
  mark2?: string
  /** 关联订单 */
  relatedOrder?: string
  /** 标志或旗帜 */
  markFlag?: string
  /** @format int32 */
  page?: number
  /** @format int32 */
  pageSize?: number
  /** @format date-time */
  createStartTime?: string
  /** @format date-time */
  createEndTime?: string
  outerIdList?: string[]
  statusList?: string[]
  typesettingNo?: string
  posCodeList?: string[]
  /** @format int32 */
  isRecord?: number
}

/** S3推送订单实体 */
export interface ErpS3PushOrder {
  /**
   * 主键ID
   * @format int64
   */
  id?: number
  /** 订单ID */
  refOid?: string
  /** 店铺编码 */
  posCode?: string
  /** 店铺名称 */
  posName?: string
  /** 平台类型（如 TB、JD、PDD 等） */
  refType?: string
  /**
   * 应收金额
   * @format int64
   */
  totalFee?: number
  /**
   * 实付金额
   * @format int64
   */
  payment?: number
  /**
   * 实收金额
   * @format int64
   */
  receivedPayment?: number
  /**
   * 原价合计
   * @format int64
   */
  totalPrice?: number
  /**
   * 售价合计
   * @format int64
   */
  totalSellPrice?: number
  /**
   * 快递费用
   * @format int64
   */
  postFee?: number
  /**
   * 服务费
   * @format int64
   */
  serviceFee?: number
  /**
   * 优惠金额
   * @format int64
   */
  discountFee?: number
  /**
   * 下单时间（时间戳）
   * @format date-time
   */
  orderTime?: string
  /**
   * 修改时间（时间戳）
   * @format date-time
   */
  modifyTime?: string
  /**
   * 支付时间（时间戳）
   * @format date-time
   */
  payTime?: string
  /**
   * 发货时间（时间戳）
   * @format date-time
   */
  shippingTime?: string
  /**
   * 完成时间（时间戳）
   * @format date-time
   */
  finishTime?: string
  /**
   * 创建时间（时间戳）
   * @format date-time
   */
  createTime?: string
  /**
   * 预计发货时间（时间戳）
   * @format date-time
   */
  deliveryTime?: string
  /**
   * 最晚发货时间（时间戳）
   * @format date-time
   */
  latestDeliveryTime?: string
  /** 收件人国家 */
  receiverCountry?: string
  /** 收件人省 */
  receiverState?: string
  /** 收件人市 */
  receiverCity?: string
  /** 收件人区/县 */
  receiverDistrict?: string
  /** 镇 */
  receiverTown?: string
  /** 收件人手机号码 */
  receiverMobile?: string
  /** 收件人电话 */
  receiverPhone?: string
  /** 收件人名称 */
  receiverName?: string
  /** 收件人详细地址 */
  receiverAddress?: string
  /** 收件人ID */
  receiverId?: string
  /** 订单状态（如 SHIPPED、COMPLETE 等） */
  orderStatus?: string
  /** 订单类型（如 SALE、O2O、STORE 等） */
  type?: string
  /** 售后状态（如 NO_REFUND） */
  refundStatus?: string
  /** 订单旗帜（如 RED、GREEN） */
  flag?: string
  /** 卖家备注 */
  sellerMemo?: string
  /** 买家备注 */
  buyerMemo?: string
  /** 卖家昵称 */
  openSellerNick?: string
  /** 买家昵称 */
  openBuyerNick?: string
  /** 平台买家ID */
  openBuyerId?: string
  /** 物流公司编码 */
  logisticsPartnerCode?: string
  /** 物流单号 */
  logisticsOrderNo?: string
  /** 平台仓库编码 */
  refWhsCode?: string
  /** 交易类型（如 GUARANTEE） */
  businessType?: string
  /** 订单来源（如 SYNC、MANUAL） */
  orderSource?: string
  /** 发货方式（如 ONLINE、OFFLINE） */
  deliveryType?: string
  /** 集运类型（如 新疆） */
  consolidateType?: string
  /**
   * 平台服务费
   * @format int64
   */
  platServiceFee?: number
  /** 扩展属性 */
  props?: string
  /** 订单标记 */
  mark2?: string
  /** 关联订单 */
  relatedOrder?: string
  /** 标志或旗帜 */
  markFlag?: string
}

export interface ErpS3StrategyMappingQo {
  /**
   * 主键ID
   * @format int64
   */
  id?: number
  /**
   * 规则命中的标志码ID
   * @format int64
   */
  flagRuleId?: number
  /** 策略编码（执行类名或策略标识） */
  strategyCode?: string
  /** 策略名称 */
  strategyName?: string
  stepList?: ErpS3StrategyStep[]
  stepNameList?: string
  /** 策略说明 */
  description?: string
  /**
   * 是否启用（1=启用，0=禁用）
   * @format int32
   */
  enabled?: number
  /**
   * 是否删除（1=启用，0=禁用）
   * @format int32
   */
  isDel?: number
  flagRuleName?: string
  /** @format date-time */
  createTime?: string
  createUser?: string
  /** @format int32 */
  page?: number
  /** @format int32 */
  pageSize?: number
  /** @format date-time */
  createStartTime?: string
  /** @format date-time */
  createEndTime?: string
  createUserName?: string
}

export interface ErpS3FlagRuleQo {
  /**
   * 主键ID
   * @format int64
   */
  id?: number
  /** 规则名称 */
  ruleName?: string
  /** 规则类型（1=订单标志，2=订单属性） */
  ruleType?: string
  /** 命中的标志码 */
  flagCode?: string
  /**
   * 优先级（数值越小优先级越高）
   * @format int32
   */
  priority?: number
  /**
   * 是否启用（1=启用，0=禁用）
   * @format int32
   */
  enabled?: number
  /**
   * 创建时间
   * @format date-time
   */
  createdTime?: string
  /**
   * 创建人ID
   * @format int64
   */
  createUser?: number
  /** 备注 */
  remark?: string
  /**
   * 是否已删除（0=正常，-1=已删除）
   * @format int32
   */
  isDel?: number
  /**
   * 订单超时时间（单位：分钟）
   * @format int64
   */
  timeOut?: number
  /** @format int32 */
  page?: number
  /** @format int32 */
  pageSize?: number
  /** @format date-time */
  createStartTime?: string
  /** @format date-time */
  createEndTime?: string
}

export interface ReceiverInfo {
  posCode?: string
  refOid?: string
  receiverName?: string
  receiverState?: string
  receiverCity?: string
  receiverDistrict?: string
  receiverTown?: string
  receiverAddress?: string
  receiverMobile?: string
  receiverPhone?: string
  receiverZip?: string
}

/** 发货请求对象 */
export interface DeliveryRequest {
  /**
   * 外部业务编码，部分平台必传
   * @maxLength 64
   * @example "xsdd202401060001"
   */
  outerCode?: string
  /**
   * 仓库编码，阿里数字供应链订单发货必传
   * @maxLength 64
   */
  whsCode?: string
  /**
   * 订单编号
   * @maxLength 64
   * @example "1879178508166855158"
   */
  refOid: string
  /**
   * 店铺编码
   * @maxLength 64
   * @example "shaomsaj"
   */
  posCode: string
  /**
   * 发货个性内容（拼多多/淘宝/抖音/快手支持）
   * @maxLength 64
   * @example "发货个性内容"
   */
  feature?: string
  /** 物流包裹信息（支持多个） */
  packages: PackageInfo[]
}

/** 包裹信息 */
export interface PackageInfo {
  /**
   * 商家物流编码
   * @maxLength 64
   * @example "ZTO"
   */
  companyCode: string
  /**
   * 物流单号
   * @maxLength 64
   * @example "78165613888845"
   */
  outSid: string
  /** 货品详情（拆单时必传） */
  lines?: PackageLine[]
}

/** 包裹内商品明细 */
export interface PackageLine {
  /**
   * 子订单 ID
   * @maxLength 64
   * @example "324242342342"
   */
  refOlId: string
  /**
   * 商品 ID
   * @maxLength 64
   */
  refSkuId?: string
  /**
   * 数量
   * @format int32
   * @example 5
   */
  num: number
  /**
   * 是否部分发货，true-是，false-否，仅支持淘宝
   * @example "true"
   */
  isPartConsign?: string
}

export interface AfterSale {
  refOid?: string
  props?: Props
  /** @format int64 */
  thirdOid?: number
  platform?: string
  /** @format int64 */
  posId?: number
  /** @format int64 */
  reasonId?: number
  receiverAddress?: string
  /** @format int64 */
  receiverAreaId?: number
  /** @format int64 */
  totalCostFee?: number
  outLines?: OutLine[]
  outWarehouseType?: string
  type?: string
  stage?: string
  mark2?: string[]
}

export interface AfterSaleBase {
  receiverPhone?: string
  receiverMobile?: string
  openBuyerNick?: string
  customerNick?: string
  /** @format int64 */
  logisticsPartnerId?: number
  receiverName?: string
  responsiblePerson?: string
  /** @format int64 */
  areaId?: number
  address?: string
  customerName?: string
  remark?: string
}

export interface CusProp {
  receiverFrom?: string
  /** @format int64 */
  orderOpId?: number
  /** @format int64 */
  designId?: number
  workText?: string
}

export interface OutLine {
  /** @format int32 */
  num?: number
  /** @format int64 */
  skuId?: number
  props?: Record<string, any>
}

export interface Props {
  cusProp?: CusProp
  afterSaleBase?: AfterSaleBase
}

export interface BaseMap {
  map?: Record<string, any>
}

export interface RJsonNode {
  /** @format int32 */
  code?: number
  msg?: string
  data?: JsonNode
  success?: boolean
}

export interface SdQuote {
  /** @format int32 */
  length?: number
  /** @format int32 */
  width?: number
  /** @format int32 */
  startNum?: number
  /** @format int32 */
  endNum?: number
  /** @format int32 */
  isFuMo?: number
  /** @format int32 */
  radix?: number
  paper?: string
  /** @format int32 */
  styleNum?: number
}

/** 快递单模板查询请求对象 */
export interface ExpressTemplateQueryRequest {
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
  productCodes?: string[]
  /** @format date-time */
  createStartTime?: string
  /** @format date-time */
  createEndTime?: string
  isDel?: string
  codes?: string[]
  /** 模板类型 */
  templateType?: string
  /** 平台类型 */
  refPlatformType?: string
}

/** 获取子母件电子面单请求参数 */
export interface ElectronicWaybillRequest {
  /**
   * 商家物流编码
   * @example "SF01"
   */
  cpCode?: string
  /**
   * 店铺编码
   * @example "DP001"
   */
  posCode?: string
  /**
   * 原始订单编号
   * @example "3408977676877687"
   */
  refOid?: string
  /**
   * 外部ERP订单编码
   * @example "454669090909"
   */
  outerCode?: string
  /**
   * 子母件数
   * @example "5"
   */
  totalPackagesCount?: string
  /**
   * 模板url
   * @example "https://cloudprint.cainiao.com/template/standard/501311/8"
   */
  templateUrl?: string
  /** 商品信息, 非必传，不传就取refOid对应的订单的商品信息 */
  items?: Item[]
  /** 收件人信息 */
  receipt?: Receipt
  /**
   * 快运货品描述
   * @example "电子产品"
   */
  goodsDescription?: string
  /** 发件人信息 */
  send?: Sender
}

/** 商品信息 */
export interface Item {
  /**
   * 商品名称
   * @example "商品名称"
   */
  name?: string
  /**
   * 商品数量
   * @example "10"
   */
  num?: string
}

/** 收件人信息 */
export interface Receipt {
  /**
   * 省
   * @example "湖南省"
   */
  province?: string
  /**
   * 市
   * @example "长沙市"
   */
  city?: string
  /**
   * 区县
   * @example "岳麓区"
   */
  district?: string
  /**
   * 街道
   * @example "麓谷街道"
   */
  town?: string
  /**
   * 详细地址
   * @example "企业广场F2栋"
   */
  detail?: string
  /**
   * 姓名
   * @example "蒋艳君"
   */
  name?: string
  /**
   * 手机号码
   * @example "15986563256"
   */
  mobile?: string
  /**
   * 固定号码
   * @example "0731-75986352"
   */
  phone?: string
}

/** 发件人信息 */
export interface Sender {
  /** 省 */
  province?: string
  /** 市 */
  city?: string
  /** 区县 */
  district?: string
  /** 街道名称 */
  town?: string
  /** 详细地址 */
  detail?: string
  /** 手机 */
  mobile?: string
  /** 电话 */
  phone?: string
  /** 姓名 */
  name?: string
}

/** 发件人信息 */
export interface Send {
  /**
   * 详细地址
   * @maxLength 64
   * @example "安馨新区8栋1502"
   */
  detail?: string
  /**
   * 手机号码
   * @maxLength 64
   * @example "18785462317"
   */
  mobile?: string
  /**
   * 姓名
   * @maxLength 64
   * @example "余三水"
   */
  name?: string
  /**
   * 电话号码, 京东无界必传
   * @maxLength 64
   * @example "020118100"
   */
  phone?: string
  /**
   * 街道
   * @maxLength 64
   * @example "向右街道"
   */
  town?: string
  /**
   * 省
   * @maxLength 64
   * @example "湖南省"
   */
  province?: string
  /**
   * 市
   * @maxLength 64
   * @example "长沙市"
   */
  city?: string
  /**
   * 区县
   * @maxLength 64
   * @example "天心区"
   */
  district?: string
}

/** 电子面单请求参数 */
export interface WaybillRequest {
  /**
   * OMS商家物流编码
   * @maxLength 64
   * @example "XHZT"
   */
  cpCode?: string
  /**
   * 商家物流名称
   * @maxLength 64
   * @example "中通"
   */
  cpName?: string
  /** 发件人信息 */
  send?: Send
  /** 包裹信息 */
  packages?: PackageInfo[]
  /**
   * 平台标准打印模板的URL
   * @maxLength 200
   */
  templateUrl?: string
  /**
   * 出库原因
   * @maxLength 200
   */
  outReason?: string
  /**
   * 平台标准打印模板的id，目前小红书此参数必传
   * @maxLength 64
   */
  templateId?: string
  platForm?: string
}

export interface DsPurchaseOrderQo {
  /** @format int32 */
  page?: number
  /** @format int32 */
  pageSize?: number
  code?: string
  /** @format int64 */
  supplierIds?: number
  status?: string
  stockInStatus?: string
  payStatus?: string[]
  sortName?: string[]
  sortOrder?: string
  whsTypes?: string[]
}

export interface DSDesignQo {
  /** @format int32 */
  pageNo?: number
  /** @format int32 */
  pageSize?: number
  code?: string
  orderCode?: string
  title?: string
  buyerNick?: string
  workerIds?: string[]
  /** @format int64 */
  draftCompletedTimeEnd?: number
  /** @format int64 */
  draftCompletedTimeStart?: number
  /** @format int64 */
  createTimeEnd?: number
  /** @format int64 */
  createTimeStart?: number
}

export interface PageJsonNode {
  records?: JsonNode[]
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

/** ERP售后单关联关系表 */
export interface ErpAfterSaleOrderRelation {
  /**
   * 主键ID
   * @format int64
   */
  id?: number
  /** 售后单关联编码 */
  relationCode?: string
  /** 店铺名称 */
  shopName?: string
  /** 旺旺ID */
  wwId?: string
  /**
   * 订单金额
   * @format int64
   */
  orderAmount?: number
  /** 职工类型 */
  employeeType?: string
  /**
   * 职工ID
   * @format int64
   */
  employeeId?: number
  /** 职工姓名 */
  employeeName?: string
  /** 售后原因 */
  reason?: string
  /** 处理方式（如退货、补发） */
  handleMethod?: string
  /**
   * 操作金额（如退款/补偿）
   * @format int64
   */
  operateAmount?: number
  /** 具体备注原因 */
  remarkReason?: string
  /** 原订单号 */
  originalOrderNo?: string
  /** 补差单号 */
  supplementOrderNo?: string
  /** 退款单号 */
  relatedAfterOrderNo?: string
  /**
   * 换货/补发数量
   * @format int64
   */
  exchangeOrResendQty?: number
  /** 建单人id */
  createId?: string
  createName?: string
  /** 退换单状态（如待处理、已完成） */
  afterStatus?: string
  /** 出库状态（如未出库、部分出库、已出库） */
  deliveryStatus?: string
  /**
   * 已出库数量
   * @format int32
   */
  deliveryQty?: number
  /**
   * 审核时间
   * @format date-time
   */
  auditTime?: string
  /** 审核人姓名 */
  auditorName?: string
  /**
   * 审核人id
   * @format int64
   */
  auditorId?: number
  /** 关联生产大单编号 */
  relatedFlowNo?: string
  /** 关联货品 */
  relatedProdId?: string
  relatedProdName?: string
  /**
   * 售后时间
   * @format date-time
   */
  afterSaleTime?: string
  /**
   * 创建时间
   * @format date-time
   */
  createdTime?: string
  /**
   * 更新时间
   * @format date-time
   */
  updatedTime?: string
  /** 订单来源 */
  orderSource?: string
}

export interface ErpAfterSaleOrderRelationQo {
  /**
   * 主键ID
   * @format int64
   */
  id?: number
  /** 售后单关联编码 */
  relationCode?: string
  /** 店铺名称 */
  shopName?: string
  /** 旺旺ID */
  wwId?: string
  /**
   * 订单金额
   * @format int64
   */
  orderAmount?: number
  /** 职工类型 */
  employeeType?: string
  /**
   * 职工ID
   * @format int64
   */
  employeeId?: number
  /** 职工姓名 */
  employeeName?: string
  /** 售后原因 */
  reason?: string
  /** 处理方式（如退货、补发） */
  handleMethod?: string
  /**
   * 操作金额（如退款/补偿）
   * @format int64
   */
  operateAmount?: number
  /** 具体备注原因 */
  remarkReason?: string
  /** 原订单号 */
  originalOrderNo?: string
  /** 补差单号 */
  supplementOrderNo?: string
  /** 退款单号 */
  relatedAfterOrderNo?: string
  /**
   * 换货/补发数量
   * @format int64
   */
  exchangeOrResendQty?: number
  /** 建单人id */
  createId?: string
  createName?: string
  /** 退换单状态（如待处理、已完成） */
  afterStatus?: string
  /** 出库状态（如未出库、部分出库、已出库） */
  deliveryStatus?: string
  /**
   * 已出库数量
   * @format int32
   */
  deliveryQty?: number
  /**
   * 审核时间
   * @format date-time
   */
  auditTime?: string
  /** 审核人姓名 */
  auditorName?: string
  /**
   * 审核人id
   * @format int64
   */
  auditorId?: number
  /** 关联生产大单编号 */
  relatedFlowNo?: string
  /** 关联货品 */
  relatedProdId?: string
  relatedProdName?: string
  /**
   * 售后时间
   * @format date-time
   */
  afterSaleTime?: string
  /**
   * 创建时间
   * @format date-time
   */
  createdTime?: string
  /**
   * 更新时间
   * @format date-time
   */
  updatedTime?: string
  /** 订单来源 */
  orderSource?: string
  /** @format int32 */
  page?: number
  /** @format int32 */
  pageSize?: number
  conditions?: string
  /** @format date-time */
  createStartTime?: string
  /** @format date-time */
  createEndTime?: string
}

export interface AfterSaleRoot {
  afterSale?: AfterSale
}

export interface ErpAfterSaleOrderRelationDto {
  /**
   * 主键ID
   * @format int64
   */
  id?: number
  /** 售后单关联编码 */
  relationCode?: string
  /** 店铺名称 */
  shopName?: string
  /** 旺旺ID */
  wwId?: string
  /**
   * 订单金额
   * @format int64
   */
  orderAmount?: number
  /** 职工类型 */
  employeeType?: string
  /**
   * 职工ID
   * @format int64
   */
  employeeId?: number
  /** 职工姓名 */
  employeeName?: string
  /** 售后原因 */
  reason?: string
  /** 处理方式（如退货、补发） */
  handleMethod?: string
  /**
   * 操作金额（如退款/补偿）
   * @format int64
   */
  operateAmount?: number
  /** 具体备注原因 */
  remarkReason?: string
  /** 原订单号 */
  originalOrderNo?: string
  /** 补差单号 */
  supplementOrderNo?: string
  /** 退款单号 */
  relatedAfterOrderNo?: string
  /**
   * 换货/补发数量
   * @format int64
   */
  exchangeOrResendQty?: number
  /** 建单人id */
  createId?: string
  createName?: string
  /** 退换单状态（如待处理、已完成） */
  afterStatus?: string
  /** 出库状态（如未出库、部分出库、已出库） */
  deliveryStatus?: string
  /**
   * 已出库数量
   * @format int32
   */
  deliveryQty?: number
  /**
   * 审核时间
   * @format date-time
   */
  auditTime?: string
  /** 审核人姓名 */
  auditorName?: string
  /**
   * 审核人id
   * @format int64
   */
  auditorId?: number
  /** 关联生产大单编号 */
  relatedFlowNo?: string
  /** 关联货品 */
  relatedProdId?: string
  relatedProdName?: string
  /**
   * 售后时间
   * @format date-time
   */
  afterSaleTime?: string
  /**
   * 创建时间
   * @format date-time
   */
  createdTime?: string
  /**
   * 更新时间
   * @format date-time
   */
  updatedTime?: string
  /** 订单来源 */
  orderSource?: string
  prodList?: ErpSystemOrderProd[]
  itemList?: ErpS3LineItem[]
}

/** ERP子订单（行项目）实体 */
export interface ErpS3LineItem {
  /**
   * 主键ID
   * @format int64
   */
  itemId?: number
  /** 子订单ID */
  refOlId?: string
  /** 平台SPU_ID */
  refSpuId?: string
  /** 平台SKU_ID */
  refSkuId?: string
  /** 商家编码 */
  outerId?: string
  /** 货品标题 */
  title?: string
  /** 货品规格 */
  standards?: string
  /**
   * 售价合计
   * @format int64
   */
  totalSellPrice?: number
  /**
   * 原价合计
   * @format int64
   */
  totalPrice?: number
  /**
   * 原价
   * @format int64
   */
  price?: number
  /**
   * 售价
   * @format int64
   */
  sellPrice?: number
  /**
   * 应收金额
   * @format int64
   */
  totalFee?: number
  /**
   * 单个商品应收金额
   * @format int64
   */
  singleFee?: number
  /**
   * 数量
   * @format int32
   */
  num?: number
  /** 子订单售后状态 */
  refundStatus?: any
  /** 子订单状态 */
  status?: any
  /** 商品图片URL */
  picUrl?: string
  /** 是否赠品 (true/false) */
  isFreeGift?: string
  /** 订单标记 */
  mark2?: any
  /**
   * 子订单实付金额
   * @format int64
   */
  payment?: number
  /**
   * 平台服务费
   * @format int64
   */
  platServiceFee?: number
  /** 扩展属性 */
  props?: string
  /**
   * 关联订单ID
   * @format int64
   */
  orderId?: number
}

export interface ErpSystemOrderProd {
  /** @format int64 */
  systemOrderLineId?: number
  /** @format int64 */
  systemOrderId?: number
  thirdLineProdCode?: string
  thirdLineProdProp?: string
  thirdLineProdName?: string
  /** @format int32 */
  thirdLineProdNum?: number
  /** @format int64 */
  thirdLineProdAmount?: number
  /** @format int64 */
  thirdLineProdPayed?: number
  thirdLineProdSpuCode?: string
  thirdLineProdSpuName?: string
  /** @format int64 */
  customCostAmount?: number
  /** @format int64 */
  customPayedAmount?: number
  /** @format int64 */
  customProdQuote?: number
  /** @format int64 */
  thirdLineId?: number
  amountImg?: string
  /** @format int64 */
  matchId?: number
  thirdLineProdImg?: string
  /** @format int32 */
  thirdLineProdSpuId?: number
  /** @format int64 */
  actualCostAmount?: number
  prodMark?: string
}

export interface ErpOrderPatImgRel {
  /** @format int64 */
  id?: number
  /** @format int64 */
  patId?: number
  patImg?: string
}

export interface ErpOrderPatOrderRel {
  /** @format int64 */
  id?: number
  /** @format int64 */
  patId?: number
  /** @format int64 */
  systemOrderId?: number
  thirdOrderNo?: string
  thirdOrderId?: string
  curStatus?: string
  /** @format int64 */
  createUserid?: number
  /** @format date-time */
  createTime?: string
  createUserName?: string
}

export interface ErpOrderPatVo {
  /** @format int64 */
  patId?: number
  patNo?: string
  systemOrderCustomer?: string
  remark?: string
  patShop?: string
  patType?: string
  /** @format int64 */
  createId?: number
  createName?: string
  /** @format date-time */
  createTime?: string
  patImgRel?: ErpOrderPatImgRel[]
  orderRelList?: ErpOrderPatOrderRel[]
}

export interface ErpOrderPatQo {
  /** @format int64 */
  patId?: number
  patNo?: string
  systemOrderCustomer?: string
  remark?: string
  patShop?: string
  patType?: string
  /** @format int64 */
  createId?: number
  createName?: string
  /** @format date-time */
  createTime?: string
  /** @format int32 */
  page?: number
  /** @format int32 */
  pageSize?: number
  conditions?: string
  /** @format date-time */
  createStartTime?: string
  /** @format date-time */
  createEndTime?: string
  thirdOrderNo?: string
  createIdList?: string[]
  shopList?: string[]
}

export interface ErpOrderPat {
  /** @format int64 */
  patId?: number
  patNo?: string
  systemOrderCustomer?: string
  remark?: string
  patShop?: string
  patType?: string
  /** @format int64 */
  createId?: number
  createName?: string
  /** @format date-time */
  createTime?: string
}

export interface ErpOutgoRecord {
  /** @format int64 */
  outgoRecordId?: number
  outgoMerchant?: string
  /** @format int64 */
  createUser?: number
  systemOrderNo?: string
  createUserName?: string
  /** @format date-time */
  createTime?: string
  /** @format date-time */
  updateTime?: string
  uploadFileName?: string
  /** @format int64 */
  uploadFileSize?: number
  uploadFileUrl?: string
  /** @format int64 */
  uploadOrderAmount?: number
  /** @format int64 */
  diansanOrderAmount?: number
  /** @format int32 */
  curStatus?: number
  downloadFilename?: string
  pieces?: string
  /** @format int64 */
  systemOrderId?: number
}

export interface ErpOutgoRecordQo {
  /** @format int64 */
  outgoRecordId?: number
  outgoMerchant?: string
  /** @format int64 */
  createUser?: number
  systemOrderNo?: string
  createUserName?: string
  /** @format date-time */
  createTime?: string
  /** @format date-time */
  updateTime?: string
  uploadFileName?: string
  /** @format int64 */
  uploadFileSize?: number
  uploadFileUrl?: string
  /** @format int64 */
  uploadOrderAmount?: number
  /** @format int64 */
  diansanOrderAmount?: number
  /** @format int32 */
  curStatus?: number
  downloadFilename?: string
  pieces?: string
  /** @format int64 */
  systemOrderId?: number
  /** @format int32 */
  page?: number
  /** @format int32 */
  pageSize?: number
  /** @format date-time */
  createStartTime?: string
  /** @format date-time */
  createEndTime?: string
  isNew?: string
}

export interface ErpOutgoRecordVo {
  /** @format int64 */
  outgoRecordId?: number
  outgoMerchant?: string
  /** @format int64 */
  createUser?: number
  systemOrderNo?: string
  createUserName?: string
  /** @format date-time */
  createTime?: string
  /** @format date-time */
  updateTime?: string
  uploadFileName?: string
  /** @format int64 */
  uploadFileSize?: number
  uploadFileUrl?: string
  /** @format int64 */
  uploadOrderAmount?: number
  /** @format int64 */
  diansanOrderAmount?: number
  /** @format int32 */
  curStatus?: number
  downloadFilename?: string
  pieces?: string
  /** @format int64 */
  systemOrderId?: number
  orderVo?: ErpSystemOrderVo
}

export interface ErpSystemOrderProdMatch {
  /** @format int64 */
  matchedId?: number
  /** @format int64 */
  diansanLineId?: number
  /** @format int64 */
  ownSystemMatchId?: number
  ownSystemQuoteResponse?: string
  /** @format int64 */
  quotePrice?: number
  /** @format int64 */
  estimatedPayAmount?: number
}

export interface ErpSystemOrderProdVo {
  /** @format int64 */
  systemOrderLineId?: number
  /** @format int64 */
  systemOrderId?: number
  thirdLineProdCode?: string
  thirdLineProdProp?: string
  thirdLineProdName?: string
  /** @format int32 */
  thirdLineProdNum?: number
  /** @format int64 */
  thirdLineProdAmount?: number
  /** @format int64 */
  thirdLineProdPayed?: number
  thirdLineProdSpuCode?: string
  thirdLineProdSpuName?: string
  /** @format int64 */
  customCostAmount?: number
  /** @format int64 */
  customPayedAmount?: number
  /** @format int64 */
  customProdQuote?: number
  /** @format int64 */
  thirdLineId?: number
  amountImg?: string
  /** @format int64 */
  matchId?: number
  thirdLineProdImg?: string
  /** @format int32 */
  thirdLineProdSpuId?: number
  /** @format int64 */
  actualCostAmount?: number
  prodMark?: string
  matchList?: ErpSystemOrderProdMatch[]
  prodMatch?: string[]
}

export interface ErpSystemOrderVo {
  /**
   * 系统订单id
   * @format int64
   */
  systemOrderId?: number
  /** 三方订单id */
  thirdOrderNo?: string
  /**
   * 订单id
   * @format int64
   */
  thirdOrderId?: number
  /** 货品分类 */
  classify?: string
  /** 标志 */
  markAndFlag?: string
  /** 平台 */
  thirdPlatform?: string
  /** 店铺名称 */
  storeName?: string
  /** 业务员汪汪名 */
  thirdUserNick?: string
  /** 物流 */
  logisticsName?: string
  /** 物流单号 */
  logisticsOrderNo?: string
  /** 省市区/县 */
  refFullArea?: string
  /** 详细地址 */
  receiverAddress?: string
  /** 收件人姓名 */
  receiverName?: string
  /** 手机 */
  receiverMobile?: string
  /** 客户网名 */
  openBuyerNick?: string
  /** 支付方式 */
  payType?: string
  /** 支付单号 */
  serialNo?: string
  /**
   * 邮费
   * @format int64
   */
  postFee?: number
  /**
   * 售价合计
   * @format int64
   */
  totalSellPrice?: number
  /**
   * 订单应收金额
   * @format int64
   */
  totalFee?: number
  /**
   * 付款金额
   * @format int64
   */
  totalPay?: number
  /**
   * 创建时间
   * @format date-time
   */
  createTime?: string
  /** 客审操作人 */
  auditName?: string
  /**
   * 客审时间
   * @format date-time
   */
  auditTime?: string
  /** 财审操作人 */
  finAuditName?: string
  /**
   * 财审时间
   * @format date-time
   */
  finAuditTime?: string
  /** 设计师 */
  designNames?: string
  /** 稿件类型 */
  manuscriptType?: string
  /**
   * 承诺发货时间
   * @format date-time
   */
  latestDeliveryTime?: string
  /** 客服备注 */
  sellerMemo?: string
  /** 买家留言 */
  buyerMemo?: string
  /** 本地备注 */
  remark?: string
  /**
   * 订单完成状态
   * @format int32
   */
  orderComplete?: number
  /** @format int64 */
  thirdStoreId?: number
  /** @format int64 */
  systemShopId?: number
  /** @format int64 */
  refundAmount?: number
  /** @format int64 */
  afterSalesCost?: number
  orderProds?: ErpSystemOrderProdVo[]
  systemOrderSnap?: string
  orderFormula?: string
  /** @format int64 */
  orderProfit?: number
}

export interface PageErpOutgoRecordVo {
  records?: ErpOutgoRecordVo[]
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

export interface RPageErpOutgoRecordVo {
  /** @format int32 */
  code?: number
  msg?: string
  data?: PageErpOutgoRecordVo
  success?: boolean
}

/** 点三T单 */
export interface ErpSellingRebateOrder {
  /** @format int64 */
  orderId?: number
  /**
   * 点三订单id
   * @format int64
   */
  id?: number
  /**
   * 系统订单号,qo
   * @minLength 0
   * @maxLength 60
   */
  code?: string
  /**
   * T单服务商编号
   * @minLength 0
   * @maxLength 60
   */
  incrementCode?: string
  /**
   * T单服务商
   * @minLength 0
   * @maxLength 60
   */
  merchantName?: string
  /**
   * 系统标志
   * @minLength 0
   * @maxLength 60
   */
  shopMark?: string
  /**
   * 稿件类型,qo
   * @minLength 0
   * @maxLength 60
   */
  manuscriptType?: string
  /**
   * 关键词,qo
   * @minLength 0
   * @maxLength 60
   */
  incrementKey?: string
  /**
   * 旗帜
   * @minLength 0
   * @maxLength 60
   */
  shopFlag?: string
  /**
   * 微信账号
   * @minLength 0
   * @maxLength 60
   */
  weChatNum?: string
  /**
   * 佣金
   * @format int64
   */
  commission?: number
  /**
   * 礼品
   * @minLength 0
   * @maxLength 255
   */
  outerId?: string
  /**
   * 礼品数量
   * @format int64
   */
  num?: number
  /**
   * 登记人,qo
   * @minLength 0
   * @maxLength 60
   */
  incOpName?: string
  /**
   * 平台spu编码
   * @minLength 0
   * @maxLength 60
   */
  refSpuIds?: string
  /**
   * 返款状态
   * @minLength 0
   * @maxLength 60
   */
  orderRefundStatus?: string
  /**
   * 返款人
   * @minLength 0
   * @maxLength 60
   */
  finishByName?: string
  /**
   * 返款时间
   * @format date-time
   */
  rebateTime?: string
  /**
   * 订单状态,qo
   * @minLength 0
   * @maxLength 60
   */
  orderStatus?: string
  /**
   * 店铺
   * @minLength 0
   * @maxLength 255
   */
  storeName?: string
  /** @format int64 */
  storeId?: number
  /**
   * 客户网名,qo
   * @minLength 0
   * @maxLength 255
   */
  openBuyerNick?: string
  /**
   * 姓名,qo
   * @minLength 0
   * @maxLength 255
   */
  receiverName?: string
  /**
   * 手机,qo
   * @minLength 0
   * @maxLength 255
   */
  receiverMobile?: string
  /**
   * 省市区/县
   * @minLength 0
   * @maxLength 255
   */
  receiverAreaName?: string
  /**
   * 详细地址
   * @minLength 0
   * @maxLength 255
   */
  receiverAddress?: string
  /**
   * 物流
   * @minLength 0
   * @maxLength 255
   */
  logisticsPartnerName?: string
  /**
   * 物流单号
   * @minLength 0
   * @maxLength 255
   */
  logisticsOrderNo?: string
  /**
   * 付款金额
   * @format int64
   */
  amount?: number
  /**
   * 预估付款金额
   * @format int64
   */
  costAmount?: number
  /**
   * 支付方式
   * @minLength 0
   * @maxLength 255
   */
  payType?: string
  /**
   * 支付单号
   * @minLength 0
   * @maxLength 255
   */
  serialNo?: string
  /**
   * 付款时间
   * @format date-time
   */
  payTime?: string
  /**
   * 承诺发货时间
   * @format date-time
   */
  latestDeliveryTime?: string
  /**
   * 订单来源
   * @minLength 0
   * @maxLength 255
   */
  orderSourceName?: string
  /**
   * 客服备注,qo
   * @minLength 0
   * @maxLength 255
   */
  sellerMemo?: string
  /**
   * 买家留言,qo
   * @minLength 0
   * @maxLength 255
   */
  buyerMemo?: string
}

export interface ErpSystemOrderExamine {
  /** @format int32 */
  id?: number
  erpSystemOrderId?: string
  erpSystemOrderNo?: string
  fileType?: string
  prodImg?: string
  createId?: string
  /** @format date-time */
  createTime?: string
  erpFlowNo?: string
  createName?: string
}

export interface ErpSystemOrderQo {
  /**
   * 系统订单id
   * @format int64
   */
  systemOrderId?: number
  /** 三方订单id */
  thirdOrderNo?: string
  /**
   * 订单id
   * @format int64
   */
  thirdOrderId?: number
  /** 货品分类 */
  classify?: string
  /** 标志 */
  markAndFlag?: string
  /** 平台 */
  thirdPlatform?: string
  /** 店铺名称 */
  storeName?: string
  /** 业务员汪汪名 */
  thirdUserNick?: string
  /** 物流 */
  logisticsName?: string
  /** 物流单号 */
  logisticsOrderNo?: string
  /** 省市区/县 */
  refFullArea?: string
  /** 详细地址 */
  receiverAddress?: string
  /** 收件人姓名 */
  receiverName?: string
  /** 手机 */
  receiverMobile?: string
  /** 客户网名 */
  openBuyerNick?: string
  /** 支付方式 */
  payType?: string
  /** 支付单号 */
  serialNo?: string
  /**
   * 邮费
   * @format int64
   */
  postFee?: number
  /**
   * 售价合计
   * @format int64
   */
  totalSellPrice?: number
  /**
   * 订单应收金额
   * @format int64
   */
  totalFee?: number
  /**
   * 付款金额
   * @format int64
   */
  totalPay?: number
  /**
   * 创建时间
   * @format date-time
   */
  createTime?: string
  /** 客审操作人 */
  auditName?: string
  /**
   * 客审时间
   * @format date-time
   */
  auditTime?: string
  /** 财审操作人 */
  finAuditName?: string
  /**
   * 财审时间
   * @format date-time
   */
  finAuditTime?: string
  /** 设计师 */
  designNames?: string
  /** 稿件类型 */
  manuscriptType?: string
  /**
   * 承诺发货时间
   * @format date-time
   */
  latestDeliveryTime?: string
  /** 客服备注 */
  sellerMemo?: string
  /** 买家留言 */
  buyerMemo?: string
  /** 本地备注 */
  remark?: string
  /**
   * 订单完成状态
   * @format int32
   */
  orderComplete?: number
  /** @format int64 */
  thirdStoreId?: number
  /** @format int64 */
  systemShopId?: number
  /** @format int64 */
  refundAmount?: number
  /** @format int64 */
  afterSalesCost?: number
  /** @format int32 */
  page?: number
  /** @format int32 */
  pageSize?: number
  /** @format date-time */
  createStartTime?: string
  /** @format date-time */
  createEndTime?: string
  prodMark?: string
  storeList?: string[]
  thirdLineProdSpuCode?: string
  /** @format int64 */
  isHaveCostAmount?: number
}

/** MarkIncDTO */
export interface MarkIncDTO {
  /** 仓库：id */
  warehouse?: string
  /** T单服务商：id */
  merchant?: string
  /**
   * 佣金单位：分
   * @format int32
   */
  commission?: number
  /** 关键字 */
  keyword?: string
  /** 礼品：id */
  gift?: string
  /**
   * 礼品数量
   * @format int32
   */
  num?: number
  /** 稿件类型：code */
  manuscript?: string
  ids?: Oid[]
}

export interface Oid {
  code?: string
  /** @format int64 */
  id?: number
}

export interface RListString {
  /** @format int32 */
  code?: number
  msg?: string
  data?: string[]
  success?: boolean
}

export interface ErpSellingRefundOrderQo {
  /**
   * 主键id
   * @format int64
   */
  refundOrderId?: number
  /**
   * 点三网销返现id
   * @format int64
   */
  id?: number
  /** 网销返现单号.qo */
  code?: string
  /** 状态.qo */
  status?: string
  /** 结算状态.qo */
  statementStatus?: string
  /** 原始订单号.qo */
  refOid?: string
  /** 店铺名称.qo */
  shopName?: string
  /** 客户网名.qo */
  customerNick?: string
  /** 客户姓名.qo */
  customerName?: string
  /** 客户手机号.qo */
  customerMobile?: string
  /**
   * 返现金额
   * @format int64
   */
  totalFee?: number
  /** 退款路径 */
  refundType?: string
  /** 退款阶段 */
  stage?: string
  /** 售后原因 */
  reasonName?: string
  /** 收款账户类别 */
  toAccountType?: string
  /** 收款账户名称 */
  toAccountName?: string
  /** 收款账户账号 */
  toAccountUserId?: string
  /** 备注 */
  remark?: string
  /** 审核人 */
  afterOrderName?: string
  /**
   * 审核时间
   * @format date-time
   */
  auditTime?: string
  /** 结算人 */
  statementByName?: string
  /**
   * 结算时间
   * @format date-time
   */
  statementTime?: string
  /** 创建人 */
  createByName?: string
  /**
   * 创建时间
   * @format date-time
   */
  createTime?: string
  /** 修改人 */
  updateBy?: string
  /**
   * 修改时间
   * @format date-time
   */
  updateTime?: string
  /** @format int32 */
  page?: number
  /** @format int32 */
  pageSize?: number
}

/** T单返现 */
export interface ErpSellingRefundOrder {
  /**
   * 主键id
   * @format int64
   */
  refundOrderId?: number
  /**
   * 点三网销返现id
   * @format int64
   */
  id?: number
  /** 网销返现单号.qo */
  code?: string
  /** 状态.qo */
  status?: string
  /** 结算状态.qo */
  statementStatus?: string
  /** 原始订单号.qo */
  refOid?: string
  /** 店铺名称.qo */
  shopName?: string
  /** 客户网名.qo */
  customerNick?: string
  /** 客户姓名.qo */
  customerName?: string
  /** 客户手机号.qo */
  customerMobile?: string
  /**
   * 返现金额
   * @format int64
   */
  totalFee?: number
  /** 退款路径 */
  refundType?: string
  /** 退款阶段 */
  stage?: string
  /** 售后原因 */
  reasonName?: string
  /** 收款账户类别 */
  toAccountType?: string
  /** 收款账户名称 */
  toAccountName?: string
  /** 收款账户账号 */
  toAccountUserId?: string
  /** 备注 */
  remark?: string
  /** 审核人 */
  afterOrderName?: string
  /**
   * 审核时间
   * @format date-time
   */
  auditTime?: string
  /** 结算人 */
  statementByName?: string
  /**
   * 结算时间
   * @format date-time
   */
  statementTime?: string
  /** 创建人 */
  createByName?: string
  /**
   * 创建时间
   * @format date-time
   */
  createTime?: string
  /** 修改人 */
  updateBy?: string
  /**
   * 修改时间
   * @format date-time
   */
  updateTime?: string
}

export interface PageErpSellingRefundOrder {
  records?: ErpSellingRefundOrder[]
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

export interface RPageErpSellingRefundOrder {
  /** @format int32 */
  code?: number
  msg?: string
  data?: PageErpSellingRefundOrder
  success?: boolean
}

export interface ErpSellingRebateOrderQo {
  /** @format int64 */
  orderId?: number
  /**
   * 点三订单id
   * @format int64
   */
  id?: number
  /**
   * 系统订单号,qo
   * @minLength 0
   * @maxLength 60
   */
  code?: string
  /**
   * T单服务商编号
   * @minLength 0
   * @maxLength 60
   */
  incrementCode?: string
  /**
   * T单服务商
   * @minLength 0
   * @maxLength 60
   */
  merchantName?: string
  /**
   * 系统标志
   * @minLength 0
   * @maxLength 60
   */
  shopMark?: string
  /**
   * 稿件类型,qo
   * @minLength 0
   * @maxLength 60
   */
  manuscriptType?: string
  /**
   * 关键词,qo
   * @minLength 0
   * @maxLength 60
   */
  incrementKey?: string
  /**
   * 旗帜
   * @minLength 0
   * @maxLength 60
   */
  shopFlag?: string
  /**
   * 微信账号
   * @minLength 0
   * @maxLength 60
   */
  weChatNum?: string
  /**
   * 佣金
   * @format int64
   */
  commission?: number
  /**
   * 礼品
   * @minLength 0
   * @maxLength 255
   */
  outerId?: string
  /**
   * 礼品数量
   * @format int64
   */
  num?: number
  /**
   * 登记人,qo
   * @minLength 0
   * @maxLength 60
   */
  incOpName?: string
  /**
   * 平台spu编码
   * @minLength 0
   * @maxLength 60
   */
  refSpuIds?: string
  /**
   * 返款状态
   * @minLength 0
   * @maxLength 60
   */
  orderRefundStatus?: string
  /**
   * 返款人
   * @minLength 0
   * @maxLength 60
   */
  finishByName?: string
  /**
   * 返款时间
   * @format date-time
   */
  rebateTime?: string
  /**
   * 订单状态,qo
   * @minLength 0
   * @maxLength 60
   */
  orderStatus?: string
  /**
   * 店铺
   * @minLength 0
   * @maxLength 255
   */
  storeName?: string
  /** @format int64 */
  storeId?: number
  /**
   * 客户网名,qo
   * @minLength 0
   * @maxLength 255
   */
  openBuyerNick?: string
  /**
   * 姓名,qo
   * @minLength 0
   * @maxLength 255
   */
  receiverName?: string
  /**
   * 手机,qo
   * @minLength 0
   * @maxLength 255
   */
  receiverMobile?: string
  /**
   * 省市区/县
   * @minLength 0
   * @maxLength 255
   */
  receiverAreaName?: string
  /**
   * 详细地址
   * @minLength 0
   * @maxLength 255
   */
  receiverAddress?: string
  /**
   * 物流
   * @minLength 0
   * @maxLength 255
   */
  logisticsPartnerName?: string
  /**
   * 物流单号
   * @minLength 0
   * @maxLength 255
   */
  logisticsOrderNo?: string
  /**
   * 付款金额
   * @format int64
   */
  amount?: number
  /**
   * 预估付款金额
   * @format int64
   */
  costAmount?: number
  /**
   * 支付方式
   * @minLength 0
   * @maxLength 255
   */
  payType?: string
  /**
   * 支付单号
   * @minLength 0
   * @maxLength 255
   */
  serialNo?: string
  /**
   * 付款时间
   * @format date-time
   */
  payTime?: string
  /**
   * 承诺发货时间
   * @format date-time
   */
  latestDeliveryTime?: string
  /**
   * 订单来源
   * @minLength 0
   * @maxLength 255
   */
  orderSourceName?: string
  /**
   * 客服备注,qo
   * @minLength 0
   * @maxLength 255
   */
  sellerMemo?: string
  /**
   * 买家留言,qo
   * @minLength 0
   * @maxLength 255
   */
  buyerMemo?: string
  /** @format int32 */
  page: number
  /** @format int32 */
  pageSize: number
  /** @format date-time */
  createStartTime?: string
  /** @format date-time */
  createEndTime?: string
}

export interface PageErpSellingRebateOrder {
  records?: ErpSellingRebateOrder[]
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

export interface RPageErpSellingRebateOrder {
  /** @format int32 */
  code?: number
  msg?: string
  data?: PageErpSellingRebateOrder
  success?: boolean
}

/** 点三订单模型 */
export interface ErpSystemOrder {
  /**
   * 系统订单id
   * @format int64
   */
  systemOrderId?: number
  /** 三方订单id */
  thirdOrderNo?: string
  /**
   * 订单id
   * @format int64
   */
  thirdOrderId?: number
  /** 货品分类 */
  classify?: string
  /** 标志 */
  markAndFlag?: string
  /** 平台 */
  thirdPlatform?: string
  /** 店铺名称 */
  storeName?: string
  /** 业务员汪汪名 */
  thirdUserNick?: string
  /** 物流 */
  logisticsName?: string
  /** 物流单号 */
  logisticsOrderNo?: string
  /** 省市区/县 */
  refFullArea?: string
  /** 详细地址 */
  receiverAddress?: string
  /** 收件人姓名 */
  receiverName?: string
  /** 手机 */
  receiverMobile?: string
  /** 客户网名 */
  openBuyerNick?: string
  /** 支付方式 */
  payType?: string
  /** 支付单号 */
  serialNo?: string
  /**
   * 邮费
   * @format int64
   */
  postFee?: number
  /**
   * 售价合计
   * @format int64
   */
  totalSellPrice?: number
  /**
   * 订单应收金额
   * @format int64
   */
  totalFee?: number
  /**
   * 付款金额
   * @format int64
   */
  totalPay?: number
  /**
   * 创建时间
   * @format date-time
   */
  createTime?: string
  /** 客审操作人 */
  auditName?: string
  /**
   * 客审时间
   * @format date-time
   */
  auditTime?: string
  /** 财审操作人 */
  finAuditName?: string
  /**
   * 财审时间
   * @format date-time
   */
  finAuditTime?: string
  /** 设计师 */
  designNames?: string
  /** 稿件类型 */
  manuscriptType?: string
  /**
   * 承诺发货时间
   * @format date-time
   */
  latestDeliveryTime?: string
  /** 客服备注 */
  sellerMemo?: string
  /** 买家留言 */
  buyerMemo?: string
  /** 本地备注 */
  remark?: string
  /**
   * 订单完成状态
   * @format int32
   */
  orderComplete?: number
  /** @format int64 */
  thirdStoreId?: number
  /** @format int64 */
  systemShopId?: number
  /** @format int64 */
  refundAmount?: number
  /** @format int64 */
  afterSalesCost?: number
}

export interface PageErpSystemOrderVo {
  records?: ErpSystemOrderVo[]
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

export interface RPageErpSystemOrderVo {
  /** @format int32 */
  code?: number
  msg?: string
  data?: PageErpSystemOrderVo
  success?: boolean
}

export interface RErpSystemOrderVo {
  /** @format int32 */
  code?: number
  msg?: string
  data?: ErpSystemOrderVo
  success?: boolean
}

export interface RErpSystemOrderProdMatch {
  /** @format int32 */
  code?: number
  msg?: string
  data?: ErpSystemOrderProdMatch
  success?: boolean
}

export interface ErpSystemOrderExamineQo {
  /** @format int32 */
  id?: number
  erpSystemOrderId?: string
  erpSystemOrderNo?: string
  fileType?: string
  prodImg?: string
  createId?: string
  /** @format date-time */
  createTime?: string
  erpFlowNo?: string
  /** @format int32 */
  page?: number
  /** @format int32 */
  pageSize?: number
  conditions?: string
  /** @format date-time */
  createStartTime?: string
  /** @format date-time */
  createEndTime?: string
  createIdList?: string[]
  createName?: string
}

export interface ErpProduceDesign {
  /**
   * 设计单id
   * @format int64
   */
  flowDesignId?: number
  /**
   * 设计师
   * @minLength 0
   * @maxLength 60
   */
  designerName: string
  /**
   * 文件图片
   * @minLength 0
   * @maxLength 255
   */
  designImage?: string
  /**
   * 文件路径
   * @minLength 0
   * @maxLength 255
   */
  designFsPath?: string
  /**
   * @minLength 0
   * @maxLength 255
   */
  designCode?: string
  /**
   * 确认
   * @format int32
   */
  customerChecked?: number
  /**
   * 设计时间
   * @format date-time
   */
  designedTime: string
  /**
   * 排序
   * @format int32
   */
  sortNo?: number
  /**
   * 当前状态 待分配，待设计，设计中，已初稿，已定稿，已取消)
   * @minLength 0
   * @maxLength 30
   */
  curStatus?: string
  oldTypesetInfo?: string
  designOutgoShop?: string
  /** 设计文件名 */
  designFileName?: string
  /**
   * 稿件类型
   * @format int32
   */
  designFileType?: number
  /** 生产文件格式 */
  designProduceType?: string
  /**
   * 开始设计时间
   * @format date-time
   */
  designStartTime?: string
  /**
   * 确定初稿时间
   * @format date-time
   */
  designCompletedTime?: string
  /**
   * 确认定稿时间
   * @format date-time
   */
  designFinalTime?: string
  /**
   * 设计师佣金
   * @format int32
   */
  designerCommission?: number
  /** 备注 */
  remark?: string
  /**
   * 设计师id
   * @format int64
   */
  designerId?: number
  designOriginPath?: string
  /** @format int32 */
  designStatus?: number
  fontName?: string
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
}

/** 评论模块 */
export interface ErpProduceFlowComments {
  redisCache?: RedisCache
  /** @format int64 */
  flowCommentId?: number
  /**
   * 提醒人
   * @minLength 0
   * @maxLength 255
   */
  flowCommentAt?: string
  /**
   * 评论人
   * @minLength 0
   * @maxLength 255
   */
  flowCommentCreator?: string
  flowCommentContent?: string
  /**
   * 评论时间
   * @format date-time
   */
  commentTime?: string
  /**
   * 软删除标志
   * @format int32
   */
  delFlag?: number
  /**
   * 图片
   * @minLength 0
   * @maxLength 255
   */
  flowCommentImg?: string
  flowCommentAtName?: string
}

export interface ErpProduceFlowRecord {
  /** @format int64 */
  produceFlowId?: number
  field?: string
  /** @format int64 */
  updateUserId?: number
  name?: string
  oldValue?: string
  newValue?: string
  recordType?: string
  /** @format date-time */
  updateTime?: string
  widgetName?: string
  updateUserName?: string
}

export interface ErpProduceFlowVo {
  /** @format int64 */
  produceFlowId?: number
  /**
   * 创建人
   * @minLength 0
   * @maxLength 255
   */
  flowCreateUser?: string
  /**
   * 生产大单号
   * @minLength 0
   * @maxLength 255
   */
  flowProduceNo?: string
  /**
   * 订单信息
   * @minLength 0
   * @maxLength 255
   */
  systemOrderNoInfo?: string
  /**
   * 店铺名称
   * @minLength 0
   * @maxLength 255
   */
  flowStoreName: string
  /**
   * 跟单人
   * @minLength 0
   * @maxLength 255
   */
  thirdUserNick?: string
  customer?: string
  /**
   * 跟单人mc
   * @minLength 0
   * @maxLength 255
   */
  thirdUserName?: string
  /**
   * 客户联系 旺旺名
   * @minLength 0
   * @maxLength 255
   * @pattern ^[^*]*$
   */
  flowTbName: string
  /**
   * 收件人名称
   * @minLength 0
   * @maxLength 255
   * @pattern ^[^*]*$
   */
  flowRecvName: string
  /**
   * 收件人地址（省市区）
   * @minLength 0
   * @maxLength 255
   * @pattern ^[^*]*$
   */
  flowRecvAddress: string
  /**
   * 收件人详细地址
   * @minLength 0
   * @maxLength 255
   * @pattern ^[^*]*$
   */
  flowRecvArea: string
  /**
   * 收件人电话
   * @minLength 0
   * @maxLength 255
   * @pattern ^[^*]*$
   */
  flowRecvPhone: string
  /**
   * 物流信息
   * @minLength 0
   * @maxLength 255
   */
  flowLogisticsInfo?: string
  /**
   * 物流单号
   * @minLength 0
   * @maxLength 255
   */
  flowLogisticsNo?: string
  /**
   * 必选标志
   * @minLength 0
   * @maxLength 500
   */
  flowMarkList: string
  flowMarkListName?: string
  /**
   * 真实数量
   * @format int32
   */
  productRealNum: number
  /**
   * 基础信息
   * @minLength 0
   * @maxLength 255
   */
  productSimpleInfo?: string
  /**
   * 材质信息
   * @minLength 0
   * @maxLength 255
   */
  productSimpleMaterial: string
  /**
   * 工艺信息
   * @minLength 0
   * @maxLength 1000
   */
  productSimpleCraft: string
  /**
   * 样品信息
   * @minLength 0
   * @maxLength 255
   */
  flowSampleInfo?: string
  /**
   * 订单设计时间
   * @format date-time
   */
  orderDesignedTime?: string
  /**
   * 计划完成时间
   * @format date-time
   */
  orderPlanCompleteTime?: string
  /**
   * 生产进度
   * @minLength 0
   * @maxLength 255
   */
  flowLastestProgressInfo?: string
  /**
   * 最新生产进度更新时间
   * @format date-time
   */
  flowLastestProgressTime?: string
  /**
   * 排序
   * @format int32
   */
  sortNo?: number
  /**
   *   { name: "待确认", id: '-2' },
   *   { name: "未财审", id: '-1' },
   *   { name: "未完成", id: '0' },
   *   { name: "已提交", id: '1' },
   *   { name: "生产回退", id: '2' },
   *   { name: "冻结", id: '3' },
   *   { name: "排单完成", id: '4' },
   *   { name: "生产中", id: '5' },
   *   { name: "生产完成", id: '6' },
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
   * 货品code
   * @minLength 0
   * @maxLength 255
   */
  flowProductCode: string
  /**
   * 货品名称
   * @minLength 0
   * @maxLength 255
   */
  flowProductName: string
  /** 货品备注 */
  flowProductRemark?: string
  /**
   * 货品分类
   * @minLength 0
   * @maxLength 255
   */
  flowProductCate: string
  /**
   * 原始大单货品数
   * @format int64
   */
  systemOrderProdCount?: number
  userId?: string
  /** 是否包邮 */
  isPostage?: string
  /** 付款类型 */
  payType?: string
  quoteOrderCode?: string
  /** @format date-time */
  createTime?: string
  produceUserNick?: string
  thirdLineProdPayed?: string
  productAmount?: string
  repeatedFlowOrderNo?: string
  afterSaleUserList?: string
  /** 订单当前标识 */
  orderCurMarker?: string
  /** 设计工单内容 */
  orderDesignContent?: string
  /**
   * 款数
   * @format int32
   */
  productStyleCount?: number
  flowSplice?: string
  groupId?: string
  itemId?: string
  designerName?: string
  /** @format int64 */
  systemOrderId?: number
  designList?: ErpProduceDesign[]
  product?: string
  /** @format int64 */
  costCostAmount?: number
  /** @format int64 */
  totalPay?: number
  amountImg?: string
  comments?: ErpProduceFlowComments[]
  flowRecords?: ErpProduceFlowRecord[]
  updateOrderRecord?: JsonNode
  updateProductRecord?: JsonNode
  sellingWareCode?: string
  examineList?: ErpSystemOrderExamine[]
  erpFlowExpressFee?: string
  /** @format int64 */
  erpOrderRushFee?: number
  flowCreateUserName?: string
  produceUserNickName?: string
}

export type MessageListener = any

export interface PageErpProduceFlowVo {
  records?: ErpProduceFlowVo[]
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

export interface RPageErpProduceFlowVo {
  /** @format int32 */
  code?: number
  msg?: string
  data?: PageErpProduceFlowVo
  success?: boolean
}

export interface RedisCache {
  redisTemplate?: RedisTemplate
  seq?: string
}

export interface RedisClientInfo {
  /** @format int64 */
  outputBufferLength?: number
  /** @format int64 */
  patternSubscrbtions?: number
  /** @format int64 */
  multiCommandContext?: number
  /** @format int64 */
  outputListLength?: number
  /** @format int64 */
  channelSubscribtions?: number
  /** @format int64 */
  outputBufferMemoryUsage?: number
  /** @format int64 */
  age?: number
  /** @format int64 */
  bufferLength?: number
  addressPort?: string
  /** @format int64 */
  bufferFreeSpace?: number
  name?: string
  flags?: string
  fileDescriptor?: string
  events?: string
  /** @format int64 */
  databaseId?: number
  /** @format int64 */
  idle?: number
  lastCommand?: string
}

export interface RedisClusterConnection {
  closed?: boolean
  sentinelConnection?: RedisSentinelConnection
  pipelined?: boolean
  queueing?: boolean
  nativeConnection?: any
  subscribed?: boolean
  subscription?: Subscription
  clientList?: RedisClientInfo[]
  clientName?: string
}

export interface RedisConnection {
  closed?: boolean
  sentinelConnection?: RedisSentinelConnection
  pipelined?: boolean
  queueing?: boolean
  nativeConnection?: any
  subscribed?: boolean
  subscription?: Subscription
  clientList?: RedisClientInfo[]
  clientName?: string
}

export interface RedisConnectionFactory {
  connection?: RedisConnection
  convertPipelineAndTxResults?: boolean
  sentinelConnection?: RedisSentinelConnection
  clusterConnection?: RedisClusterConnection
}

export interface RedisSentinelConnection {
  open?: boolean
}

export type RedisSerializerObject = any

export type RedisSerializerString = any

export interface RedisTemplate {
  connectionFactory?: RedisConnectionFactory
  enableTransactionSupport?: boolean
  exposeConnection?: boolean
  enableDefaultSerializer?: boolean
  defaultSerializer?: RedisSerializerObject
  keySerializer?: RedisSerializerObject
  valueSerializer?: RedisSerializerObject
  hashKeySerializer?: RedisSerializerObject
  hashValueSerializer?: RedisSerializerObject
  stringSerializer?: RedisSerializerString
  scriptExecutor?: ScriptExecutorObject
  beanClassLoader?: {
    parent?: {
      name?: string
      unnamedModule?: {
        layer?: any
        name?: string
        descriptor?: {
          open?: boolean
          automatic?: boolean
        }
        annotations?: any[]
        declaredAnnotations?: any[]
        named?: boolean
        /** @uniqueItems true */
        packages?: string[]
      }
      defaultAssertionStatus?: boolean
      registeredAsParallelCapable?: boolean
      definedPackages?: {
        name?: string
        annotations?: any[]
        declaredAnnotations?: any[]
        sealed?: boolean
        specificationTitle?: string
        specificationVersion?: string
        specificationVendor?: string
        implementationTitle?: string
        implementationVersion?: string
        implementationVendor?: string
      }[]
    }
    name?: string
    unnamedModule?: {
      layer?: any
      name?: string
      descriptor?: {
        open?: boolean
        automatic?: boolean
      }
      annotations?: any[]
      declaredAnnotations?: any[]
      named?: boolean
      /** @uniqueItems true */
      packages?: string[]
    }
    defaultAssertionStatus?: boolean
    registeredAsParallelCapable?: boolean
    definedPackages?: {
      name?: string
      annotations?: any[]
      declaredAnnotations?: any[]
      sealed?: boolean
      specificationTitle?: string
      specificationVersion?: string
      specificationVendor?: string
      implementationTitle?: string
      implementationVersion?: string
      implementationVendor?: string
    }[]
  }
  clientList?: RedisClientInfo[]
  requiredConnectionFactory?: RedisConnectionFactory
}

export type ScriptExecutorObject = any

export interface Subscription {
  alive?: boolean
  listener?: MessageListener
  patterns?: string[][]
  channels?: string[][]
}

export interface ErpMpzjMatchCraft {
  /**
   * 匹配id
   * @format int64
   */
  matchId?: number
  /** 匹配工艺名称 */
  matchMpCraftCode?: string
  /** 匹配工艺名称 */
  matchMpCraftName?: string
  /** 匹配点三工艺名称 */
  matchDiansanCraftName?: string
  /** @format int64 */
  matchDiansanCraftId?: number
  matchSdStandValue?: string
  /**
   * 工艺属性类型（0：代表无属性，1代表只有1个纯数字属性 2固定值）
   * @format byte
   */
  matchExtraAttrType?: string
  matchMpAttrCode?: string
  matchMpAttrValueCode?: string
  /**
   * 排序
   * @format byte
   */
  sortNo?: string
}

export interface ErpMpzjMatchSku {
  /**
   * 匹配id
   * @format int64
   */
  matchId?: number
  /** 匹配sku名称 */
  matchProductSkuCode?: string
  /** 匹配sku名称 */
  matchProductSkuName?: string
  /** @format int64 */
  matchDiansanSkuId?: number
  /** 点三sku名称 */
  matchDiansanSkuName?: string
  /**
   * 排序
   * @format byte
   */
  sortNo?: string
}

export interface ErpMpzjMatchVo {
  /**
   * 匹配id
   * @format int64
   */
  matchId?: number
  /** 名片产品编码 */
  matchMpCode?: string
  /** 名片产品名称 */
  matchMpName?: string
  /** 名片产品分类编码 */
  matchMpCateCode?: string
  /** 名片产品分类名称 */
  matchMpCateName?: string
  matchDiansanCategoryIds?: string
  /** 产品基本信息 */
  elementList?: string
  /** 盛大材质 */
  typeList?: string
  /** 盛大工艺 */
  craftIst?: string
  /** 尺寸 */
  sizeGroup?: string
  /** 备注 */
  remark?: string
  /**
   * 排序
   * @format byte
   */
  sortNo?: string
  /**
   * 当前状态 0 启用 , -1 禁用 (前端展示)
   * @format byte
   */
  curStatus?: string
  /**
   * 分类状态 0 正常 , -1 软删除 (后端过滤)
   * @format byte
   */
  isDel?: string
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
  matchCraftList?: ErpMpzjMatchCraft[]
  matchSkuList?: ErpMpzjMatchSku[]
}

export interface ErpMpzjMatchQo {
  /**
   * 匹配id
   * @format int64
   */
  matchId?: number
  /** 名片产品编码 */
  matchMpCode?: string
  /** 名片产品名称 */
  matchMpName?: string
  /** 名片产品分类编码 */
  matchMpCateCode?: string
  /** 名片产品分类名称 */
  matchMpCateName?: string
  matchDiansanCategoryIds?: string
  /** 产品基本信息 */
  elementList?: string
  /** 盛大材质 */
  typeList?: string
  /** 盛大工艺 */
  craftIst?: string
  /** 尺寸 */
  sizeGroup?: string
  /** 备注 */
  remark?: string
  /**
   * 排序
   * @format byte
   */
  sortNo?: string
  /**
   * 当前状态 0 启用 , -1 禁用 (前端展示)
   * @format byte
   */
  curStatus?: string
  /**
   * 分类状态 0 正常 , -1 软删除 (后端过滤)
   * @format byte
   */
  isDel?: string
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
  /** @format int32 */
  page?: number
  /** @format int32 */
  pageSize?: number
  /** @format date-time */
  createStartTime?: string
  /** @format date-time */
  createEndTime?: string
}

export interface ErpMpzjMatchMain {
  /**
   * 匹配id
   * @format int64
   */
  matchId?: number
  /** 名片产品编码 */
  matchMpCode?: string
  /** 名片产品名称 */
  matchMpName?: string
  /** 名片产品分类编码 */
  matchMpCateCode?: string
  /** 名片产品分类名称 */
  matchMpCateName?: string
  matchDiansanCategoryIds?: string
  /** 产品基本信息 */
  elementList?: string
  /** 盛大材质 */
  typeList?: string
  /** 盛大工艺 */
  craftIst?: string
  /** 尺寸 */
  sizeGroup?: string
  /** 备注 */
  remark?: string
  /**
   * 排序
   * @format byte
   */
  sortNo?: string
  /**
   * 当前状态 0 启用 , -1 禁用 (前端展示)
   * @format byte
   */
  curStatus?: string
  /**
   * 分类状态 0 正常 , -1 软删除 (后端过滤)
   * @format byte
   */
  isDel?: string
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
}

export interface ErpProductMatchCraft {
  /** @format int64 */
  matchId?: number
  matchProductCraftCode?: string
  matchProductCraftName?: string
  matchDiansanCraftName?: string
  /** @format int32 */
  matchExtraAttrType?: number
  productCraftAttrCode?: string
  productCraftAttrValueCode?: string
  /** @format int32 */
  sortNo?: number
  /** @format int64 */
  matchDiansanCraftId?: number
}

export interface ErpProductMatchSku {
  /** @format int64 */
  matchId?: number
  matchProductSkuCode?: string
  matchProductSkuName?: string
  matchDiansanSkuName?: string
  matchDiansanSkuId?: string
  /** @format int32 */
  sortNo?: number
}

export interface ErpProductMatchVo {
  /** @format int64 */
  matchId?: number
  matchProductCode?: string
  matchProductName?: string
  matchQuoteCode?: string
  matchQuoteName?: string
  matchDiansanCategory: string
  remark?: string
  /** @format int32 */
  sortNo?: number
  /** @format int32 */
  curStatus?: number
  /** @format int32 */
  isDel?: number
  /** @format int32 */
  updateVersion?: number
  matchLengthAttrCode?: string
  matchWidthAttrCode?: string
  matchKindAttrCode?: string
  matchCountAttrCode?: string
  matchDiansanCategoryIds?: string
  /**
   * 创建时间
   * @format date-time
   */
  createTime?: string
  matchCraftList?: ErpProductMatchCraft[]
  matchSkuList?: ErpProductMatchSku[]
}

export interface ErpProductMatchQo {
  /** @format int32 */
  page?: number
  /** @format int32 */
  pageSize?: number
  /**
   * 匹配id
   * @format int64
   */
  matchId?: number
  /** 匹配产品编码 */
  matchProductCode?: string
  /** 匹配产品名称 */
  matchProductName?: string
  /** 匹配报价编码 */
  matchQuoteCode?: string
  /** 匹配报价名称 */
  matchQuoteName?: string
  /** 匹配报价分类 */
  matchDiansanCategory?: string
  /** @format date-time */
  createStartTime?: string
  /** @format date-time */
  createEndTime?: string
}

export interface ErpProductMatchMain {
  /** @format int64 */
  matchId?: number
  matchProductCode?: string
  matchProductName?: string
  matchQuoteCode?: string
  matchQuoteName?: string
  matchDiansanCategory: string
  remark?: string
  /** @format int32 */
  sortNo?: number
  /** @format int32 */
  curStatus?: number
  /** @format int32 */
  isDel?: number
  /** @format int32 */
  updateVersion?: number
  matchLengthAttrCode?: string
  matchWidthAttrCode?: string
  matchKindAttrCode?: string
  matchCountAttrCode?: string
  matchDiansanCategoryIds?: string
  /**
   * 创建时间
   * @format date-time
   */
  createTime?: string
}

/** ERP发票数据 */
export interface ErpInvoiceData {
  /**
   * 主键ID
   * @format int64
   */
  id?: number
  /** 店铺名称 */
  shopName?: string
  /** 昵称 */
  nickName?: string
  /** 订单编号 */
  orderNo?: string
  /** 发票类型（如：专票/普票） */
  invoiceType?: string
  /** 购买方名称 */
  buyerName?: string
  /** 购买方纳税人识别号 */
  buyerTaxNo?: string
  /** 购买方地址 */
  buyerAddress?: string
  /** 购买方电话 */
  buyerPhone?: string
  /** 购买方开户银行 */
  buyerBankName?: string
  /** 购买方银行账号 */
  buyerBankAccount?: string
  /** 备注 */
  remark?: string
  /** 购买方邮箱 */
  buyerEmail?: string
  /** 品名 */
  itemName?: string
  /** 数量 */
  quantity?: string
  /** 金额 */
  amount?: string
  /** 开票税盘信息 */
  taxDiskInfo?: string
  /** 开票日期 */
  invoiceDate?: string
  /** 发票编号 */
  invoiceNo?: string
  /** 创建时间 */
  createTime?: string
}

export interface ErpInvoiceDataBatchDTO {
  dataList?: ErpInvoiceData[]
}

export interface ErpInvoicePageDTO {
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
  productCodes?: string[]
  /** @format date-time */
  createStartTime?: string
  /** @format date-time */
  createEndTime?: string
  isDel?: string
  codes?: string[]
  /** 店铺名称 */
  shopName?: string
  /** 昵称 */
  nickName?: string
  /** 订单编号 */
  orderNo?: string
  /** 发票类型（如：专票/普票） */
  invoiceType?: string
  /** 购买方名称 */
  buyerName?: string
  /** 购买方纳税人识别号 */
  buyerTaxNo?: string
  /** 购买方地址 */
  buyerAddress?: string
  /** 购买方电话 */
  buyerPhone?: string
  /** 购买方开户银行 */
  buyerBankName?: string
  /** 购买方银行账号 */
  buyerBankAccount?: string
  /** 备注 */
  remark?: string
  /** 购买方邮箱 */
  buyerEmail?: string
  /** 品名 */
  itemName: string
  /** 数量 */
  quantity?: string
  /** 金额 */
  amount?: string
  /** 开票税盘信息 */
  taxDiskInfo?: string
  /** 开票日期 */
  invoiceDate?: string
  /** 发票编号 */
  invoiceNo?: string
}

export interface GlobalConfig {
  /** @format int32 */
  idConfig?: number
  /** @format int32 */
  category?: number
  globalKey?: string
  globalValue?: string
}

export interface ErpFlowProductSnap {
  /** @format int64 */
  flowProductId?: number
  flowProductSnap?: string
}

export interface ErpProduceFinanceAccount {
  /** @format int64 */
  accountId?: number
  accountName?: string
  accountNo?: string
  accountInfo?: string
  accountDesc?: string
  /** @format int64 */
  createUser?: number
  /** @format date-time */
  createTime?: string
  /** @format int64 */
  curStatus?: number
  /** @format int32 */
  isDel?: number
}

export interface ErpProduceFinanceFlowVo {
  /** @format int64 */
  relFlowId?: number
  /** @format int64 */
  recordId?: number
  erpProduceFlowNo?: string
  /** @format int64 */
  erpFlowCostPay?: number
  erpFlowExpressFee?: string
  erpFlowQuoteCode?: string
  erpFlowPayImg?: string
  updateUser?: string
  /** @format date-time */
  updateTime?: string
  /** 生产大单模块 */
  financeFlow?: ErpProduceFlow
  snap?: ErpFlowProductSnap
  produceFinanceProdList?: ErpProduceFinanceProd[]
}

export interface ErpProduceFinanceOrder {
  /** @format int64 */
  recordId?: number
  erpSystemOrderNo?: string
  /** @format int64 */
  erpSystemOrderId?: number
  /** @format int32 */
  erpOrderTotalPay?: number
  erpOrderPayImg?: string
  erpOrderPayType?: string
  erpOrderPayTypeReason?: string
  /** @format int64 */
  erpOrderTotalFee?: number
  erpOrderOtherFee?: string
  erpSystemOtherReason?: string
  remark?: string
  createUser?: string
  /** @format date-time */
  createTime?: string
  curStatus?: string
  updateUser?: string
  /** @format date-time */
  updateTime?: string
  /** @format int64 */
  erpOrderPayAccount?: number
  /** @format int64 */
  erpOrderPayTax?: number
  /** @format int64 */
  erpOrderNotPay?: number
  /** @format int64 */
  erpOrderRushFee?: number
  createUserName?: string
  updateUserName?: string
}

export interface ErpProduceFinanceProd {
  /** @format int64 */
  relProdId?: number
  /** @format int64 */
  relFlowId?: number
  mateName?: string
  mateCode?: string
  craftName?: string
  craftCode?: string
  /** @format int32 */
  costFee?: number
  quoteCode?: string
  costFeeDetail?: string
  /** @format int32 */
  costFactory?: number
  costFactoryDetail?: string
  prodName?: string
  prodCode?: string
}

/** 生产大单模块 */
export interface ErpProduceFlow {
  /** @format int64 */
  produceFlowId?: number
  /**
   * 创建人
   * @minLength 0
   * @maxLength 255
   */
  flowCreateUser?: string
  /**
   * 生产大单号
   * @minLength 0
   * @maxLength 255
   */
  flowProduceNo?: string
  /**
   * 订单信息
   * @minLength 0
   * @maxLength 255
   */
  systemOrderNoInfo?: string
  /**
   * 店铺名称
   * @minLength 0
   * @maxLength 255
   */
  flowStoreName: string
  /**
   * 跟单人
   * @minLength 0
   * @maxLength 255
   */
  thirdUserNick?: string
  customer?: string
  /**
   * 跟单人mc
   * @minLength 0
   * @maxLength 255
   */
  thirdUserName?: string
  /**
   * 客户联系 旺旺名
   * @minLength 0
   * @maxLength 255
   * @pattern ^[^*]*$
   */
  flowTbName: string
  /**
   * 收件人名称
   * @minLength 0
   * @maxLength 255
   * @pattern ^[^*]*$
   */
  flowRecvName: string
  /**
   * 收件人地址（省市区）
   * @minLength 0
   * @maxLength 255
   * @pattern ^[^*]*$
   */
  flowRecvAddress: string
  /**
   * 收件人详细地址
   * @minLength 0
   * @maxLength 255
   * @pattern ^[^*]*$
   */
  flowRecvArea: string
  /**
   * 收件人电话
   * @minLength 0
   * @maxLength 255
   * @pattern ^[^*]*$
   */
  flowRecvPhone: string
  /**
   * 物流信息
   * @minLength 0
   * @maxLength 255
   */
  flowLogisticsInfo?: string
  /**
   * 物流单号
   * @minLength 0
   * @maxLength 255
   */
  flowLogisticsNo?: string
  /**
   * 必选标志
   * @minLength 0
   * @maxLength 500
   */
  flowMarkList: string
  flowMarkListName?: string
  /**
   * 真实数量
   * @format int32
   */
  productRealNum: number
  /**
   * 基础信息
   * @minLength 0
   * @maxLength 255
   */
  productSimpleInfo?: string
  /**
   * 材质信息
   * @minLength 0
   * @maxLength 255
   */
  productSimpleMaterial: string
  /**
   * 工艺信息
   * @minLength 0
   * @maxLength 1000
   */
  productSimpleCraft: string
  /**
   * 样品信息
   * @minLength 0
   * @maxLength 255
   */
  flowSampleInfo?: string
  /**
   * 订单设计时间
   * @format date-time
   */
  orderDesignedTime?: string
  /**
   * 计划完成时间
   * @format date-time
   */
  orderPlanCompleteTime?: string
  /**
   * 生产进度
   * @minLength 0
   * @maxLength 255
   */
  flowLastestProgressInfo?: string
  /**
   * 最新生产进度更新时间
   * @format date-time
   */
  flowLastestProgressTime?: string
  /**
   * 排序
   * @format int32
   */
  sortNo?: number
  /**
   *   { name: "待确认", id: '-2' },
   *   { name: "未财审", id: '-1' },
   *   { name: "未完成", id: '0' },
   *   { name: "已提交", id: '1' },
   *   { name: "生产回退", id: '2' },
   *   { name: "冻结", id: '3' },
   *   { name: "排单完成", id: '4' },
   *   { name: "生产中", id: '5' },
   *   { name: "生产完成", id: '6' },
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
   * 货品code
   * @minLength 0
   * @maxLength 255
   */
  flowProductCode: string
  /**
   * 货品名称
   * @minLength 0
   * @maxLength 255
   */
  flowProductName: string
  /** 货品备注 */
  flowProductRemark?: string
  /**
   * 货品分类
   * @minLength 0
   * @maxLength 255
   */
  flowProductCate: string
  /**
   * 原始大单货品数
   * @format int64
   */
  systemOrderProdCount?: number
  userId?: string
  /** 是否包邮 */
  isPostage?: string
  /** 付款类型 */
  payType?: string
  quoteOrderCode?: string
  /** @format date-time */
  createTime?: string
  produceUserNick?: string
  thirdLineProdPayed?: string
  productAmount?: string
  repeatedFlowOrderNo?: string
  afterSaleUserList?: string
  /** 订单当前标识 */
  orderCurMarker?: string
  /** 设计工单内容 */
  orderDesignContent?: string
  /**
   * 款数
   * @format int32
   */
  productStyleCount?: number
  flowSplice?: string
  groupId?: string
  itemId?: string
  designerName?: string
  flowCreateUserName?: string
  produceUserNickName?: string
}

export interface ErpSystemFinanceVo {
  /** @format int64 */
  recordId?: number
  erpSystemOrderNo?: string
  /** @format int64 */
  erpSystemOrderId?: number
  /** @format int32 */
  erpOrderTotalPay?: number
  erpOrderPayImg?: string
  erpOrderPayType?: string
  erpOrderPayTypeReason?: string
  /** @format int64 */
  erpOrderTotalFee?: number
  erpOrderOtherFee?: string
  erpSystemOtherReason?: string
  remark?: string
  createUser?: string
  /** @format date-time */
  createTime?: string
  curStatus?: string
  updateUser?: string
  /** @format date-time */
  updateTime?: string
  /** @format int64 */
  erpOrderPayAccount?: number
  /** @format int64 */
  erpOrderPayTax?: number
  /** @format int64 */
  erpOrderNotPay?: number
  /** @format int64 */
  erpOrderRushFee?: number
  /** 点三订单模型 */
  systemOrder?: ErpSystemOrder
  financeAccount?: ErpProduceFinanceAccount
  financeOrderList?: ErpProduceFinanceOrder[]
  financeFlowList?: ErpProduceFinanceFlowVo[]
  compensationOrderList?: ErpProduceFinanceOrder[]
  createUserName?: string
  updateUserName?: string
}

export interface ErpProduceFinanceFlow {
  /** @format int64 */
  relFlowId?: number
  /** @format int64 */
  recordId?: number
  erpProduceFlowNo?: string
  /** @format int64 */
  erpFlowCostPay?: number
  erpFlowExpressFee?: string
  erpFlowQuoteCode?: string
  erpFlowPayImg?: string
  updateUser?: string
  /** @format date-time */
  updateTime?: string
}

export interface ErpProduceFinanceOrderVo {
  /** @format int64 */
  recordId?: number
  erpSystemOrderNo?: string
  /** @format int64 */
  erpSystemOrderId?: number
  /** @format int32 */
  erpOrderTotalPay?: number
  erpOrderPayImg?: string
  erpOrderPayType?: string
  erpOrderPayTypeReason?: string
  /** @format int64 */
  erpOrderTotalFee?: number
  erpOrderOtherFee?: string
  erpSystemOtherReason?: string
  remark?: string
  createUser?: string
  /** @format date-time */
  createTime?: string
  curStatus?: string
  updateUser?: string
  /** @format date-time */
  updateTime?: string
  /** @format int64 */
  erpOrderPayAccount?: number
  /** @format int64 */
  erpOrderPayTax?: number
  /** @format int64 */
  erpOrderNotPay?: number
  /** @format int64 */
  erpOrderRushFee?: number
  financeFlowList?: ErpProduceFinanceFlow[]
  createUserName?: string
  updateUserName?: string
}

export interface ErpProduceFlowQo {
  /** @format int64 */
  produceFlowId?: number
  /**
   * 创建人
   * @minLength 0
   * @maxLength 255
   */
  flowCreateUser?: string
  /**
   * 生产大单号
   * @minLength 0
   * @maxLength 255
   */
  flowProduceNo?: string
  /**
   * 订单信息
   * @minLength 0
   * @maxLength 255
   */
  systemOrderNoInfo?: string
  /**
   * 店铺名称
   * @minLength 0
   * @maxLength 255
   */
  flowStoreName: string
  /**
   * 跟单人
   * @minLength 0
   * @maxLength 255
   */
  thirdUserNick?: string
  customer?: string
  /**
   * 跟单人mc
   * @minLength 0
   * @maxLength 255
   */
  thirdUserName?: string
  /**
   * 客户联系 旺旺名
   * @minLength 0
   * @maxLength 255
   * @pattern ^[^*]*$
   */
  flowTbName: string
  /**
   * 收件人名称
   * @minLength 0
   * @maxLength 255
   * @pattern ^[^*]*$
   */
  flowRecvName: string
  /**
   * 收件人地址（省市区）
   * @minLength 0
   * @maxLength 255
   * @pattern ^[^*]*$
   */
  flowRecvAddress: string
  /**
   * 收件人详细地址
   * @minLength 0
   * @maxLength 255
   * @pattern ^[^*]*$
   */
  flowRecvArea: string
  /**
   * 收件人电话
   * @minLength 0
   * @maxLength 255
   * @pattern ^[^*]*$
   */
  flowRecvPhone: string
  /**
   * 物流信息
   * @minLength 0
   * @maxLength 255
   */
  flowLogisticsInfo?: string
  /**
   * 物流单号
   * @minLength 0
   * @maxLength 255
   */
  flowLogisticsNo?: string
  /**
   * 必选标志
   * @minLength 0
   * @maxLength 500
   */
  flowMarkList: string
  flowMarkListName?: string
  /**
   * 真实数量
   * @format int32
   */
  productRealNum: number
  /**
   * 基础信息
   * @minLength 0
   * @maxLength 255
   */
  productSimpleInfo?: string
  /**
   * 材质信息
   * @minLength 0
   * @maxLength 255
   */
  productSimpleMaterial: string
  /**
   * 工艺信息
   * @minLength 0
   * @maxLength 1000
   */
  productSimpleCraft: string
  /**
   * 样品信息
   * @minLength 0
   * @maxLength 255
   */
  flowSampleInfo?: string
  /**
   * 订单设计时间
   * @format date-time
   */
  orderDesignedTime?: string
  /**
   * 计划完成时间
   * @format date-time
   */
  orderPlanCompleteTime?: string
  /**
   * 生产进度
   * @minLength 0
   * @maxLength 255
   */
  flowLastestProgressInfo?: string
  /**
   * 最新生产进度更新时间
   * @format date-time
   */
  flowLastestProgressTime?: string
  /**
   * 排序
   * @format int32
   */
  sortNo?: number
  /**
   *   { name: "待确认", id: '-2' },
   *   { name: "未财审", id: '-1' },
   *   { name: "未完成", id: '0' },
   *   { name: "已提交", id: '1' },
   *   { name: "生产回退", id: '2' },
   *   { name: "冻结", id: '3' },
   *   { name: "排单完成", id: '4' },
   *   { name: "生产中", id: '5' },
   *   { name: "生产完成", id: '6' },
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
   * 货品code
   * @minLength 0
   * @maxLength 255
   */
  flowProductCode: string
  /**
   * 货品名称
   * @minLength 0
   * @maxLength 255
   */
  flowProductName: string
  /** 货品备注 */
  flowProductRemark?: string
  /**
   * 货品分类
   * @minLength 0
   * @maxLength 255
   */
  flowProductCate: string
  /**
   * 原始大单货品数
   * @format int64
   */
  systemOrderProdCount?: number
  userId?: string
  /** 是否包邮 */
  isPostage?: string
  /** 付款类型 */
  payType?: string
  quoteOrderCode?: string
  /** @format date-time */
  createTime?: string
  produceUserNick?: string
  thirdLineProdPayed?: string
  productAmount?: string
  repeatedFlowOrderNo?: string
  afterSaleUserList?: string
  /** 订单当前标识 */
  orderCurMarker?: string
  /** 设计工单内容 */
  orderDesignContent?: string
  /**
   * 款数
   * @format int32
   */
  productStyleCount?: number
  flowSplice?: string
  groupId?: string
  itemId?: string
  designerName?: string
  mark?: string
  /** @format int32 */
  page?: number
  /** @format int32 */
  pageSize?: number
  /** @format date-time */
  createStartTime?: string
  /** @format date-time */
  createEndTime?: string
  userIds?: string
  statusList?: number[]
  noHaveMark?: string
  haveMark?: string
  cateList?: string[]
  flowCreateUserName?: string
  produceUserNickName?: string
}

export interface RString {
  /** @format int32 */
  code?: number
  msg?: string
  data?: string
  success?: boolean
}

export interface PageErpProduceFlow {
  records?: ErpProduceFlow[]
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

export interface RPageErpProduceFlow {
  /** @format int32 */
  code?: number
  msg?: string
  data?: PageErpProduceFlow
  success?: boolean
}

export interface ErpProduceFinanceOrderQo {
  /** @format int64 */
  recordId?: number
  erpSystemOrderNo?: string
  /** @format int64 */
  erpSystemOrderId?: number
  /** @format int32 */
  erpOrderTotalPay?: number
  erpOrderPayImg?: string
  erpOrderPayType?: string
  erpOrderPayTypeReason?: string
  /** @format int64 */
  erpOrderTotalFee?: number
  erpOrderOtherFee?: string
  erpSystemOtherReason?: string
  remark?: string
  createUser?: string
  /** @format date-time */
  createTime?: string
  curStatus?: string
  updateUser?: string
  /** @format date-time */
  updateTime?: string
  /** @format int64 */
  erpOrderPayAccount?: number
  /** @format int64 */
  erpOrderPayTax?: number
  /** @format int64 */
  erpOrderNotPay?: number
  /** @format int64 */
  erpOrderRushFee?: number
  /** @format int32 */
  page?: number
  /** @format int32 */
  pageSize?: number
  /** @format date-time */
  createStartTime?: string
  /** @format date-time */
  createEndTime?: string
  statusList?: string[]
  createUserName?: string
  updateUserName?: string
}

export interface PageErpSystemFinanceVo {
  records?: ErpSystemFinanceVo[]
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

export interface RPageErpSystemFinanceVo {
  /** @format int32 */
  code?: number
  msg?: string
  data?: PageErpSystemFinanceVo
  success?: boolean
}

export interface ErpProduceFinanceAccountQo {
  /** @format int64 */
  accountId?: number
  accountName?: string
  accountNo?: string
  accountInfo?: string
  accountDesc?: string
  /** @format int64 */
  createUser?: number
  /** @format date-time */
  createTime?: string
  /** @format int64 */
  curStatus?: number
  /** @format int32 */
  isDel?: number
  /** @format int32 */
  page?: number
  /** @format int32 */
  pageSize?: number
  /** @format date-time */
  createStartTime?: string
  /** @format date-time */
  createEndTime?: string
  userIds?: string
}

export interface PageErpProduceFinanceAccount {
  records?: ErpProduceFinanceAccount[]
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

export interface RPageErpProduceFinanceAccount {
  /** @format int32 */
  code?: number
  msg?: string
  data?: PageErpProduceFinanceAccount
  success?: boolean
}

export interface ErpProduceFlowDto {
  /** @format int64 */
  produceFlowId?: number
  /**
   * 创建人
   * @minLength 0
   * @maxLength 255
   */
  flowCreateUser?: string
  /**
   * 生产大单号
   * @minLength 0
   * @maxLength 255
   */
  flowProduceNo?: string
  /**
   * 订单信息
   * @minLength 0
   * @maxLength 255
   */
  systemOrderNoInfo?: string
  /**
   * 店铺名称
   * @minLength 0
   * @maxLength 255
   */
  flowStoreName: string
  /**
   * 跟单人
   * @minLength 0
   * @maxLength 255
   */
  thirdUserNick?: string
  customer?: string
  /**
   * 跟单人mc
   * @minLength 0
   * @maxLength 255
   */
  thirdUserName?: string
  /**
   * 样品信息
   * @minLength 0
   * @maxLength 255
   */
  flowSampleInfo?: string
  /**
   * 客户联系 旺旺名
   * @minLength 0
   * @maxLength 255
   */
  flowTbName?: string
  /**
   * 收件人名称
   * @minLength 0
   * @maxLength 255
   */
  flowRecvName?: string
  /**
   * 收件人地址（省市区）
   * @minLength 0
   * @maxLength 255
   */
  flowRecvAddress?: string
  /**
   * 收件人详细地址
   * @minLength 0
   * @maxLength 255
   */
  flowRecvArea?: string
  /**
   * 收件人电话
   * @minLength 0
   * @maxLength 255
   */
  flowRecvPhone?: string
  /**
   * 物流信息
   * @minLength 0
   * @maxLength 255
   */
  flowLogisticsInfo?: string
  /**
   * 物流单号
   * @minLength 0
   * @maxLength 255
   */
  flowLogisticsNo?: string
  flowMarkList?: string
  flowMarkListName?: string
  /**
   * 订单设计时间
   * @format date-time
   */
  orderDesignedTime?: string
  /**
   * 计划完成时间
   * @format date-time
   */
  orderPlanCompleteTime?: string
  /**
   * 排序
   * @format int32
   */
  sortNo?: number
  /**
   * 当前状态 0 为完成 , 1  生产大单完成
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
   * 原始大单货品数
   * @format int64
   */
  systemOrderProdCount?: number
  userId?: string
  /** 是否包邮 */
  isPostage?: string
  /** 付款类型 */
  payType?: string
  /** @format date-time */
  createTime?: string
  produceUserNick?: string
  thirdLineProdPayed?: string
  productAmount?: string
  repeatedFlowOrderNo?: string
  afterSaleUserList?: string
  /** @format int64 */
  systemOrderId?: number
  /** @format int64 */
  totalPay?: number
  designList?: ErpProduceDesign[]
  comments?: ErpProduceFlowComments[]
  flowList?: Flow[]
  financeOrder?: ErpProduceFinanceOrder
  flowCreateUserName?: string
  produceUserNickName?: string
}

export interface Flow {
  flowProduceNo?: string
  amountImg?: string
  /** @format int64 */
  costCostAmount?: number
  product?: string
  sellingWareCode?: string
  quoteOrderCode?: string
  /**
   * 真实数量
   * @format int32
   */
  productRealNum: number
  /**
   * 基础信息
   * @minLength 0
   * @maxLength 255
   */
  productSimpleInfo?: string
  /**
   * 材质信息
   * @minLength 0
   * @maxLength 255
   */
  productSimpleMaterial: string
  /**
   * 工艺信息
   * @minLength 0
   * @maxLength 1000
   */
  productSimpleCraft: string
  /**
   * 货品code
   * @minLength 0
   * @maxLength 255
   */
  flowProductCode: string
  /**
   * 货品名称
   * @minLength 0
   * @maxLength 255
   */
  flowProductName: string
  /** 货品备注 */
  flowProductRemark?: string
  /**
   * 货品分类
   * @minLength 0
   * @maxLength 255
   */
  flowProductCate: string
  erpFlowExpressFee?: string
  /** @format int32 */
  curStatus?: number
  flowSplice?: string
  itemId?: string
  designList?: ErpProduceDesign[]
}

/** 店铺财务记录汇总 */
export interface ErpProduceFinanceRecords {
  /**
   * 财务记录ID
   * @format int32
   */
  recordId?: number
  /**
   * 店铺ID
   * @format int32
   */
  shopId?: number
  /** 店铺编码 */
  shopCode?: string
  /** 店铺名称 */
  shopName?: string
  /**
   * 记录日期
   * @format date-time
   */
  recordDate?: string
  /**
   * 常规费用（分）
   * @format int32
   */
  regularExpenses?: number
  /**
   * 推广费用（分）
   * @format int32
   */
  promotionFee?: number
  /**
   * 钉钉报销费用（分）
   * @format int32
   */
  dingtalkReimbursement?: number
  /**
   * 员工工资（分）
   * @format int32
   */
  employeeSalary?: number
  /**
   * 运营费用（分）
   * @format int32
   */
  operationSalary?: number
  /**
   * 分摊成本（分）
   * @format int32
   */
  sharedCosts?: number
  /**
   * 快递费用（分）
   * @format int32
   */
  expressFee?: number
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
   * 更新人ID
   * @format int64
   */
  updateUser?: number
}

export interface ErpFinanceRecordQO {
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
  productCodes?: string[]
  /** @format date-time */
  createStartTime?: string
  /** @format date-time */
  createEndTime?: string
  isDel?: string
  codes?: string[]
  storeList?: number[]
}

/** 运营费用明细 */
export interface ErpProduceFinanceOperating {
  /**
   * 运营费用记录ID
   * @format int64
   */
  operatingId?: number
  /**
   * 店铺ID
   * @format int64
   */
  shopId?: number
  /** 店铺编码 */
  shopCode?: string
  /** 店铺名称 */
  shopName?: string
  /**
   * 运营费用金额（分）
   * @format int32
   */
  operatingExpense?: number
  /**
   * 运营费用发生日期
   * @format date-time
   */
  operatingDate?: string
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
   * 更新人ID
   * @format int64
   */
  updateUser?: number
}

export interface RLong {
  /** @format int32 */
  code?: number
  msg?: string
  /** @format int64 */
  data?: number
  success?: boolean
}

export interface IPageErpProduceFinanceOperating {
  /** @format int64 */
  size?: number
  records?: ErpProduceFinanceOperating[]
  /** @format int64 */
  total?: number
  /** @format int64 */
  pages?: number
  /** @format int64 */
  current?: number
}

export interface RIPageErpProduceFinanceOperating {
  /** @format int32 */
  code?: number
  msg?: string
  data?: IPageErpProduceFinanceOperating
  success?: boolean
}

export interface ErpProduceFileConfig {
  /**
   * id
   * @format int64
   */
  fileConfigId?: number
  /**
   * 文件系统名称
   * @minLength 0
   * @maxLength 255
   */
  fileConfigName: string
  /**
   * 文件系统链接
   * @minLength 0
   * @maxLength 255
   */
  webdavUrl: string
  /**
   * 文件系统用户
   * @minLength 0
   * @maxLength 255
   */
  webdavUsername: string
  /**
   * 文件系统密码
   * @minLength 0
   * @maxLength 500
   */
  webdavPassword: string
  /**
   * 文件系统路径
   * @minLength 0
   * @maxLength 255
   */
  webdavPath: string
  /**
   * @minLength 0
   * @maxLength 255
   */
  remark?: string
}

export interface ErpProduceFileTag {
  /**
   * id
   * @format int64
   */
  fileTagId?: number
  /**
   * 标签类型 中文
   * @minLength 0
   * @maxLength 255
   */
  fileTagType: string
  /**
   * 标签名称 中文
   * @minLength 0
   * @maxLength 255
   */
  fileTagName: string
}

export interface RListErpProduceFileTag {
  /** @format int32 */
  code?: number
  msg?: string
  data?: ErpProduceFileTag[]
  success?: boolean
}

export interface ErpExpoUser {
  /** @format int64 */
  sysExpoId?: number
  sysExpoName?: string
  sysExpoSex?: string
  sysExpoRole?: string
  sysExpoCompanyName?: string
  sysExpoIndustry?: string
  sysExpoPhone?: string
  remark?: string
  /** @format date-time */
  createTime?: string
}

export interface ErpProduceWareOrders {
  /** @format int64 */
  id?: number
  orderName?: string
  wareOrders?: string
  createId?: string
  createName?: string
  /** @format date-time */
  createTime?: string
  createUserName?: string
}

export interface ErpAfterSalesStatistics {
  /** @format int64 */
  id?: number
  /** 店铺名称 */
  storeName?: string
  /** @format int64 */
  createId?: number
  /** 产品类型 */
  productType?: string
  /** 客户名称 */
  customerName?: string
  /** 联系人 */
  contactPerson?: string
  /** 电话 */
  phone?: string
  /** 地址 */
  address?: string
  companySize?: string
  mainProducts?: string
  printingNotes?: string
  processNotes?: string
  packagingNotes?: string
  coreGoals?: string
  keyIssues?: string
  /**
   * 创建时间
   * @format date-time
   */
  createTime?: string
  text1?: string
  text2?: string
  text3?: string
  text4?: string
  text5?: string
  /** 客户唯一标识 */
  customerOpenid?: string
  /** 登记人 */
  createName?: string
}

export interface ErpAfterSalesStatisticsQo {
  /** @format int64 */
  id?: number
  /** 店铺名称 */
  storeName?: string
  /** @format int64 */
  createId?: number
  /** 产品类型 */
  productType?: string
  /** 客户名称 */
  customerName?: string
  /** 联系人 */
  contactPerson?: string
  /** 电话 */
  phone?: string
  /** 地址 */
  address?: string
  companySize?: string
  mainProducts?: string
  printingNotes?: string
  processNotes?: string
  packagingNotes?: string
  coreGoals?: string
  keyIssues?: string
  /**
   * 创建时间
   * @format date-time
   */
  createTime?: string
  text1?: string
  text2?: string
  text3?: string
  text4?: string
  text5?: string
  /** 客户唯一标识 */
  customerOpenid?: string
  /** @format int32 */
  page?: number
  /** @format int32 */
  pageSize?: number
  conditions?: string
  /** @format date-time */
  createStartTime?: string
  /** @format date-time */
  createEndTime?: string
  thirdOrderNo?: string
  flowNo?: string
  systemNo?: string
  createIdList?: string[]
  shopList?: string[]
  /** 登记人 */
  createName?: string
}

export interface CustomerQo {
  customerId?: string
  customerName?: string
  openBuyerId?: string
  shopName?: string[]
}

export interface CustomerHistoryVo {
  /** @format int64 */
  id?: number
  /** 店铺名称 */
  storeName?: string
  /** @format int64 */
  createId?: number
  /** 产品类型 */
  productType?: string
  /** 客户名称 */
  customerName?: string
  /** 联系人 */
  contactPerson?: string
  /** 电话 */
  phone?: string
  /** 地址 */
  address?: string
  companySize?: string
  mainProducts?: string
  printingNotes?: string
  processNotes?: string
  packagingNotes?: string
  coreGoals?: string
  keyIssues?: string
  /**
   * 创建时间
   * @format date-time
   */
  createTime?: string
  text1?: string
  text2?: string
  text3?: string
  text4?: string
  text5?: string
  /** 客户唯一标识 */
  customerOpenid?: string
  /**
   * 订单数量
   * @format int32
   */
  s3OrderCount?: number
  /**
   * 订单总金额
   * @format double
   */
  s3OrderTotal?: number
  /**
   * 设计单数量
   * @format int32
   */
  designCount?: number
  /**
   * 原始退款单数量
   * @format int32
   */
  refundCount?: number
  /**
   * 原始退款单总金额
   * @format int64
   */
  refundTotal?: number
  /**
   * 售后关联单数量
   * @format int32
   */
  relationCount?: number
  /**
   * 售后关联单总金额
   * @format int64
   */
  relationTotal?: number
  /** 登记人 */
  createName?: string
}

export interface RCustomerHistoryVo {
  /** @format int32 */
  code?: number
  msg?: string
  data?: CustomerHistoryVo
  success?: boolean
}

export interface ErpDiansanTypesetHurry {
  /** @format int64 */
  produceOrderId?: number
  produceTypesetNo?: string
  typesetStatus?: string
  remark?: string
  /** @format date-time */
  updateTime?: string
  /** @format int64 */
  fkTypesetId?: number
  /** @format date-time */
  createTime?: string
  notifyUserList?: string
  /** @format int64 */
  delUser?: number
  /** @format int64 */
  createUser?: number
  /** @format int32 */
  flagColor?: number
  createUserName?: string
  delUserName?: string
}

export interface ErpDiansanTypesetOrderRel {
  /** @format int64 */
  relId?: number
  /** @format int64 */
  produceOrderId?: number
  produceTypesetNo?: string
  orderNo?: string
  orderFileName?: string
  designNo?: string
  diansanCurprop?: string
  /** @format int64 */
  systemProdId?: number
  /** @format int32 */
  prodLength?: number
  /** @format int32 */
  prodWidth?: number
  typesetStatus?: string
  /** @format int32 */
  prodCount?: number
  fileUrl?: string
}

export interface ErpDiansanTypesettingVo {
  /** @format int64 */
  produceOrderId?: number
  produceTypesetNo?: string
  typesetFileName?: string
  /** @format int32 */
  needFastProduce?: number
  createUser?: string
  processRemark?: string
  machineType?: string
  skuName?: string
  /** @format int64 */
  skuId?: number
  /** @format int32 */
  skuLength?: number
  /** @format int32 */
  skuWidth?: number
  /** @format int32 */
  count?: number
  /** @format int32 */
  totalCount?: number
  processNameList?: string
  processIdList?: string
  processType?: string
  /** @format date-time */
  createTime?: string
  typesetImage?: string
  typesetStatus?: string
  typesetCutCount?: string
  orderRelList?: ErpDiansanTypesetOrderRel[]
  typesetFormula?: string
  prodFormula?: string
  completeCraft?: string[]
  unCompleteCraft?: string[]
}

export interface ErpDiansanSkuCost {
  /** @format int64 */
  costSkuId?: number
  /** @format int64 */
  skuId?: number
  /** @format int32 */
  startNum?: number
  /** @format int32 */
  endNum?: number
  /** @format int32 */
  fromQuoteStartNum?: number
  /** @format int32 */
  insertLeft?: number
  /** @format int32 */
  costEachOne?: number
  /** @format int32 */
  costMustStart?: number
  /** @format int32 */
  needLength?: number
  /** @format int32 */
  needWidth?: number
  /** @format int32 */
  needCount?: number
}

export interface ErpDiansanSkuVo {
  /** @format int64 */
  skuId?: number
  /** @format int64 */
  spuId?: number
  spuName?: string
  specName?: string
  spuCateName?: string
  skuName?: string
  skuCode?: string
  skuMark?: string
  skuCostList?: ErpDiansanSkuCost[]
}

export interface ErpDiansanProcessCost {
  /** @format int64 */
  costProcessId?: number
  /** @format int64 */
  processId?: number
  /** @format int32 */
  startNum?: number
  /** @format int32 */
  endNum?: number
  /** @format int32 */
  fromQuoteStartNum?: number
  /** @format int32 */
  insertLeft?: number
  /** @format int32 */
  costEachOne?: number
  /** @format int32 */
  costMustStart?: number
  /** @format int32 */
  needLength?: number
  /** @format int32 */
  needWidth?: number
  /** @format int32 */
  needCount?: number
}

export interface ErpDiansanProcessVo {
  /** @format int64 */
  processId?: number
  processName?: string
  processCate?: string
  processType?: string
  processRemark?: string
  relCraft?: string
  relCraftName?: string
  processCostList?: ErpDiansanProcessCost[]
}

export interface ErpDiansanCraftVo {
  /** @format int64 */
  craftId?: number
  craftName?: string
  craftType?: string
  craftCode?: string
}

export interface ErpCrystalMarkReport {
  /** @format int64 */
  id?: number
  /** @format int64 */
  length?: number
  /** @format int64 */
  width?: number
  /** @format int32 */
  quantity?: number
  /** @format int64 */
  customerArea?: number
  /** @format int64 */
  customerPrice?: number
  customerFilename?: string
  typesetNo?: string
  executor?: string
  /** @format date-time */
  uploadTime?: string
  reportMonth?: string
  remark?: string
}

export interface ErpDiansanSku {
  /** @format int64 */
  skuId?: number
  /** @format int64 */
  spuId?: number
  spuName?: string
  specName?: string
  spuCateName?: string
  skuName?: string
  skuCode?: string
  skuMark?: string
}

export interface ErpDiansanTypesettingQo {
  /** @format int64 */
  produceOrderId?: number
  produceTypesetNo?: string
  typesetFileName?: string
  /** @format int32 */
  needFastProduce?: number
  createUser?: string
  processRemark?: string
  machineType?: string
  skuName?: string
  /** @format int64 */
  skuId?: number
  /** @format int32 */
  skuLength?: number
  /** @format int32 */
  skuWidth?: number
  /** @format int32 */
  count?: number
  /** @format int32 */
  totalCount?: number
  processNameList?: string
  processIdList?: string
  processType?: string
  /** @format date-time */
  createTime?: string
  typesetImage?: string
  typesetStatus?: string
  typesetCutCount?: string
  storeName?: string
  /** @format int32 */
  page?: number
  /** @format int32 */
  pageSize?: number
}

export interface ErpDiansanTypesetOrder {
  /** @format int64 */
  produceOrderId?: number
  produceTypesetNo?: string
  typesetFileName?: string
  /** @format int32 */
  needFastProduce?: number
  createUser?: string
  processRemark?: string
  machineType?: string
  skuName?: string
  /** @format int64 */
  skuId?: number
  /** @format int32 */
  skuLength?: number
  /** @format int32 */
  skuWidth?: number
  /** @format int32 */
  count?: number
  /** @format int32 */
  totalCount?: number
  processNameList?: string
  processIdList?: string
  processType?: string
  /** @format date-time */
  createTime?: string
  typesetImage?: string
  typesetStatus?: string
  typesetCutCount?: string
}

export interface PageErpDiansanTypesettingVo {
  records?: ErpDiansanTypesettingVo[]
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

export interface RPageErpDiansanTypesettingVo {
  /** @format int32 */
  code?: number
  msg?: string
  data?: PageErpDiansanTypesettingVo
  success?: boolean
}

export interface ErpDiansanSkuQo {
  /** @format int64 */
  skuId?: number
  /** @format int64 */
  spuId?: number
  spuName?: string
  specName?: string
  spuCateName?: string
  skuName?: string
  skuCode?: string
  skuMark?: string
  /** @format int32 */
  page?: number
  /** @format int32 */
  pageSize?: number
}

export interface PageErpDiansanSkuVo {
  records?: ErpDiansanSkuVo[]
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

export interface RPageErpDiansanSkuVo {
  /** @format int32 */
  code?: number
  msg?: string
  data?: PageErpDiansanSkuVo
  success?: boolean
}

export interface RListErpDiansanSku {
  /** @format int32 */
  code?: number
  msg?: string
  data?: ErpDiansanSku[]
  success?: boolean
}

export interface RErpDiansanSkuVo {
  /** @format int32 */
  code?: number
  msg?: string
  data?: ErpDiansanSkuVo
  success?: boolean
}

export interface ErpDiansanProcessQo {
  /** @format int64 */
  processId?: number
  processName?: string
  processCate?: string
  processType?: string
  processRemark?: string
  relCraft?: string
  relCraftName?: string
  /** @format int32 */
  page?: number
  /** @format int32 */
  pageSize?: number
}

export interface PageErpDiansanProcessVo {
  records?: ErpDiansanProcessVo[]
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

export interface RPageErpDiansanProcessVo {
  /** @format int32 */
  code?: number
  msg?: string
  data?: PageErpDiansanProcessVo
  success?: boolean
}

export interface ErpDiansanProcess {
  /** @format int64 */
  processId?: number
  processName?: string
  processCate?: string
  processType?: string
  processRemark?: string
  relCraft?: string
  relCraftName?: string
}

export interface RListErpDiansanProcess {
  /** @format int32 */
  code?: number
  msg?: string
  data?: ErpDiansanProcess[]
  success?: boolean
}

export interface ErpDiansanCraftQo {
  /** @format int64 */
  craftId?: number
  craftName?: string
  craftType?: string
  craftCode?: string
  /** @format int32 */
  page?: number
  /** @format int32 */
  pageSize?: number
}

export interface PageErpDiansanCraftVo {
  records?: ErpDiansanCraftVo[]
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

export interface RPageErpDiansanCraftVo {
  /** @format int32 */
  code?: number
  msg?: string
  data?: PageErpDiansanCraftVo
  success?: boolean
}

export interface ErpDiansanCraft {
  /** @format int64 */
  craftId?: number
  craftName?: string
  craftType?: string
  craftCode?: string
}

export interface RListErpDiansanCraft {
  /** @format int32 */
  code?: number
  msg?: string
  data?: ErpDiansanCraft[]
  success?: boolean
}

export interface RErpDiansanCraftVo {
  /** @format int32 */
  code?: number
  msg?: string
  data?: ErpDiansanCraftVo
  success?: boolean
}

export interface CrystalMarkReportQo {
  /** @format int64 */
  id?: number
  /** @format int64 */
  length?: number
  /** @format int64 */
  width?: number
  /** @format int32 */
  quantity?: number
  /** @format int64 */
  customerArea?: number
  /** @format int64 */
  customerPrice?: number
  customerFilename?: string
  typesetNo?: string
  executor?: string
  /** @format date-time */
  uploadTime?: string
  reportMonth?: string
  remark?: string
  /** @format int32 */
  page?: number
  /** @format int32 */
  pageSize?: number
  conditions?: string
  /** @format date-time */
  createStartTime?: string
  /** @format date-time */
  createEndTime?: string
}

export interface PageErpCrystalMarkReport {
  records?: ErpCrystalMarkReport[]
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

export interface RPageErpCrystalMarkReport {
  /** @format int32 */
  code?: number
  msg?: string
  data?: PageErpCrystalMarkReport
  success?: boolean
}

export interface ErpProduceDesignVo {
  /**
   * 设计单id
   * @format int64
   */
  flowDesignId?: number
  /**
   * 设计师
   * @minLength 0
   * @maxLength 60
   */
  designerName: string
  /**
   * 文件图片
   * @minLength 0
   * @maxLength 255
   */
  designImage?: string
  /**
   * 文件路径
   * @minLength 0
   * @maxLength 255
   */
  designFsPath?: string
  /**
   * @minLength 0
   * @maxLength 255
   */
  designCode?: string
  /**
   * 确认
   * @format int32
   */
  customerChecked?: number
  /**
   * 设计时间
   * @format date-time
   */
  designedTime: string
  /**
   * 排序
   * @format int32
   */
  sortNo?: number
  /**
   * 当前状态 待分配，待设计，设计中，已初稿，已定稿，已取消)
   * @minLength 0
   * @maxLength 30
   */
  curStatus?: string
  oldTypesetInfo?: string
  designOutgoShop?: string
  /** 设计文件名 */
  designFileName?: string
  /**
   * 稿件类型
   * @format int32
   */
  designFileType?: number
  /** 生产文件格式 */
  designProduceType?: string
  /**
   * 开始设计时间
   * @format date-time
   */
  designStartTime?: string
  /**
   * 确定初稿时间
   * @format date-time
   */
  designCompletedTime?: string
  /**
   * 确认定稿时间
   * @format date-time
   */
  designFinalTime?: string
  /**
   * 设计师佣金
   * @format int32
   */
  designerCommission?: number
  /** 备注 */
  remark?: string
  /**
   * 设计师id
   * @format int64
   */
  designerId?: number
  designOriginPath?: string
  /** @format int32 */
  designStatus?: number
  fontName?: string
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
  /** @format int64 */
  produceFlowId: number
  updateDesignRecord?: JsonNode
  confirm?: boolean
}

export interface ErpDesignStrategyDTO {
  /**
   * 主键
   * @format int64
   */
  designStrategyId?: number
  /** 设计分配策略名称 */
  designStrategyName?: string
  /**
   * 当前状态 0 启用, -1 禁用
   * @format int32
   */
  curStatus?: number
  /**
   * 排序
   * @format int32
   */
  sortNo?: number
  /**
   * 是否删除
   * @format int32
   */
  isDel?: number
  /**
   * 更新版本号(数据库同步锁)
   * @format int32
   */
  updateVersion?: number
  /** 店铺列表 */
  shopList?: string
  /**
   * 最大设计单数的权重
   * @format int32
   */
  maxDesignNumScore?: number
  /**
   * 最大待设计单数的权重
   * @format int32
   */
  maxWaitNumScore?: number
  /**
   * 业务能力的权重
   * @format int32
   */
  abilityScore?: number
  /** 关联限制条件列表 */
  limitRelList?: ErpDesignStrategyLimitRel[]
}

/** 关联限制条件列表 */
export interface ErpDesignStrategyLimitRel {
  /**
   * 主键
   * @format int64
   */
  id?: number
  /**
   * 分配策略ID
   * @format int64
   */
  designStrategyId?: number
  /**
   * 设计师ID
   * @format int64
   */
  designerId?: number
  /**
   * 最大设计单数
   * @format int32
   */
  maxDesignNum?: number
  /**
   * 最大待设计单数
   * @format int32
   */
  maxWaitNum?: number
  /**
   * 设计师能力分值
   * @format int32
   */
  designerScore?: number
  /** 限制条件列表 */
  strategyLimitList?: string
}

export interface ErpDesignStrategy {
  /**
   * 主键
   * @format int64
   */
  designStrategyId?: number
  /** 设计分配策略名称 */
  designStrategyName?: string
  /**
   * 当前状态 0 启用, -1 禁用
   * @format int32
   */
  curStatus?: number
  /**
   * 排序
   * @format int32
   */
  sortNo?: number
  /**
   * 是否删除
   * @format int32
   */
  isDel?: number
  /**
   * 更新版本号(数据库同步锁)
   * @format int32
   */
  updateVersion?: number
  /** 店铺列表 */
  shopList?: string
  /**
   * 最大设计单数的权重
   * @format int32
   */
  maxDesignNumScore?: number
  /**
   * 最大待设计单数的权重
   * @format int32
   */
  maxWaitNumScore?: number
  /**
   * 业务能力的权重
   * @format int32
   */
  abilityScore?: number
}

export interface PageErpDesignStrategy {
  records?: ErpDesignStrategy[]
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

export interface RPageErpDesignStrategy {
  /** @format int32 */
  code?: number
  msg?: string
  data?: PageErpDesignStrategy
  success?: boolean
}

export interface DesignStrategyBatchDTO {
  strategyIdList?: number[]
  /** 关联限制条件列表 */
  limitRelList?: ErpDesignStrategyLimitRel[]
}

export interface ErpDesignDTO {
  /** 设计单号 */
  flowDesignIdList?: number[]
  /** 订单id集合 */
  orderIdList?: number[]
  /**
   * 设计师id
   * @format int64
   */
  designerId?: number
  /** 设计师名 */
  designerName?: string
  /** 文件格式 */
  fileType?: string
}

export interface ErpDesignPageQO {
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
  productCodes?: string[]
  /** @format date-time */
  createStartTime?: string
  /** @format date-time */
  createEndTime?: string
  isDel?: string
  codes?: string[]
  /** 订单编号 */
  systemOrderNo?: string
  /** 生产大单号 */
  flowOrderNo?: string
  /** 来源店铺 */
  flowStoreName?: string
  /** 所属部门 */
  designerDeptName?: string
  /** 工单状态 */
  designStatus?: number[]
  /** 设计师 */
  designerName?: string
  /**
   * 稿件类型
   * @format int32
   */
  designFileType?: number
  /** 用户id */
  userIdList?: number[]
  storeList?: number[]
  markList?: string[]
  flowTbName?: string
  designFileName?: string
  designFrom?: string
}

export interface DesignPage {
  records?: ErpDesignPageVO[]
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
  /**
   * 加急数量
   * @format int64
   */
  markFastCount?: number
  /**
   * 未处理数量
   * @format int64
   */
  unprocessedCount?: number
  /** @format int64 */
  pages?: number
}

export interface ErpDesignPageVO {
  /**
   * 设计单id
   * @format int64
   */
  flowDesignId?: number
  /** 店铺名称 */
  flowStoreName?: string
  /** 订单标识 */
  flowMarkList?: string
  flowMarkListName?: string
  /** 业务员 */
  salesman?: string
  /** 设计工单编号 */
  designCode?: string
  /** 设计师 */
  designerName?: string
  /** 工单状态 */
  designStatus?: string
  /** 设计文件名 */
  designFileName?: string
  /** 工单文件路径 */
  designFsPath?: string
  designOriginPath?: string
  /** 文件图片，缩略图 */
  designImage?: string
  /**
   * 稿件类型
   * @format int32
   */
  designFileType?: number
  /** 稿件类型 */
  designFileTypeName?: string
  /** 字体名字 */
  fontName?: string
  /** 工单文件 */
  fileData?: string
  /**
   * 订单id
   * @format int64
   */
  orderId?: number
  /**
   * 生产大单id
   * @format int64
   */
  flowId?: number
  /** 三方订单id */
  thirdOrderNo?: string
  /** 生产大单号 */
  flowProduceNo?: string
  /**
   * 订单状态 0 未完成, 1 已提交, 2 生产退回, 3 冻结, 4 排单完成, 5 生产中, 6 生产完成
   * @format int32
   */
  flowStatus?: number
  /** 客户联系旺旺名 */
  flowTbName?: string
  /** 货品备注 */
  flowProductRemark?: string
  /** 备注 */
  remark?: string
  /** 创建人 */
  flowCreateUser?: string
  /** 创建人名称 */
  flowCreateUserName?: string
  /**
   * 创建时间
   * @format date-time
   */
  createTime?: string
  /**
   * 开始设计时间
   * @format date-time
   */
  designStartTime?: string
  /**
   * 确定初稿时间
   * @format date-time
   */
  designCompletedTime?: string
  /**
   * 确认定稿时间
   * @format date-time
   */
  designFinalTime?: string
  /** 设计单提成 */
  designerCommission?: string
}

export interface RDesignPage {
  /** @format int32 */
  code?: number
  msg?: string
  data?: DesignPage
  success?: boolean
}

export interface ErpDiansanDesignOrderQo {
  /**
   * id
   * @format int64
   */
  id?: number
  /** 店铺名称 */
  posName?: string
  /** 业务员 */
  auditOpName?: string
  /** 业务员旺旺号 */
  opThirdNick?: string
  /** 设计工单编号 */
  code?: string
  /** 旗帜 */
  flag?: string
  /** 缩略图 */
  picUrl?: string
  /** 稿件类型 */
  manuscriptType?: string
  /** 商品名称 */
  sputitles?: string
  /** 订单编号 */
  orderCode?: string
  /** 文件地址 */
  filepath?: string
  /** 文件名称 */
  title?: string
  /** 客户网名 */
  buyerNick?: string
  /** 供应商 */
  supplierName?: string
  /** 工单状态 */
  status?: string
  /** 设计师 */
  workerName?: string
  /** 设计师旺旺号 */
  workerThirdNick?: string
  /**
   * 创建时间
   * @format date-time
   */
  createTime?: string
  /** 锁单原因 */
  lockReasonName?: string
  /** 备注 */
  remark?: string
  /** 订单本地备注 */
  orderRemark?: string
  /** 工单文件 */
  fileData?: string
  /**
   * 更新时间
   * @format date-time
   */
  updateTime?: string
  /**
   * workerId
   * @format int64
   */
  workerId?: number
  /** @format int64 */
  dsDesignId?: number
  /** 提交状态 */
  submitStatus?: string
  /** @format int32 */
  page?: number
  /** @format int32 */
  pageSize?: number
  /** @format date-time */
  createStartTime?: string
  /** @format date-time */
  createEndTime?: string
}

export interface ErpSystemProduceRelation {
  /** @format int64 */
  produceFlowId?: number
  flowChildInfoRelType?: string
  /** @format int64 */
  flowChildInfoId?: number
}

export interface DesignCommissionPage {
  records?: ErpDesignCommissionVO[]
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
  /** @format int32 */
  totalCommission?: number
  /** @format int64 */
  pages?: number
}

export interface ErpDesignCommissionVO {
  /**
   * 设计单id
   * @format int64
   */
  flowDesignId?: number
  /** 部门 */
  deptName?: string
  /** 设计工单编号 */
  designCode?: string
  /** 货品编码 */
  flowProductCode?: string
  /** 货品名称 */
  flowProductName?: string
  /** 店铺名称 */
  flowStoreName?: string
  /**
   * 款数
   * @format int32
   */
  productStyleCount?: number
  /**
   * 设计师id
   * @format int64
   */
  designerId?: number
  /** 设计师 */
  designerName?: string
  /**
   * 订单id
   * @format int64
   */
  orderId?: number
  /** 三方订单id */
  thirdOrderNo?: string
  /** 生产大单号 */
  flowProduceNo?: string
  /**
   * 设计单提成
   * @format int32
   */
  designerCommission?: number
}

export interface RDesignCommissionPage {
  /** @format int32 */
  code?: number
  msg?: string
  data?: DesignCommissionPage
  success?: boolean
}

export interface ErpLogisticsWaybillTemplateRel {
  logisticsCode?: string
  templateUrl?: string
}

export interface ErpDeliveryTrackingQo {
  trackingNo?: string
  parentTrackingNo?: string
  /** @format int32 */
  trackingType?: number
  /** @format int32 */
  trackingStatus?: number
  expressCode?: string
  expressName?: string
  receiverName?: string
  mobile?: string
  province?: string
  city?: string
  /** @format int32 */
  page?: number
  /** @format int32 */
  pageSize?: number
}

export interface PageErpDeliveryTracking {
  records?: ErpDeliveryTracking[]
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

export interface RPageErpDeliveryTracking {
  /** @format int32 */
  code?: number
  msg?: string
  data?: PageErpDeliveryTracking
  success?: boolean
}

/** 产品关联公式列表 */
export interface ErpDesignCommissionQuoteDTO {
  /**
   * 自增ID
   * @format int64
   */
  commissionId?: number
  /**
   * 设计提成id
   * @format int64
   */
  designCommissionId?: number
  /**
   * 区间起点
   * @format int32
   */
  startNum?: number
  /**
   * 区间终点
   * @format int32
   */
  endNum?: number
  /**
   * 左侧新增
   * @format int32
   */
  insertLeft?: number
  /**
   * 起步费（分）
   * @format int32
   */
  startAmount?: number
  /**
   * 每款费用（分）
   * @format int32
   */
  quoteEachPiece?: number
  /**
   * 公差
   * @format int32
   */
  commonD?: number
  /** 产品编码集合 */
  productCodeList?: string[]
}

export interface ErpDesignPlanDTO {
  /**
   * id主键，自增
   * @format int64
   */
  designCommissionId?: number
  /** 设计提成编码 */
  designCommissionCode?: string
  /** 设计提成名称 */
  designCommissionName?: string
  /** 设计提成说明 */
  designStrategyDescription?: string
  /**
   * 当前状态，0 启用，-1 禁用（前端展示）
   * @format int32
   */
  curStatus?: number
  /**
   * 排序
   * @format int32
   */
  sortNo?: number
  /**
   * 是否删除，0 未删除
   * @format int32
   */
  isDel?: number
  /**
   * 更新版本号（数据库同步锁）
   * @format int32
   */
  updateVersion?: number
  /** 适用部门列表 */
  shopRelList?: number[]
  /** 产品关联公式列表 */
  quoteList?: ErpDesignCommissionQuoteDTO[]
}

export interface ErpProduceFlowCommentsVo {
  redisCache?: RedisCache
  /** @format int64 */
  flowCommentId?: number
  /**
   * 提醒人
   * @minLength 0
   * @maxLength 255
   */
  flowCommentAt?: string
  /**
   * 评论人
   * @minLength 0
   * @maxLength 255
   */
  flowCommentCreator?: string
  flowCommentContent?: string
  /**
   * 评论时间
   * @format date-time
   */
  commentTime?: string
  /**
   * 软删除标志
   * @format int32
   */
  delFlag?: number
  /**
   * 图片
   * @minLength 0
   * @maxLength 255
   */
  flowCommentImg?: string
  flowCommentAtName?: string
  /** @format int64 */
  produceFlowId: number
  flowProduceNo?: string
}

export interface TextCard {
  title?: string
  description?: string
  url?: string
  btntxt?: string
  urlNo?: string
}

export interface ErpHurryBoardRecordExtra {
  /** @format int64 */
  extraId?: number
  /** @format int64 */
  recordId?: number
  content?: string
  remark?: string
  oldState?: string
  newState?: string
  /** @format date-time */
  createTime?: string
  /** @format int64 */
  createUser?: number
  createUserName?: string
}

export interface ErpHurryBoard {
  /** @format int64 */
  boardId?: number
  /** @format int64 */
  nextBoardId?: number
  nextBoardName?: string
  boardName?: string
  visibleIds?: string
  visibleNames?: Record<string, string>[]
  /** @format int32 */
  isNormal?: number
  stateList?: string
  stateNameList?: Record<string, string>[]
  /** @format date-time */
  createTime?: string
  /** @format int64 */
  createUser?: number
  remark?: string
  /** @format int32 */
  sortNo?: number
  /** @format int32 */
  curStatus?: number
  /** @format int32 */
  isDel?: number
  /** @format int32 */
  updateVersion?: number
  createUserName?: string
}

export interface ErpHurryBoardRecordQo {
  /**
   * id
   * @format int64
   */
  recordId?: number
  /**
   * 白板id
   * @format int64
   */
  boardId?: number
  /**
   * 文件名称
   * @minLength 0
   * @maxLength 255
   */
  fileName?: string
  /**
   * 备注
   * @minLength 0
   * @maxLength 255
   */
  remark?: string
  /**
   * 备注图片
   * @minLength 0
   * @maxLength 255
   */
  remarkImage?: string
  /**
   * 状态
   * @minLength 0
   * @maxLength 15
   */
  state?: string
  stateName?: string
  /**
   * 创建时间
   * @format date-time
   */
  createTime?: string
  /**
   * 创建人
   * @format int64
   */
  createUser?: number
  fileImage?: string
  /**
   * 完成时间
   * @format date-time
   */
  completeTime?: string
  /**
   * 完成人
   * @format int64
   */
  completeUser?: number
  address?: string
  /** @format int32 */
  page?: number
  /** @format int32 */
  pageSize?: number
  /** @format date-time */
  createStartTime?: string
  /** @format date-time */
  createEndTime?: string
  /** @format date-time */
  completeStartTime?: string
  /** @format date-time */
  completeEndTime?: string
  typesetNo?: string
  customerId?: string
  typesetCutCount?: string
  createUserName?: string
  completeUserName?: string
}

export interface ErpHurryBoardQo {
  /** @format int64 */
  boardId?: number
  /** @format int64 */
  nextBoardId?: number
  nextBoardName?: string
  boardName?: string
  visibleIds?: string
  visibleNames?: Record<string, string>[]
  /** @format int32 */
  isNormal?: number
  stateList?: string
  stateNameList?: Record<string, string>[]
  /** @format date-time */
  createTime?: string
  /** @format int64 */
  createUser?: number
  remark?: string
  /** @format int32 */
  sortNo?: number
  /** @format int32 */
  curStatus?: number
  /** @format int32 */
  isDel?: number
  /** @format int32 */
  updateVersion?: number
  mark?: string
  /** @format int32 */
  page?: number
  /** @format int32 */
  pageSize?: number
  /** @format date-time */
  createStartTime?: string
  /** @format date-time */
  createEndTime?: string
  createUserName?: string
}

export interface RErpHurryBoard {
  /** @format int32 */
  code?: number
  msg?: string
  data?: ErpHurryBoard
  success?: boolean
}

export interface ErpHurryBoardRecord {
  /**
   * id
   * @format int64
   */
  recordId?: number
  /**
   * 白板id
   * @format int64
   */
  boardId?: number
  /**
   * 文件名称
   * @minLength 0
   * @maxLength 255
   */
  fileName?: string
  /**
   * 备注
   * @minLength 0
   * @maxLength 255
   */
  remark?: string
  /**
   * 备注图片
   * @minLength 0
   * @maxLength 255
   */
  remarkImage?: string
  /**
   * 状态
   * @minLength 0
   * @maxLength 15
   */
  state?: string
  stateName?: string
  /**
   * 创建时间
   * @format date-time
   */
  createTime?: string
  /**
   * 创建人
   * @format int64
   */
  createUser?: number
  fileImage?: string
  /**
   * 完成时间
   * @format date-time
   */
  completeTime?: string
  /**
   * 完成人
   * @format int64
   */
  completeUser?: number
  address?: string
  createUserName?: string
  completeUserName?: string
}

export interface RListErpShop {
  /** @format int32 */
  code?: number
  msg?: string
  data?: ErpShop[]
  success?: boolean
}

export interface RMapStringObject {
  /** @format int32 */
  code?: number
  msg?: string
  data?: Record<string, any>
  success?: boolean
}

export interface ErpProduceCount {
  /** @format int64 */
  erpRebateCount?: number
  /** @format int64 */
  erpRefundCount?: number
  /**
   * 30天内点三订单数量
   * @format int64
   */
  thirtyDaySystemOrder?: number
  /**
   * 30天内大单数量
   * @format int64
   */
  thirtyDayFlowOrder?: number
  /**
   * 未完成大版数量
   * @format int64
   */
  unCompleteTypeset?: number
  /**
   * 今日完成大版数量
   * @format int64
   */
  todayCompleteTypeset?: number
  /**
   * 今日订单数量
   * @format int64
   */
  todaySystemOrderCount?: number
  /**
   * 店铺数量
   * @format int64
   */
  shopCount?: number
  /**
   * 货品匹配数量
   * @format int64
   */
  productNatchCount?: number
  sevenDayRebateCounts?: Record<string, number>
  sevenDayRefundCounts?: Record<string, number>
  sevenDaySystemCounts?: Record<string, number>
  sevenDayProduceFlowCounts?: Record<string, number>
  sevenDayTypesetCounts?: Record<string, number>
  /** @format int64 */
  overruleFlowCount?: number
}

export interface RErpProduceCount {
  /** @format int32 */
  code?: number
  msg?: string
  data?: ErpProduceCount
  success?: boolean
}

export interface RFinishedProduct {
  /** @format int32 */
  code?: number
  msg?: string
  data?: FinishedProduct
  success?: boolean
}

export interface RListErpProduceFlow {
  /** @format int32 */
  code?: number
  msg?: string
  data?: ErpProduceFlow[]
  success?: boolean
}

export interface RErpSystemFinanceVo {
  /** @format int32 */
  code?: number
  msg?: string
  data?: ErpSystemFinanceVo
  success?: boolean
}

export interface RErpProduceFlowVo {
  /** @format int32 */
  code?: number
  msg?: string
  data?: ErpProduceFlowVo
  success?: boolean
}

export interface RListErpProduceFileConfig {
  /** @format int32 */
  code?: number
  msg?: string
  data?: ErpProduceFileConfig[]
  success?: boolean
}

export interface RListErpProduceWareOrders {
  /** @format int32 */
  code?: number
  msg?: string
  data?: ErpProduceWareOrders[]
  success?: boolean
}

export interface RErpAfterSalesStatistics {
  /** @format int32 */
  code?: number
  msg?: string
  data?: ErpAfterSalesStatistics
  success?: boolean
}

export interface EnumVO {
  description?: string
  /** @format int32 */
  code?: number
}

export interface RListHashMapStringString {
  /** @format int32 */
  code?: number
  msg?: string
  data?: Record<string, string>[]
  success?: boolean
}

export interface RListErpProductMatchSku {
  /** @format int32 */
  code?: number
  msg?: string
  data?: ErpProductMatchSku[]
  success?: boolean
}

/** 限制条件列表 */
export interface ErpDesignStrategyLimitVO {
  /**
   * 主键
   * @format int64
   */
  strategyLimitId?: number
  /** 分配策略条件限制名 */
  strategyLimitName?: string
  /**
   * 分配策略的限制类型
   * @format int32
   */
  strategyLimitType?: number
  /** 产品选中列表 */
  productList?: string
  /**
   * 起始金额(分)
   * @format int32
   * @min 0
   * @max 999999999
   */
  startPrice?: number
  /**
   * 结束金额(分)
   * @format int32
   * @min 0
   * @max 999999999
   */
  endPrice?: number
  /** 稿件类型列表 */
  fileTypeList?: string
  /**
   * 当前状态 0 启用, -1 禁用
   * @format int32
   */
  curStatus?: number
  /**
   * 排序
   * @format int32
   */
  sortNo?: number
  /**
   * 是否删除
   * @format int32
   */
  isDel?: number
  /**
   * 更新版本号(数据库同步锁)
   * @format int32
   */
  updateVersion?: number
  /** 产品名称列表 */
  productNameMap?: Record<string, string>
  /** 限制条件类型名称 */
  strategyLimitTypeValue?: string
  /** 稿件类型名称 */
  fileTypeName?: string
}

export interface ErpDesignStrategyVO {
  /**
   * 主键
   * @format int64
   */
  designStrategyId?: number
  /** 设计分配策略名称 */
  designStrategyName?: string
  /**
   * 当前状态 0 启用, -1 禁用
   * @format int32
   */
  curStatus?: number
  /**
   * 排序
   * @format int32
   */
  sortNo?: number
  /**
   * 是否删除
   * @format int32
   */
  isDel?: number
  /**
   * 更新版本号(数据库同步锁)
   * @format int32
   */
  updateVersion?: number
  /** 店铺列表 */
  shopList?: string
  /**
   * 最大设计单数的权重
   * @format int32
   */
  maxDesignNumScore?: number
  /**
   * 最大待设计单数的权重
   * @format int32
   */
  maxWaitNumScore?: number
  /**
   * 业务能力的权重
   * @format int32
   */
  abilityScore?: number
  /** 店铺名称映射 */
  shopNameMap?: Record<string, string>
  /** 关联限制条件列表 */
  strategyLimitRelList?: ErpStrategyLimitRelVO[]
}

/** 关联限制条件列表 */
export interface ErpStrategyLimitRelVO {
  /**
   * 主键
   * @format int64
   */
  id?: number
  /**
   * 分配策略ID
   * @format int64
   */
  designStrategyId?: number
  /**
   * 设计师ID
   * @format int64
   */
  designerId?: number
  /**
   * 最大设计单数
   * @format int32
   */
  maxDesignNum?: number
  /**
   * 最大待设计单数
   * @format int32
   */
  maxWaitNum?: number
  /**
   * 设计师能力分值
   * @format int32
   */
  designerScore?: number
  /** 限制条件列表 */
  strategyLimitList?: string
  /** 设计师名称 */
  designerName?: string
  /** 限制条件列表 */
  limitMap?: Record<string, ErpDesignStrategyLimitVO>
}

export interface RErpDesignStrategyVO {
  /** @format int32 */
  code?: number
  msg?: string
  data?: ErpDesignStrategyVO
  success?: boolean
}

export interface RListErpDeliveryTracking {
  /** @format int32 */
  code?: number
  msg?: string
  data?: ErpDeliveryTracking[]
  success?: boolean
}

export interface RErpDeliveryTracking {
  /** @format int32 */
  code?: number
  msg?: string
  data?: ErpDeliveryTracking
  success?: boolean
}
