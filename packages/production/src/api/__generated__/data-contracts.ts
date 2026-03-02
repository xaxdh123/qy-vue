export interface ProduceArrangeTypesettingNewDto {
  /**
   * 大版id
   * @format int64
   */
  typesetId?: number
  /**
   * 大版编码
   * @minLength 0
   * @maxLength 30
   */
  typesetNo?: string
  /**
   * 原材料id
   * @minLength 0
   * @maxLength 60
   */
  materialId?: string
  /**
   * 机器类型
   * @minLength 0
   * @maxLength 30
   */
  machineType?: string
  /** 长 */
  length?: string
  /** 宽 */
  width?: string
  /**
   * 真实数量
   * @format int32
   */
  count?: number
  /**
   * 耗损
   * @format int32
   */
  waste?: number
  /**
   * 总计
   * @format int32
   */
  total?: number
  /**
   * 供应商
   * @minLength 0
   * @maxLength 30
   */
  supply?: string
  /**
   * 备注
   * @minLength 0
   * @maxLength 255
   */
  remark?: string
  /**
   * 创建时间
   * @format date-time
   */
  createTime?: string
  /**
   * 仓库地址
   * @minLength 0
   * @maxLength 255
   */
  warehouseInfo?: string
  machineTypeName?: string
  craft?: string
  createUser?: string
  typesettingWidgetList?: ProduceArrangeTypesettingNewWidget[]
  typesettingNewFileList?: ProduceArrangeTypesettingNewFile[]
  timg?: string
  createUserName?: string
}

export interface ProduceArrangeTypesettingNewFile {
  /** @format int64 */
  fileId?: number
  /** 内容 */
  content?: string
  /**
   * 大版id
   * @format int64
   */
  typesetId?: number
  /**
   * 文件名称
   * @minLength 0
   * @maxLength 255
   */
  fileName: string
  /**
   * 文件原始路径
   * @minLength 0
   * @maxLength 255
   */
  fileSrcPath: string
  /**
   * 文件路径
   * @minLength 0
   * @maxLength 255
   */
  filePath: string
  /**
   * 文件备份路径
   * @minLength 0
   * @maxLength 255
   */
  fileBackPath?: string
  /**
   * 文件预览路径
   * @minLength 0
   * @maxLength 255
   */
  filePdfPath: string
  /**
   * 文件内容关键词
   * @minLength 0
   * @maxLength 255
   */
  fileContentKeyword: string
  /**
   * 文件颜色
   * @minLength 0
   * @maxLength 10
   */
  fileColor?: string
  /** 文件尺寸 */
  fileSize: any
  /**
   * 文件创建时间
   * @format date-time
   */
  fileCreateTime?: string
  /**
   * 修改时间
   * @format date-time
   */
  fileModifyTime?: string
  /**
   * 创建时间
   * @format date-time
   */
  createTime?: string
  /** 长 */
  fileLength?: any
  /** 宽 */
  fileWidth?: any
  /**
   * 备注
   * @minLength 0
   * @maxLength 255
   */
  remark?: string
  /** 设计文件 */
  designInfo?: string
  /**
   * 文件系统原id
   * @format int64
   */
  originalFileId?: number
  thumb?: string[]
  thumbBase64?: string
}

export interface ProduceArrangeTypesettingNewWidget {
  flowTypesettingNo?: string
  flowProduceNo?: string
  /** @format int64 */
  typesettingWidgetId?: number
  /** @format int32 */
  widgetCountEachTypesetting?: number
  widgetSizeInfo?: string
  typesettingWidgetName?: string
}

export interface RObject {
  /** @format int32 */
  code?: number
  msg?: string
  data?: any
}

export interface ProduceArrangeTypesettingNewQo {
  /** @format int32 */
  page?: number
  /** @format int32 */
  pageSize?: number
  baseCode?: string
  /** @format date-time */
  createStartTime?: string
  /** @format date-time */
  createEndTime?: string
  userIds?: string
  /** @format int32 */
  offset?: number
  /**
   * @minLength 0
   * @maxLength 100
   */
  flowTypesettingNo?: string
  craft?: string
  supply?: string
  flowProduceNo?: string
  widgetId?: string
}

export interface OrderItem {
  column?: string
  asc?: boolean
}

