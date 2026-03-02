export interface FactoryProcessWorkshopDto {
  factoryWorkshopCode?: string
  workshopCateCode?: string
  workshopCateName?: string
  factoryWorkshopName?: string
  /** @format int64 */
  factoryAddressId: number
  /** @format int64 */
  workshopAdmin?: number
  workshopAdminName?: string
  remark?: string
  /** @format int32 */
  sortNo?: number
  /** @format int32 */
  curStatus?: number
  /** @format int32 */
  isDel?: number
  /** @format int32 */
  updateVersion?: number
  workshopUserIds?: number[]
  processCodes?: string[]
}

export interface AjaxResult {
  empty?: boolean
  [key: string]: any
}

export interface FactoryProcessWorkshopCategory {
  cateWorkshopCode?: string
  cateName?: string
  parentCateCode?: string
  /** @format int32 */
  sortNo?: number
  /** @format int32 */
  isDel?: number
}

export interface BaseList {
  code?: string
  codes?: string[]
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
  isDel?: string
}

export interface SellingWareVisibleDTO {
  /**
   * id
   * @format int64
   */
  visibleId?: number
  /** 关联商品列表 */
  waresList: string
  /** 关联商品名称列表 */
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
   * 是否默认
   * @format int32
   */
  isDefault?: number
  /**
   * 起用/禁用
   * @format int32
   */
  curStatus: number
  /** 关联用户列表 */
  relUserIdList?: number[]
}

export interface FactoryArrangeType {
  /**
   * 加工类型编码
   * @minLength 0
   * @maxLength 30
   */
  arrangeTypeCode?: string
  /**
   * 加工类型名称
   * @minLength 0
   * @maxLength 60
   */
  arrangeTypeName?: string
  /**
   * 加工关联类型
   * @minLength 0
   * @maxLength 255
   */
  limitTableFrom?: string
  limitTablePkList?: string
  /**
   * 备注
   * @minLength 0
   * @maxLength 100
   */
  remark?: string
  /**
   * 排序
   * @format int32
   */
  sortNo?: number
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
}

export interface FactoryArrangeTemplateChild {
  /** @format int64 */
  arrangeTemplateChildId?: number
  /**
   * @minLength 0
   * @maxLength 30
   */
  arrangeTemplateCode?: string
  /**
   * @minLength 0
   * @maxLength 30
   */
  defaultProcessCode?: string
  /**
   * @minLength 0
   * @maxLength 60
   */
  defaultProcessName?: string
  /**
   * @minLength 0
   * @maxLength 30
   */
  defaultCraftCode?: string
  /**
   * @minLength 0
   * @maxLength 60
   */
  defaultCraftName?: string
  /**
   * @minLength 0
   * @maxLength 30
   */
  defaultMachineCode?: string
  /**
   * @minLength 0
   * @maxLength 60
   */
  defaultMachineName?: string
  /**
   * @minLength 0
   * @maxLength 30
   */
  defaultWorkshopCode?: string
  /**
   * @minLength 0
   * @maxLength 60
   */
  defaultWorkshopName?: string
  /**
   * 排序
   * @format int32
   */
  sortNo?: number
}

export interface FactoryArrangeTemplateVo {
  /**
   * 工序组编码
   * @minLength 0
   * @maxLength 30
   */
  arrangeTemplateCode: string
  /**
   * 工序组名称
   * @minLength 0
   * @maxLength 60
   */
  arrangeTemplateName: string
  /**
   * 工序组分类
   * @minLength 0
   * @maxLength 30
   */
  arrangeTemplateCateCode: string
  /**
   * 加工类型
   * @minLength 0
   * @maxLength 30
   */
  arrangeTemplateType: string
  arrangeTemplateTypeName?: string
  /**
   * 备注
   * @minLength 0
   * @maxLength 100
   */
  remark?: string
  /**
   * 排序
   * @format int32
   */
  sortNo?: number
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
  templateChild?: FactoryArrangeTemplateChild[]
  factoryArrangeType?: FactoryArrangeType
}

export interface FactoryArrangeTemplateCategory {
  /**
   * 流程分类code
   * @minLength 0
   * @maxLength 30
   */
  cateArrangeCode?: string
  /**
   * 流程分类名称
   * @minLength 0
   * @maxLength 60
   */
  arrangeCateName?: string
  /**
   * 父分类code
   * @minLength 0
   * @maxLength 30
   */
  parentCateCode?: string
  /**
   * 排序
   * @format int32
   */
  sortNo?: number
  /**
   * 分类状态 0 正常 , -1 软删除 (后端过滤)
   * @format int32
   */
  isDel?: number
}

export interface ProductSellingWare {
  /**
   * 商品编码
   * @minLength 0
   * @maxLength 30
   */
  sellingWareCode: string
  /**
   * 商品管理分类的编码
   * @minLength 0
   * @maxLength 30
   */
  sellingWareCateCode?: string
  sellingWareCateName?: string
  /**
   * 商品说明
   * @minLength 0
   * @maxLength 255
   */
  sellingWareDescription?: string
  /** 商品详情 */
  sellingWareIntroduce?: string
  /** 商品名称 */
  sellingWareName: string
  /**
   * 当前状态 0 上架 , -1 下架 (前端展示)
   * @format int32
   */
  curStatus?: number
  /**
   * 排序
   * @format int32
   */
  sortNo?: number
  /** @format int32 */
  isDel?: number
  /**
   * 更新版本号(数据库同步锁)
   * @format int32
   */
  updateVersion?: number
  /**
   * 产品主键
   * @minLength 0
   * @maxLength 30
   */
  finishedProductCode?: string
  /**
   * 商品主图
   * @minLength 0
   * @maxLength 255
   */
  sellingWareUrl?: string
  /**
   * 商品类型 （categroy=19）
   * @minLength 0
   * @maxLength 15
   */
  sellingWareTypeCode?: string
  /**
   * 商品起步费（分）
   * @format int32
   */
  sellingWareBasePrice?: number
  /**
   * 商品成本（分）
   * @format int32
   */
  sellingWareCostPrice?: number
  /**
   * 商品定价（分）
   * @format int32
   */
  sellingWarePerPrice?: number
  /**
   * 最小购买数量
   * @format int32
   */
  sellingWareMinNum?: number
  /**
   * 最大购买数量
   * @format int32
   */
  sellingWareMaxNum?: number
  /**
   * 商品销量
   * @format int32
   */
  sellingWareSellNum?: number
  /**
   * 创建时间
   * @format date-time
   */
  createTime?: string
  /**
   * 商品库存数量
   * @format int32
   */
  sellingWareStockNum?: number
  /**
   * 商品重量
   * @format int32
   */
  sellingWarePerWeight?: number
  /** 商品关联产品图片 */
  displayImage?: string
}

