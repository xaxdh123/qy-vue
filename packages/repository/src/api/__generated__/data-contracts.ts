/* eslint-disable */
/* tslint:disable */

export interface WmsSourcesAlias {
  /** @format int64 */
  sourceId?: number
  sourceOcrAlias?: string
}

export interface WmsSourcesExtra {
  /** @format int64 */
  sourcesBatchId?: number
  /** @format int64 */
  sourcesId?: number
  sourcesBatchName?: string
  /** @format int32 */
  leaveCount?: number
  /** @format int64 */
  sourceSupplyId?: number
  /** @format date-time */
  createTime?: string
}

export interface WmsSourcesMainVo {
  /** @format int64 */
  sourceId?: number
  sourceName?: string
  sourceSku?: string
  sourceSpuName?: string
  sourceSpu?: string
  /** @format int64 */
  locationId?: number
  sourceType?: string
  specCode?: string
  specName?: string
  /** @format int32 */
  warnCount?: number
  outputSort?: string
  sourceUnit?: string
  remark?: string
  /** @format int32 */
  sortNo?: number
  /** @format int32 */
  curStatus?: number
  /** @format int32 */
  isDel?: number
  /** @format int32 */
  updateVersion?: number
  /** @format int64 */
  sourcesCount?: number
  extraList?: WmsSourcesExtra[]
  aliasList?: WmsSourcesAlias[]
}

export interface RObject {
  /** @format int32 */
  code?: number
  msg?: string
  data?: any
}

export interface WmsSourcesCategory {
  /** @format int64 */
  factoryLocationId?: number
  factoryLocationName?: string
  factoryLocationDesc?: string
  /** @format int64 */
  factoryId?: number
  /** @format int64 */
  parentLocationId?: number
  /** @format int32 */
  sortNo?: number
  /** @format int32 */
  isDel?: number
}

export interface RListWmsSourcesMainDto {
  /** @format int32 */
  code?: number
  msg?: string
  data?: WmsSourcesMainDto[]
}

export interface WmsSourcesExtraDto {
  /** @format int64 */
  sourcesBatchId?: number
  /** @format int64 */
  sourcesId?: number
  sourcesBatchName?: string
  /** @format int32 */
  leaveCount?: number
  /** @format int64 */
  sourceSupplyId?: number
  /** @format date-time */
  createTime?: string
  merchantInfo?: WmsSupplyMerchantInfo
}

export interface WmsSourcesMainDto {
  /** @format int64 */
  sourceId?: number
  sourceName?: string
  sourceSku?: string
  sourceSpuName?: string
  sourceSpu?: string
  /** @format int64 */
  locationId?: number
  sourceType?: string
  specCode?: string
  specName?: string
  /** @format int32 */
  warnCount?: number
  outputSort?: string
  sourceUnit?: string
  remark?: string
  /** @format int32 */
  sortNo?: number
  /** @format int32 */
  curStatus?: number
  /** @format int32 */
  isDel?: number
  /** @format int32 */
  updateVersion?: number
  extraList?: WmsSourcesExtraDto[]
}

export interface WmsSupplyMerchantInfo {
  /** @format int64 */
  supplyId?: number
  supplyName?: string
  supplyCode?: string
  /** @format int32 */
  replaceType?: number
  invoiceType?: string
  billingType?: string
  contactName?: string
  contactPhone?: string
  contactAddress?: string
  remark?: string
  /** @format int32 */
  sortNo?: number
  /** @format int32 */
  curStatus?: number
  /** @format int32 */
  isDel?: number
  /** @format int32 */
  updateVersion?: number
}

export interface WmsSourcesMainQo {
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
  /** @format int64 */
  sourceId?: number
  sourceName?: string
  sourceSku?: string
  sourceSpuName?: string
  sourceSpu?: string
  /** @format int64 */
  locationId?: number
  sourceType?: string
  specCode?: string
  specName?: string
  souceUnit?: string
  remark?: string
  /** @format int32 */
  sortNo?: number
  /** @format int32 */
  curStatus?: number
  /** @format int32 */
  isDel?: number
}