export interface PageProduceArrangeTypesettingNewVo {
  records?: ProduceArrangeTypesettingNewVo[]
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

export interface ProduceArrangeTypesettingNewVo {
  /**
   * 大版id
   * @format int64
   */
  typesetId?: number
  /**
   * 大版编码
   * @minLength 0
   * @maxLength 30
   */
  typesetNo?: string
  /**
   * 原材料id
   * @minLength 0
   * @maxLength 60
   */
  materialId?: string
  /**
   * 机器类型
   * @minLength 0
   * @maxLength 30
   */
  machineType?: string
  /** 长 */
  length?: string
  /** 宽 */
  width?: string
  /**
   * 真实数量
   * @format int32
   */
  count?: number
  /**
   * 耗损
   * @format int32
   */
  waste?: number
  /**
   * 总计
   * @format int32
   */
  total?: number
  /**
   * 供应商
   * @minLength 0
   * @maxLength 30
   */
  supply?: string
  /**
   * 备注
   * @minLength 0
   * @maxLength 255
   */
  remark?: string
  /**
   * 创建时间
   * @format date-time
   */
  createTime?: string
  /**
   * 仓库地址
   * @minLength 0
   * @maxLength 255
   */
  warehouseInfo?: string
  machineTypeName?: string
  craft?: string
  createUser?: string
  typesettingWidgetList?: ProduceArrangeTypesettingNewWidget[]
  typesettingNewFileList?: ProduceArrangeTypesettingNewFile[]
  type?: string
  /** @format int32 */
  widgetCount?: number
  timg?: string
  createUserName?: string
}

export interface RPageProduceArrangeTypesettingNewVo {
  /** @format int32 */
  code?: number
  msg?: string
  data?: PageProduceArrangeTypesettingNewVo
}

export interface ProduceArrangeTypesettingSendRecord {
  /** @format int64 */
  sendRecordId?: number
  /** @format int64 */
  typesettingId?: number
  recvEmail?: string
  sendTitle?: string
  sendContent?: string
  /** @format int64 */
  senderId?: number
  /** @format int32 */
  curStatus?: number
  /** @format date-time */
  createTime?: string
  sendResult?: string
  /** @format date-time */
  updateTime?: string
}

export interface ProduceArrangeTypesettingNewFileDto {
  typesetNo?: string
  typesettingNewFileList?: ProduceArrangeTypesettingNewFile[]
}

/** 部件集合 */
export interface ProduceStickerProofingDesignDTO {
  /** 打样文件名称 */
  fileName?: string
  /**
   * 打样数量
   * @format int32
   */
  num?: number
}

export interface ProduceStickerProofingTypesettingDTO {
  /** 打样大版文件路径 */
  filePath?: string
  /** 打样大版号 */
  typesetNo?: string
  /** 打样大版材质 */
  material?: string
  /** 打样大版工艺 */
  crafts?: string
  /** 打样大版备注 */
  remark?: string
  /**
   * 打样大版宽
   * @format int32
   */
  width?: number
  /**
   * 打样大版高
   * @format int32
   */
  height?: number
  /** 部件集合 */
  designList?: ProduceStickerProofingDesignDTO[]
  /**
   * 打样数量
   * @format int32
   */
  total?: number
}

export interface ProduceFlowOrderNoQo {
  /** 生产大单号 */
  flowOrderNo: string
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
}

/** 大版 */
export interface ProduceArrangeTypesettingNew {
  /**
   * 大版id
   * @format int64
   */
  typesetId?: number
  /**
   * 大版编码
   * @minLength 0
   * @maxLength 30
   */
  typesetNo?: string
  /**
   * 原材料id
   * @minLength 0
   * @maxLength 60
   */
  materialId?: string
  /**
   * 机器类型
   * @minLength 0
   * @maxLength 30
   */
  machineType?: string
  /** 长 */
  length?: string
  /** 宽 */
  width?: string
  /**
   * 真实数量
   * @format int32
   */
  count?: number
  /**
   * 耗损
   * @format int32
   */
  waste?: number
  /**
   * 总计
   * @format int32
   */
  total?: number
  /**
   * 供应商
   * @minLength 0
   * @maxLength 30
   */
  supply?: string
  /**
   * 备注
   * @minLength 0
   * @maxLength 255
   */
  remark?: string
  /**
   * 创建时间
   * @format date-time
   */
  createTime?: string
  /**
   * 仓库地址
   * @minLength 0
   * @maxLength 255
   */
  warehouseInfo?: string
  machineTypeName?: string
  craft?: string
  createUser?: string
  timg?: string
  createUserName?: string
}

export interface RListProduceArrangeTypesettingNew {
  /** @format int32 */
  code?: number
  msg?: string
  data?: ProduceArrangeTypesettingNew[]
}

export interface RProduceArrangeTypesettingNewVo {
  /** @format int32 */
  code?: number
  msg?: string
  data?: ProduceArrangeTypesettingNewVo
}

export interface TypesetUserCountByTimeDTO {
  /** @format date-time */
  createStartTime?: string
  /** @format date-time */
  createEndTime?: string
}

export interface ProductByDesignFileNameDTO {
  designFileName?: string[]
}

export interface PdfToThumbnailDTO {
  /** 大版文件路径 */
  pdfPath?: string
}

export type JsonNode = any

export interface MakeupOrderDTO {
  checkPomLineIds?: number[]
  classifyId?: string
  code?: string
  dir?: string
  /** @format int32 */
  lossNum?: number
  name?: string
  /** @format int64 */
  num?: number
  orderInfos?: string[]
  /** @format int32 */
  pomId?: number
  remark?: string
  type?: string
  /** @format int32 */
  urgentWeight?: number
  workLines?: WorkLine[]
}

export interface Props {
  spuCustomProp?: Record<string, any>
}

export interface WorkLine {
  /** @format int64 */
  num?: number
  props?: Props
  /** @format int64 */
  skuId?: number
  sku?: JsonNode
}

export interface CheckFlowOrder {
  flowTypesettingNo?: string
  widgetIdList?: number[]
}

export interface OutgoOrderMain {
  /** 外发单号 */
  outgoOrderNo?: string
  /**
   * 跟单人
   * @format int64
   */
  outgoFollowUser: number
  /** 跟单人name */
  outgoFollowUserName?: string
  outgoFollowUserNode?: JsonNode
  /**
   * 外发厂家
   * @format int64
   */
  outgoMerchantId: number
  outgoMerchantName?: string
  /** 大版号 */
  typesettingNo?: string
  /**
   * 任务预估收货数量
   * @format int32
   */
  outgoTargetCount: number
  /** 外发单备注 */
  outgoRecordRemark?: string
  /**
   * 任务提交人
   * @format int64
   */
  outgoOperator?: number
  /** 任务提交人name */
  outgoOperatorName?: string
  /**
   * 提交时间
   * @format date-time
   */
  outgoOperateTime?: string
  /**
   * 外发单状态
   * @format int32
   */
  outgoStatus?: number
  /** 最新工序 */
  outgoNewestTask?: string
  /**
   * 外发单实际费用
   * @format int64
   */
  outgoActualAmount?: number
  /**
   * 更新时间
   * @format date-time
   */
  updateTime?: string
  /**
   * 外发单预估费用
   * @format int64
   */
  outgoEstimateAmount: number
}

export interface ProduceFlowOrderDesign {
  /** @format int64 */
  produceDesignId?: number
  flowProduceNo?: string
  designCode?: string
  designImage?: string
  designFsPath?: string
  designerName?: string
  /** @format date-time */
  designedTime?: string
  oldTypesetInfo?: string
  designOutgoShop?: string
  cosUrl?: string
}

export interface ProduceFlowOrderExtra {
  /**
   * @minLength 0
   * @maxLength 100
   */
  produceFlowNo?: string
  /**
   * 标志 多选, 来源配置2
   * @minLength 0
   * @maxLength 255
   */
  markList?: string
  markName?: string
  flowProdType?: string
  /**
   * 已排单部件数
   * @format int32
   */
  arrangedWidgetCount?: number
  /**
   * 已完成部件数
   * @format int32
   */
  completeWidgetCount?: number
  /**
   * 部件总数
   * @format int32
   */
  totalWidgetNum?: number
  /**
   * 已完成任务数
   * @format int32
   */
  completeProcessCount?: number
  /**
   * 工序/任务单总数
   * @format int32
   */
  totalProcessNum?: number
  /**
   * 生产进度
   * @minLength 0
   * @maxLength 255
   */
  flowLastestProgressInfo?: string
  /**
   * 生产进度完成时间
   * @format date-time
   */
  flowLastestProgressTime?: string
  /**
   * 当前状态:来源于配置表分类1
   * @format int32
   * @min 0
   * @max 15
   */
  curStatus?: number
  /**
   * 备注
   * @minLength 0
   * @maxLength 255
   */
  flowRemark?: string
  /**
   * 分类状态 0 正常 , -1 软删除 (后端过滤)
   * @format int32
   */
  isDel?: number
  typesettingNo?: string
  /**
   * 更新版本号(数据库同步锁)
   * @format int32
   */
  updateVersion?: number
  statusCode?: string
  statusName?: string
  mark?: string
  purchaseNo?: string
  flowLogisticsNo?: string
}

export interface ProduceFlowOrderVo {
  flowProduceNo?: string
  flowProduceFrom?: string
  flowCreateUser?: string
  systemOrderNo?: string
  flowStoreName?: string
  thirdUserNick?: string
  flowTbName?: string
  flowRecvName?: string
  flowRecvAddress?: string
  flowRecvArea?: string
  flowRecvPhone?: string
  flowTypesettingInfo?: string
  flowSampleInfo?: string
  /** @format date-time */
  orderDesignedTime?: string
  /** @format date-time */
  orderPlanCompleteTime?: string
  /** @format date-time */
  createTime?: string
  /** @format int32 */
  systemOrderProdCount?: number
  customer?: string
  isPostage?: string
  payType?: string
  repeatedFlowOrderNo?: string
  quoteOrderCode?: string
  productMain?: ProduceFlowProductMain
  orderExtra?: ProduceFlowOrderExtra
  orderMainList?: ProducePurchaseOrderMain[]
  productProdVo?: ProduceFlowProductProdVo[]
  designList?: ProduceFlowOrderDesign[]
  flowCreateUserName?: string
  flowCreateUserPhone?: string
  thirdUserName?: string
}

export interface ProduceFlowProductAttrsVo {
  /** @format int64 */
  productAttrId?: number
  /** @format int64 */
  flowCraftId?: number
  /** @format int64 */
  flowProductId?: number
  flowProductAttrCode?: string
  flowProductAttrName?: string
  flowProductAttrTypeFrom?: string
  flowProductAttrUnit?: string
  flowProductSelectedAttrValue?: string
  produceFlowNo?: string
  erpAttrsList?: ProduceFlowProductAttrsVo[]
  erpCraftList?: ProduceFlowProductCraftVo[]
  prodVoList?: ProduceFlowProductProdVo[]
}

export interface ProduceFlowProductCraftVo {
  /** @format int64 */
  flowProdCraftId?: number
  craftAttrCode?: string
  craftAttrName?: string
  craftAttrRemark?: string
  produceFlowNo?: string
  erpAttrsList?: ProduceFlowProductAttrsVo[]
}

export interface ProduceFlowProductMain {
  /**
   * id
   * @format int64
   */
  flowProductId: number
  /**
   * 编码
   * @minLength 0
   * @maxLength 100
   */
  produceFlowNo?: string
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
   * 产品备注
   * @minLength 0
   * @maxLength 255
   */
  flowProductRemark?: string
  /**
   * 数量
   * @format int32
   */
  productRealNum?: number
  /**
   * SimpleInfo
   * @minLength 0
   * @maxLength 255
   */
  productSimpleInfo?: string
  /**
   * @minLength 0
   * @maxLength 255
   */
  productSimpleMaterial?: string
  /**
   * @minLength 0
   * @maxLength 1000
   */
  productSimpleCraft?: string
  /**
   * 价格
   * @format int64
   */
  productSinglePrice?: number
  flowProductCate?: string
}

export interface ProduceFlowProductProdVo {
  /** @format int64 */
  flowProductId?: number
  produceFlowNo?: string
  /** @format int32 */
  planCount?: number
  productType?: string
  productTypeName?: string
  flowProductCode?: string
  flowProductName?: string
  /** @format int64 */
  parentProductId?: number
  parentProductName?: string
  displayImage?: string
  tinyLogo?: string
  /** @format int32 */
  sortNo?: number
  /** @format int32 */
  curStatus?: number
  /** @format int32 */
  isDel?: number
  /** @format int32 */
  realCount?: number
  /** @format int32 */
  updateVersion?: number
  /** @format int32 */
  childSortNo?: number
  /** @format int32 */
  arrangedCount?: number
  flowProductRemark?: string
  flowProduceNo?: string
  /** @format int32 */
  num?: number
  erpAttrsList?: ProduceFlowProductAttrsVo[]
  widgetList?: ProduceFlowProductProdVo[]
  main?: ProduceFlowProductMain
}

export interface ProducePurchaseOrderMain {
  producePurchaseNo?: string
  /** @format int64 */
  totalPlanAmount?: number
  /** @format int64 */
  totalRealAmount?: number
  /** @format date-time */
  lastestPlanTime?: string
  /** @format date-time */
  lastestRecvTime?: string
  /** @format date-time */
  createTime?: string
  /** @format int64 */
  createUser?: number
  remark?: string
  /** @format int32 */
  curStatus?: number
  /** @format int64 */
  purchaseUser?: number
  /** @format int64 */
  purchaseRecvUser?: number
  purchaseImage?: string
  purchaseMerchantCode?: string
  purchaseMerchantName?: string
  purchaseUserName?: string
  createUserName?: string
}

export interface ProduceTaskOrderCraftAttrVo {
  /**
   * 工艺id
   * @format int64
   */
  taskCraftAttrId?: number
  /**
   * 任务单编号
   * @minLength 0
   * @maxLength 100
   */
  taskOrderNo?: string
  /**
   * 排单货品id
   * @format int64
   */
  taskFlowProductId?: number
  /**
   * 排单工艺
   * @format int64
   */
  taskFlowCraftId?: number
  craftVo?: ProduceFlowProductCraftVo
  prod?: ProduceFlowProductProdVo
}

export interface ProduceTaskOrderExtra {
  /** 任务单编号 */
  taskOrderNo?: string
  /** 关联外发单 */
  taskOutgoNo?: string
  /**
   * 任务单状态
   * @format int32
   */
  taskOrderStatus?: number
  /**
   * 任务单实际完成数量
   * @format int32
   */
  taskOrderRealOutputCount?: number
  /**
   * 任务单预估完成数量
   * @format int32
   */
  taskOrderPlanOutputCount: number
  /**
   * 任务单实际到手数量
   * @format int32
   */
  taskOrderRealInputCount?: number
  /**
   * 任务单预估到手数量
   * @format int32
   */
  taskOrderPlanInputCount: number
  /**
   * 任务单产生费用
   * @format int32
   */
  taskOrderActualAmount?: number
  /**
   * 排序
   * @format int32
   */
  sortNo?: number
  /**
   * 版本号
   * @format int64
   */
  updateVersion?: number
  statusCode?: string
  statusName?: string
  /** @format int32 */
  taskOrderPlanTime?: number
  /** @format int32 */
  taskWorkDoFirst?: number
  /** @format date-time */
  taskOrderActualStartTime?: string
  /** @format date-time */
  taskOrderActualEndTime?: string
  /** @format date-time */
  taskOrderPlanStartTime?: string
  taskByUser?: string
}

export interface ProduceTaskOrderRecord {
  /**
   * 主键id
   * @format int64
   */
  taskRecordId?: number
  /**
   * 任务单编号
   * @minLength 0
   * @maxLength 100
   */
  taskOrderNo?: string
  /** 任务执行人 */
  taskTargetUser?: string
  taskTargetUserName?: string
  /**
   * 任务数量
   * @format int32
   */
  taskTargetCount?: number
  /**
   * 任务单完成照片
   * @minLength 0
   * @maxLength 255
   */
  taskRecordImage?: string
  /**
   * 机器
   * @format int64
   */
  taskTargetMachine?: number
  taskTargetMachineName?: string
  /**
   * 实际耗损纸张数量
   * @deprecated
   * @format int32
   */
  taskActualWaste?: number
  /**
   * 额外产生费用
   * @format int32
   */
  taskActualAmount?: number
  /**
   * 任务提交人
   * @format int64
   */
  taskOperator?: number
  taskOperatorName?: string
  /**
   * 提交时间
   * @format date-time
   */
  taskOperatorTime?: string
}

export interface ProduceTaskOrderVo {
  /**
   * 生产任务单编号
   * @minLength 0
   * @maxLength 100
   */
  taskOrderNo?: string
  /**
   * 工序code
   * @minLength 0
   * @maxLength 30
   */
  processCode: string
  /**
   * 工序名称
   * @minLength 0
   * @maxLength 60
   */
  processName?: string
  /**
   * 工序类型
   * @minLength 0
   * @maxLength 60
   */
  processType?: string
  processTypeName?: string
  /**
   * 机器code
   * @minLength 0
   * @maxLength 30
   */
  machineCode?: string
  /**
   * 机器名称
   * @minLength 0
   * @maxLength 60
   */
  machineName?: string
  /**
   * 车间code
   * @minLength 0
   * @maxLength 30
   */
  workshopCode?: string
  /**
   * 车间名称
   * @minLength 0
   * @maxLength 60
   */
  workshopName?: string
  /**
   * 创建时间
   * @format date-time
   */
  createTime?: string
  qrUrl?: string
  orderExtra?: ProduceTaskOrderExtra
  orderRecordList?: ProduceTaskOrderRecord[]
  orderMain?: OutgoOrderMain
  normalOrderNo?: string
  craftAttrList?: ProduceTaskOrderCraftAttrVo[]
  prevTask?: ProduceTaskOrderVo
  nextTask?: ProduceTaskOrderVo
  typesettingNewVo?: ProduceArrangeTypesettingNewVo
  flowOrder?: ProduceFlowOrderVo
}

export interface RMapStringObject {
  /** @format int32 */
  code?: number
  msg?: string
  data?: Record<string, any>
}

export interface ProduceTaskOrderQo {
  /** @format int32 */
  page?: number
  /** @format int32 */
  pageSize?: number
  baseCode?: string
  /** @format date-time */
  createStartTime?: string
  /** @format date-time */
  createEndTime?: string
  userIds?: string
  /** @format int32 */
  offset?: number
  taskOrderNo?: string
  taskOrderNoList?: string[]
  flowProduceNo?: string
  systemOrderNo?: string
  /** 外发单号 */
  taskOutgoNo?: string
  /** 工序名称类型 */
  processName?: string
  /** 加工类型 */
  processType?: string
  normalArrangeNo?: string
  /** 机器名称 */
  machineName?: string
  machineCode?: string
  /** 车间名称 */
  workshopName?: string
  notDoFirst?: boolean
  statusCode?: string[]
  notHaveStatus?: string[]
  flowNo?: string[]
  workshopCode?: string
  /** @format date-time */
  taskOrderPlanStartTime?: string
  typesetNo?: string
}

export interface TaskOrderNoDTO {
  /** 编号 */
  orderNo?: string
}

export interface RListProduceTaskOrderVo {
  /** @format int32 */
  code?: number
  msg?: string
  data?: ProduceTaskOrderVo[]
}

export interface PageProduceTaskOrderVo {
  records?: ProduceTaskOrderVo[]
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

export interface RPageProduceTaskOrderVo {
  /** @format int32 */
  code?: number
  msg?: string
  data?: PageProduceTaskOrderVo
}

export interface ProduceTaskOrderUserQo {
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
  /**
   * 用户id
   * @format int64
   */
  userId?: number
  /** 排单编号 */
  normalArrangeNo?: string
}

export interface PageProduceTaskOrderUserIdVo {
  records?: ProduceTaskOrderUserIdVo[]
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

export interface ProduceTaskOrderUserIdVo {
  normalOrderNo?: string
  taskOrderNo?: string
  processCode?: string
  processName?: string
  workshopCode?: string
  workshopName?: string
  machineCode?: string
  machineName?: string
  /** @format int32 */
  taskOrderStatus?: number
  /** @format int32 */
  taskOrderRealOutputCount?: number
  /** @format int32 */
  taskOrderPlanOutputCount?: number
  /** @format int32 */
  taskOrderRealInputCount?: number
  /** @format int32 */
  taskOrderPlanInputCount?: number
  /** @format int32 */
  taskWorkDoFirst?: number
  statusCode?: string
  statusName?: string
  /** @format int32 */
  sortNo?: number
  flowRemark?: string
  designImage?: string
}

export interface RPageProduceTaskOrderUserIdVo {
  /** @format int32 */
  code?: number
  msg?: string
  data?: PageProduceTaskOrderUserIdVo
}

export interface ProduceTaskOrder {
  /**
   * 生产任务单编号
   * @minLength 0
   * @maxLength 100
   */
  taskOrderNo?: string
  /**
   * 工序code
   * @minLength 0
   * @maxLength 30
   */
  processCode: string
  /**
   * 工序名称
   * @minLength 0
   * @maxLength 60
   */
  processName?: string
  /**
   * 工序类型
   * @minLength 0
   * @maxLength 60
   */
  processType?: string
  processTypeName?: string
  /**
   * 机器code
   * @minLength 0
   * @maxLength 30
   */
  machineCode?: string
  /**
   * 机器名称
   * @minLength 0
   * @maxLength 60
   */
  machineName?: string
  /**
   * 车间code
   * @minLength 0
   * @maxLength 30
   */
  workshopCode?: string
  /**
   * 车间名称
   * @minLength 0
   * @maxLength 60
   */
  workshopName?: string
  /**
   * 创建时间
   * @format date-time
   */
  createTime?: string
}

export interface ProduceArrangeOrderNormalVo {
  /** 排单号 */
  normalArrangeNo?: string
  /** 大版号 */
  typesettingNo?: string
  /** 排单名 */
  normalArrangeName: string
  /** 加工类型 */
  normalArrangeType: string
  normalMachineType: string
  /**
   * 预估输出数量
   * @format int32
   */
  normalArrangePlanOutputCount: number
  /**
   * 实际输出数量
   * @format int32
   */
  normalArrangeRealOutputCount?: number
  /**
   * 预估输入数量
   * @format int32
   */
  normalArrangePlanInputCount: number
  /**
   * 实际输入数量
   * @format int32
   */
  normalArrangeRealInputCount?: number
  /** 备注 */
  normalArrangeRemark?: string
  /** 材质skucode */
  materialSkuCode?: string
  /** 材质sku名称 */
  materialSkuName?: string
  skuRepoInfo?: string
  flowFramePath?: string
  /**
   * 创建人
   * @format int64
   */
  createUser?: number
  /**
   * 创建时间
   * @format date-time
   */
  createTime?: string
  normalArrangeTypeList?: JsonNode
  normalMachineTypeName?: string
  normalArrangeTypeName?: string
  endTaskNo?: string
  /** @format int32 */
  fillStatus?: number
  arrangeOrderRelList?: ProduceArrangeOrderRel[]
  arrangeOrderSourceList?: ProduceArrangeOrderSource[]
  arrangeOrderSpecialList?: ProduceArrangeOrderSpecial[]
  prodList?: ProduceFlowProductProdVo[]
  taskOrderVoList?: ProduceTaskOrderVo[]
  typesettingNewList?: ProduceArrangeTypesettingNewVo[]
  qrcodeArrange?: string
  timg?: string
  createUserName?: string
}

export interface ProduceArrangeOrderRel {
  /** @format int64 */
  arrangeRelId?: number
  normalOrderNo?: string
  specialOrderNo?: string
  taskOrderNo?: string
  /** @format int64 */
  orderWidgetId?: number
}

export interface ProduceArrangeOrderSource {
  /** @format int64 */
  sourceId?: number
  /** 排单号 */
  normalArrangeNo?: string
  /**
   * 是否半成品
   * @format int32
   */
  isHalfProduct?: number
  /** 大单号 */
  belongFlowNo?: string
  /** 物料名称 */
  sourceName?: string
  /** 物料编码 */
  sourceCode?: string
  /** 物料仓储信息 */
  sourceRepoInfo?: string
  /**
   * 货品数量
   * @format int32
   */
  sourceCount?: number
  /**
   * 需求数量
   * @format int32
   */
  sourceNeedCount?: number
  /**
   * 供货数量
   * @format int32
   */
  sourceRealCount?: number
  /**
   * 状态(1:采购中,2:缺货,3补货/生产中,4已生产，5，库存充足)
   * @format int32
   */
  curStatus?: number
  /** 备注 */
  sourceRemark?: string
  /**
   * 部件id
   * @format int64
   */
  widgetId?: number
  widgetName?: string
  sourceType?: string
  taskOrderNo?: string
  sourceLength?: string
  sourceWidth?: string
  outgoNo?: string
  pagerLength?: string
  pagerWidth?: string
  /**
   * 买纸张数
   * @format int32
   */
  pagerCount?: number
  /** @format int32 */
  pagerCutCount?: number
  operateUserid?: string
}

export interface ProduceArrangeOrderSpecial {
  specialArrangeNo?: string
  /** @format int32 */
  specialTpye?: number
  typesettingId?: string
  specialArrangeName?: string
  /** @format int32 */
  specialArrangeCount?: number
  /** @format int32 */
  specialArrangeWaste?: number
  specialArrangeRemark?: string
  fromNormalNo?: string
  interruptTaskNo?: string
  /** @format int64 */
  createUser?: number
  /** @format date-time */
  createTime?: string
}

export interface ProduceFlowOrderDto {
  produceFlowOrderList?: ProduceFlowOrderVo[]
  arrangeOrderNormalVoList?: ProduceArrangeOrderNormalVo[]
  produceTaskOrderVoList?: ProduceTaskOrderVo[]
  typesettingVoList?: ProduceArrangeTypesettingNewVo[]
  productAttrList?: ProduceFlowProductProdVo[]
}

export interface RProduceFlowOrderDto {
  /** @format int32 */
  code?: number
  msg?: string
  data?: ProduceFlowOrderDto
}

export interface ProduceArrangeSourceRule {
  /** @format int64 */
  ruleId?: number
  /** @format int32 */
  sortNo?: number
  belongCateList?: string
  belongSourceNameList?: string
  matchUserList?: string
  /** @format date-time */
  createTime?: string
  /** @format int64 */
  createUser?: number
  remark?: string
  matchUserListName?: string
  createUserName?: string
}

export interface ProduceArrangeOrderSourceQo {
  /** @format int32 */
  page?: number
  /** @format int32 */
  pageSize?: number
  baseCode?: string
  /** @format date-time */
  createStartTime?: string
  /** @format date-time */
  createEndTime?: string
  userIds?: string
  /** @format int32 */
  offset?: number
  normalArrangeNo?: string
  /** @format int64 */
  sourceId?: number
  sourceIds?: number[]
  /**
   * 是否半成品
   * @format int32
   */
  isHalfProduct?: number
  /** 大单号 */
  belongFlowNo?: string
  /** 物料名称 */
  sourceName?: string
  /** 物料编码 */
  sourceCode?: string
  /**
   * 状态(1:充足,2:缺货,3补货/生产中)
   * @format int32
   */
  curStatus?: number
  sourceType?: string
  userId?: string
}

export interface ProduceArrangeSourceRuleQo {
  /** @format int32 */
  page?: number
  /** @format int32 */
  pageSize?: number
  baseCode?: string
  /** @format date-time */
  createStartTime?: string
  /** @format date-time */
  createEndTime?: string
  userIds?: string
  /** @format int32 */
  offset?: number
  /** @format int32 */
  sortNo?: number
  belongCateList?: string
  belongSourceNameList?: string
  matchUserList?: string
  /** @format date-time */
  createTime?: string
  createUser?: string
  remark?: string
}

export interface ProdCheckAttr {
  skus?: string[]
  crafts?: string[]
}

export interface BaseMap {
  map?: Record<string, any>
}

export interface RepositoryQo {
  skuList?: string[]
  specLength?: string
  specWidth?: string
}

export interface ProcessByCraft {
  machineType?: string
  craftList?: string[]
}

export interface FlowOrderVo {
  flowProduceNo?: string
  flowProduceFrom?: string
  flowCreateUser?: string
  systemOrderNo?: string
  flowStoreName?: string
  thirdUserNick?: string
  flowTbName?: string
  flowRecvName?: string
  flowRecvAddress?: string
  flowRecvArea?: string
  flowRecvPhone?: string
  flowTypesettingInfo?: string
  flowSampleInfo?: string
  /** @format date-time */
  orderDesignedTime?: string
  /** @format date-time */
  orderPlanCompleteTime?: string
  /** @format date-time */
  createTime?: string
  /** @format int32 */
  systemOrderProdCount?: number
  customer?: string
  isPostage?: string
  payType?: string
  repeatedFlowOrderNo?: string
  quoteOrderCode?: string
  orderExtra?: ProduceFlowOrderExtra
  productMain?: ProduceFlowProductMain
  updateOrderRecord?: JsonNode
  flowCreateUserName?: string
  flowCreateUserPhone?: string
  thirdUserName?: string
}

export interface ProduceFlowOrder {
  flowProduceNo?: string
  flowProduceFrom?: string
  flowCreateUser?: string
  systemOrderNo?: string
  flowStoreName?: string
  thirdUserNick?: string
  flowTbName?: string
  flowRecvName?: string
  flowRecvAddress?: string
  flowRecvArea?: string
  flowRecvPhone?: string
  flowTypesettingInfo?: string
  flowSampleInfo?: string
  /** @format date-time */
  orderDesignedTime?: string
  /** @format date-time */
  orderPlanCompleteTime?: string
  /** @format date-time */
  createTime?: string
  /** @format int32 */
  systemOrderProdCount?: number
  customer?: string
  isPostage?: string
  payType?: string
  repeatedFlowOrderNo?: string
  quoteOrderCode?: string
  flowCreateUserName?: string
  flowCreateUserPhone?: string
  thirdUserName?: string
}

export interface SplitProductionOrderDTO {
  /** 要拆分的生产大单号 */
  produceFlowNo: string
  /**
   * 要拆分出来的数量
   * @format int32
   */
  splitNum: number
}

export interface ProduceFlowOrderQo {
  /** @format int32 */
  page?: number
  /** @format int32 */
  pageSize?: number
  baseCode?: string
  /** @format date-time */
  createStartTime?: string
  /** @format date-time */
  createEndTime?: string
  userIds?: string
  /** @format int32 */
  offset?: number
  flowProduceNo?: string
  flowProduceFrom?: string
  flowTbName?: string
  flowCreateUser?: string
  mark?: string
  markList?: string
  /** 三方订单号 */
  systemOrderNo?: string
  /** 店铺 */
  flowStoreName?: string
  /** 跟单人 */
  thirdUserNick?: string
  flowProductCode?: string
  /** 订单货品名称 */
  flowProductName?: string
  /** 生产货品名称 */
  productName?: string
  flowProductCate?: string
  typesettingNo?: string
  flowLastestProgressInfo?: string
  /** 状态 */
  statusCode?: string[]
  /**
   * 计划完成开始时间
   * @format date-time
   */
  completeTimeStart?: string
  /**
   * 计划完成结束时间
   * @format date-time
   */
  completeTimeEnd?: string
  type?: string
  /** @format int32 */
  timeSort?: number
  /** @format int32 */
  isLH?: number
  /** @format int32 */
  isPZ?: number
  typeAndMarkMutuallyExclusive?: boolean
}

export interface PageProduceFlowOrderVo {
  records?: ProduceFlowOrderVo[]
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

export interface RPageProduceFlowOrderVo {
  /** @format int32 */
  code?: number
  msg?: string
  data?: PageProduceFlowOrderVo
}

export interface BaseList {
  code?: string
  codes?: string[]
}

export interface RProduceArrangeOrderNormalVo {
  /** @format int32 */
  code?: number
  msg?: string
  data?: ProduceArrangeOrderNormalVo
}

export interface RListProduceFlowOrderVo {
  /** @format int32 */
  code?: number
  msg?: string
  data?: ProduceFlowOrderVo[]
}

export interface FlowNode {
  task?: ProduceTaskOrderVo[]
  prod?: ProduceFlowProductProdVo[]
  source?: ProduceArrangeOrderSource[]
  completeTask?: ProduceTaskOrderVo[]
  completeProd?: ProduceFlowProductProd[]
  completeSource?: ProduceArrangeOrderSource[]
}

export interface ProduceFlowProductProd {
  /** @format int64 */
  flowProductId?: number
  produceFlowNo?: string
  /** @format int32 */
  planCount?: number
  productType?: string
  productTypeName?: string
  flowProductCode?: string
  flowProductName?: string
  /** @format int64 */
  parentProductId?: number
  parentProductName?: string
  displayImage?: string
  tinyLogo?: string
  /** @format int32 */
  sortNo?: number
  /** @format int32 */
  curStatus?: number
  /** @format int32 */
  isDel?: number
  /** @format int32 */
  realCount?: number
  /** @format int32 */
  updateVersion?: number
  /** @format int32 */
  childSortNo?: number
  /** @format int32 */
  arrangedCount?: number
}

export interface RMapStringFlowNode {
  /** @format int32 */
  code?: number
  msg?: string
  data?: Record<string, FlowNode>
}

export interface RListProduceFlowOrderDesign {
  /** @format int32 */
  code?: number
  msg?: string
  data?: ProduceFlowOrderDesign[]
}

export interface CopyERPFileDTO {
  /** 需要复制设计文件的生产大单号 */
  produceFlowNo: string
}

export interface OutgoOrderMainDto {
  /** 外发单号 */
  outgoOrderNo?: string
  /**
   * 跟单人
   * @format int64
   */
  outgoFollowUser: number
  /** 跟单人name */
  outgoFollowUserName?: string
  outgoFollowUserNode?: JsonNode
  /**
   * 外发厂家
   * @format int64
   */
  outgoMerchantId: number
  outgoMerchantName?: string
  /** 大版号 */
  typesettingNo?: string
  /**
   * 任务预估收货数量
   * @format int32
   */
  outgoTargetCount: number
  /** 外发单备注 */
  outgoRecordRemark?: string
  /**
   * 任务提交人
   * @format int64
   */
  outgoOperator?: number
  /** 任务提交人name */
  outgoOperatorName?: string
  /**
   * 提交时间
   * @format date-time
   */
  outgoOperateTime?: string
  /**
   * 外发单状态
   * @format int32
   */
  outgoStatus?: number
  /** 最新工序 */
  outgoNewestTask?: string
  /**
   * 外发单实际费用
   * @format int64
   */
  outgoActualAmount?: number
  /**
   * 更新时间
   * @format date-time
   */
  updateTime?: string
  /**
   * 外发单预估费用
   * @format int64
   */
  outgoEstimateAmount: number
  urlsList?: OutgoOrderUrls[]
  taskList?: string[]
  sourceList?: number[]
}

export interface OutgoOrderUrls {
  /** @format int64 */
  outgoUrlId?: number
  /** 外发单号 */
  taskOutgoNo?: string
  /**
   * 文件系统文件id
   * @format int64
   */
  outgoUrlFileId: number
  /** 文件系统文件名称 */
  outgoUrlFileName: string
  /** @format int32 */
  curStatus?: number
  /** 外发文件url */
  outgoUrl: string
  /**
   * 外发文件过期时间
   * @format date-time
   */
  overtime?: string
  /** @format int32 */
  delayTime: number
}

export interface OutgoMerchantMain {
  /** @format int32 */
  outgoMerchantId?: number
  outgoMerchantCode?: string
  outgoMerchantName?: string
  merchantContactName?: string
  merchantContactPhone?: string
  merchantContactArea?: string
  merchantContactAreaCode?: string
  merchantContactAddress?: string
  remark?: string
  /** @format int32 */
  sortNo?: number
  /** @format int32 */
  curStatus?: number
  /** @format int32 */
  isDel?: number
  /** @format int32 */
  updateVersion?: number
  /** @format int32 */
  merchantType?: number
}

export interface OutgoOrderUpdateTaskOrderDto {
  /** 外发单编号 */
  outgoOrderNo: string
  /**
   * 跟单人ID
   * @format int64
   */
  outgoFollowUser: number
  /** 跟单人名称 */
  outgoFollowUserName: string
  /** 录单照片路径 */
  taskRecordImage: string
}

export interface SaveOutgoOrderMainDto {
  /** 外发单号 */
  outgoOrderNo?: string
  /**
   * 跟单人
   * @format int64
   */
  outgoFollowUser: number
  /** 跟单人name */
  outgoFollowUserName?: string
  outgoFollowUserNode?: JsonNode
  /**
   * 外发厂家
   * @format int64
   */
  outgoMerchantId: number
  outgoMerchantName?: string
  /** 大版号 */
  typesettingNo?: string
  /**
   * 任务预估收货数量
   * @format int32
   */
  outgoTargetCount: number
  /** 外发单备注 */
  outgoRecordRemark?: string
  /**
   * 任务提交人
   * @format int64
   */
  outgoOperator?: number
  /** 任务提交人name */
  outgoOperatorName?: string
  /**
   * 提交时间
   * @format date-time
   */
  outgoOperateTime?: string
  /**
   * 外发单状态
   * @format int32
   */
  outgoStatus?: number
  /** 最新工序 */
  outgoNewestTask?: string
  /**
   * 外发单实际费用
   * @format int64
   */
  outgoActualAmount?: number
  /**
   * 更新时间
   * @format date-time
   */
  updateTime?: string
  /**
   * 外发单预估费用
   * @format int64
   */
  outgoEstimateAmount: number
  /** 外发单文件 */
  urlsList?: OutgoOrderUrls[]
  /** 任务单编号集合 */
  taskList: string[]
  /** 物料信息 */
  sourceList?: SaveSourceDto[]
}

/** 物料信息 */
export interface SaveSourceDto {
  /**
   * 物料id
   * @format int64
   */
  sourceId?: number
  /**
   * 部件id
   * @format int64
   */
  widgetId?: number
  /** 排单编号 */
  normalArrangeNo?: string
  /** 物料名称 */
  sourceName?: string
}

/** 外发单的任务单列表 */
export interface OutOrderListDTO {
  /** 任务单号 */
  taskOrderNo?: string
  /** 工序Code */
  processCode?: string
  /** 工序名称 */
  processName?: string
  /** 工序类型 */
  processType?: string
  /** 任务单状态 */
  processStatus?: string
  /**
   * 任务单实际完成数量
   * @format int32
   */
  taskOrderRealInputCount?: number
  /**
   * 任务单实际到手数量
   * @format int32
   */
  taskOrderRealOutputCount?: number
  /**
   * 额外产生费用
   * @format int32
   */
  outgoFeeRecord?: number
  json?: string
}

/** 外发单的原料列表 */
export interface OutOrderSourceDTO {
  /**
   * 外发单的源料ID
   * @format int64
   */
  sourceId: number
  /** 外发单的源料名称 */
  sourceName?: string
  /** 外发单的源料编码 */
  sourceCode?: string
  /** 排单号 */
  normalArrangeNo?: string
  /**
   * 货品数量
   * @format int32
   */
  sourceCount?: number
  /**
   * 需求数量
   * @format int32
   */
  sourceNeedCount?: number
  /**
   * 供货数量
   * @format int32
   */
  sourceRealCount: number
  /**
   * 状态(1:采购中,2:缺货,3补货/生产中,4已生产，5，库存充足)
   * @format int32
   */
  curStatus?: number
  /**
   * 部件id
   * @format int64
   */
  widgetId?: number
  /** 原料的类型（TT-WF、TT-PB等） */
  sourceType?: string
  /**
   * 额外产生费用
   * @format int32
   */
  outgoFeeRecord: number
  json?: string
}

export interface SaveOutgoOrderRecordDTO {
  /** 外发单号 */
  outgoOrderNo: string
  /**
   * 跟单人
   * @format int64
   */
  outgoFollowUser?: number
  /** 跟单人名称 */
  outgoFollowUserName?: string
  /**
   * 厂家
   * @format int64
   */
  outgoMerchantId: number
  /** 厂家名称 */
  outgoMerchantName: string
  /** 任务提交人 */
  outgoOperator?: string
  /** 任务提交人名称 */
  outgoOperatorName?: string
  /** 提交时间 */
  outgoOperateTime?: string
  /** 其他事项 */
  completeAction?: string
  /** 外发单的任务单列表 */
  taskOrderList?: OutOrderListDTO[]
  /** 外发单的原料列表 */
  sourceList?: OutOrderSourceDTO[]
  /** 外发单图片 */
  sendRecvPicRecord: string
  /**
   * 外发单此次提交总费用
   * @format int32
   */
  outgoActualAmount: number
}

export interface OutgoOrderMainQo {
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
  /** 外发单编号 */
  outgoOrderNo?: string
  /**
   * 外发商id
   * @format int64
   */
  outgoMerchantId?: number
}

export interface OutgoMerchantMainQo {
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
  /** 外发商名称 */
  outgoMerchantName?: string
  /**
   * 外发商类型
   * @format int32
   */
  merchantType?: number
}

export interface FileToCos {
  /** @format int32 */
  delayTime?: number
  fileId?: string[]
}

export interface OutgoOrderMainVo {
  /** 外发单号 */
  outgoOrderNo?: string
  /**
   * 跟单人
   * @format int64
   */
  outgoFollowUser: number
  /** 跟单人name */
  outgoFollowUserName?: string
  outgoFollowUserNode?: JsonNode
  /**
   * 外发厂家
   * @format int64
   */
  outgoMerchantId: number
  outgoMerchantName?: string
  /** 大版号 */
  typesettingNo?: string
  /**
   * 任务预估收货数量
   * @format int32
   */
  outgoTargetCount: number
  /** 外发单备注 */
  outgoRecordRemark?: string
  /**
   * 任务提交人
   * @format int64
   */
  outgoOperator?: number
  /** 任务提交人name */
  outgoOperatorName?: string
  /**
   * 提交时间
   * @format date-time
   */
  outgoOperateTime?: string
  /**
   * 外发单状态
   * @format int32
   */
  outgoStatus?: number
  /** 最新工序 */
  outgoNewestTask?: string
  /**
   * 外发单实际费用
   * @format int64
   */
  outgoActualAmount?: number
  /**
   * 更新时间
   * @format date-time
   */
  updateTime?: string
  /**
   * 外发单预估费用
   * @format int64
   */
  outgoEstimateAmount: number
  recordList?: OutgoOrderRecord[]
  urlsList?: OutgoOrderUrlsVo[]
  taskOrderVoList?: OutgoTaskOrderVo[]
  sourceList?: ProduceArrangeOrderSource[]
}

export interface OutgoOrderRecord {
  /** 外发单号 */
  outgoOrderNo?: string
  /**
   * 跟单人
   * @format int64
   */
  outgoFollowUser?: number
  outgoFollowUserName?: string
  /**
   * 厂家
   * @format int64
   */
  outgoMerchant?: number
  outgoMerchantName?: string
  /**
   * 任务提交人
   * @format int64
   */
  outgoOperator?: number
  outgoOperatorName?: string
  /**
   * 提交时间
   * @format date-time
   */
  outgoOperateTime?: string
  /** 其他事项 */
  completeAction?: string
  /** 任务单No */
  completeProcess?: string
  /** 外发单图片 */
  sendRecvPicRecord?: string
  /**
   * 外发单费用
   * @format int32
   */
  outgoFeeRecord?: number
}

export interface OutgoOrderUrlsVo {
  /** @format int32 */
  typesetId?: number
  typesetNo?: string
  materialId?: string
  length?: string
  width?: string
  craft?: string
  fileId?: string
  outgoUrlFileName?: string
  filePath?: string
  fileSrcPath?: string
  /** @format date-time */
  overtime?: string
  /** @format int32 */
  curStatus?: number
  outgoUrl?: string
}

export interface OutgoTaskOrderVo {
  taskOrderNo?: string
  processCode?: string
  processName?: string
  processType?: string
  taskOutgoNo?: string
  /** @format int32 */
  taskOrderStatus?: number
  taskOrderStatusName?: string
  /** @format int32 */
  taskOrderRealOutputCount?: number
  /** @format int32 */
  taskOrderPlanOutputCount?: number
  /** @format int32 */
  taskOrderRealInputCount?: number
  /** @format int32 */
  taskOrderPlanInputCount?: number
  /** @format date-time */
  taskOrderPlanStartTime?: string
}

export interface ROutgoOrderMainVo {
  /** @format int32 */
  code?: number
  msg?: string
  data?: OutgoOrderMainVo
}

export interface OutgoOrderFirstStartDTO {
  /** 外发单编号 */
  outgoOrderNo?: string
}

export interface DeleteOutgoOrderDTO {
  /** 外发单编号 */
  outgoOrderNo: string
}

/** 关联的物料信息 */
export interface SaveMaterialDTO {
  /** 所属分类Code */
  materialCateCode: string
  /** 所属分类名称 */
  materialCateName?: string
  /** spu名称 */
  materialSpuName: string
  /** spu单元 */
  materialSpuUnit: string
  /** spuCode */
  originMaterialSpuCode: string
  /** sku名称 */
  materialSkuName: string
  /** spuCode */
  materialSpuCode: string
  /** skuCode */
  originMaterialSkuCode: string
}

export interface SaveMaterialMerchantDTO {
  /**
   * 供应商id
   * @format int64
   */
  outgoMerchantId: number
  /** 关联的物料信息 */
  saveMaterialDTOList?: SaveMaterialDTO[]
}

export interface ProduceMaterialQo {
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
  /**
   * 材料id
   * @format int64
   */
  id?: number
  /** 材料名称 */
  materialSkuName?: string
  /** 材料编码 */
  originMaterialSkuCode?: string
}

export interface MerchantMaterialSPageQo {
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
  /** 商户名称 */
  outgoMerchantName?: string
  /** 商户编号 */
  outgoMerchantCode?: string
  /** 商户联系人 */
  merchantContactName?: string
  /** 商户联系人电话 */
  merchantContactPhone?: string
  /**
   * 商户类型 0:制版外发商 1:材料供应商 2:工序外发商
   * @format int32
   */
  merchantType?: number
  /**
   * 商户状态 0:正常 -1:禁用
   * @format int32
   */
  curStatus?: number
  /** 材料料名称 */
  materialSkuName?: string
  /** 材料编码 */
  originMaterialSkuCode?: string
}

export interface DeleteMerchantMaterialsMapDTO {
  /** 关联id */
  materialMerchantMapIdList: number[]
}

export interface ProduceFlowProductCraft {
  /** @format int64 */
  flowProdCraftId?: number
  craftAttrCode?: string
  craftAttrName?: string
  craftAttrRemark?: string
  produceFlowNo?: string
}

export interface UpdateMaterialAttrDto {
  /** @format int64 */
  flowProductId?: number
  /** @format int64 */
  productAttrId?: number
  newMaterialAttrValue?: string
}

export interface RepairOrderDto {
  taskNo?: string
  /** @format int32 */
  num?: number
  prodList?: ProduceFlowProductProdVo[]
}

export interface ProduceFlowOrderExpress {
  /** @format int64 */
  expressRecordId?: number
  orderExpressNo?: string
  expressMerchantCode?: string
  expressMerchantName?: string
  /** @format int64 */
  orderExpressAmount?: number
  /** @format int64 */
  orderExpressOtherFee?: number
  orderExpressImg?: string
  /** @format int64 */
  createUserId?: number
  /** @format date-time */
  createTime?: string
  remark?: string
}

export interface ProducePurchaseOrderSub {
  /** @format int64 */
  subPurchaseId?: number
  producePurchaseNo?: string
  arrangeSourceId?: string
  sourceName?: string
  sourceSpec?: string
  /** @format int32 */
  sourceInputNum?: number
  /** @format int64 */
  sourceInputEachFee?: number
  /** @format int32 */
  merchantInputNum?: number
  /** @format int64 */
  merchantInpitEachFee?: number
  merchantInputType?: string
  /** @format int64 */
  planAmount?: number
  /** @format date-time */
  planTime?: string
  /** @format int64 */
  purchaseUser?: number
  /** @format int32 */
  ratePoint?: number
  /** @format int32 */
  expressFee?: number
  /** @format date-time */
  recvTime?: string
  flowNo?: string
  flowProductName?: string
  typesetNo?: string
  purchaseUserName?: string
}

export interface ProducePurchaseOrderVo {
  producePurchaseNo?: string
  /** @format int64 */
  totalPlanAmount?: number
  /** @format int64 */
  totalRealAmount?: number
  /** @format date-time */
  lastestPlanTime?: string
  /** @format date-time */
  lastestRecvTime?: string
  /** @format date-time */
  createTime?: string
  /** @format int64 */
  createUser?: number
  remark?: string
  /** @format int32 */
  curStatus?: number
  /** @format int64 */
  purchaseUser?: number
  /** @format int64 */
  purchaseRecvUser?: number
  purchaseImage?: string
  purchaseMerchantCode?: string
  purchaseMerchantName?: string
  orderSubList?: ProducePurchaseOrderSub[]
  flowOrderVoList?: ProduceFlowOrderVo[]
  typesettingNewVoList?: ProduceArrangeTypesettingNewVo[]
  sourceList?: ProduceArrangeOrderSource[]
  purchaseUserName?: string
  createUserName?: string
}

export interface ProduceArrangeOrderNormalDto {
  /** 排单号 */
  normalArrangeNo?: string
  /** 大版号 */
  typesettingNo?: string
  /** 排单名 */
  normalArrangeName: string
  /** 加工类型 */
  normalArrangeType: string
  normalMachineType: string
  /**
   * 预估输出数量
   * @format int32
   */
  normalArrangePlanOutputCount: number
  /**
   * 实际输出数量
   * @format int32
   */
  normalArrangeRealOutputCount?: number
  /**
   * 预估输入数量
   * @format int32
   */
  normalArrangePlanInputCount: number
  /**
   * 实际输入数量
   * @format int32
   */
  normalArrangeRealInputCount?: number
  /** 备注 */
  normalArrangeRemark?: string
  /** 材质skucode */
  materialSkuCode?: string
  /** 材质sku名称 */
  materialSkuName?: string
  skuRepoInfo?: string
  flowFramePath?: string
  /**
   * 创建人
   * @format int64
   */
  createUser?: number
  /**
   * 创建时间
   * @format date-time
   */
  createTime?: string
  normalArrangeTypeList?: JsonNode
  normalMachineTypeName?: string
  normalArrangeTypeName?: string
  endTaskNo?: string
  /** @format int32 */
  fillStatus?: number
  /** @format int32 */
  curStatus?: number
  widgetIdList?: number[]
  sourceList?: ProduceArrangeOrderSource[]
  taskOrderList?: ProduceTaskOrderDto[]
  taskNoWithCTP?: string
  createUserName?: string
}

export interface ProduceTaskOrderCraftAttr {
  /**
   * 工艺id
   * @format int64
   */
  taskCraftAttrId?: number
  /**
   * 任务单编号
   * @minLength 0
   * @maxLength 100
   */
  taskOrderNo?: string
  /**
   * 排单货品id
   * @format int64
   */
  taskFlowProductId?: number
  /**
   * 排单工艺
   * @format int64
   */
  taskFlowCraftId?: number
}

export interface ProduceTaskOrderDto {
  /**
   * 生产任务单编号
   * @minLength 0
   * @maxLength 100
   */
  taskOrderNo?: string
  /**
   * 工序code
   * @minLength 0
   * @maxLength 30
   */
  processCode: string
  /**
   * 工序名称
   * @minLength 0
   * @maxLength 60
   */
  processName?: string
  /**
   * 工序类型
   * @minLength 0
   * @maxLength 60
   */
  processType?: string
  processTypeName?: string
  /**
   * 机器code
   * @minLength 0
   * @maxLength 30
   */
  machineCode?: string
  /**
   * 机器名称
   * @minLength 0
   * @maxLength 60
   */
  machineName?: string
  /**
   * 车间code
   * @minLength 0
   * @maxLength 30
   */
  workshopCode?: string
  /**
   * 车间名称
   * @minLength 0
   * @maxLength 60
   */
  workshopName?: string
  /**
   * 创建时间
   * @format date-time
   */
  createTime?: string
  orderExtra?: ProduceTaskOrderExtra
  orderCraftAttrList?: ProduceTaskOrderCraftAttr[]
}

export interface SavePZNormalDTO {
  /** 大版号 */
  typesetNo?: string
}

export interface ProduceArrangeOrderNormal {
  /** 排单号 */
  normalArrangeNo?: string
  /** 大版号 */
  typesettingNo?: string
  /** 排单名 */
  normalArrangeName: string
  /** 加工类型 */
  normalArrangeType: string
  normalMachineType: string
  /**
   * 预估输出数量
   * @format int32
   */
  normalArrangePlanOutputCount: number
  /**
   * 实际输出数量
   * @format int32
   */
  normalArrangeRealOutputCount?: number
  /**
   * 预估输入数量
   * @format int32
   */
  normalArrangePlanInputCount: number
  /**
   * 实际输入数量
   * @format int32
   */
  normalArrangeRealInputCount?: number
  /** 备注 */
  normalArrangeRemark?: string
  /** 材质skucode */
  materialSkuCode?: string
  /** 材质sku名称 */
  materialSkuName?: string
  skuRepoInfo?: string
  flowFramePath?: string
  /**
   * 创建人
   * @format int64
   */
  createUser?: number
  /**
   * 创建时间
   * @format date-time
   */
  createTime?: string
  normalArrangeTypeList?: JsonNode
  normalMachineTypeName?: string
  normalArrangeTypeName?: string
  endTaskNo?: string
  /** @format int32 */
  fillStatus?: number
  createUserName?: string
}

export interface ProduceArrangeOrderNormalQo {
  /** @format int32 */
  page?: number
  /** @format int32 */
  pageSize?: number
  baseCode?: string
  /** @format date-time */
  createStartTime?: string
  /** @format date-time */
  createEndTime?: string
  userIds?: string
  /** @format int32 */
  offset?: number
  /**
   * 排单号
   * @minLength 0
   * @maxLength 100
   */
  normalArrangeNo?: string
  flowProduceNo?: string
  systemOrderNo?: string
  /**
   * 外键 排版
   * @minLength 0
   * @maxLength 100
   */
  typesettingNo?: string
  /**
   * 排单名
   * @minLength 0
   * @maxLength 255
   */
  normalArrangeName?: string
  /**
   * 加工类型
   * @minLength 0
   * @maxLength 30
   */
  normalArrangeType?: string
  /** 纸张类型 */
  normalMachineType?: string
  /**
   * 材质skucode
   * @minLength 0
   * @maxLength 30
   */
  materialSkuCode?: string
  /**
   * 材质sku名称
   * @minLength 0
   * @maxLength 60
   */
  materialSkuName?: string
  /**
   * 不用了
   * @minLength 0
   * @maxLength 255
   */
  flowFramePath?: string
  /**
   * 创建人
   * @format int64
   */
  createUser?: number
  /**
   * 创建时间
   * @format date-time
   */
  createTime?: string
}

export interface ProducePurchaseOrderQo {
  /** @format int32 */
  page?: number
  /** @format int32 */
  pageSize?: number
  baseCode?: string
  /** @format date-time */
  createStartTime?: string
  /** @format date-time */
  createEndTime?: string
  userIds?: string
  /** @format int32 */
  offset?: number
  typesettingNo?: string
  remark?: string
  flowNo?: string
  curStatus?: string[]
  userId?: string
  purchaseMerchantCode?: string
  producePurchaseNo?: string
  lastestPlanTime?: string[]
}

export interface PageProduceArrangeOrderNormalVo {
  records?: ProduceArrangeOrderNormalVo[]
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

export interface RPageProduceArrangeOrderNormalVo {
  /** @format int32 */
  code?: number
  msg?: string
  data?: PageProduceArrangeOrderNormalVo
}

export interface RListProduceArrangeOrderNormalVo {
  /** @format int32 */
  code?: number
  msg?: string
  data?: ProduceArrangeOrderNormalVo[]
}

export interface RJsonNode {
  /** @format int32 */
  code?: number
  msg?: string
  data?: JsonNode
}

export interface ProduceFlowNoDTO {
  /** 生产大单号 */
  produceFlowNos?: string[]
}

export interface RString {
  /** @format int32 */
  code?: number
  msg?: string
  data?: string
}

export type ArrayNode = any

export interface RArrayNode {
  /** @format int32 */
  code?: number
  msg?: string
  data?: ArrayNode
}

export interface RListProduceFlowOrder {
  /** @format int32 */
  code?: number
  msg?: string
  data?: ProduceFlowOrder[]
}

export interface ProductionCount {
  /**
   * 待排单大单
   * @format int64
   */
  flowArrangeNotCount?: number
  /**
   * 已排单大单
   * @format int64
   */
  flowArrangeDoneCount?: number
  /**
   * 生产中大单
   * @format int64
   */
  flowBeginFirstCount?: number
  /**
   * 已完成大单
   * @format int64
   */
  flowCompleteCount?: number
  /**
   * 30天内排单
   * @format int64
   */
  thirtyDayArrangeCount?: number
  /**
   * 大版
   * @format int64
   */
  typesettingCount?: number
  /**
   * 待开始任务单
   * @format int64
   */
  taskWait?: number
  /**
   * 生产中任务单
   * @format int64
   */
  taskIng?: number
  /**
   * 已完成任务单
   * @format int64
   */
  taskDone?: number
  /**
   * 外发单数量
   * @format int64
   */
  outgoCount?: number
}

export interface RProductionCount {
  /** @format int32 */
  code?: number
  msg?: string
  data?: ProductionCount
}

export interface ProduceFlowOrderExpressQo {
  /** @format int32 */
  page?: number
  /** @format int32 */
  pageSize?: number
  baseCode?: string
  /** @format date-time */
  createStartTime?: string
  /** @format date-time */
  createEndTime?: string
  userIds?: string
  /** @format int32 */
  offset?: number
}