/** 全局配置表 */
export interface GlobalConfig {
  /**
   * id
   * @format int32
   */
  idConfig?: number
  /**
   * 属性类型
   * @format int32
   */
  category?: number
  /** key */
  globalKey: string
  /** Value */
  globalValue: string
}

export interface ProductBasicAttributeDetailsVo {
  /**
   * 属性编码
   * @minLength 0
   * @maxLength 30
   */
  attrCode: string
  /**
   * 属性名称
   * @minLength 0
   * @maxLength 60
   */
  attrName: string
  /**
   * 分类CODE,不展示
   * @minLength 0
   * @maxLength 30
   */
  attrCateCode: string
  /**
   * 属性单位
   * @minLength 0
   * @maxLength 15
   */
  attrUnit?: string
  /**
   * 是否多选 0: 单选 ,1:多选
   * @format int32
   */
  attrIsMulti?: number
  /** 属性键类型 (关联系统全局配置表 category=1)，前端不展示  */
  attrKeyType: string
  /** 属性值默认值 */
  attrValueDefault: string
  /** 备注 */
  remark?: string
  /**
   * 排序
   * @format int32
   * @max 127
   */
  sortNo?: number
  /**
   * 当前状态 0 启用 , -1 禁用 (前端展示)
   * @format int32
   */
  curStatus?: number
  /**
   * 更新版本号(数据库同步锁)
   * @format int32
   */
  updateVersion?: number
  /**
   * 分类状态,前端不展示
   * @format int32
   */
  isDel?: number
  /** 关联model */
  modelCode?: string
  /** 分类Value,和code对应的value，前端展示value，传入code */
  attrCateValue?: string
  /** 属性键类型值 ，用于前端展示  */
  attrValueType?: string
  basicAttributeLimitList?: ProductBasicAttributeLimit[]
  relationAttrType?: string
  spuVoList?: ProductOriginMaterialSpuDetailsVo[]
  craftVoList?: ProductEffectCraftDetailsVo[]
  productVoList?: SaleFinishedProductDetailsVo[]
}

/** 属性值限值范围 */
export interface ProductBasicAttributeLimit {
  /**
   * @minLength 0
   * @maxLength 30
   */
  attrCode?: string
  /**
   * @minLength 0
   * @maxLength 60
   */
  attrLimitDisplayValue: string
  /**
   * @minLength 0
   * @maxLength 30
   */
  attrLimitDevelopValue: string
  image?: string
  /** @format int32 */
  sortNo?: number
  /** @format int32 */
  curStatus?: number
}

export interface ProductEffectCraftDetailsVo {
  effectCraftCode: string
  effectCraftName: string
  craftCateCode: string
  craftCateName?: string
  /** @format int32 */
  craftRequired?: number
  /** @format int32 */
  curStatus?: number
  /** @format int32 */
  sortNo?: number
  /**
   * 更新版本号(数据库同步锁)
   * @format int32
   */
  updateVersion?: number
  /** @format int32 */
  isDel?: number
  remark?: string
  haveRelatedProcess?: string[]
  requiredAttrRel?: ProductBasicAttributeDetailsVo
  craftAttrDefaultValue?: string
  effectCraftMutexRels?: ProductEffectCraftMutexRelVo[]
  mutexAttrRelList?: ProductEffectCraftMutexAttrRel[]
}

export interface ProductEffectCraftMutexAttrRel {
  /** @format int64 */
  mutexAttrId?: number
  effectCraftCode?: string
  attrCode?: string
}

export interface ProductEffectCraftMutexRelVo {
  /**
   * @minLength 0
   * @maxLength 30
   */
  effectCraftCode?: string
  /**
   * @minLength 0
   * @maxLength 30
   */
  mutexCraftCode: string
  mutexCraftName?: string
}

/** 原材料SKU表 */
export interface ProductOriginMaterialSku {
  /**
   * 原材料sku编码
   * @minLength 0
   * @maxLength 30
   */
  originMaterialSkuCode: string
  /**
   * 材料spu编码
   * @minLength 0
   * @maxLength 30
   */
  materialSpuCode?: string
  /**
   * 材料sku名称
   * @minLength 0
   * @maxLength 60
   */
  materialSkuName: string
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
   * 是否删除
   * @format int32
   */
  isDel?: number
}

/** 原材料SKU属性及内容关联表 */
export interface ProductOriginMaterialSkuAttrValue {
  /**
   * 材料sku编码
   * @minLength 0
   * @maxLength 30
   */
  materialSkuCode?: string
  /**
   * 属性编码
   * @minLength 0
   * @maxLength 30
   */
  attributeCode?: string
  /**
   * 属性显示值
   * @minLength 0
   * @maxLength 60
   */
  attrValueDisplay: string
  /**
   * 属性出参值
   * @minLength 0
   * @maxLength 60
   */
  attrValueDevelop: string
  /**
   * @minLength 0
   * @maxLength 60
   */
  attrName?: string
}

/** 原材料SKU替代材料1对多关联表 */
export interface ProductOriginMaterialSkuStandby {
  /**
   * 原材料sku编码
   * @minLength 0
   * @maxLength 30
   */
  skuCode: string
  /**
   * 备用SKU编码
   * @minLength 0
   * @maxLength 30
   */
  standbySkuCode: string
}

export interface ProductOriginMaterialSkuVo {
  /**
   * 原材料sku编码
   * @minLength 0
   * @maxLength 30
   */
  originMaterialSkuCode: string
  /**
   * 材料spu编码
   * @minLength 0
   * @maxLength 30
   */
  materialSpuCode?: string
  /**
   * 材料sku名称
   * @minLength 0
   * @maxLength 60
   */
  materialSkuName: string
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
   * 是否删除
   * @format int32
   */
  isDel?: number
  /** 可代替材料 */
  standbyList?: ProductOriginMaterialSkuStandby[]
  /** sku属性 */
  productOriginMaterialSkuAttrValues?: ProductOriginMaterialSkuAttrValue[]
}