export interface OrderItem {
  column?: string
  asc?: boolean
}

export interface PageWmsSourcesMainVo {
  records?: WmsSourcesMainVo[]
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

export interface RPageWmsSourcesMainVo {
  /** @format int32 */
  code?: number
  msg?: string
  data?: PageWmsSourcesMainVo
}

export interface RListWmsSourcesCategory {
  /** @format int32 */
  code?: number
  msg?: string
  data?: WmsSourcesCategory[]
}

export interface WmsSourcesMain {
  /** @format int64 */
  sourceId?: number
  sourceName?: string
  sourceSku?: string
  sourceSpuName?: string
  sourceSpu?: string
  /** @format int64 */
  locationId?: number
  sourceType?: string
  specCode?: string
  specName?: string
  /** @format int32 */
  warnCount?: number
  outputSort?: string
  sourceUnit?: string
  remark?: string
  /** @format int32 */
  sortNo?: number
  /** @format int32 */
  curStatus?: number
  /** @format int32 */
  isDel?: number
  /** @format int32 */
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
}

export type JsonNode = any

export interface WmsPackSysPostFormVo {
  /**
   * 物流单id
   * @format int64
   */
  systemPostId?: number
  /**
   * 关联系统单id
   * @format int64
   */
  systemOrderId?: number
  /**
   * 物流id
   * @format int64
   */
  expressId?: number
  /**
   * 物流订单编号
   * @minLength 0
   * @maxLength 255
   */
  expressOrderNo?: string
  /**
   * 创建时间
   * @format date-time
   */
  createTime?: string
  /**
   * 物流订单图片
   * @minLength 0
   * @maxLength 255
   */
  expressOrderImage?: string
  /**
   * 物流订单金额
   * @format int32
   */
  expressOrderAmount?: number
  wmsSupplyExpressInfo?: WmsSupplyExpressInfo
}

export interface WmsSupplyExpressInfo {
  /** @format int64 */
  expressId?: number
  expressName?: string
  expressCode?: string
  invoiceType?: string
  billingType?: string
  contactName?: string
  contactPhone?: string
  contactAddress?: string
  remark?: string
  /** @format int32 */
  sortNo?: number
  /** @format int32 */
  curStatus?: number
  /** @format int32 */
  isDel?: number
  /** @format int32 */
  updateVersion?: number
}

export interface WmsPackSysPostForm {
  /**
   * 物流单id
   * @format int64
   */
  systemPostId?: number
  /**
   * 关联系统单id
   * @format int64
   */
  systemOrderId?: number
  /**
   * 物流id
   * @format int64
   */
  expressId?: number
  /**
   * 物流订单编号
   * @minLength 0
   * @maxLength 255
   */
  expressOrderNo?: string
  /**
   * 创建时间
   * @format date-time
   */
  createTime?: string
  /**
   * 物流订单图片
   * @minLength 0
   * @maxLength 255
   */
  expressOrderImage?: string
  /**
   * 物流订单金额
   * @format int32
   */
  expressOrderAmount?: number
}

export interface RWmsPackSystemOrderVo {
  /** @format int32 */
  code?: number
  msg?: string
  data?: WmsPackSystemOrderVo
}

export interface WmsPackProdPackForm {
  /**
   * 发货单自增id
   * @format int64
   */
  packOrderId?: number
  /**
   * 发货单编码
   * @minLength 0
   * @maxLength 255
   */
  packOrderCode?: string
  /**
   * 生产单关联id
   * @format int64
   */
  prodOrderId?: number
  /**
   * 产品名称
   * @minLength 0
   * @maxLength 255
   */
  prodName?: string
  /**
   * 一个包裹多少货
   * @format int32
   */
  prodCount?: number
  /**
   * 第几个包裹
   * @format int32
   */
  prodIndex?: number
  /**
   * 包裹总数
   * @format int32
   */
  prodTotal?: number
  /**
   * 创建时间
   * @format date-time
   */
  createTime?: string
  /**
   * 备注
   * @minLength 0
   * @maxLength 255
   */
  remark?: string
  /**
   * 状态（1：未打印，2：已打印）
   * @minLength 0
   * @maxLength 255
   */
  prodStatus?: string
}

export interface WmsPackProduceOrderVo {
  /**
   * id
   * @format int64
   */
  wmsProdOrderId?: number
  /**
   * 关联系统单id
   * @format int64
   */
  fkSystemOrderId?: number
  /**
   * 生产单号
   * @minLength 0
   * @maxLength 255
   */
  flowProduceNo?: string
  /**
   * 1  待打包 2 打包中 3 待发货
   * @minLength 0
   * @maxLength 255
   */
  packStatus?: string
  /**
   * 产品编码
   * @minLength 0
   * @maxLength 255
   */
  flowProductCode?: string
  /**
   * 产品名称
   * @minLength 0
   * @maxLength 255
   */
  flowProductName?: string
  /**
   * 真实数量
   * @format int32
   */
  productRealNum?: number
  /**
   * 图片
   * @minLength 0
   * @maxLength 255
   */
  displayImage?: string
  /**
   * 小图
   * @minLength 0
   * @maxLength 255
   */
  tinyLogo?: string
  /**
   * 创建人
   * @minLength 0
   * @maxLength 255
   */
  flowProduceRemark?: string
  /** 属性 */
  attrInfo?: string
  /** 工艺 */
  craftInfo?: string
  /**
   * 创建时间
   * @format date-time
   */
  createTime?: string
  packFormList?: WmsPackProdPackForm[]
}

export interface WmsPackSystemOrderVo {
  /**
   * id
   * @format int64
   */
  packSystemOrderId?: number
  /**
   * 大单来源（ERP,DianSan,shop）
   * @minLength 0
   * @maxLength 255
   */
  flowProduceFrom?: string
  /**
   * 1 待发货 2 待揽收 3 已发货
   * @minLength 0
   * @maxLength 255
   */
  postStatus?: string
  /**
   * 创建人
   * @minLength 0
   * @maxLength 255
   */
  flowCreateUser?: string
  /**
   * 生产发货次序 1首次 2 二次 3....
   * @format int32
   */
  indexProductPack?: number
  /**
   * 货品sku数
   * @format int32
   */
  systemOrderProdCount?: number
  /**
   * 订单编号
   * @minLength 0
   * @maxLength 255
   */
  systemOrderNo?: string
  /**
   * 店铺
   * @minLength 0
   * @maxLength 255
   */
  flowStoreName?: string
  /**
   * 跟单人
   * @minLength 0
   * @maxLength 255
   */
  thirdUserNick?: string
  /**
   * 客户联系 旺旺名
   * @minLength 0
   * @maxLength 255
   */
  flowTbName?: string
  /**
   * 收件人
   * @minLength 0
   * @maxLength 255
   */
  flowRecvName?: string
  /**
   * 地址
   * @minLength 0
   * @maxLength 255
   */
  flowRecvAddress?: string
  /**
   * 详细地址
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
   * 样品信息
   * @minLength 0
   * @maxLength 255
   */
  flowSampleInfo?: string
  /** @format date-time */
  createTime?: string
  produceOrderList?: WmsPackProduceOrderVo[]
  postFormList?: WmsPackSysPostFormVo[]
}

export interface WmsPackSysPostFormQo {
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
}

export interface WmsPackSystemOrder {
  /**
   * id
   * @format int64
   */
  packSystemOrderId?: number
  /**
   * 大单来源（ERP,DianSan,shop）
   * @minLength 0
   * @maxLength 255
   */
  flowProduceFrom?: string
  /**
   * 1 待发货 2 待揽收 3 已发货
   * @minLength 0
   * @maxLength 255
   */
  postStatus?: string
  /**
   * 创建人
   * @minLength 0
   * @maxLength 255
   */
  flowCreateUser?: string
  /**
   * 生产发货次序 1首次 2 二次 3....
   * @format int32
   */
  indexProductPack?: number
  /**
   * 货品sku数
   * @format int32
   */
  systemOrderProdCount?: number
  /**
   * 订单编号
   * @minLength 0
   * @maxLength 255
   */
  systemOrderNo?: string
  /**
   * 店铺
   * @minLength 0
   * @maxLength 255
   */
  flowStoreName?: string
  /**
   * 跟单人
   * @minLength 0
   * @maxLength 255
   */
  thirdUserNick?: string
  /**
   * 客户联系 旺旺名
   * @minLength 0
   * @maxLength 255
   */
  flowTbName?: string
  /**
   * 收件人
   * @minLength 0
   * @maxLength 255
   */
  flowRecvName?: string
  /**
   * 地址
   * @minLength 0
   * @maxLength 255
   */
  flowRecvAddress?: string
  /**
   * 详细地址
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
   * 样品信息
   * @minLength 0
   * @maxLength 255
   */
  flowSampleInfo?: string
  /** @format date-time */
  createTime?: string
}

export interface WmsPackSystemOrderQo {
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
}

export interface PageWmsPackSystemOrderVo {
  records?: WmsPackSystemOrderVo[]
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

export interface RPageWmsPackSystemOrderVo {
  /** @format int32 */
  code?: number
  msg?: string
  data?: PageWmsPackSystemOrderVo
}

export interface WmsPackProduceOrder {
  /**
   * id
   * @format int64
   */
  wmsProdOrderId?: number
  /**
   * 关联系统单id
   * @format int64
   */
  fkSystemOrderId?: number
  /**
   * 生产单号
   * @minLength 0
   * @maxLength 255
   */
  flowProduceNo?: string
  /**
   * 1  待打包 2 打包中 3 待发货
   * @minLength 0
   * @maxLength 255
   */
  packStatus?: string
  /**
   * 产品编码
   * @minLength 0
   * @maxLength 255
   */
  flowProductCode?: string
  /**
   * 产品名称
   * @minLength 0
   * @maxLength 255
   */
  flowProductName?: string
  /**
   * 真实数量
   * @format int32
   */
  productRealNum?: number
  /**
   * 图片
   * @minLength 0
   * @maxLength 255
   */
  displayImage?: string
  /**
   * 小图
   * @minLength 0
   * @maxLength 255
   */
  tinyLogo?: string
  /**
   * 创建人
   * @minLength 0
   * @maxLength 255
   */
  flowProduceRemark?: string
  /** 属性 */
  attrInfo?: string
  /** 工艺 */
  craftInfo?: string
  /**
   * 创建时间
   * @format date-time
   */
  createTime?: string
}

export interface WmsPackProduceOrderQo {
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
}

export interface PageWmsPackProduceOrder {
  records?: WmsPackProduceOrder[]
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

export interface RPageWmsPackProduceOrder {
  /** @format int32 */
  code?: number
  msg?: string
  data?: PageWmsPackProduceOrder
}

export interface WmsPackProdPackFormQo {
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
}

export interface RWarehouseCount {
  /** @format int32 */
  code?: number
  msg?: string
  data?: WarehouseCount
}

export interface WarehouseCount {
  /**
   * 货品数量
   * @format int64
   */
  sourcesCount?: number
  /**
   * 系统单数量
   * @format int64
   */
  packSystemOrderCount?: number
  /**
   * 物流单数量
   * @format int64
   */
  packSysPostFormCount?: number
  /**
   * 生产单数量
   * @format int64
   */
  packProduceOrderCount?: number
  /**
   * 发货单数量
   * @format int64
   */
  packProdPackFormCount?: number
}

export interface RListString {
  /** @format int32 */
  code?: number
  msg?: string
  data?: string[]
}