export interface ProductOriginMaterialSpuDetailsVo {
  /**
   * 原材料spu编码
   * @minLength 0
   * @maxLength 30
   */
  originMaterialSpuCode: string
  /**
   * 材料分类编码
   * @minLength 0
   * @maxLength 30
   */
  materialCateCode: string
  materialCateName?: string
  /**
   * 材料spu名称
   * @minLength 0
   * @maxLength 60
   */
  materialSpuName: string
  /**
   * 材料spu单位
   * @minLength 0
   * @maxLength 15
   */
  materialSpuUnit?: string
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
   * 更新版本号(数据库同步锁)
   * @format int32
   */
  updateVersion?: number
  /**
   * 是否删除
   * @format int32
   */
  isDel?: number
  remark?: string
  productOriginMaterialSkuVoList?: ProductOriginMaterialSkuVo[]
  allSkus?: ProductOriginMaterialSku[]
  selectSkus?: ProductOriginMaterialSku[]
}

export interface ProductSellingWareAttrRel {
  /** @format int64 */
  id?: number
  sellingWareCode?: string
  finishedProductCode?: string
  finishedProductName?: string
  effectCraftCode?: string
  effectCraftName?: string
  attrCode?: string
  attrName?: string
  attrLimitDevelopValue?: string
  /** @format int32 */
  isShow?: number
}

export interface ProductSellingWareVo {
  /**
   * 商品编码
   * @minLength 0
   * @maxLength 30
   */
  sellingWareCode: string
  /**
   * 商品管理分类的编码
   * @minLength 0
   * @maxLength 30
   */
  sellingWareCateCode?: string
  sellingWareCateName?: string
  /**
   * 商品说明
   * @minLength 0
   * @maxLength 255
   */
  sellingWareDescription?: string
  /** 商品详情 */
  sellingWareIntroduce?: string
  /** 商品名称 */
  sellingWareName: string
  /**
   * 当前状态 0 上架 , -1 下架 (前端展示)
   * @format int32
   */
  curStatus?: number
  /**
   * 排序
   * @format int32
   */
  sortNo?: number
  /** @format int32 */
  isDel?: number
  /**
   * 更新版本号(数据库同步锁)
   * @format int32
   */
  updateVersion?: number
  /**
   * 产品主键
   * @minLength 0
   * @maxLength 30
   */
  finishedProductCode?: string
  /**
   * 商品主图
   * @minLength 0
   * @maxLength 255
   */
  sellingWareUrl?: string
  /**
   * 商品类型 （categroy=19）
   * @minLength 0
   * @maxLength 15
   */
  sellingWareTypeCode?: string
  /**
   * 商品起步费（分）
   * @format int32
   */
  sellingWareBasePrice?: number
  /**
   * 商品成本（分）
   * @format int32
   */
  sellingWareCostPrice?: number
  /**
   * 商品定价（分）
   * @format int32
   */
  sellingWarePerPrice?: number
  /**
   * 最小购买数量
   * @format int32
   */
  sellingWareMinNum?: number
  /**
   * 最大购买数量
   * @format int32
   */
  sellingWareMaxNum?: number
  /**
   * 商品销量
   * @format int32
   */
  sellingWareSellNum?: number
  /**
   * 创建时间
   * @format date-time
   */
  createTime?: string
  /**
   * 商品库存数量
   * @format int32
   */
  sellingWareStockNum?: number
  /**
   * 商品重量
   * @format int32
   */
  sellingWarePerWeight?: number
  /** 商品关联产品图片 */
  displayImage?: string
  wareAttrRelList?: ProductSellingWareAttrRel[]
  productDetailsVo?: SaleFinishedProductDetailsVo
  wareVisibleList?: number[]
}

export interface SaleFinishedProductDetailsVo {
  finishedProductCode: string
  /**
   * @minLength 0
   * @maxLength 60
   */
  finishedProductName: string
  /**
   * @minLength 0
   * @maxLength 15
   */
  productTypeCode: string
  productTypeName?: string
  /**
   * @minLength 0
   * @maxLength 15
   */
  productCateCode?: string
  productCateName?: string
  remark?: string
  /** @format int32 */
  sortNo?: number
  /**
   * 更新版本号(数据库同步锁)
   * @format int32
   */
  updateVersion?: number
  /**
   * @minLength 0
   * @maxLength 30
   */
  shortName?: string
  displayImage?: string
  tinyLogo?: string
  linePdf?: string
  combineVideo?: string
  /** @format int32 */
  curStatus?: number
  /** @format int32 */
  isDel?: number
  materialAttrList?: ProductBasicAttributeDetailsVo[]
  craftAttrList?: ProductBasicAttributeDetailsVo[]
  proprietaryAttrList?: ProductBasicAttributeDetailsVo[]
  widgetList?: SaleFinishedProductDetailsVo[]
  viewRuleList?: SaleFinishedProductViewRule[]
  /** @format int32 */
  widgetNo?: number
  parentProductCode?: string
  configList?: GlobalConfig[]
}

export interface SaleFinishedProductViewRule {
  /** @format int64 */
  ruleId?: number
  productCode?: string
  widgetCode?: string
  widgetCraftCode?: string
  widgetCraftName?: string
  widgetAttrCode?: string
  widgetAttrName?: string
  developValueFormat?: string
}

export interface ProductSellingWareCategory {
  sellingWareCateCode?: string
  parentCateCode?: string
  cateName?: string
  /** @format int32 */
  sortNo?: number
  /** @format int32 */
  isDel?: number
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
  isDel?: string
  timeSort?: string
  sellNumSort?: string
  perPriceSort?: string
  sellingWareIntroduce?: string
  /**
   * 商品类型 （categroy=19）
   * @minLength 0
   * @maxLength 15
   */
  sellingWareTypeCode?: string
  waresList?: string
  curStatus?: string
}

export type JsonNode = any

export interface BaseMap {
  map?: Record<string, any>
}

export interface RepositorySpecificationChild {
  /**
   * 规格子编码
   * @minLength 0
   * @maxLength 30
   */
  specChildCode: string
  /**
   * 规格子名称
   * @minLength 0
   * @maxLength 60
   */
  specChildName?: string
  /**
   * 规格父编码
   * @minLength 0
   * @maxLength 30
   */
  specParentCode?: string
  /**
   * 规格开数
   * @format int32
   */
  specCutNum?: number
  /**
   * 规格子长
   * @format int32
   */
  specChildLength?: number
  /**
   * 规格子宽
   * @format int32
   */
  specChildWidth?: number
}

export interface RepositorySpecificationParamsVo {
  /**
   * 规格编码
   * @minLength 0
   * @maxLength 30
   */
  factorySpecificationCode: string
  /**
   * 规格名称
   * @minLength 0
   * @maxLength 60
   */
  factorySpecificationName?: string
  /**
   * 规格分类
   * @minLength 0
   * @maxLength 15
   */
  factorySpecificationCate: string
  /** 规格类型 */
  specType: string
  /**
   * 数值
   * @minLength 0
   * @maxLength 255
   */
  specAttrValue?: string
  /**
   * 名称
   * @minLength 0
   * @maxLength 255
   */
  specAttrName?: string
  /**
   * 长
   * @format int32
   */
  specLength?: number
  /**
   * 宽
   * @format int32
   */
  specWidth?: number
  /**
   * 重
   * @format int32
   */
  specWeight?: number
  /**
   * 厚度
   * @format int32
   */
  specThickness?: number
  /**
   * 米数
   * @format int32
   */
  specMeters?: number
  /**
   * 排序
   * @format int32
   */
  sortNo?: number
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
  specificationSuitSpuList?: RepositorySpecificationSuitSpu[]
  specificationChildList?: RepositorySpecificationChild[]
  spuVoList?: ProductOriginMaterialSpuDetailsVo[]
  removeSpu?: string
}

export interface RepositorySpecificationSuitSpu {
  specCode?: string
  specSuitSpu: string
  specSuitSku: string
  specSuitSpuName?: string
  specSuitSkuName?: string
}

export interface RepositorySpecificationCategory {
  cateSpecificationCode?: string
  specificationCateName?: string
  parentCateCode?: string
  /** @format int32 */
  sortNo?: number
  /** @format int32 */
  isDel?: number
}

export interface RepositorySpecificationParams {
  /**
   * 规格编码
   * @minLength 0
   * @maxLength 30
   */
  factorySpecificationCode: string
  /**
   * 规格名称
   * @minLength 0
   * @maxLength 60
   */
  factorySpecificationName?: string
  /**
   * 规格分类
   * @minLength 0
   * @maxLength 15
   */
  factorySpecificationCate: string
  /** 规格类型 */
  specType: string
  /**
   * 数值
   * @minLength 0
   * @maxLength 255
   */
  specAttrValue?: string
  /**
   * 名称
   * @minLength 0
   * @maxLength 255
   */
  specAttrName?: string
  /**
   * 长
   * @format int32
   */
  specLength?: number
  /**
   * 宽
   * @format int32
   */
  specWidth?: number
  /**
   * 重
   * @format int32
   */
  specWeight?: number
  /**
   * 厚度
   * @format int32
   */
  specThickness?: number
  /**
   * 米数
   * @format int32
   */
  specMeters?: number
  /**
   * 排序
   * @format int32
   */
  sortNo?: number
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
}

export interface RepositoryQo {
  skuList?: string[]
  /** @format float */
  specLength?: number
  /** @format float */
  specWidth?: number
  /** @format int32 */
  isLength?: number
}

export interface CopyRepository {
  factorySpecificationCode?: string
  factorySpecificationName?: string
  /** 复制目标编码 */
  copyTargetCode?: string
}

export interface SaleFinishedProductAttrRel {
  /**
   * @minLength 0
   * @maxLength 30
   */
  finishedProductCode?: string
  /**
   * @minLength 0
   * @maxLength 30
   */
  productAttrCode?: string
  /**
   * @minLength 0
   * @maxLength 60
   */
  productAttrName?: string
  /**
   * @minLength 0
   * @maxLength 15
   */
  productAttrType?: string
  productAttrDefault: string
  /** @format int32 */
  sortNo?: number
  saleFinishedProductAttrValues?: SaleFinishedProductAttrValue[]
}

export interface SaleFinishedProductAttrValue {
  /**
   * @minLength 0
   * @maxLength 30
   */
  finishedProductCode?: string
  /**
   * @minLength 0
   * @maxLength 30
   */
  attributeCode?: string
  /**
   * @minLength 0
   * @maxLength 60
   */
  attrValueDisplay: string
  /**
   * @minLength 0
   * @maxLength 30
   */
  attrValueDevelop: string
  attrLimitImage?: string
  /** @format int32 */
  sortNo?: number
  /** @format int32 */
  curStatus?: number
}

export interface SaleFinishedProductDisplayRel {
  /**
   * @minLength 0
   * @maxLength 30
   */
  finishedProductCode?: string
  /**
   * @minLength 0
   * @maxLength 30
   */
  parentProductCode?: string
  /**
   * @minLength 0
   * @maxLength 30
   */
  childProductCode: string
  /** @format int32 */
  sortNo: number
}

export interface SaleFinishedProductVo {
  finishedProductCode: string
  /**
   * @minLength 0
   * @maxLength 60
   */
  finishedProductName: string
  /**
   * @minLength 0
   * @maxLength 15
   */
  productTypeCode: string
  productTypeName?: string
  /**
   * @minLength 0
   * @maxLength 15
   */
  productCateCode?: string
  productCateName?: string
  remark?: string
  /** @format int32 */
  sortNo?: number
  /**
   * 更新版本号(数据库同步锁)
   * @format int32
   */
  updateVersion?: number
  /**
   * @minLength 0
   * @maxLength 30
   */
  shortName?: string
  displayImage?: string
  tinyLogo?: string
  linePdf?: string
  combineVideo?: string
  /** @format int32 */
  curStatus?: number
  /** @format int32 */
  isDel?: number
  mainProductName?: string
  displayRelList?: SaleFinishedProductDisplayRel[]
  productAttrRel?: SaleFinishedProductAttrRel[]
  craftAttrRelList?: SaleFinishedProductAttrRel[]
  materialAttrList?: SaleFinishedProductAttrRel[]
  proprietaryAttrList?: SaleFinishedProductAttrRel[]
  widgetList?: SaleFinishedProductVo[]
  viewRuleList?: SaleFinishedProductViewRule[]
}

export interface SaleFinishedProductWidgetCategory {
  /**
   * @minLength 0
   * @maxLength 30
   */
  catePartCode: string
  /**
   * @minLength 0
   * @maxLength 30
   */
  parentCateCode?: string
  /**
   * @minLength 0
   * @maxLength 60
   */
  cateName: string
  /** @format int32 */
  sortNo?: number
  /** @format int32 */
  isDel?: number
}

export interface SaleFinishedProductCategory {
  /**
   * @minLength 0
   * @maxLength 30
   */
  cateProductCode: string
  /**
   * @minLength 0
   * @maxLength 30
   */
  parentCateCode?: string
  /**
   * @minLength 0
   * @maxLength 60
   */
  cateName?: string
  /** @format int32 */
  sortNo?: number
  /** @format int32 */
  isDel?: number
}

/** 工序dto */
export interface FactoryCraftProcessDto {
  /**
   * 工序编码
   * @minLength 0
   * @maxLength 30
   */
  craftProcessCode: string
  /**
   * 工序名称
   * @minLength 0
   * @maxLength 60
   */
  craftProcessName: string
  /**
   * 工序分类
   * @minLength 0
   * @maxLength 30
   */
  craftProcessCateCode: string
  craftProcessCateName?: string
  /**
   * 工序类型
   * @minLength 0
   * @maxLength 15
   */
  craftProcessType: string
  craftProcessTypeName?: string
  relMachineType?: string
  /**
   * 备注
   * @minLength 0
   * @maxLength 100
   */
  remark?: string
  /**
   * 排序
   * @format int32
   */
  sortNo?: number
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
  /** @format int32 */
  updateVersion?: number
  mainAttrCode?: string
  /** 工艺code */
  craftCodeList?: string[]
  /** 机器code */
  machineCodeList?: string[]
  /** 互斥工序code */
  mutexCodeList?: string[]
  workshopCodeList?: string[]
  processValueRelList?: FactoryCraftProcessValueRel[]
  processWasteList?: FactoryCraftProcessWaste[]
  processTimeList?: FactoryCraftProcessTime[]
}

export interface FactoryCraftProcessTime {
  /** @format int64 */
  processTimeId?: number
  processCode?: string
  processDisplayValue?: string
  processDevelopValue?: string
  /** @format int32 */
  startNum?: number
  /** @format int32 */
  endNum?: number
  /** @format int32 */
  fromQuoteStartNum?: number
  /** @format int32 */
  insertLeft?: number
  /** @format int32 */
  minuteNumEachThousand?: number
  /** @format int32 */
  minuteNumEachPlate?: number
}

export interface FactoryCraftProcessValueRel {
  /** @format int32 */
  id?: number
  processCode?: string
  displayValue?: string
  developValue?: string
}

export interface FactoryCraftProcessWaste {
  /** @format int64 */
  processWasteId?: number
  processCode?: string
  processDisplayValue?: string
  processDevelopValue?: string
  /** @format int32 */
  startNum?: number
  /** @format int32 */
  endNum?: number
  /** @format int32 */
  fromQuoteStartNum?: number
  /** @format int32 */
  insertLeft?: number
  /** @format int32 */
  wasteNumEachThousand?: number
  /** @format int32 */
  wasteNumEachPlate?: number
}

/** 工序分类实体 */
export interface FactoryCraftProcessCategory {
  /**
   * 工序分类code
   * @minLength 0
   * @maxLength 30
   */
  cateProcessCode: string
  /**
   * 工序分类名称
   * @minLength 0
   * @maxLength 60
   */
  processCateName: string
  /**
   * 父分类code
   * @minLength 0
   * @maxLength 30
   */
  parentCateCode?: string
  /**
   * 排序
   * @format int32
   */
  sortNo: number
  /**
   * 分类状态 0 正常 , -1 软删除 (后端过滤)
   * @format int32
   */
  isDel?: number
}

export interface FinishedProduct {
  attrSuperCode?: string
  category?: string
  superNodeCode?: string
  wasteInfoList?: Record<string, number>[]
  node?: JsonNode
  get__model?: JsonNode
  /** 商品编码 */
  sellingWareCode?: string
  /** 商品名称 */
  sellingWareName?: string
  prod_code?: string
  prod_name?: string
  prod_type?: string
  display_image?: string
  tiny_logo?: string
  own_attr?: SelectAttr[]
  mate_attr?: SelectAttr[]
  craft_attr?: SelectAttr[]
  widget_list?: FinishedProduct[]
}

export interface SelectAttr {
  attr_code?: string
  attr_name?: string
  attr_unit?: string
  attr_type?: string
  attr_value?: string
  /** @format int32 */
  attr_is_multi?: number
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
}

export interface BoxInfoDTO {
  /** 中间箱id */
  iboxId?: string
  /**
   * 印数
   * @format int32
   */
  printingNum?: number
  /**
   * 有效印面长
   * @format int32
   */
  effectiveLength?: number
  /**
   * 有效印面宽
   * @format int32
   */
  effectiveWidth?: number
  /**
   * 开数
   * @format int32
   */
  cutPaperNum?: number
  /** 中间箱中组合产品的编码，用逗号分隔 */
  groupProductCode?: string
}

export interface FinishedProductDto {
  boxInfoList?: BoxInfoDTO[]
  productList?: FinishedProduct[]
  noCombProductList?: FinishedProduct[]
  arrangeType?: string
}

export interface ProcessByCraft {
  machineType?: string
  craftList?: string[]
}

export interface ProductOriginMaterialSpuVo {
  /**
   * 原材料spu编码
   * @minLength 0
   * @maxLength 30
   */
  originMaterialSpuCode: string
  /**
   * 材料分类编码
   * @minLength 0
   * @maxLength 30
   */
  materialCateCode: string
  materialCateName?: string
  /**
   * 材料spu名称
   * @minLength 0
   * @maxLength 60
   */
  materialSpuName: string
  /**
   * 材料spu单位
   * @minLength 0
   * @maxLength 15
   */
  materialSpuUnit?: string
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
   * 更新版本号(数据库同步锁)
   * @format int32
   */
  updateVersion?: number
  /**
   * 是否删除
   * @format int32
   */
  isDel?: number
  remark?: string
  productOriginMaterialSkuVoList?: ProductOriginMaterialSkuVo[]
}

/** 基础属性分类表 */
export interface ProductOriginMaterialCategory {
  /**
   * 属性分类编码，插入时请忽略
   * @minLength 0
   * @maxLength 30
   */
  cateMaterialCode: string
  /**
   * 属性分类父编码
   * @minLength 0
   * @maxLength 30
   */
  parentCateCode?: string
  /**
   * 分类名称
   * @minLength 0
   * @maxLength 60
   */
  cateName: string
  /**
   * 排序
   * @format int32
   */
  sortNo?: number
  /**
   * 是否删除，插入时请忽略
   * @format int32
   */
  isDel?: number
}

export interface FactoryWorkshopMachineDto {
  /**
   * 机器id
   * @format int64
   */
  workshopMachineId?: number
  /**
   * 机器编号
   * @minLength 0
   * @maxLength 255
   */
  workshopMachineNo: string
  /**
   * 机器名称
   * @minLength 0
   * @maxLength 60
   */
  workshopMachineName: string
  /**
   * 机器分类
   * @minLength 0
   * @maxLength 30
   */
  workshopMachineCate: string
  workshopMachineCateName?: string
  /**
   * 机器类型
   * @minLength 0
   * @maxLength 15
   */
  workshopMachineType: string
  /**
   * 备注
   * @minLength 0
   * @maxLength 100
   */
  remark?: string
  /**
   * 排序
   * @format int32
   */
  sortNo?: number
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
  machineSuitableVo?: FactoryWorkshopMachineSuitableVo
  quoteList?: FactoryWorkshopMachineQuote[]
  processCodeList?: string[]
}

export interface FactoryWorkshopMachineQuote {
  /** @format int64 */
  machineQuoteId?: number
  /** @format int64 */
  machineId?: number
  machineDevelopValue?: string
  machineDisplayValue?: string
  /** @format int32 */
  startNum?: number
  /** @format int32 */
  endNum?: number
  /** @format int32 */
  fromQuoteStartNum?: number
  /** @format int32 */
  insertLeft?: number
  /** @format int32 */
  startAmount?: number
  /** @format int32 */
  quoteEachPiece?: number
}

export interface FactoryWorkshopMachineSuitableVo {
  /** @format int64 */
  machineSuitableId?: number
  /** @format int64 */
  machineId?: number
  /** @format int32 */
  outputNumEachHour?: number
  /** @format int32 */
  maxUseWidth?: number
  /** @format int32 */
  minUseWidth?: number
  /** @format int32 */
  maxUseLength?: number
  /** @format int32 */
  minUseLength?: number
  /** @format int32 */
  reservedSpaceWidth?: number
  /** @format int32 */
  spotColorFee?: number
  /** @format int32 */
  spotColorNumEach?: number
  /** @format int32 */
  washMachineFee?: number
  valueRelList?: FactoryWorkshopMachineValueRel[]
  skuCodeList?: string[]
}

export interface FactoryWorkshopMachineValueRel {
  /** @format int64 */
  relId?: number
  /** @format int64 */
  machineSuitableId?: number
  /**
   * @minLength 0
   * @maxLength 255
   */
  craftProcessCode?: string
  /**
   * @minLength 0
   * @maxLength 255
   */
  attrCode?: string
  /**
   * @minLength 0
   * @maxLength 60
   */
  machineAttrDisplayValue?: string
  /**
   * @minLength 0
   * @maxLength 30
   */
  machineAttrDevelopValue?: string
}

/** 机器分类实体 */
export interface FactoryWorkshopMachineCategory {
  /**
   * 机器分类code
   * @minLength 0
   * @maxLength 30
   */
  cateMachineCode: string
  /**
   * 分类名称
   * @minLength 0
   * @maxLength 60
   */
  cateName: string
  /**
   * 父分类code
   * @minLength 0
   * @maxLength 30
   */
  parentCateCode?: string
  /**
   * 排序
   * @format int32
   */
  sortNo: number
  /**
   * 分类状态 0 正常 , -1 软删除 (后端过滤)
   * @format int32
   */
  isDel: number
}

export interface LogisticsCostDeliveryAreaRel {
  /** @format int64 */
  logisticsCostId?: number
  deliveryAddressId?: string
  deliveryAddressName?: string
}

export interface LogisticsCostStrategyQuote {
  /**
   * 自增ID
   * @format int64
   */
  logisticsCostId: number
  /**
   * 物流资费编码
   * @minLength 0
   * @maxLength 30
   */
  costStrategyCode: string
  /**
   * 区间起点
   * @format int64
   */
  startNum?: number
  /**
   * 区间终点
   * @format int64
   */
  endNum?: number
  /**
   * 从哪个价格区间分离的
   * @format int32
   */
  fromQuoteStartNum?: number
  /**
   * 左侧新增
   * @format int32
   */
  insertLeft?: number
  /**
   * 起步费
   * @format int64
   */
  startAmount: number
  /**
   * 每公斤 ）
   * @format int64
   */
  quoteEachPiece: number
  deliveryAreaRel?: LogisticsCostDeliveryAreaRel[]
}

export interface LogisticsCostStrategyVo {
  /**
   * 物流资费策略编码
   * @minLength 0
   * @maxLength 30
   */
  costStrategyCode: string
  /**
   * 物流资费名称
   * @minLength 0
   * @maxLength 60
   */
  costStrategyName: string
  /**
   * 物流资费分类编码
   * @minLength 0
   * @maxLength 60
   */
  costCateCode: string
  /**
   * 当前状态 0 启用 , -1 禁用 (前端展示)
   * @format int32
   */
  curStatus: number
  /**
   * 排序
   * @format int32
   */
  sortNo: number
  /** @format int32 */
  isDel: number
  /**
   * 更新版本号(数据库同步锁)
   * @format int32
   */
  updateVersion: number
  quoteList?: LogisticsCostStrategyQuote[]
  costStrategyRelList?: LogisticsNetworkCostStrategyRel[]
}

export interface LogisticsNetworkCostStrategyRel {
  costStrategyCode?: string
  logisticsDotCode?: string
  costStrategyName?: string
}

export interface LogisticsCostStrategyCategory {
  cateCostCode?: string
  parentCateCode?: string
  cateName?: string
  /** @format int32 */
  sortNo?: number
  /** @format int32 */
  isDel?: number
}

export interface LogisticsNetworkDotVo {
  logisticsDotCode?: string
  logisticsDotName?: string
  cateLogisticsDotCode?: string
  /** @format int32 */
  curStatus?: number
  /** @format int32 */
  sortNo?: number
  /** @format int32 */
  isDel?: number
  /** @format int32 */
  updateVersion?: number
  /** 三方物流网点编号 */
  thirdLogisticsCode?: string
  costStrategyRelList?: LogisticsNetworkCostStrategyRel[]
  costStrategyList?: LogisticsCostStrategyVo[]
}

export interface LogisticsNetworkDotCategory {
  cateLogisticsDotCode?: string
  parentCateCode?: string
  cateName?: string
  /** @format int32 */
  sortNo?: number
  /** @format int32 */
  isDel?: number
}

export interface LogisticsExpressCompanyVo {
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
  expressName: string
  /**
   * 负责人
   * @minLength 0
   * @maxLength 30
   */
  expressManager?: string
  /**
   * 负责人手机号
   * @minLength 0
   * @maxLength 15
   */
  expressPhone?: string
  /**
   * 物流分类编码
   * @minLength 0
   * @maxLength 60
   */
  expressCateCode: string
  /**
   * 当前状态 0 启用 , -1 禁用 (前端展示)
   * @format int32
   */
  curStatus: number
  /**
   * 排序
   * @format int32
   */
  sortNo: number
  /** @format int32 */
  isDel: number
  /**
   * 更新版本号(数据库同步锁)
   * @format int32
   */
  updateVersion: number
  networkDotVoList?: LogisticsNetworkDotVo[]
}

export interface LogisticsExpressCategory {
  /**
   * 快递公司分类编码
   * @minLength 0
   * @maxLength 30
   */
  cateExpressCode?: string
  /**
   * 快递公司分类父编码
   * @minLength 0
   * @maxLength 30
   */
  parentCateCode?: string
  /**
   * 快递公司分类名称
   * @minLength 0
   * @maxLength 60
   */
  cateName: string
  /**
   * 排序
   * @format int32
   */
  sortNo: number
  /**
   * 是否删除
   * @format int32
   */
  isDel: number
}

export interface LogisticsCalc {
  expressCode?: string
  networkDotCode?: string
  strategyCode?: string
  sellingWareCode?: string
  weight?: string
  costDeliveryAreaRel?: LogisticsCostDeliveryAreaRel
}

export interface EstimatedDeliveryTimeStrategyCraft {
  /**
   * 主键id
   * @format int64
   */
  id?: number
  /**
   * 预计发货时间策略id
   * @format int64
   */
  deliveryTimeStrategyId?: number
  /**
   * 起始印数
   * @format int32
   */
  startPrintNum?: number
  /**
   * 截止印数
   * @format int32
   */
  endPrintNum?: number
  /** 取值类型 */
  valueType?: string
  /** 工艺编码 */
  craftCode?: string
  /** 工艺名称 */
  craftName?: string
  /**
   * 耗时(h)
   * @format int32
   */
  useHours?: number
}

export interface EstimatedDeliveryTimeStrategyDTO {
  /**
   * 主键id
   * @format int64
   */
  deliveryTimeStrategyId?: number
  /** 预计发货时间策略编码 */
  deliveryTimeStrategyCode?: string
  /** 预计发货时间策略名称 */
  deliveryTimeStrategyName?: string
  /** 打样等类型 */
  deliveryTimeStrategyType?: string
  /** 预计发货时间策略分类编码 */
  deliveryTimeStrategyCateCode?: string
  /**
   * 策略截单时间
   * @format date-time
   */
  cutOffTime?: string
  /**
   * 订单预处理时间 (h)
   * @format int32
   */
  orderBeforeHours?: number
  /**
   * 订单后处理时间 (h)
   * @format int32
   */
  orderAfterHours?: number
  /** 备注 */
  remark?: string
  /**
   * 当前状态 0 启用 , -1 停用
   * @format int32
   */
  curStatus?: number
  /**
   * 排序
   * @format int32
   */
  sortNo?: number
  /**
   * 删除标志
   * @format int32
   */
  isDel?: number
  /**
   * 更新版本号(数据库同步锁)
   * @format int32
   */
  updateVersion?: number
  strategyCraftList?: EstimatedDeliveryTimeStrategyCraft[]
  strategySkuRelList?: EstimatedDeliveryTimeStrategySkuRel[]
  /** 打样等类型名称 */
  deliveryTimeStrategyTypeName?: string
  /** 预计发货时间策略分类名称 */
  deliveryTimeStrategyCateName?: string
}

export interface EstimatedDeliveryTimeStrategySkuRel {
  /**
   * 主键id
   * @format int64
   */
  id?: number
  /**
   * 预计发货时间策略id
   * @format int64
   */
  deliveryTimeStrategyId?: number
  /** 产品编码 */
  productCode?: string
  /** 产品名称 */
  productName?: string
  /** 材质编码 */
  skuCode?: string
  /** 材质名称 */
  skuName?: string
}

export interface EstimatedDeliveryTimeStrategyCategory {
  /**
   * 分类编码
   * @pattern ^DC-[a-zA-Z0-9-]+
   */
  cateDeliveryTimeCode?: string
  /** 分类名称 */
  cateName?: string
  /**
   * 父分类code
   * @pattern ^DC-[a-zA-Z0-9-]+
   */
  parentCateCode?: string
  /**
   * 排序
   * @format int32
   */
  sortNo?: number
  /**
   * 分类状态 0 正常 , -1 软删除
   * @format int32
   */
  isDel?: number
}

export interface ProductEffectCraftAttrRel {
  effectCraftCode?: string
  craftAttrCode: string
  craftAttrName: string
  /**
   * @minLength 0
   * @maxLength 15
   */
  craftAttrType: string
  craftAttrDefaultValue: string
  /**
   * 排序
   * @format int32
   */
  sortNo?: number
  effectCraftAttrValue?: ProductEffectCraftAttrValue[]
}

export interface ProductEffectCraftAttrValue {
  /**
   * @minLength 0
   * @maxLength 30
   */
  effectCraftCode?: string
  /**
   * @minLength 0
   * @maxLength 30
   */
  attrCode?: string
  /**
   * @minLength 0
   * @maxLength 60
   */
  attrLimitDisplayValue: string
  /**
   * @minLength 0
   * @maxLength 60
   */
  attrLimitDevelopValue: string
  attrLimitImage?: string
  /**
   * @format int32
   * @min 0
   * @max 30
   */
  sortNo?: number
}

export interface ProductEffectCraftVo {
  effectCraftCode: string
  effectCraftName: string
  craftCateCode: string
  craftCateName?: string
  /** @format int32 */
  craftRequired?: number
  /** @format int32 */
  curStatus?: number
  /** @format int32 */
  sortNo?: number
  /**
   * 更新版本号(数据库同步锁)
   * @format int32
   */
  updateVersion?: number
  /** @format int32 */
  isDel?: number
  remark?: string
  haveRelatedProcess?: string[]
  attrCode?: string
  requiredAttrRel?: ProductEffectCraftAttrRel
  effectCraftMutexRels?: ProductEffectCraftMutexRelVo[]
  materialCraftAttrRels?: ProductEffectCraftAttrRel[]
  proprietaryCraftAttrRels?: ProductEffectCraftAttrRel[]
  craftAttrRels?: ProductEffectCraftAttrRel[]
  mutexAttrRelList?: ProductEffectCraftMutexAttrRel[]
}

export interface ProductEffectCraftCategory {
  /**
   * @minLength 0
   * @maxLength 30
   */
  cateCraftCode: string
  /**
   * @minLength 0
   * @maxLength 30
   */
  parentCateCode?: string
  cateName: string
  /** @format int32 */
  sortNo?: number
  /** @format int32 */
  isDel?: number
}

export interface CoverAttrDto {
  attrCode?: string
  delCraftAttrList?: ProductEffectCraftAttrValue[]
  addCraftAttrList?: ProductEffectCraftAttrValue[]
  delProductAttrList?: SaleFinishedProductAttrValue[]
  addProductAttrList?: SaleFinishedProductAttrValue[]
  delCraftProcessList?: FactoryCraftProcessValueRel[]
  addCraftProcessList?: FactoryCraftProcessValueRel[]
  delMachineValueList?: FactoryWorkshopMachineValueRel[]
  addMachineValueList?: FactoryWorkshopMachineValueRel[]
  craftRelList?: ProductEffectCraftAttrRel[]
  productRelList?: SaleFinishedProductAttrRel[]
}

export interface BasicAttributeLimitModelVo {
  /**
   * 基础属性限制范围模板编码
   * @minLength 0
   * @maxLength 30
   */
  limitModelCode: string
  /**
   * 基础属性限制范围模板分类
   * @minLength 0
   * @maxLength 30
   */
  limitModelCate: string
  limitModelCateName?: string
  /**
   * 基础属性限制范围模板名称
   * @minLength 0
   * @maxLength 60
   */
  limitModelName: string
  /** 限制范围模板类型 */
  limitModelType: string
  /** 限制范围模板默认值 */
  limitModelDefault: string
  /**
   * 排序
   * @format int32
   */
  sortNo?: number
  /**
   * 更新版本号(数据库同步锁)
   * @format int32
   */
  updateVersion?: number
  /** @format int32 */
  attrIsMulti?: number
  /**
   * @minLength 0
   * @maxLength 100
   */
  remark?: string
  /** @format int32 */
  curStatus?: number
  /**
   * @minLength 0
   * @maxLength 15
   */
  attrUnit?: string
  /** @format int32 */
  attrNum?: number
  /**
   * 是否删除
   * @format int32
   */
  isDel: number
  modelLimit?: ProductBasicAttributeLimitModelValue[]
}

/** 基础属性限制模型取值模型 */
export interface ProductBasicAttributeLimitModelValue {
  /** 模板code */
  attrCode: string
  /** 显示值 */
  attrLimitDisplayValue: string
  /** 出参值 */
  attrLimitDevelopValue: string
  /**
   * 排序
   * @format int32
   */
  sortNo?: number
}

/** 基础属性限制范围模型分类模型 */
export interface ProductBasicAttributeLimitModelCategory {
  /**
   * 基础属性限制范围模型分类编码
   * @minLength 0
   * @maxLength 30
   */
  limitModelCateCode: string
  /** 基础属性限制范围模型分类名称 */
  limitModelCateName?: string
  /**
   * 父分类编码
   * @minLength 0
   * @maxLength 30
   */
  parentCateCode?: string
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
}

/** 基础属性分类模型 */
export interface ProductBasicAttributeCategory {
  /**
   * @minLength 0
   * @maxLength 30
   */
  cateAttrCode: string
  /**
   * @minLength 0
   * @maxLength 30
   */
  parentCateCode?: string
  /**
   * @minLength 0
   * @maxLength 60
   */
  cateName: string
  /** @format int32 */
  sortNo: number
  /** @format int32 */
  isDel: number
}

/** 基础属性模型 */
export interface ProductBasicAttributeVo {
  /**
   * 属性编码
   * @minLength 0
   * @maxLength 30
   */
  attrCode: string
  /**
   * 属性名称
   * @minLength 0
   * @maxLength 60
   */
  attrName: string
  /**
   * 分类CODE,不展示
   * @minLength 0
   * @maxLength 30
   */
  attrCateCode: string
  /**
   * 属性单位
   * @minLength 0
   * @maxLength 15
   */
  attrUnit?: string
  /**
   * 是否多选 0: 单选 ,1:多选
   * @format int32
   */
  attrIsMulti?: number
  /** 属性键类型 (关联系统全局配置表 category=1)，前端不展示  */
  attrKeyType: string
  /** 属性值默认值 */
  attrValueDefault: string
  /** 备注 */
  remark?: string
  /**
   * 排序
   * @format int32
   * @max 127
   */
  sortNo?: number
  /**
   * 当前状态 0 启用 , -1 禁用 (前端展示)
   * @format int32
   */
  curStatus?: number
  /**
   * 更新版本号(数据库同步锁)
   * @format int32
   */
  updateVersion?: number
  /**
   * 分类状态,前端不展示
   * @format int32
   */
  isDel?: number
  /** 关联model */
  modelCode?: string
  /** 分类Value,和code对应的value，前端展示value，传入code */
  attrCateValue?: string
  /** 属性键类型值 ，用于前端展示  */
  attrValueType?: string
  basicAttributeLimitList?: ProductBasicAttributeLimit[]
}

export interface FactoryAddressInfo {
  /** @format int64 */
  factoryAddressId?: number
  factoryAddressName?: string
  addressProvince?: string
  addressCity?: string
  addressArea?: string
  addressPostno?: string
  addressDetail?: string
  administrator?: string
  adminPhone?: string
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
