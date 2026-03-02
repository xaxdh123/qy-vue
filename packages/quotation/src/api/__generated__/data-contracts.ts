/** 响应结果类 */
export interface AjaxResult {
  empty?: boolean
  [key: string]: any
}

export type JsonNode = any

/** 策略树分类 */
export interface PriceAbstractStrategyTreeCategory {
  /**
   * 策略树分类编码
   * @pattern ^TA-[a-z0-9-A-Z]+
   */
  strategyTreeCateCode: string
  /**
   * 策略树分类父编码
   * @pattern ^TA-[a-z0-9-A-Z]+
   */
  parentCateCode?: string
  /** 分类名称 */
  cateName: string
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

/** 工艺和表单的关联 */
export interface ProductEffectCraftFormRel {
  /**
   * 主键id
   * @format int32
   */
  id?: number
  /** 工艺编码 */
  effectCraftCode: string
  /** 属性编码 */
  attrCode?: string
  /** 关联属性下的某个出参值 */
  attrLimitDevelopValue?: string
  /** 表单编码 */
  formCode?: string
}

/** 分页查询条件 */
export interface PricePage {
  /**
   * 分页页码
   * @format int32
   * @min 1
   */
  page: number
  /**
   * 分页数量
   * @format int32
   * @min 1
   */
  pageSize: number
  /** 根据名称模糊查询 */
  conditions?: string
  /** 根据编码模糊查询 */
  code?: string
  /** 通用分类 */
  category?: string[]
  /** 通用类别 */
  type?: string
  /** 关键字 */
  required?: string
  /** 公式参数类型 */
  togetherType?: string
  /** 策略组编码 */
  orgCode?: string
  /** 产品编码 */
  productCodes?: string[]
  /** 删除状态 */
  isDel?: boolean
  /** 商品名称 */
  sellingWareName?: string
  /**
   * 起始时间
   * @format date-time
   */
  startTime?: string
  /**
   * 结束时间
   * @format date-time
   */
  endTime?: string
  userIdList?: number[]
}

/** 工艺关联公式 */
export interface ProductEffectCraftFormulaRel {
  effectCraftCode: string
  formulaCode?: string
  /**
   * 是否独立报价
   * @format int32
   */
  quoteAlone?: number
  /**
   * 报价结果工艺是否显示 1显示
   * @format int32
   */
  quoteIsShow?: number
  /**
   * 工艺属性信息是否显示
   * @format int32
   */
  quoteAttrIsShow?: number
  /**
   * 报价简介下是否显示工艺金额
   * @format int32
   */
  quoteCraftIsShow?: number
}

export interface ShareOrderSnapQuoteQo {
  /**
   * 分页页码
   * @format int32
   */
  page?: number
  /**
   * 分页长度
   * @format int32
   */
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
  shareOrderNo?: string
  /** @format int32 */
  userId?: number
  /** @format int32 */
  isFixPrice?: number
  sellingWareCode?: string
  sellingWareName?: string
}

export interface ShareOrderSnapQuote {
  shareOrderNo?: string
  /** @format int32 */
  userId?: number
  /** @format int32 */
  isFixPrice?: number
  sellingWareCode?: string
  sellingWareName?: string
  /** @format int32 */
  sellingWareNum?: number
  /** @format int32 */
  sellingWareWeight?: number
  quoteOrderAmount?: string
  quoteOrderSummary?: string
  quoteOrderDetail?: string
  /** @format date-time */
  createTime?: string
  /** @format int64 */
  wareSnapId?: number
  /** @format int64 */
  prodSnapId?: number
  shareUrl?: string
}

/** 入参被引用集 */
export interface InputParamCitedVO {
  /** 入参被引用公式编码 */
  formulaCode?: string
  /** 入参被引用公式名 */
  formulaName?: string
  /** 公式关联的子项编码 */
  togetherItemCode?: string
  /** 公式关联的子项类型 */
  togetherItemType?: string
  /** 公式关联的子项名 */
  togetherItemName?: string
  /** 公式被引用产品列表 */
  relProductMap?: Record<string, string>
}

/** 实际入参和参数详情 */
export interface PriceFormulaInputParamGroupRelVO {
  /**
   * 主键id
   * @format int32
   */
  id?: number
  /**
   * 实际入参的编码
   * @pattern ^PG-[a-zA-Z0-9-]+
   */
  inputParamGroupCode: string
  /** 选中入参的编码 */
  inputParamCode: string
  /** 选中入参的类型 */
  inputParamType: string
  /** 外部入参情况下关联的部件 */
  widgetCode?: string
  /**
   * 排序
   * @format int32
   */
  sortNo?: number
  /** 入参名称 */
  inputParamName?: string
  /** 实际入参名称 */
  inputParamGroupName?: string
  /** 参数类型Value */
  inputParamTypeValue?: string
  /** 外部入参情况下关联的部件名称 */
  widgetName?: string
  /** 外部入参情况下关联产品类型 */
  widgetType?: string
}

/** 实际入参详情 */
export interface PriceFormulaInputParamGroupVO {
  /**
   * 实际入参编码
   * @pattern ^PG-[a-zA-Z0-9-]+
   */
  inputParamGroupCode: string
  /** 实际入参的名称 */
  inputParamGroupName: string
  /** 实际入参分类编码 */
  inputParamGroupCateCode: string
  /** 实际入参类型 */
  inputParamGroupType?: string
  /** 实际入参说明 */
  inputParamGroupDescription?: string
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
   * 删除状态
   * @format int32
   */
  isDel?: number
  /**
   * 更新版本号
   * @format int32
   */
  updateVersion?: number
  /** 分类名称 */
  cateName?: string
  /** 入参集 */
  groupRelVOList?: PriceFormulaInputParamGroupRelVO[]
  /** 入参被引用集 */
  citeRelVOList?: InputParamCitedVO[]
  /** 实际入参详情 */
  tempParamGroupVO?: PriceFormulaInputParamGroupVO
}

/** 自定义函数展示 */
export interface SelfDefineConfig {
  /** 自定义函数下的实际入参 */
  inputParamGroupVOS?: PriceFormulaInputParamGroupVO[]
  selfDefineFuncCode?: string
  selfDefineFuncName?: string
  selfDefineFuncDeclaration?: string
  selfDefineFuncDesc?: string
  selfDefineFuncExample?: string
  selfDefineFuncParamCount?: string
}

/** 表单类 */
export interface PriceForm {
  /**
   * 表单编码
   * @pattern ^PF-[a-zA-Z0-9-]+
   */
  formCode: string
  /** 表单名称 */
  formName: string
  /**
   * 表单分类编码
   * @pattern ^FC-[a-zA-Z0-9-]+
   */
  formCateCode: string
  /** 表单说明 */
  formDescription?: string
  /** 表单取值类型（全局配置表category = 8) */
  formResultType: string
  /** 表单匹配项属性编码 */
  formMatchCode?: string
  /** 表单在递减取值和递增取值的时候写回的结果编码集 */
  formModifyCode?: string
  /**
   * 当前状态
   * @format int32
   */
  curStatus?: number
  /**
   * 排序
   * @format int32
   * @max 128
   */
  sortNo?: number
  /**
   * 删除状态
   * @format int32
   */
  isDel?: number
  /**
   * 更新版本号
   * @format int32
   */
  updateVersion?: number
  /** 分类名称 */
  cateName?: string
}

export interface PriceRoleStrategyUserRelDTO {
  /** 关联用户id集合 */
  userIds?: number[]
  /** 利润表编码 */
  roleStrategyCode?: string
}

/** 策略类型 */
export interface PriceRoleStrategy {
  /**
   * 策略类型编码
   * @pattern ^ST-[a-zA-Z0-9-]+
   */
  strategyTypeCode: string
  /** 策略类型名称 */
  strategyTypeName: string
  /**
   * 当前状态
   * @format int32
   */
  curStatus?: number
  /**
   * 排序
   * @format int32
   * @max 128
   */
  sortNo?: number
  /**
   * 软删除
   * @format int32
   */
  isDel?: number
}

export interface PriceRoleStrategyVO {
  /**
   * 策略类型编码
   * @pattern ^ST-[a-zA-Z0-9-]+
   */
  strategyTypeCode: string
  /** 策略类型名称 */
  strategyTypeName: string
  /**
   * 当前状态
   * @format int32
   */
  curStatus?: number
  /**
   * 排序
   * @format int32
   * @max 128
   */
  sortNo?: number
  /**
   * 软删除
   * @format int32
   */
  isDel?: number
  /** 角色权限字符 */
  roleKey?: string
  /** 角色名称 */
  roleName?: string
}

export interface UserQueryDTO {
  /** @format int32 */
  page?: number
  /** @format int32 */
  pageSize?: number
  /** @format int64 */
  userId?: number
  /** @format int64 */
  deptId?: number
  deptIdList?: number[]
  userName?: string
  nickName?: string
  phoneNumber?: string
  filterList?: number[]
  code?: string
}

export interface Insert {
  half?: boolean
  hor?: boolean
  /** @format int32 */
  space?: number
}

export interface R {
  /** @format int32 */
  w?: number
  /** @format int32 */
  h?: number
  id?: string
  me?: Insert
  old?: R[]
  hor?: boolean
  ver?: boolean
}

export interface CustomBody {
  /** @format int32 */
  widthJT?: number
  /** @format int32 */
  longSpace?: number
  /** @format int32 */
  shortSpace?: number
  machines?: MachineParam[]
  rects?: R[]
}

export interface MachineParam {
  maxRect?: R
  minRect?: R
  id?: string
}

export interface RecyclingExecuteDTO {
  /**
   * 数据类型编码
   * @format int32
   */
  dataType?: number
  /** 数据编码 */
  dataCodes?: string[]
}

/** 结果公式的集合 */
export interface PriceFormulaTogether {
  /**
   * 公式编码
   * @pattern ^FT-[a-zA-Z0-9-]+
   */
  formulaCode: string
  /** 公式名称 */
  formulaName: string
  /**
   * 公式分类编码
   * @pattern ^TC-[a-zA-Z0-9-]+
   */
  formulaCateCode?: string
  /** 公式说明 */
  formulaDescription?: string
  /** 报价显示名 */
  formulaDisplayName?: string
  /** 公式表达式 */
  formulaExpress?: string
  /**
   * 当前状态
   * @format int32
   */
  curStatus?: number
  /**
   * 排序
   * @format int32
   * @max 128
   */
  sortNo?: number
  /**
   * 软删除
   * @format int32
   */
  isDel?: number
  /**
   * 更新版本号
   * @format int32
   */
  updateVersion?: number
  /** 表达式中文 */
  computationalFormula?: string
  /** 分类名称 */
  cateName?: string
  /** 公式被引用产品列表 */
  relProductMap?: Record<string, string>
}

/** 利润属性 */
export interface PriceProfitSheetItem {
  /**
   * 主键id
   * @format int32
   */
  id?: number
  /** 利润表编码 */
  profitFormCode?: string
  /** 工艺编码 */
  effectCraftCode?: string
  /**
   * 起始数量
   * @format int32
   */
  startNum?: number
  /**
   * 截止数量
   * @format int32
   */
  endNum?: number
  /**
   * 结果值
   * @format int32
   */
  resultValue?: number
  /**
   * 固定值
   * @format int32
   */
  fixedNum?: number
  /**
   * 结果处理类型
   * @format int32
   */
  dealType?: number
  /** 结果处理类型值 */
  dealTypeValue?: string
}

/** 自定义区间的条件 */
export interface PriceRangeFormConditionVO {
  /**
   * 自定义区间情形中的条件id，新增时不传该参数
   * @format int64
   */
  id?: number
  /**
   * 自定义区间的节点id，新增时不传该参数
   * @format int64
   */
  formId?: number
  /** 条件的判断类型（全局配置表category = 4) */
  condType?: string
  /** 选择的参数 */
  rangeFormParam?: string
  /** 匹配的文本 */
  matchText?: string
  /** 匹配的起步数字 */
  matchRangeStart?: string
  /** 匹配的结束数字 */
  matchRangeStop?: string
  /** 匹配的属性编码 */
  matchAttrCode?: string
  /** 匹配的属性数值 */
  matchAttrValue?: string
  /** 选择的另一个参数 */
  rangeFromOtherParam?: string
  /** 参数比较符号 */
  rangeFormSymbol?: string
  /** @format int32 */
  sortNo?: number
  /** 属性筛选 */
  filterAttr?: string
  /** @format int32 */
  isDel?: number
  /** 参数比较符号的value */
  rangeFormSymbolValue?: string
  /** 匹配的属性名 */
  matchAttrName?: string
  /** 匹配的属性显示值 */
  attrLimitDisplayValue?: string
  /** 属性显示值 */
  matchAttrValueName?: string[]
  /** 属性筛选显示值 */
  filterAttrName?: string[]
}

/** 区间表单 */
export interface PriceRangeFormVO {
  /**
   * 自定义区间表单的子节点id,（新增时不传该参数）
   * @format int64
   */
  id?: number
  /**
   * 自定义区间的表单编码
   * @pattern ^PR-[a-zA-Z0-9-]+
   */
  rangeCode: string
  /** 条件的结果类型（全局配置表category = 5) */
  resultType: string
  /** 返回类型是公式时的取值类型（全局配置表category = 7) */
  formulaType?: string
  /** 匹配结果的关联编码 */
  resultCode?: string
  /** 匹配结果的固定值 */
  resultValue?: string
  /**
   * 排序
   * @format int32
   * @max 128
   */
  sortNo?: number
  /** @format int32 */
  isDel?: number
  /** 循环属性 */
  cycleAttr?: string
  /** 情形名称 */
  caseName?: string
  /** 结果名称 */
  resultName?: string
  /** 循环属性名称 */
  cycleAttrName?: string
  /** 结果公式的集合 */
  formulaTogetherList?: PriceFormulaTogether[]
  /** 情形下的条件 */
  rangeFormConditionListVO?: PriceRangeFormConditionVO[]
  profitItemList?: PriceProfitSheetItem[]
  /** 利润表关联节点 */
  profitNode?: ProfitNode
}

/** 利润表组 */
export interface ProfitGroupNode {
  /** 关联工艺编码 */
  effectCraftCode?: string
  /** 利润表计算项列表 */
  profitItemNodeList?: ProfitItemNode[]
}

/** 利润表计算项 */
export interface ProfitItemNode {
  /**
   * 主键id
   * @format int32
   */
  id?: number
  /** 工艺编码 */
  effectCraftCode?: string
  /**
   * 起始数量
   * @format int32
   */
  startNum?: number
  /**
   * 截止数量
   * @format int32
   */
  endNum?: number
  /**
   * 结果值
   * @format int32
   */
  resultValue?: number
  /**
   * 固定值
   * @format int32
   */
  fixedNum?: number
  /**
   * 结果处理类型
   * @format int32
   */
  dealType?: number
}

/** 利润表关联项信息 */
export interface ProfitLinkRel {
  /** 利润表类型 */
  profitSheetType?: string
  /** 利润表关联id */
  profitSheetLinkCode?: string
  /** 策略类型等tag */
  profitTag?: string
  /** 计算方式tag */
  profitQuoteTag?: string
}

/** 利润表关联节点 */
export interface ProfitNode {
  /** 利润表编码 */
  profitSheetCode?: string
  /** 利润表名称 */
  profitSheetName?: string
  /** 利润表关联项列表 */
  profitLinkRelList?: ProfitLinkRel[]
  /** 利润表组 */
  profitGroupNodeList?: ProfitGroupNode[]
}

/** 自定义区间分类 */
export interface PriceRangeCategory {
  /**
   * 自定义区间分类编码
   * @pattern ^RC-[a-zA-Z0-9-]+
   */
  rangeCateCode: string
  /**
   * 自定义区间分类父编码
   * @pattern ^RC-[a-zA-Z0-9-]+
   */
  parentCateCode?: string
  /** 自定义区间分类父编码 */
  cateName: string
  /**
   * 排序
   * @format int32
   * @max 128
   */
  sortNo?: number
  /**
   * 软删除
   * @format int32
   */
  isDel?: number
}

/** 自定义区间下的表单及条件 */
export interface PriceRangeVO {
  /**
   * 自定义区间的编码
   * @pattern ^PR-[a-zA-Z0-9-]+
   */
  rangeCode: string
  /** 自定义区间的名称 */
  rangeName: string
  /**
   * 自定义区间分类编码
   * @pattern ^RC-[a-zA-Z0-9-]+
   */
  rangeCateCode: string
  /** 自定义区间的说明 */
  rangeDescription?: string
  /**
   * 当前状态
   * @format int32
   */
  curStatus?: number
  /** 自定义区间的参数 */
  rangeParams: string
  /**
   * 排序
   * @format int32
   * @max 128
   */
  sortNo?: number
  /**
   * 软删除
   * @format int32
   */
  isDel?: number
  /**
   * 更新版本号
   * @format int32
   */
  updateVersion?: number
  /** 分类名称 */
  cateName?: string
  /** 自定义区间下的所有情形集 */
  rangeFormList?: PriceRangeFormVO[]
  /** 自定义区间下实际入参 */
  inputParamGroupVOS?: PriceFormulaInputParamGroupVO[]
}

/** 自定义区间类 */
export interface PriceRange {
  /**
   * 自定义区间的编码
   * @pattern ^PR-[a-zA-Z0-9-]+
   */
  rangeCode: string
  /** 自定义区间的名称 */
  rangeName: string
  /**
   * 自定义区间分类编码
   * @pattern ^RC-[a-zA-Z0-9-]+
   */
  rangeCateCode: string
  /** 自定义区间的说明 */
  rangeDescription?: string
  /**
   * 当前状态
   * @format int32
   */
  curStatus?: number
  /** 自定义区间的参数 */
  rangeParams: string
  /**
   * 排序
   * @format int32
   * @max 128
   */
  sortNo?: number
  /**
   * 软删除
   * @format int32
   */
  isDel?: number
  /**
   * 更新版本号
   * @format int32
   */
  updateVersion?: number
  /** 分类名称 */
  cateName?: string
}

/** 批量修改参数 */
export interface CategoryBatch {
  /** 被修改的元素集 */
  code?: string[]
  categoryCode?: string
}

/** 刀线图片 */
export interface PaintFormulaVO {
  /** @format int32 */
  length?: number
  /** @format int32 */
  width?: number
  id?: string
  knifeLineUrl?: string
}

/** 报价单版号工艺 */
export interface PriceQuoteTypesetCraft {
  /**
   * 主键id
   * @format int64
   */
  id?: number
  /**
   * 版号id
   * @format int64
   */
  typesetId?: number
  /** 工艺编码 */
  craftCode?: string
  /** 工艺名称 */
  craftName?: string
  /**
   * 金额
   * @format int32
   */
  price?: number
}

/** 报价单版号规格 */
export interface PriceQuoteTypesetSpec {
  /**
   * 主键id
   * @format int64
   */
  id?: number
  /**
   * 版号id
   * @format int64
   */
  typesetId?: number
  /** 部件编码 */
  productCode?: string
  /** 部件名称 */
  productName?: string
  /** 展开公式编码 */
  expansionFormulaCode?: string
  /** 长 */
  length?: string
  /** 宽 */
  width?: string
}

export interface PriceQuoteTypesetVO {
  /**
   * 版号id
   * @format int64
   */
  typesetId?: number
  /** 大版编码 */
  typesetNo?: string
  /** 报价单号 */
  quoteOrderNo?: string
  /** 有效印面长 */
  effectiveLength?: string
  /** 有效印面宽 */
  effectiveWidth?: string
  /** 耗损 */
  craftWaste?: string
  /** 拼数 */
  spellNum?: string
  /** 印数 */
  printingNum?: string
  /** 出血 */
  cutSpace?: string
  /** 长边咬口 */
  cutLongLayer?: string
  /** 短边咬口 */
  cutShortLayer?: string
  /** 纸张规格 */
  specType?: string
  /** 标准规格长 */
  standardPaperLength?: string
  /** 标准规格宽 */
  standardPaperWidth?: string
  /** 幅宽（出标口） */
  rollPaperWidth?: string
  /** 幅长 */
  rollPaperLength?: string
  /**
   * 基础价
   * @format int32
   */
  basePrice?: number
  /**
   * 成本价
   * @format int32
   */
  costPrice?: number
  /**
   * 利润价
   * @format int32
   */
  profitPrice?: number
  /** 材料 */
  mateSku?: string
  /** 材质名称 */
  mateSkuName?: string
  /**
   * 材质价格
   * @format int32
   */
  mateSkuPrice?: number
  /** 工艺列表 */
  craftList?: PriceQuoteTypesetCraft[]
  /** 规格列表 */
  specList?: PriceQuoteTypesetSpec[]
  /** 部件拼版坐标详情 */
  widgetPaintList?: WidgetPaintVO[]
  attributesFromMap?: Record<string, string>
}

/** 部件拼版坐标详情 */
export interface WidgetPaintVO {
  id?: string
  /** 出血 */
  cutSpace?: string
  /** 长边咬口 */
  cutLongLayer?: string
  /** 短边咬口 */
  cutShortLayer?: string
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
  /** 拼版坐标列表 */
  placed?: XY[]
  /** 拼版布局 */
  bin?: XY
  /** 拼版布局 */
  type?: string
  /** 纸张规格 */
  paperStandard?: string
  /** 刀线图片 */
  paintFormulaVOList?: PaintFormulaVO[]
}

/** 拼版布局 */
export interface XY {
  /** @format int32 */
  x?: number
  /** @format int32 */
  y?: number
  r?: R
  canH?: boolean
  canV?: boolean
  flip?: boolean
}

/** 属性类 */
export interface BasicAttr {
  /** 属性编码 */
  attrCode?: string
  /** 属性名称 */
  attrName?: string
  /** 属性分类编码 */
  attrCateCode?: string
  /** 属性单位 */
  attrUnit?: string
  /**
   * 是否多选 0: 单选 ,1:多选
   * @format int32
   */
  attrIsMulti?: number
  /** 属性键类型 */
  attrKeyType?: string
  /** 属性值默认值 */
  attrValueDefault?: string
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
  /** 属性具体值 */
  basicAttributeLimitList?: BasicAttributeLimit[]
  /** 属性类型（来自哪里） */
  relationAttrType?: string
}

/** 计算时属性详情 */
export interface BasicAttrNode {
  /** 属性编码 */
  attrCode?: string
  /** 属性名称 */
  attrName?: string
  /** 属性分类编码 */
  attrCateCode?: string
  /** 属性单位 */
  attrUnit?: string
  /**
   * 是否多选 0: 单选 ,1:多选
   * @format int32
   */
  attrIsMulti?: number
  /** 属性键类型 */
  attrKeyType?: string
  /** 属性值默认值 */
  attrValueDefault?: string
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
  /** 属性具体值 */
  basicAttributeLimitList?: BasicAttributeLimit[]
}

/** 属性具体值 */
export interface BasicAttributeLimit {
  /**
   * 主键id
   * @format int32
   */
  id?: number
  /**
   * 表单编码
   * @pattern ^PF-[a-zA-Z0-9-]+
   */
  formCode?: string
  /** 属性编码 */
  attrCode: string
  /** 显示值 */
  attrLimitDisplayValue: string
  /** 出参值 */
  attrLimitDevelopValue: string
  /**
   * 排序
   * @format int32
   */
  sortNo: number
  /** 材质spu编码 */
  spuCode?: string
  /** 材质或者工艺的sku编码 */
  skuCode?: string
  /** 单位 */
  attrUnit?: string
  /** 属性来源 */
  attrFrom?: string
  /** 属性名称 */
  attrName?: string
  /** sku名称 */
  skuName?: string
  /** sku名称 */
  spuName?: string
  /** 返回前端材质对应关系 */
  craftFormRel?: ProductEffectCraftFormRelVO
}

/** 属性类 */
export interface CamelCaseBasicAttr {
  /** 起始值 */
  startValue?: string
  /** 截至值 */
  stopValue?: string
  /** 递增值 */
  increasingValue?: string
  /** 属性编码 */
  attrCode?: string
  /** 属性名称 */
  attrName?: string
  /**
   * 是否多选 0: 单选 ,1:多选
   * @format int32
   */
  attrIsMulti?: number
  /** 属性键类型 */
  attrKeyType?: string
  /** 属性单位 */
  attrUnit?: string
  /** 属性值默认值 */
  attrValueDefault?: string
  /** 选中的属性 */
  selectAttrList?: CamelCaseBasicAttr[]
  /** 选中工艺 */
  selectCraftList?: CraftRelevancyAttr[]
  /** 选中的材质sku */
  selectSkuList?: OriginMaterialSku[]
  /** 工艺必选属性的选中值 */
  basicAttributeLimitList?: BasicAttributeLimit[]
}

/** 工艺 */
export interface CraftRelevancyAttr {
  /** 用于计算的公式类 */
  weightFormulaNode?: PriceFormulaNode
  /** 机器的信息列表 */
  machineNodeList?: MachineNode[]
  /**
   * 工艺耗损
   * @format int32
   */
  craftWaste?: number
  /** 工艺互斥编码集 */
  mutexCraftCode?: string[]
  /** 工艺关联的表单列表 */
  craftFormList?: PriceFormNode[]
  /** 工艺编码 */
  effect_craft_code?: string
  /** 工艺属性编码 */
  effect_craft_name?: string
  /** 说明 */
  remark?: string
  /** 工艺默认值 */
  craft_required?: string
  /** 工艺必选属性 */
  required_attr?: NonHumpBasicAttr[]
  /** 工艺基础属性 */
  own_attr?: NonHumpBasicAttr[]
  /** 材质属性组 */
  mate_attr?: NonHumpBasicAttr[]
}

export interface FormulaItemSimpleVO {
  /** 子项编码 */
  itemCode?: string
  /** 子项名称 */
  itemName?: string
  /** 子项类型 */
  itemType?: string
}

/** 中间箱的基础属性 */
export interface IntermediateBoxBasicAttr {
  /** 属性名 */
  basicAttrName?: string
  /** 属性编码 */
  basicAttrCode?: string
  /** 中间箱变量的类型（全局配置表category = 3) */
  basicAttrType?: string
  /** 属性值 */
  basicAttrValue?: string
}

/** 中间箱展示 */
export interface IntermediateBoxConfig {
  intermediateBoxCode?: string
  intermediateBoxName?: string
  intermediateBoxValue?: string
  intermediateBoxType?: string
  startValue?: number
  increasingValue?: number
  stopValue?: number
}

/** 机器尺寸 */
export interface MachineDimensions {
  /**
   * 机器参数id
   * @format int32
   */
  machineSuitableId?: number
  /**
   * 机器id
   * @format int32
   */
  machineId?: number
  /**
   * 每小时产出
   * @format int32
   */
  outputNumEachHour?: number
  /**
   * 机器最大宽
   * @format int32
   */
  maxUseWidth?: number
  /**
   * 机器最小宽
   * @format int32
   */
  minUseWidth?: number
  /**
   * 机器最大长
   * @format int32
   */
  maxUseLength?: number
  /**
   * 机器最大宽
   * @format int32
   */
  minUseLength?: number
  /**
   * 咬口
   * @format int32
   */
  reservedSpaceWidth?: number
}

/** 机器 */
export interface MachineNode {
  /** 机器id */
  workshopMachineId?: string
  /** 机器编号 */
  workshopMachineNo?: string
  /** 机器名称 */
  workshopMachineName?: string
  /** 机器类型 */
  workshopMachineType?: string
  workshopMachineCate?: string
  /** 机器尺寸 */
  machineSuitable?: MachineDimensions
}

/** 属性类 */
export interface NonHumpBasicAttr {
  /** 属性编码 */
  attr_code?: string
  /** 属性名称 */
  attr_name?: string
  /**
   * 是否多选 0: 单选 ,1:多选
   * @format int32
   */
  attr_is_multi?: number
  /** 属性键类型 */
  attr_type?: string
  /** 属性单位 */
  attr_unit?: string
  /** 属性值默认值 */
  attr_value?: string
  /** 选中的属性 */
  select_attr_list?: NonHumpBasicAttr[]
  /** 选中工艺 */
  select_craft_list?: CraftRelevancyAttr[]
  /** 选中产品 */
  select_product_list?: Product[]
  /** 选中的材质sku */
  select_sku_list?: NonHumpOriginMaterialSku[]
  /** 工艺必选属性的选中值 */
  select_item_list?: NonHumpBasicAttributeLimit[]
}

/** 接收下下划线的工艺必选属性 */
export interface NonHumpBasicAttributeLimit {
  /** 用于计算的公式类 */
  attrValueFormula?: PriceFormulaNode
  /** 属性显示值 */
  attr_limit_display_value?: string
  /** 属性出参值 */
  attr_limit_develop_value?: string
}

/** 材质的sku类 */
export interface NonHumpOriginMaterialSku {
  /** 当前的材质可以替换的材质 */
  tempOriginMaters?: OriginMaterialSkuVO[]
  /** 用于计算的公式类 */
  mateFormulaNode?: PriceFormulaNode
  /** 用于计算的公式类 */
  weightFormulaNode?: PriceFormulaNode
  /** 用于计算的表单类 */
  mateFormNode?: PriceFormNode
  /** 裁切规格 */
  specificationParams?: RepositorySpecificationParams[]
  /** 材质的sku编码 */
  origin_material_sku_code?: string
  /** 材质的sku名称 */
  material_sku_name?: string
  /** 材质的spu编码 */
  material_spu_code?: string
  /** 材质的spu名称 */
  material_spu_name?: string
  /** 备注信息 */
  remark?: string
}

/** 材质的sku类 */
export interface OriginMaterialSku {
  /** 材质的sku编码 */
  originMaterialSkuCode?: string
  /** 材质的sku名称 */
  materialSkuName?: string
  /** 材质的spu编码 */
  materialSpuCode?: string
  /** 排序 */
  sortNo?: string
  /** sku属性 */
  productOriginMaterialSkuAttrValues?: ProductOriginMaterialSkuAttrValue[]
}

/** 当前的材质可以替换的材质 */
export interface OriginMaterialSkuVO {
  /** 材质的sku编码 */
  originMaterialSkuCode?: string
  /** 材质的sku名称 */
  materialSkuName?: string
  /** 材质的spu编码 */
  materialSpuCode?: string
  /** 排序 */
  sortNo?: string
  /** sku属性 */
  productOriginMaterialSkuAttrValues?: ProductOriginMaterialSkuAttrValue[]
}

/** 用于计算的表单下的详细数据 */
export interface PriceFormBasicAttributeNode {
  /** 表单编码 */
  formCode?: string
  /** 属性编码 */
  attrCode?: string
  /** 属性名称 */
  attrName?: string
  /** 材质的sku编码 */
  skuCode?: string
  /** sku名称 */
  skuName?: string
  /** spu编码 */
  spuCode?: string
  /** spu名称 */
  spuName?: string
  /** 单位 */
  attrUnit?: string
  /**
   * 排序
   * @format int32
   */
  sortNo?: number
  /** 显示值 */
  attrLimitDisplayValue?: string
  /** 出参值 */
  attrLimitDevelopValue?: string
  /** 公式详情 */
  attrValueFormula?: PriceFormulaTogetherVO
}

/** 用于计算模型类 */
export interface PriceFormModelNode {
  /** 模型编码 */
  formModelCode?: string
  /** 模型名称 */
  formModelName?: string
  /** 模型类型 */
  modelKey?: string
  /** 模型类型Value */
  modelKeyValue?: string
  /** 模型下绑定的表单 */
  formCodes?: string[]
  /** 模型下的表单集 */
  priceFormNodeList?: PriceFormNode[]
}

/** 用于计算的表单类 */
export interface PriceFormNode {
  /** 关联材质或者工艺的编码 */
  linkCode?: string
  /** 关联工艺属性的编码 */
  attrLimitDevelopValue?: string
  /** 表单编码 */
  formCode?: string
  /** 表单名称 */
  formName?: string
  /** 表单取值类型 */
  formResultType?: string
  /** 表单取值类型Value */
  formResultTypeValue?: string
  /** 表单匹配项属性编码 */
  formMatchCode?: string
  /** 表单匹配项属性名称 */
  formMatchName?: string
  /** 表单在递减取值和递增取值的时候写回的结果编码集 */
  formModifyCode?: string
  /** 表单下的属性内容 */
  attributelist?: PriceFormBasicAttributeNode[]
}

/** 表单 */
export interface PriceFormVO {
  /**
   * 表单编码
   * @pattern ^PF-[a-zA-Z0-9-]+
   */
  formCode: string
  /** 表单名称 */
  formName: string
  /**
   * 表单分类编码
   * @pattern ^FC-[a-zA-Z0-9-]+
   */
  formCateCode: string
  /** 表单说明 */
  formDescription?: string
  /** 表单取值类型（全局配置表category = 8) */
  formResultType: string
  /** 表单匹配项属性编码 */
  formMatchCode?: string
  /** 表单在递减取值和递增取值的时候写回的结果编码集 */
  formModifyCode?: string
  /**
   * 当前状态
   * @format int32
   */
  curStatus?: number
  /**
   * 排序
   * @format int32
   * @max 128
   */
  sortNo?: number
  /**
   * 删除状态
   * @format int32
   */
  isDel?: number
  /**
   * 更新版本号
   * @format int32
   */
  updateVersion?: number
  /** 分类名称 */
  cateName?: string
  /** spu */
  originMaterialSpuCode?: string
  /** 匹配项名称 */
  formMatchName?: string
  /**
   * 表单序号
   * @format int32
   */
  sort?: number
  /** 表单下的属性列 */
  attributelist?: BasicAttributeLimit[]
  /** 表单下的实际入参 */
  inputParamGroupVOS?: PriceFormulaInputParamGroupVO[]
  skipCheck?: boolean
  removeModelRelList?: string[]
  relModelList?: string[]
}

/** 用于计算的实际入参组 */
export interface PriceFormulaInputParamGroupNode {
  /** 实际入参组的名称 */
  inputParamGroupCode?: string
  /** 实际入参组的名称 */
  inputParamGroupName?: string
  /** 实际入参类型 */
  inputParamGroupType?: string
  /** 实际入参的列表 */
  inputParamNodeList?: PriceFormulaInputParamNode[]
}

/** 用于计算的实际入参 */
export interface PriceFormulaInputParamNode {
  /** 入参组名称 */
  inputParamGroupCode?: string
  /** 入参组名称 */
  inputParamGroupName?: string
  /** 实际入参名称 */
  inputParamName?: string
  /** 实际入参编码 */
  inputParamCode?: string
  /** 实际参数类型的文本 */
  inputParamTypeValue?: string
  /** 实际参数类型 */
  inputParamType?: string
  /**
   * 实际实际入参的序号
   * @format int32
   */
  sortNo?: number
  /** 实际入参的结果 */
  resultValue?: string
  /** 实际入参对象 */
  inputParamValue?: any
  /** 外部入参情况下关联的部件 */
  widgetCode?: string
}

/** 用于计算的公式类 */
export interface PriceFormulaNode {
  /** 公式编码 */
  formulaCode?: string
  /** 公式名称 */
  formulaName?: string
  /** 材质公式的显示名 */
  formulaDisplayName?: string
  /** 公式表达式 */
  formulaExpress?: string
  /** 属性入参列表 */
  attributeVOList?: BasicAttrNode[]
  /** 表单入参列表 */
  formNodeList?: PriceFormNode[]
  /** 表单模型列表 */
  modelNodeList?: PriceFormModelNode[]
  /** 公式嵌套列表 */
  formulaCombinationVOList?: PriceFormulaNode[]
  /** 公共变量 */
  variableNodeList?: PriceVariableNode[]
  /** 自定义区间列表 */
  rangeNodeList?: PriceRangeNode[]
  /** 实际入参组列表 */
  inputParamGroupNodeList?: PriceFormulaInputParamGroupNode[]
  /** 子项集 */
  itemNodeList?: PriceFormulaTogetherItemNode[]
  /** 自定义函数列表 */
  selfDefiningFuncList?: SelfDefiningFunc[]
  /** 中间箱列表 */
  intermediateBoxList?: IntermediateBoxBasicAttr[]
}

/** 公式子项的内容列表 */
export interface PriceFormulaTogetherItemFormParamNode {
  /** 子项名称 */
  togetherItemName?: string
  /** 子项中的内容列表名称 */
  listOfChildItems?: string
  /** 子项类型名称 */
  togetherItemTypeName?: string
  /** 公式编码 */
  formulaCode?: string
  /** 公式名称 */
  formulaName?: string
  /** 公式关联的子项编码 */
  togetherItemCode?: string
  /** 公式关联的子项类型（全局配置表category = 6) */
  togetherItemType?: string
  /** 子项的内容列表的编码 */
  itemFormParamCode?: string
  /**
   * 子项使用次数
   * @format int32
   */
  count?: number
}

/** 返回详细公式的子项内容数据 */
export interface PriceFormulaTogetherItemFormParamVO {
  /**
   * 主键id
   * @format int32
   */
  id?: number
  /**
   * 公式编码
   * @pattern ^FT-[a-zA-Z0-9-]+
   */
  formulaCode: string
  /** 公式关联的子项编码 */
  togetherItemCode: string
  /** 公式关联的子项类型（全局配置表category = 6) */
  togetherItemType: string
  /** 子项的内容列表的编码 */
  itemFormParamCode: string
  /**
   * 子项的使用次数
   * @format int32
   */
  count: number
  /** 子项名称 */
  togetherItemName?: string
  /** 子项中的内容列表名称 */
  listOfChildItems?: string
  /** 子项类型名称 */
  togetherItemTypeName?: string
  /** 公式名称 */
  formulaName?: string
}

/** 公式子项的入参列表 */
export interface PriceFormulaTogetherItemInputParamNode {
  /** 公式编码 */
  formulaCode?: string
  /** 公式名称 */
  formulaName?: string
  /** 公式关联的子项编码 */
  togetherItemCode?: string
  /** 公式关联的子项名称 */
  togetherItemName?: string
  /** 公式关联的子项类型编码 */
  togetherItemType?: string
  /** 公式关联的子项类型名称 */
  togetherItemTypeName?: string
  /** 子项的实际入参编码 */
  itemInputParamCode?: string
  /** 子项实际入参名称 */
  itemInputParamName?: string
  /**
   * 子项入参的顺序
   * @format int32
   */
  sortNo?: number
}

/** 返回详细公式的子项入参数据 */
export interface PriceFormulaTogetherItemInputParamVO {
  /**
   * 主键id
   * @format int32
   */
  id?: number
  /**
   * 公式编码
   * @pattern ^FT-[a-zA-Z0-9-]+
   */
  formulaCode: string
  /** 公式关联的子项编码 */
  togetherItemCode: string
  /** 公式关联的子项类型（全局配置表category = 6) */
  togetherItemType: string
  /** 子项的入参编码 */
  itemInputParamCode: string
  /**
   * 子项入参的顺序
   * @format int32
   */
  sortNo?: number
  /** 子项入参名称 */
  itemInputParamName?: string
  /** 子项类型value */
  togetherItemTypeName?: string
  /** 公式名称 */
  formulaName?: string
  /** 公式关联的子项名称 */
  togetherItemName?: string
  /** 实际入参详情 */
  inputParamGroupVO?: PriceFormulaInputParamGroupVO
}

/** 公式下的子项详情 */
export interface PriceFormulaTogetherItemNode {
  /** 子项名称 */
  togetherItemName?: string
  /** 子项类型名称 */
  togetherItemTypeName?: string
  /** 公式的编码 */
  formulaCode?: string
  /** 公式的名称 */
  formulaName?: string
  /** 子项的编码 */
  togetherItemCode?: string
  /** 子项的类型（全局配置表category = 6) */
  togetherItemType?: string
  itemFormParamNodeList?: PriceFormulaTogetherItemFormParamNode[]
  itemInputParamNodeList?: PriceFormulaTogetherItemInputParamNode[]
}

/** 返回子项的使用次数 */
export interface PriceFormulaTogetherItemVO {
  /**
   * 主键id
   * @format int32
   */
  id?: number
  /**
   * 公式的编码
   * @pattern ^FT-[a-zA-Z0-9-]+
   */
  formulaCode: string
  /** 子项的编码 */
  togetherItemCode: string
  /** 子项的类型（全局配置表category = 6) */
  togetherItemType: string
  /**
   * 子项的使用次数
   * @format int32
   */
  count: number
  /** 子项名称 */
  togetherItemName?: string
  /** 公式名称 */
  formulaName?: string
  /** 子项类型名称 */
  togetherItemTypeName?: string
  /** 外部入参情况下关联的部件 */
  widgetCode?: string
  /** 外部入参情况下关联的部件名称 */
  widgetName?: string
  /** 外部入参情况下关联产品类型 */
  widgetType?: string
  itemFormParamVOList?: PriceFormulaTogetherItemFormParamVO[]
  itemInputParamVOList?: PriceFormulaTogetherItemInputParamVO[]
}

/** 公式详情 */
export interface PriceFormulaTogetherVO {
  /**
   * 公式编码
   * @pattern ^FT-[a-zA-Z0-9-]+
   */
  formulaCode: string
  /** 公式名称 */
  formulaName: string
  /**
   * 公式分类编码
   * @pattern ^TC-[a-zA-Z0-9-]+
   */
  formulaCateCode?: string
  /** 公式说明 */
  formulaDescription?: string
  /** 报价显示名 */
  formulaDisplayName?: string
  /** 公式表达式 */
  formulaExpress?: string
  /**
   * 当前状态
   * @format int32
   */
  curStatus?: number
  /**
   * 排序
   * @format int32
   * @max 128
   */
  sortNo?: number
  /**
   * 软删除
   * @format int32
   */
  isDel?: number
  /**
   * 更新版本号
   * @format int32
   */
  updateVersion?: number
  /** 表达式中文 */
  computationalFormula?: string
  /** 分类名称 */
  cateName?: string
  /** 公式被引用产品列表 */
  relProductMap?: Record<string, string>
  /** 自定义函数列表 */
  selfDefiningFuncList?: SelfDefiningFunc[]
  /** 自定义函数展示 */
  selfDefineConfigList?: SelfDefineConfig[]
  /** 中间箱展示 */
  intermediateBoxConfigList?: IntermediateBoxConfig[]
  /** 用于测试时添加参数值 */
  withOutParam?: CamelCaseBasicAttr[]
  /** 公式详情 */
  weightTogetherVo?: PriceFormulaTogetherVO
  /** 属性入参列表 */
  attributeVOList?: BasicAttr[]
  /** 表单入参列表 */
  formVOList?: PriceFormVO[]
  /** 表单模型列表 */
  formModelVOList?: PricePublicFormModelVO[]
  /** 公式嵌套列表 */
  formulaCombinationVOList?: PriceFormulaTogetherVO[]
  /** 公共变量列表 */
  variableList?: PriceVariable[]
  /** 自定义区间列表 */
  rangeVOList?: PriceRangeVO[]
  /** 子项集 */
  itemVOList?: PriceFormulaTogetherItemVO[]
  togetherWeightRel?: PriceFormulaTogetherWeightRel
  /** 公式详情 */
  tempFormulaTogetherVO?: PriceFormulaTogetherVO
  /** 公式下实际入参组 */
  inputParamGroupList?: PriceFormulaInputParamGroupVO[]
  /** 公式替换项简易信息 */
  replaceFormulaDTOList?: ReplaceFormulaDTO[]
  formulaDetailMap?: Record<string, FormulaItemSimpleVO[]>
}

export interface PriceFormulaTogetherWeightRel {
  /** 公式编码 */
  formulaCode: string
  /** 重量公式编码 */
  weightFormulaCode: string
}

/** 表单模板详细信息 */
export interface PricePublicFormModelVO {
  /**
   * 模型编码
   * @pattern ^FM-[a-zA-Z0-9-]+
   */
  formModelCode: string
  /** 模型编码 */
  formModelName: string
  /**
   * 表单分类编码
   * @pattern ^MC-[a-zA-Z0-9-]+
   */
  formModelCate: string
  /** 模型说明 */
  formModelDescription?: string
  /** 模型的类型 */
  modelKey: string
  /**
   * 当前状态
   * @format int32
   */
  curStatus?: number
  /**
   * 排序
   * @format int32
   * @max 128
   */
  sortNo?: number
  /**
   * 软删除
   * @format int32
   */
  isDel?: number
  /**
   * 更新版本号
   * @format int32
   */
  updateVersion?: number
  /** 分类名称 */
  cateName?: string
  /** 模型下的表单集 */
  priceFormList?: PriceFormVO[]
  /** 模型下的实际入参 */
  inputParamGroupVOS?: PriceFormulaInputParamGroupVO[]
}

/** 自定义区间情形的条件 */
export interface PriceRangeFormConditionNode {
  /**
   * 自定义区间情形中的条件id，新增时不传该参数
   * @format int64
   */
  id?: number
  /**
   * 自定义区间的节点id，新增时不传该参数
   * @format int64
   */
  formId?: number
  /** 条件的判断类型（全局配置表category = 4) */
  condType?: string
  /** 选择的参数 */
  rangeFormParam?: string
  /** 匹配的文本 */
  matchText?: string
  /** 匹配的起步数字 */
  matchRangeStart?: string
  /** 匹配的结束数字 */
  matchRangeStop?: string
  /** 匹配的属性编码 */
  matchAttrCode?: string
  /** 匹配的属性数值 */
  matchAttrValue?: string
  /** 选择的另一个参数 */
  rangeFromOtherParam?: string
  /** 参数比较符号 */
  rangeFormSymbol?: string
  /** @format int32 */
  sortNo?: number
  /** 属性筛选 */
  filterAttr?: string
  /** @format int32 */
  isDel?: number
  /** 参数比较符号 */
  rangeFormSymbolValue?: string
  /** 匹配的属性名称 */
  matchAttrName?: string
  /** 匹配的属性数值显示值 */
  matchAttrDisplayValue?: string
}

/** 用于计算的区间下的情形 */
export interface PriceRangeFormNode {
  /**
   * 自定义区间表单的子节点id
   * @format int64
   */
  id?: number
  /** 自定义区间的编码 */
  rangeCode?: string
  /** 条件的结果类型（全局配置表category = 5) */
  resultType?: string
  /** 条件的结果类型Value（全局配置表category = 5) */
  resultTypeValue?: string
  /** 条件的结果类型是公式时的取值类型（全局配置表category = 1) */
  formulaType?: string
  /** 条件的结果类型是公式时的取值类型Value（全局配置表category = 1) */
  formulaTypeValue?: string
  /** 匹配结果的关联编码 */
  resultCode?: string
  /** 匹配结果的固定值 */
  resultValue?: string
  /** 情形名称 */
  caseName?: string
  /** 结果名称 */
  resultName?: string
  /**
   * 排序
   * @format int32
   */
  sortNo?: number
  /** 循环属性 */
  cycleAttr?: string
  /** 情形下的所有条件 */
  rangeFormConditionListNode?: PriceRangeFormConditionNode[]
  /** resultType类型为公式的时候的公式实例，可能为替换公式 */
  priceFormulaNode?: PriceFormulaNode[]
  /** resultType类型为区间的时候的，利润表关联 */
  profitNodeList?: ProfitNode[]
}

/** 用于计算的自定义区间 */
export interface PriceRangeNode {
  /** 自定义区间下的所有情形集 */
  rangeFormNodeList?: PriceRangeFormNode[]
  /** 自定义区间的编码 */
  rangeCode?: string
  /** 自定义区间的名称 */
  rangeName?: string
  /** 自定义区间的参数 */
  rangeParams?: string
}

/** 公共变量 */
export interface PriceVariable {
  /**
   * 公共变量编码
   * @pattern ^PV-[a-zA-Z0-9-]+
   */
  publicVariableCode: string
  /** 公共变量名称 */
  publicVariableName: string
  /** 公共变量实际值 */
  publicVariableRealValue: string
  /**
   * 分类编码
   * @pattern ^VC-[a-zA-Z0-9-]+
   */
  variableCateCode: string
  /** 公共变量说明 */
  variableDescription?: string
  /**
   * 当前状态
   * @format int32
   */
  curStatus?: number
  /**
   * 排序
   * @format int32
   * @max 128
   */
  sortNo?: number
  /**
   * 删除状态
   * @format int32
   */
  isDel?: number
  /**
   * 更新版本号
   * @format int32
   */
  updateVersion?: number
  /** 单位 */
  publicVariableUnit?: string
  /** 单位 */
  publicVariableUnitName?: string
  /** 公共变量 */
  tempVariable?: PriceVariable
  /** 分类名称 */
  cateName?: string
}

/** 公共变量 */
export interface PriceVariableNode {
  /** 公共变量编码 */
  publicVariableCode?: string
  /** 公共变量名称 */
  publicVariableName?: string
  /** 公共变量实际值 */
  publicVariableRealValue?: string
}

/** 产品类 */
export interface Product {
  /** 商品编码 */
  sellingWareCode?: string
  /** 商品名称 */
  sellingWareName?: string
  get__model?: JsonNode
  /** 产品标识 */
  markNo?: string
  /** 长边咬口 */
  cutLongLayer?: string
  /** 短边咬口 */
  cutShortLayer?: string
  /** 默认出血 */
  cutSpace?: string
  /** 父级的产品编码 */
  superNodeCode?: string
  /** 是否来源于工艺 */
  fromCraft?: boolean
  /** 是否来源于属性 */
  fromAttr?: boolean
  /** 来源属性产品父级编码 */
  attrSuperCode?: string
  /** 是否拆拼 */
  split?: boolean
  /** 双大面、侧面是否相同 */
  isSame?: boolean
  /** 盒子总面积 */
  sizeArea?: string
  /** 部件重量 */
  weight?: string
  /** 部件体积 */
  volume?: string
  markProdCode?: string
  sizePreCode?: string
  /** 产品编码 */
  prod_code?: string
  /** 产品名称 */
  prod_name?: string
  /** 产品属性健类型 */
  prod_type?: string
  /** 产品下的工艺集 */
  craft_attr?: NonHumpBasicAttr[]
  /** 产品的属性 */
  own_attr?: NonHumpBasicAttr[]
  /** 产品的下的材质集 */
  mate_attr?: NonHumpBasicAttr[]
  /** 产品的下的部件集 */
  widget_list?: Product[]
}

/** 返回前端材质对应关系 */
export interface ProductEffectCraftFormRelVO {
  /**
   * 主键id
   * @format int32
   */
  id?: number
  /** 工艺编码 */
  effectCraftCode: string
  /** 属性编码 */
  attrCode?: string
  /** 关联属性下的某个出参值 */
  attrLimitDevelopValue?: string
  /** 表单编码 */
  formCode?: string
  /** 表单名称 */
  formName?: string
  /** 属性名称 */
  attrName?: string
  /** 属性显示值 */
  attrLimitDisplayValue?: string
}

/** 原材料SKU属性及内容关联表 */
export interface ProductOriginMaterialSkuAttrValue {
  /** 材料sku编码 */
  materialSkuCode?: string
  /** 属性编码 */
  attributeCode?: string
  /** 属性显示值 */
  attrValueDisplay?: string
  /** 属性出参值 */
  attrValueDevelop?: string
  /** 属性名称 */
  attrName?: string
}

/** 公式替换项简易信息 */
export interface ReplaceFormulaDTO {
  /** 替换前的编码 */
  primeCode?: string
  /** 替换的编码 */
  replacedCode?: string
  /** 替换的名称 */
  replacedName?: string
  /** 公式编码 */
  formulaCode?: string
}

/** 裁切规格子规格 */
export interface RepositorySpecificationChild {
  /** 子规格编码 */
  specChildCode?: string
  /** 子规格名称 */
  specChildName?: string
  /** 子规格父编码 */
  specParentCode?: string
  /**
   * 规格开数
   * @format int32
   */
  specCutNum?: number
  /**
   * 子规格长
   * @format int32
   */
  specChildLength?: number
  /**
   * 子规格宽
   * @format int32
   */
  specChildWidth?: number
}

/** 裁切规格 */
export interface RepositorySpecificationParams {
  /** 规格编码 */
  factorySpecificationCode?: string
  /** 规格名称 */
  factorySpecificationName?: string
  /** 规格分类 */
  factorySpecificationCate?: string
  /** 规格类型 */
  specType?: string
  /** 数值 */
  specAttrValue?: string
  /** 名称 */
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
   * 厚
   * @format int32
   */
  specThickness?: number
  /**
   * 米数
   * @format int32
   */
  specMeters?: number
  /** 规格子集 */
  specificationChildList?: RepositorySpecificationChild[]
}

/** 自定义函数 */
export interface SelfDefiningFunc {
  /** 函数显示名称 */
  funcName?: string
  /** 函数名称 */
  func?: string
  /**
   * 函数参数名
   * @format int32
   */
  funcParams?: number
  /** 函数说明 */
  funcDec?: string
  /** 自定义函数下的实际入参 */
  inputParamGroupVOS?: PriceFormulaInputParamGroupVO[]
}

export interface QuoteDiffDTO {
  /** 规格列表 */
  quoteInfoDTOList?: QuoteImportDTO[]
  /** 产品类 */
  product?: Product
  /** 策略类型 */
  userRole?: PriceRoleStrategy
  /** 尺寸文本 */
  sizeInfoStr?: string
}

/** 规格列表 */
export interface QuoteImportDTO {
  /** @format int32 */
  sequence?: number
  sizeInfo?: string
  /** @format int32 */
  quantity?: number
  /** @format int32 */
  model?: number
  remark?: string
}

export interface QuoteResultExportDTO {
  /**
   * 序号
   * @format int32
   */
  sequence?: number
  /** 标签尺寸 */
  sizeInfo?: string
  /**
   * 标签数量
   * @format int32
   */
  quantity?: number
  /**
   * 标签款数
   * @format int32
   */
  model?: number
  /** 备注 */
  remark?: string
  /** 产品的结果价 */
  costPrice?: string
  /** 产品的总价 */
  totalPrice?: string
  /** 测价详情 */
  priceDetail?: string
  /** 各策略树价格 */
  treeResultMap?: Record<string, string>
}

export interface QuoteDetailsDTO {
  /** 测价缓存键 */
  quoteKey?: string
  /** 子项编码 */
  itemCode?: string[]
}

export interface WidgetCombInfoDTO {
  /** 部件编码 */
  widgetCode?: string
  /** 拼版信息缓存键 */
  cacheKey?: string
  /** 拼版组合编码 */
  combGroupCode?: string
}

export interface QuoteCacheDTO {
  /** 测价详情缓存键 */
  cacheKey?: string
  /** 报价单号 */
  quoteSnapshotCode?: string
}

export interface MateCraftDetailDTO {
  /** 产品类 */
  product?: Product
  /** 报价结果详情 */
  priceDetails?: string
}

export interface FreightDTO {
  /** 报价单号 */
  quoteOrderCode?: string
  /** 快递公司编码 */
  expressCode?: string
  /** 快递公司名称 */
  expressName?: string
  /** 网点编码 */
  networkDotCode?: string
  /** 网点名称 */
  networkDotName?: string
  /** 运费策略编码 */
  strategyCode?: string
  /** 运费策略名称 */
  strategyName?: string
  /** 重量 */
  weight?: string
  costDeliveryAreaRel?: LogisticsCostDeliveryAreaRel
}

export interface LogisticsCostDeliveryAreaRel {
  deliveryAddressId?: string
  deliveryAddressName?: string
}

/** 公式测价入参 */
export interface FormulaTestVO {
  /** 公式编码 */
  formulaCode: string
  /** 用于测试时添加参数值 */
  withOutParam?: CamelCaseBasicAttr[]
  /** 中间箱数值列表 */
  intermediateBoxConfigList?: IntermediateBoxConfigVO[]
  /** 公式替换项简易信息 */
  replaceFormulaDTOList?: ReplaceFormulaDTO[]
}

/** 中间箱入参 */
export interface IntermediateBoxConfigVO {
  /** 起始值 */
  startValue?: string
  /** 截至值 */
  stopValue?: string
  /** 递增值 */
  increasingValue?: string
  /** intermediate_box_code */
  intermediateBoxCode?: string
  /** intermediate_box_name */
  intermediateBoxName?: string
  /** intermediate_box_value */
  intermediateBoxValue?: string
  /** intermediate_box_type */
  intermediateBoxType?: string
}

export interface QuoteExcelDTO {
  /** 列标题 */
  columnHeadings?: string[]
  /** 数据列表 */
  dataList?: Record<string, string>[]
}

export interface CommodityCateInfo {
  sellingWareCateCode?: string
  sellingWareCateName?: string
}

export interface UserCacheDTO {
  cateCode?: string
  cateName?: string
  cacheList?: CommodityCateInfo[]
  key?: string
}

/** 展开公式的详情 */
export interface ProductExpansionFormulaWidgetVO {
  /**
   * 展开公式的编码
   * @pattern ^FW-[a-zA-Z0-9-]+
   */
  expansionFormulaCode: string
  /** 展开公式的名称 */
  expansionFormulaName: string
  /**
   * 展开公式分类
   * @pattern ^WC-[a-zA-Z0-9-]+
   */
  expansionFormulaCateCode: string
  /** 展开方式说明 */
  expansionFormulaDescription?: string
  /**
   * 当前状态
   * @format int32
   */
  curStatus?: number
  /**
   * 排序
   * @format int32
   */
  sortNo?: number
  /**
   * 删除状态
   * @format int32
   */
  isDel?: number
  /**
   * 更新版本号
   * @format int32
   */
  updateVersion?: number
  /** 长公式的编码 */
  lengthFormulaCode: string
  /** 宽公式的编码 */
  widthFormulaCode: string
  /** 刀线公式的编码 */
  knifeLineFormulaCode?: string
  /** 压线长公式的编码 */
  pressureLineFormulaCode?: string
  /** 刀线图片的url */
  knifeLineUrl?: string
  /** 分类名称 */
  cateName?: string
  /** 长公式的名称 */
  lengthFormulaName?: string
  /** 公式详情 */
  lengthFormulaVO?: PriceFormulaTogetherVO
  /** 宽公式的名称 */
  widthFormulaName?: string
  /** 公式详情 */
  widthFormulaVO?: PriceFormulaTogetherVO
  /** 刀线公式的名称 */
  knifeLineFormulaName?: string
  /** 公式详情 */
  knifeLineFormulaVO?: PriceFormulaTogetherVO
  /** 压线长公式的名称 */
  pressureLineFormulaName?: string
  /** 公式详情 */
  pressureFormulaVO?: PriceFormulaTogetherVO
  /** 插拼时选择的边公式名称 */
  putTogetherSideName?: string
  /** 插拼时选择的边公式编码 */
  putTogetherSideCode?: string
}

/** 展开方式方式 */
export interface ProductPutTogetherFormulaChooseRelVO {
  /**
   * 主键id
   * @format int32
   */
  id?: number
  /**
   * 拼版组合id
   * @format int64
   */
  putTogetherId?: number
  /** 产品编码 */
  finishedProductCode?: string
  /** 展开方式编码 */
  expansionCode: string
  /** 展开方式中的展开部件的公式编码 */
  expansionFormulaCode?: string
  /** 插拼时选择插拼边的公式编码 */
  putTogetherSideCode?: string
  /** 展开方式的名称 */
  expansionName?: string
  /** 展开公式 */
  expansionFormulaWidgetVOList?: ProductExpansionFormulaWidgetVO[]
}

/** 插拼详情 */
export interface ProductPutTogetherFormulaVO {
  /**
   * 插拼组合id
   * @format int64
   */
  putTogetherId?: number
  /** 插拼组合名称 */
  putTogetherName: string
  /** 插拼组合说明 */
  putTogetherDescription?: string
  /** 结果公式编码 */
  formulaCode: string
  /** 插拼类型 */
  putTogetherType: string
  /** 插拼间隙公式编码 */
  spaceFormulaCode: string
  /**
   * 当前状态
   * @format int32
   */
  curStatus?: number
  /**
   * 排序
   * @format int32
   */
  sortNo?: number
  /**
   * 删除状态
   * @format int32
   */
  isDel?: number
  /**
   * 版本号
   * @format int32
   */
  updateVersion?: number
  /** 展开方式方式 */
  formulaChooseRelList?: ProductPutTogetherFormulaChooseRelVO[]
  /** 返回公式名称 */
  formulaName?: string
  /** 公式详情 */
  resultFormulaTogetherVO?: PriceFormulaTogetherVO
  /** 公式详情 */
  spaceFormulaTogetherVO?: PriceFormulaTogetherVO
  /** 返回公式名称 */
  spaceFormulaName?: string
  /** 产品编码 */
  productCode: string
}

/** 利润表分类 */
export interface PriceProfitSheetCategory {
  /**
   * 利润表分类编码
   * @pattern ^PC-[a-zA-Z0-9-]+
   */
  cateProfitCode: string
  /**
   * 利润表分类父编码
   * @pattern ^PC-[a-zA-Z0-9-]+
   */
  parentCateCode?: string
  /** 分类名称 */
  cateName: string
  /**
   * 排序
   * @format int32
   * @max 128
   */
  sortNo?: number
  /**
   * 软删除
   * @format int32
   */
  isDel?: number
}

export interface ProfitSheetDTO {
  /** 利润表编码 */
  profitSheetCode: string
  /** 利润表名称 */
  profitSheetName: string
  /** 利润表说明 */
  profitSheetDescription?: string
  /** 分类编码 */
  profitSheetCategoryCode?: string
  /**
   * 当前状态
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
   * 更新版本号
   * @format int32
   */
  updateVersion?: number
  /** 利润属性列表 */
  profitItemList?: PriceProfitSheetItem[]
}

export interface ProfitSheetCopyDTO {
  /** 利润表编码 */
  profitSheetCode?: string
  /** 利润表名称 */
  profitSheetName?: string
  /** 源利润表编码 */
  sourceProfitSheetCode?: string
}

/** 策略组内关联利润表 */
export interface PriceSheetLinkRelVO {
  /** 利润表编码 */
  profitSheetCode?: string
  /** 利润表名称 */
  profitSheetName?: string
  /** 策略类型tag等 */
  profitTag?: string
  /** 策略类型tag名称 */
  profitTagName?: string
  /** 计算方式tag */
  profitQuoteTag?: string
}

export interface ProfitOrgRelDTO {
  /** 策略组编码 */
  orgCode?: string
  /** 策略组内关联利润表 */
  orgSheetLinkRelList?: PriceSheetLinkRelVO[]
}

export interface ExpansionRelDTO {
  /** 部件或者产品的编码 */
  finishedProductCode?: string
  /** 展开方式编码 */
  formulaCode?: string[]
  /** 来源属性产品父级编码 */
  attrSuperCode?: string
  /** 产品部件原绑定展开方式 */
  primeExpansion?: string[]
}

export interface ProductFormulaRelDTO {
  /** 部件或者产品的编码 */
  finishedProductCode: string
  /** 面积公式编码 */
  formulaCode: string
  /** 来源属性产品父级编码 */
  attrSuperCode?: string
}

/** 工艺或材质绑定公式信息 */
export interface CraftOrMateFormulaRel {
  /** 工艺或材质编码 */
  mateOrCraftCode?: string
  /** 工艺或材质名称 */
  mateOrCraftName?: string
  /** 绑定类型 */
  valueKeyType?: string
  /** 绑定公式编码 */
  formulaCode?: string
}

export interface ProductRelDTO {
  /** 产品编码 */
  finishedProductCode?: string
  /** 产品名称 */
  finishedProductName?: string
  /** 产品关联的策略编码 */
  strategyCode?: string
  /** 产品关联的策略名称 */
  strategyName?: string
  /** 产品关联的策略类型 */
  strategyResultType?: string
  /** 产品是否关联展开方式 */
  expansionRel?: boolean
  /** 来源属性产品父级编码 */
  attrSuperCode?: string
  /** 部件信息列表 */
  widgetRelList?: ProductRelDTO[]
  /** 工艺或材质绑定公式信息 */
  valueRelList?: CraftOrMateFormulaRel[]
}

/** 工艺 */
export interface HumpCraftRelevancy {
  /** 工艺编码 */
  effectCraftCode?: string
  /** 工艺编码 */
  effectCraftName?: string
  /** 说明 */
  remark?: string
  /** 工艺默认值 */
  craftRequired?: string
  /** 产品属性详情 */
  requiredAttrRel?: ProductBasicAttributeDetailsVo
  /** 工艺的专有属性 */
  proprietaryCraftAttrRels?: ProductBasicAttributeDetailsVo[]
  /** 工艺的材质属性 */
  materialCraftAttrRels?: ProductBasicAttributeDetailsVo[]
  /** 工艺的所有自定义列表的属性 */
  formAttrList?: ProductBasicAttributeDetailsVo[]
  /** 公式详情 */
  formulaTogetherVO?: PriceFormulaTogetherVO
}

/** 材质spu类 */
export interface OriginMaterialSpu {
  /** 材质spu编码 */
  originMaterialSpuCode?: string
  /** 材质分类编码 */
  materialCateCode?: string
  /** 材质spu名称 */
  materialSpuName?: string
  /** 材料spu单位 */
  materialSpuUnit?: string
  /** 材质下的所有sku集 */
  allSkus?: OriginMaterialSku[]
  /** 已选择的sku集 */
  productOriginMaterialSkuVoList?: OriginMaterialSku[]
  /** 选择的sku集 */
  selectSkus?: OriginMaterialSku[]
  /** 材质绑定的属性 */
  basicAttrList?: BasicAttr[]
  /** 公式详情 */
  formulaTogetherVO?: PriceFormulaTogetherVO
  /** 表单 */
  priceFormVO?: PriceFormVO
}

/** 策略组详情 */
export interface PriceAbstractStrategyOrgDTO {
  /**
   * 策略组编码
   * @pattern ^SO-[a-zA-Z0-9-]+
   */
  strategyGroupCode: string
  /** 策略组名称 */
  strategyGroupName: string
  /** 策略组分类编码 */
  strategyGroupCateCode?: string
  orgLimitInfoList?: PriceStrategyOrgLimitDTO[]
  orgProductRels?: PriceAbstractStrategyOrgProductRelVO[]
}

export interface PriceAbstractStrategyOrgProductRelVO {
  /**
   * 策略组编码
   * @pattern ^SO-[a-zA-Z0-9-]+
   */
  strategyGroupCode: string
  /** 产品编码 */
  finishedProductCode: string
  /** 产品名称 */
  finishedProductName?: string
}

/** 策略中替换的公式中间详情 */
export interface PriceAbstractStrategyTreeFormulaRelVO {
  /**
   * 策略的编码
   * @pattern ^AS-[a-zA-Z0-9-]+
   */
  strategyCode?: string
  /**
   * 策略树编码
   * @pattern ^SR-[a-zA-Z0-9-]+
   */
  strategyTreeCode?: string
  /**
   * 公式的编码
   * @pattern ^FT-[a-zA-Z0-9-]+
   */
  formulaCode?: string
  /**
   * 替换的公式编码
   * @pattern ^FT-[a-zA-Z0-9-]+
   */
  tempFormulaCode?: string
  /** 被替换的公式名称 */
  formulaName?: string
  /** 替换的公式名称 */
  tempFormulaName?: string
}

/** 策略中替换的实际入参中间详情 */
export interface PriceAbstractStrategyTreeParamRelVO {
  /**
   * 主键id
   * @format int32
   */
  id?: number
  /**
   * 策略的编码
   * @pattern ^AS-[a-zA-Z0-9-]+
   */
  strategyCode?: string
  /**
   * 策略树编码
   * @pattern ^SR-[a-zA-Z0-9-]+
   */
  strategyTreeCode?: string
  /**
   * 实际入参的编码
   * @pattern ^PG-[a-zA-Z0-9-]+
   */
  inputParamGroupCode?: string
  /**
   * 替换的实际入参编码
   * @pattern ^PG-[a-zA-Z0-9-]+
   */
  tempInputParamGroupCode?: string
  /** 实际入参的名称 */
  inputParamGroupName?: string
  /** 替换的实际入参名称 */
  tempInputParamGroupName?: string
}

/** 策略中替换的公共变量中间详情 */
export interface PriceAbstractStrategyTreeVariableRelVO {
  /**
   * 策略的编码
   * @pattern ^AS-[a-zA-Z0-9-]+
   */
  strategyCode?: string
  /**
   * 公共变量的编码
   * @pattern ^PV-[a-zA-Z0-9-]+
   */
  publicVariableCode?: string
  /**
   * 策略树编码
   * @pattern ^SR-[a-zA-Z0-9-]+
   */
  strategyTreeCode?: string
  /**
   * 公共变量的替换编码
   * @pattern ^PV-[a-zA-Z0-9-]+
   */
  tempPublicVariableCode?: string
  /** 被替换的公共变量名称 */
  publicVariableName?: string
  /** 替换的公共变量名称 */
  tempPublicVariableName?: string
  /** 替换的公共变量值 */
  tempPublicVariableValue?: string
  /** 被替换的公共变量值 */
  publicVariableValue?: string
}

/** 策略下详情 */
export interface PriceAbstractStrategyVO {
  /**
   * 策略编码
   * @pattern ^AS-[a-zA-Z0-9-]+
   */
  strategyCode: string
  /** 策略名称 */
  strategyName: string
  /**
   * 策略分类编码
   * @pattern ^SC-[a-zA-Z0-9-]+
   */
  strategyCateCode: string
  /** 策略说明 */
  strategyDescription?: string
  /** 策略取值类型（全局配置表category = 2) */
  strategyResultType?: string
  /**
   * 拼版过程中的拼数，为0则不限制
   * @format int32
   */
  strategySpellNum?: number
  /**
   * 当前状态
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
   * 更新版本号
   * @format int32
   */
  updateVersion?: number
  /** 分类名称 */
  cateName?: string
  /** 策略取值类型显示 */
  strategyResultTypeName?: string
  /** 替换的策略编码 */
  tempStrategyCode?: string
  /** 替换的策略名称 */
  tempStrategyName?: string
  /** 策略中的替换公式的关联 */
  formulaRelList?: PriceAbstractStrategyTreeFormulaRelVO[]
  /** 策略下的公式和策略关联 */
  strategyValueList?: PriceAbstractStrategyValueVO[]
  /** 策略中的替换变量的关联 */
  strategyVariableRelList?: PriceAbstractStrategyTreeVariableRelVO[]
  /** 策略中的替换实际入参的关联 */
  strategyParamRelList?: PriceAbstractStrategyTreeParamRelVO[]
}

/** 策略下的所有材质工艺对应的公式 */
export interface PriceAbstractStrategyValueVO {
  /**
   * 策略编码
   * @pattern ^AS-[a-zA-Z0-9-]+
   */
  strategyCode: string
  /** 策略值列表中的公式编码 */
  formulaCode: string
  /** 值类型（全局配置表category = 10) */
  valueKeyType: string
  /** 材质编码或者工艺编码 */
  mateOrCraftCode: string
  /** 公式或策略名称 */
  valueName?: string
  /** 材质名称或者工艺名称 */
  keyName?: string
  /** 公式详情 */
  formulaTogetherVO?: PriceFormulaTogetherVO
}

/** 利润属性 */
export interface PriceProfitItem {
  /**
   * 主键id
   * @format int32
   */
  id?: number
  /** 关联源编码 */
  linkCode?: string
  /**
   * 起始数量
   * @format int32
   */
  startNum?: number
  /**
   * 截止数量
   * @format int32
   */
  endNum?: number
  /**
   * 结果值
   * @format int32
   */
  resultValue?: number
  /** 来源类型 */
  linkType?: string
  /**
   * 固定值
   * @format int32
   */
  fixedNum?: number
  /**
   * 结果处理类型
   * @format int32
   */
  dealType?: number
  /** 结果处理类型值 */
  dealTypeValue?: string
}

export interface PriceStrategyOrgLimitDTO {
  /** 策略组编码 */
  strategyGroupCode?: string
  /** 策略类型编码 */
  strategyTypeCode?: string
  /** 通用策略树信息 */
  firstTreeInfoList?: PriceStrategyTreeInfoDTO[]
  /** 打样策略树信息 */
  collectTreeInfoDTO?: PriceStrategyTreeInfoDTO
  /** 打样策略树信息 */
  combTreeInfoDTO?: PriceStrategyTreeInfoDTO
  /** 打样策略树信息 */
  proofTreeInfoDTO?: PriceStrategyTreeInfoDTO
}

/** 打样策略树信息 */
export interface PriceStrategyTreeInfoDTO {
  /** 策略树编码 */
  strategyTreeCode?: string
  /** 策略树名称 */
  strategyTreeName?: string
  /** 是否默认新增 */
  defaultAdd?: boolean
  /** 利润属性列表 */
  profitItemList?: PriceProfitItem[]
}

export interface ProductAbstractStrategyOrgRelDTO {
  /** 产品详情 */
  saleFinishedProductDetailsVo?: SaleFinishedProductDetailsVo
  /** 策略组详情 */
  strategyOrgDTO?: PriceAbstractStrategyOrgDTO
}

/** 面积公式 */
export interface ProductAreaFormulaRelVO {
  /** 面积公式编码 */
  areaFormulaCode?: string
  /** 面积公式名称 */
  areaFormulaName?: string
  /** 公式详情 */
  formulaTogetherVO?: PriceFormulaTogetherVO
}

/** 产品属性详情 */
export interface ProductBasicAttributeDetailsVo {
  /** 属性编码 */
  attrCode?: string
  /** 属性名称 */
  attrName?: string
  /** 属性分类编码 */
  attrCateCode?: string
  /** 属性单位 */
  attrUnit?: string
  /**
   * 是否多选 0: 单选 ,1:多选
   * @format int32
   */
  attrIsMulti?: number
  /** 属性键类型 */
  attrKeyType?: string
  /** 属性值默认值 */
  attrValueDefault?: string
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
  /** 属性具体值 */
  basicAttributeLimitList?: BasicAttributeLimit[]
  /** 属性类型 */
  relationAttrType?: string
  /** 属性列表 */
  attrList?: ProductBasicAttributeDetailsVo[]
  /** 材质列表 */
  spuVoList?: OriginMaterialSpu[]
  /** 工艺列表 */
  craftVoList?: HumpCraftRelevancy[]
  /** 产品列表 */
  productVoList?: SaleFinishedProductDetailsVo[]
}

/** 展开方式 */
export interface ProductExpansion {
  /** @format int64 */
  id?: number
  /**
   * 展开方式编码
   * @pattern ^PE-[a-zA-Z0-9-]+
   */
  expansionCode: string
  /** 展开方式名称 */
  expansionName: string
  /**
   * 展开方式分类编码
   * @pattern ^EC-[a-zA-Z0-9-]+
   */
  expansionCateCode: string
  /** 展开方式说明 */
  expansionDescription?: string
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
   * 删除状态
   * @format int32
   */
  isDel?: number
  /**
   * 更新版本号
   * @format int32
   */
  updateVersion?: number
  /** 分类名称 */
  cateName?: string
}

/** 插拼组合类 */
export interface ProductPutTogetherFormula {
  /**
   * 插拼组合id
   * @format int64
   */
  putTogetherId?: number
  /** 插拼组合名称 */
  putTogetherName: string
  /** 插拼组合说明 */
  putTogetherDescription?: string
  /** 结果公式编码 */
  formulaCode: string
  /** 插拼类型 */
  putTogetherType: string
  /** 插拼间隙公式编码 */
  spaceFormulaCode: string
  /**
   * 当前状态
   * @format int32
   */
  curStatus?: number
  /**
   * 排序
   * @format int32
   */
  sortNo?: number
  /**
   * 删除状态
   * @format int32
   */
  isDel?: number
  /**
   * 版本号
   * @format int32
   */
  updateVersion?: number
}

/** 体积公式 */
export interface ProductVolumeFormulaRelVO {
  /** 体积公式编码 */
  volumeFormulaCode?: string
  /** 体积公式名称 */
  volumeFormulaName?: string
  /** 公式详情 */
  formulaTogetherVO?: PriceFormulaTogetherVO
}

/** 重量公式 */
export interface ProductWeightFormulaRelVO {
  /** 重量公式编码 */
  weightFormulaCode?: string
  /** 重量公式名称 */
  weightFormulaName?: string
  /** 公式详情 */
  formulaTogetherVO?: PriceFormulaTogetherVO
}

/** 产品详情 */
export interface SaleFinishedProductDetailsVo {
  /** 产品编码 */
  finishedProductCode?: string
  /** 产品名称 */
  finishedProductName?: string
  /** 别名 */
  alias?: string
  /** 产品类型编码 */
  productTypeCode?: string
  /** 产品分类编码 */
  productCateCode?: string
  /** 产品分类名称 */
  productCateName?: string
  /** 产品说明 */
  remark?: string
  /**
   * 排序
   * @format int32
   */
  sortNo?: number
  /** 缩写名称 */
  shortName?: string
  /** 大图 */
  displayImage?: string
  /** logo图 */
  tinyLogo?: string
  /** 产品关联的策略组编码 */
  strategyGroupCode?: string
  /** 产品关联的策略组名称 */
  strategyGroupName?: string
  /** 产品关联的插拼组合 */
  putFormulaList?: ProductPutTogetherFormula[]
  /**
   * 产品在商品中的排序
   * @format int32
   */
  manageSort?: number
  /** 展开方式 */
  expansionList?: ProductExpansion[]
  /** 材质属性列表 */
  materialAttrList?: ProductBasicAttributeDetailsVo[]
  /** 工艺属性列表 */
  craftAttrList?: ProductBasicAttributeDetailsVo[]
  /** 专属属性列表 */
  proprietaryAttrList?: ProductBasicAttributeDetailsVo[]
  /** 部件列表 */
  widgetList?: SaleFinishedProductDetailsVo[]
  /** 策略下详情 */
  strategyVO?: PriceAbstractStrategyVO
  /**
   * 产品层级
   * @format int32
   */
  widgetNo?: number
  /** 父级编码 */
  parentProductCode?: string
  /** 面积公式 */
  areaFormulaRelVO?: ProductAreaFormulaRelVO
  /** 重量公式 */
  weightFormulaRelVO?: ProductWeightFormulaRelVO
  /** 体积公式 */
  volumeFormulaRelVO?: ProductVolumeFormulaRelVO
  /** 是否来源于工艺 */
  fromCraft?: boolean
  /** 是否来源于属性 */
  fromAttr?: boolean
  /** 来源属性产品父级编码 */
  attrSuperCode?: string
}

/** 抽象策略 */
export interface PriceAbstractStrategy {
  /**
   * 策略编码
   * @pattern ^AS-[a-zA-Z0-9-]+
   */
  strategyCode: string
  /** 策略名称 */
  strategyName: string
  /**
   * 策略分类编码
   * @pattern ^SC-[a-zA-Z0-9-]+
   */
  strategyCateCode: string
  /** 策略说明 */
  strategyDescription?: string
  /** 策略取值类型（全局配置表category = 2) */
  strategyResultType?: string
  /**
   * 拼版过程中的拼数，为0则不限制
   * @format int32
   */
  strategySpellNum?: number
  /**
   * 当前状态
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
   * 更新版本号
   * @format int32
   */
  updateVersion?: number
  /** 分类名称 */
  cateName?: string
}

/** 策略组 */
export interface PriceAbstractStrategyOrg {
  /**
   * 策略组编码
   * @pattern ^SO-[a-zA-Z0-9-]+
   */
  strategyGroupCode: string
  /** 策略组名称 */
  strategyGroupName: string
  /**
   * 策略组分类编码
   * @pattern ^OC-[a-zA-Z0-9-]+
   */
  strategyGroupCateCode: string
  /** 策略组说明 */
  strategyGroupDescription?: string
  /**
   * 当前状态
   * @format int32
   */
  curStatus?: number
  /**
   * 排序
   * @format int32
   * @max 128
   */
  sortNo?: number
  /**
   * 软删除
   * @format int32
   */
  isDel?: number
  /**
   * 更新版本号
   * @format int32
   */
  updateVersion?: number
  /** 分类名称 */
  cateName?: string
}

/** 产品及属性关联 */
export interface SaleFinishedProductAttrRel {
  /** 产品编码 */
  finishedProductCode?: string
  /** 产品属性编码 */
  productAttrCode?: string
  /** 产品属性名称 */
  productAttrName?: string
  /** 产品属性类型 */
  productAttrType?: string
  /** 默认值 */
  productAttrDefault?: string
  /**
   * 排序
   * @format int32
   */
  sortNo?: number
  saleFinishedProductAttrValues?: SaleFinishedProductAttrValue[]
}

/** 产品属性及内容关联 */
export interface SaleFinishedProductAttrValue {
  /** 产品编码 */
  finishedProductCode?: string
  /** 属性编码 */
  attributeCode?: string
  /** 属性显示值 */
  attrValueDisplay?: string
  /** 属性出参值 */
  attrValueDevelop?: string
  /**
   * 排序
   * @format int32
   */
  sortNo?: number
}

/** 产品属性父子关系 */
export interface SaleFinishedProductDisplayRel {
  /** 产品编码 */
  finishedProductCode?: string
  /** 父产品编码 */
  parentProductCode?: string
  /** 子产品编码 */
  childProductCode?: string
  /**
   * 排序
   * @format int32
   */
  sortNo?: number
}

/** 产品关系类 */
export interface SaleFinishedProductVO {
  /** 产品编码 */
  finishedProductCode?: string
  /** 产品名称 */
  finishedProductName?: string
  /** 别名 */
  alias?: string
  /** 产品类型编码 */
  productTypeCode?: string
  /** 产品分类编码 */
  productCateCode?: string
  /** 产品分类名称 */
  productCateName?: string
  /** 产品说明 */
  remark?: string
  /**
   * 排序
   * @format int32
   */
  sortNo?: number
  /** 缩写名称 */
  shortName?: string
  /** 大图 */
  displayImage?: string
  /** logo图 */
  tinyLogo?: string
  /** 产品关联的策略组编码 */
  strategyGroupCode?: string
  /** 产品关联的策略组名称 */
  strategyGroupName?: string
  /** 产品关联的插拼组合 */
  putFormulaList?: ProductPutTogetherFormula[]
  /**
   * 产品在商品中的排序
   * @format int32
   */
  manageSort?: number
  /** 产品名称 */
  mainProductName?: string
  /** 产品父级 */
  displayRelList?: SaleFinishedProductDisplayRel[]
  /** 产品的专有属性列表 */
  productAttrRel?: SaleFinishedProductAttrRel[]
  /** 工艺列表 */
  craftAttrRelList?: SaleFinishedProductAttrRel[]
  /** 产品的材料列表 */
  materialAttrList?: SaleFinishedProductAttrRel[]
  /** 产品的属性列表 */
  proprietaryAttrList?: SaleFinishedProductAttrRel[]
  /** 部件列表 */
  widgetList?: SaleFinishedProductVO[]
  /** 策略组 */
  strategyOrg?: PriceAbstractStrategyOrg
  /** 关联的展开展开方式 */
  expansionList?: ProductExpansion[]
  /** 插拼详情 */
  putTogetherFormulaVO?: ProductPutTogetherFormulaVO
  /** 抽象策略 */
  abstractStrategy?: PriceAbstractStrategy
}

/** 策略组关联产品 */
export interface PriceAbstractStrategyOrgProductRel {
  /**
   * 策略组编码
   * @pattern ^SO-[a-zA-Z0-9-]+
   */
  strategyGroupCode: string
  /** 产品编码 */
  finishedProductCode: string
}

/** 传递给基础数据系统的分页参数 */
export interface BasePage {
  /**
   * 分页页码
   * @format int32
   */
  page?: number
  /**
   * 分页长度
   * @format int32
   */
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

/** 公共变量分类 */
export interface PriceVariableCategory {
  /**
   * 公共变量分类编码
   * @pattern ^VC-[a-zA-Z0-9-]+
   */
  cateVariableCode: string
  /**
   * 公共变量类父编码
   * @pattern ^VC-[a-zA-Z0-9-]+
   */
  parentCateCode?: string
  /** 分类名称 */
  cateName: string
  /**
   * 排序
   * @format int32
   * @max 128
   */
  sortNo?: number
  /**
   * 软删除
   * @format int32
   */
  isDel?: number
}

/** 报价参数表单分类 */
export interface PriceFormCategory {
  /**
   * 表单分类编码
   * @pattern ^FC-[a-zA-Z0-9-]+
   */
  cateFormCode: string
  /**
   * 表单分类父编码
   * @pattern ^FC-[a-zA-Z0-9-]+
   */
  parentCateCode?: string
  /** 表单名称 */
  cateName: string
  /**
   * 排序
   * @format int32
   * @max 128
   */
  sortNo?: number
  /**
   * 软删除
   * @format int32
   */
  isDel?: number
}

/** 表单属性类 */
export interface PriceFormAttribute {
  /**
   * 主键id
   * @format int32
   */
  id?: number
  /**
   * 表单编码
   * @pattern ^PF-[a-zA-Z0-9-]+
   */
  formCode?: string
  /** 属性编码 */
  attrCode: string
  /** 显示值 */
  attrLimitDisplayValue: string
  /** 出参值 */
  attrLimitDevelopValue: string
  /**
   * 排序
   * @format int32
   */
  sortNo: number
  /** 材质spu编码 */
  spuCode?: string
  /** 材质或者工艺的sku编码 */
  skuCode?: string
  /** 单位 */
  attrUnit?: string
  /** 属性来源 */
  attrFrom?: string
}

export interface Result {
  /** 拼版布局 */
  bin?: XY
  paint?: string
  /** @format int32 */
  repeat?: number
  placed?: XY[]
  in?: boolean
  /** @format int32 */
  width?: number
  /** @format int32 */
  useX?: number
  /** @format int32 */
  useY?: number
  /** @format int32 */
  length?: number
}

/** 策略组关联的策略信息 */
export interface PriceAbstractStrategyOrgLimitVO {
  /**
   * 主键id
   * @format int32
   */
  id?: number
  /**
   * 策略组编码
   * @pattern ^SO-[a-zA-Z0-9-]+
   */
  strategyGroupCode: string
  /** 策略类型编码 */
  strategyTypeCode: string
  /**
   * 首款策略（全局配置表category = 9)
   * @pattern ^SR-[a-zA-Z0-9-,]+
   */
  firstStrategyTreeCode?: string
  /**
   * 拼版策略树
   * @pattern ^SR-[a-zA-Z0-9-,]+
   */
  combStrategyTreeCode?: string
  /**
   * 合拼策略树编码
   * @pattern ^SR-[a-zA-Z0-9-,]+
   */
  collectStrategyTreeCode?: string
  /**
   * 打样策略树编码
   * @pattern ^SR-[a-zA-Z0-9-,]+
   */
  proofStrategyTreeCode?: string
  /**
   * 是否是常规策略树
   * @format int32
   */
  isNormalStrategyTree?: number
  /** 首选策略树名称 */
  firstStrategyTreeName?: string
  /** 拼版策略树名称 */
  combStrategyTreeName?: string
  /** 合拼策略树名称 */
  collectStrategyTreeName?: string
  /** 打样策略树名称 */
  proofStrategyTreeName?: string
  /** 策略类型名称 */
  strategyTypeName?: string
  /** 首款策略树列表 */
  firStrategyTreeMap?: Record<string, string>
  treeArrangeMap?: Record<string, string>
  /** 最大印数 */
  maxPrintNum?: string
}

/** 策略组下所有数据 */
export interface PriceAbstractStrategyOrgVO {
  /**
   * 策略组编码
   * @pattern ^SO-[a-zA-Z0-9-]+
   */
  strategyGroupCode: string
  /** 策略组名称 */
  strategyGroupName: string
  /**
   * 策略组分类编码
   * @pattern ^OC-[a-zA-Z0-9-]+
   */
  strategyGroupCateCode: string
  /** 策略组说明 */
  strategyGroupDescription?: string
  /**
   * 当前状态
   * @format int32
   */
  curStatus?: number
  /**
   * 排序
   * @format int32
   * @max 128
   */
  sortNo?: number
  /**
   * 软删除
   * @format int32
   */
  isDel?: number
  /**
   * 更新版本号
   * @format int32
   */
  updateVersion?: number
  /** 分类名称 */
  cateName?: string
  orgLimitVOList?: PriceAbstractStrategyOrgLimitVO[]
  orgProductRels?: PriceAbstractStrategyOrgProductRelVO[]
  orgLimitTypeList?: string[]
  /** 策略组内关联利润表 */
  orgSheetLinkRelList?: PriceSheetLinkRelVO[]
  treeArrangeMap?: Record<string, string>
}

export interface OrgBatchTreesDTO {
  orgCodeList?: string[]
  strategyTypeCode?: string
  strategyTypeName?: string
  originStrategyTypeCode?: string
}

/** 材质关联公式 */
export interface ProductOriginMaterialSpuFormulaRel {
  /** 材质spu编码 */
  originMateriaSpuCode: string
  /** 公式编码 */
  formulaCode?: string
}

export interface SysDept {
  /** @format int64 */
  deptId?: number
  /** @format int64 */
  parentId?: number
  ancestors?: string
  deptName?: string
  /** @format int32 */
  orderNum?: number
  leader?: string
  phone?: string
  email?: string
  status?: string
  delFlag?: string
}

export interface UserVO {
  /** @format int64 */
  userId?: number
  /** @format int64 */
  deptId?: number
  userName?: string
  nickName?: string
  phoneNumber?: string
  status?: string
  delFlag?: string
  deptName?: string
  dept?: SysDept
}

/** 实际入参分类 */
export interface PriceFormulaInputParamGroupCategory {
  /**
   * 实际入参分类编码
   * @pattern ^GC-[a-zA-Z0-9-]+
   */
  cateCode: string
  /**
   * 实际入参分类编码
   * @pattern ^GC-[a-zA-Z0-9-]+
   */
  parentCateCode?: string
  /** 实际入参分类名称 */
  cateName: string
  /**
   * 排序
   * @format int32
   */
  sortNo?: number
  /**
   * 删除状态
   * @format int32
   */
  isDel?: number
}

export interface ConfigUpdateDTO {
  /**
   * 全局类型id
   * @format int32
   */
  idConfig?: number
  /** 全局类型键 */
  globalKey?: string
  /** 全局类型值 */
  globalValue?: string
}

export interface ConfigInsertDTO {
  /**
   * 全局类型分类
   * @format int32
   */
  category?: number
  /** 全局类型键 */
  globalKey?: string
  /** 全局类型值 */
  globalValue?: string
}

/** 全局类型 */
export interface GlobalConfig {
  /**
   * 全局类型id
   * @format int32
   */
  idConfig?: number
  /**
   * 全局类型分类{1：拼版类型；2：拆拼类型；3：变量类型；4：自定义区间返回的类型；5：自定义区间条件判断的类型；6：公式的参数类型；7：策略的取值类型8：表单的取值类型9：策略组的收款策略选取类型10：策略组的返回结果类型}
   * @format int32
   */
  category?: number
  /** 全局类型键 */
  globalKey?: string
  /** 全局类型值 */
  globalValue?: string
}

export interface PriceGlobalCategoryDTO {
  /** 分类编码 */
  cateCode: string
  /** 分类名称 */
  cateName: string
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
  /** 选中新增类型 */
  chooseTypeList?: number[]
}

export interface BaseMap {
  map?: Record<string, any>
}

/** 展开公式分类 */
export interface ProductExpansionFormulaWidgetCategory {
  /**
   * 展开公式的分类编码
   * @pattern ^WC-[a-zA-Z0-9-]+
   */
  expansionFormulaCateCode: string
  /**
   * 展开公式分类父编码
   * @pattern ^WC-[a-zA-Z0-9-]+
   */
  parentCateCode?: string
  /** 分类名称 */
  cateName: string
  /**
   * 排序
   * @format int32
   */
  sortNo?: number
  /**
   * 排序
   * @format int32
   */
  isDel?: number
}

/** 模板下的各个属性绑定的表单信息 */
export interface PriceFormAttributeVO {
  /**
   * 表单编码
   * @pattern ^PF-[a-zA-Z0-9-]+
   */
  formCode: string
  /** 表单名称 */
  formName: string
  /**
   * 表单分类编码
   * @pattern ^FC-[a-zA-Z0-9-]+
   */
  formCateCode: string
  /** 表单说明 */
  formDescription?: string
  /** 表单取值类型（全局配置表category = 8) */
  formResultType: string
  /** 表单匹配项属性编码 */
  formMatchCode?: string
  /** 表单在递减取值和递增取值的时候写回的结果编码集 */
  formModifyCode?: string
  /**
   * 当前状态
   * @format int32
   */
  curStatus?: number
  /**
   * 排序
   * @format int32
   * @max 128
   */
  sortNo?: number
  /**
   * 删除状态
   * @format int32
   */
  isDel?: number
  /**
   * 更新版本号
   * @format int32
   */
  updateVersion?: number
  /** 分类名称 */
  cateName?: string
  /** spu */
  originMaterialSpuCode?: string
  /** 匹配项名称 */
  formMatchName?: string
  /**
   * 表单序号
   * @format int32
   */
  sort?: number
  /** 表单下的属性列 */
  attributelist?: BasicAttributeLimit[]
  /** 表单下的实际入参 */
  inputParamGroupVOS?: PriceFormulaInputParamGroupVO[]
  skipCheck?: boolean
  removeModelRelList?: string[]
  relModelList?: string[]
  /** 表单绑定的属性编码 */
  formAttributeCode?: string
  /** 表单绑定的属性名称 */
  formAttributeName?: string
  /** 属性的类型 */
  configKey?: string
}

/** 公式分类 */
export interface PriceFormulaTogetherCategory {
  /**
   * 公式分类编码
   * @pattern ^TC-[a-zA-Z0-9-]+
   */
  cateCode: string
  /**
   * 公式分类父编码
   * @pattern ^TC-[a-zA-Z0-9-]+
   */
  parentCateCode?: string
  /** 分类名称 */
  cateName: string
  /**
   * 排序
   * @format int32
   * @max 128
   */
  sortNo?: number
  /**
   * 软删除
   * @format int32
   */
  isDel?: number
}

/** 模型分类 */
export interface PricePublicFormModelCategory {
  /**
   * 模型分类编码
   * @pattern ^MC-[a-zA-Z0-9-]+
   */
  cateFormCode: string
  /**
   * 模型分类编码
   * @pattern ^MC-[a-zA-Z0-9-]+
   */
  parentCateCode?: string
  /** 计算模型名称 */
  cateName: string
  /**
   * 排序
   * @format int32
   * @max 128
   */
  sortNo?: number
  /**
   * 软删除
   * @format int32
   */
  isDel?: number
}

/** 表单模型类 */
export interface PricePublicFormModel {
  /**
   * 模型编码
   * @pattern ^FM-[a-zA-Z0-9-]+
   */
  formModelCode: string
  /** 模型编码 */
  formModelName: string
  /**
   * 表单分类编码
   * @pattern ^MC-[a-zA-Z0-9-]+
   */
  formModelCate: string
  /** 模型说明 */
  formModelDescription?: string
  /** 模型的类型 */
  modelKey: string
  /**
   * 当前状态
   * @format int32
   */
  curStatus?: number
  /**
   * 排序
   * @format int32
   * @max 128
   */
  sortNo?: number
  /**
   * 软删除
   * @format int32
   */
  isDel?: number
  /**
   * 更新版本号
   * @format int32
   */
  updateVersion?: number
  /** 分类名称 */
  cateName?: string
}

/** 属性和表单的关联 */
export interface AttributeOrType {
  /** 属性的编码 */
  attrCode: string
  /** 属性的类型key */
  configKey: string
  /** 关联的表单编码 */
  formCode?: string
  /** 属性下的某个出参值 */
  attrLimitDevelopValue?: string
}

export interface ProductExpansionCategory {
  /**
   * 展开方式分类编码
   * @pattern ^EC-[a-zA-Z0-9-]+
   */
  expansionCateCode: string
  /**
   * 展开方式分类父编码
   * @pattern ^EC-[a-zA-Z0-9-]+
   */
  parentCateCode?: string
  /** 分类名称 */
  cateName: string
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

/** 展开方式详情 */
export interface ProductExpansionVO {
  /** @format int64 */
  id?: number
  /**
   * 展开方式编码
   * @pattern ^PE-[a-zA-Z0-9-]+
   */
  expansionCode: string
  /** 展开方式名称 */
  expansionName: string
  /**
   * 展开方式分类编码
   * @pattern ^EC-[a-zA-Z0-9-]+
   */
  expansionCateCode: string
  /** 展开方式说明 */
  expansionDescription?: string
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
   * 删除状态
   * @format int32
   */
  isDel?: number
  /**
   * 更新版本号
   * @format int32
   */
  updateVersion?: number
  /** 分类名称 */
  cateName?: string
  /** 展开公式集合 */
  formulaVOList?: ProductExpansionFormulaWidgetVO[]
}

/** 策略树关联利润表 */
export interface ProfitSheetLinkDTO {
  /** 利润表编码 */
  profitSheetCode?: string
  /** 策略类型tag等 */
  profitTag?: string
  /** 策略类型tag名称 */
  profitTagName?: string
  /** 计算方式tag */
  profitQuoteTag?: string
  /** 利润属性列表 */
  profitItemList?: PriceProfitSheetItem[]
}

export interface StrategyTreeUpDTO {
  /**
   * 策略树编码
   * @pattern ^SR-[a-zA-z0-9-]+
   */
  strategyTreeCode: string
  /** 策略树名称 */
  strategyTreeName: string
  /**
   * 策略树分类编码
   * @pattern ^TA-[a-zA-z0-9-]+
   */
  strategyTreeCateCode: string
  /** 策略树说明 */
  strategyTreeDescription?: string
  /**
   * 当前状态
   * @format int32
   */
  curStatus?: number
  /**
   * 排序
   * @format int32
   */
  sortNo?: number
  /**
   * 删除状态
   * @format int32
   */
  isDel?: number
  /**
   * 结果倍数
   * @format int32
   */
  strategyTreeResultMul?: number
  /** 利润表编码 */
  strategyTreeProfitCode?: string
  /** 最大印数 */
  maxPrintNum?: string
  /**
   * 更新版本号
   * @format int32
   */
  updateVersion?: number
  /** 关联产品编码 */
  productCode?: string
  /** 替换详情 */
  replaceInfoDTOS?: TreeReplaceInfoDTO[]
  /** 策略替换 */
  strategyReplaceList?: TreeStrategyReplaceDTO[]
  /** 策略树关联利润表 */
  strategyTreeProfit?: ProfitSheetLinkDTO
  /**
   * 部件拼版方式
   * @format int32
   */
  strategyTypesetType?: number
  arrangeTypeCode?: string
}

/** 替换详情 */
export interface TreeReplaceInfoDTO {
  /** 策略编码 */
  strategyCode?: string
  /** 替换内容详情 */
  replaceFormulaDTOList?: ReplaceFormulaDTO[]
}

/** 策略替换 */
export interface TreeStrategyReplaceDTO {
  /** 策略编码 */
  strategyCode?: string
  /** 替换策略编码 */
  tempStrategyCode?: string
}

export interface StrategyTreeProfitBatchDTO {
  /** 策略树关联利润表 */
  strategyTreeProfit?: ProfitSheetLinkDTO
  strategyTreeCodeList?: string[]
}

export interface TreeQuoteDTO {
  /** 策略树编码 */
  treeCode?: string
  /** 策略编码 */
  strategyCode?: string
  /** 公式编码 */
  formulaCode?: string
  /** 产品部件编码 */
  productWidgetCode?: string
}

/** 策略中的替换公式的关联 */
export interface PriceAbstractStrategyTreeFormulaRel {
  /**
   * 策略的编码
   * @pattern ^AS-[a-zA-Z0-9-]+
   */
  strategyCode?: string
  /**
   * 策略树编码
   * @pattern ^SR-[a-zA-Z0-9-]+
   */
  strategyTreeCode?: string
  /**
   * 公式的编码
   * @pattern ^FT-[a-zA-Z0-9-]+
   */
  formulaCode?: string
  /**
   * 替换的公式编码
   * @pattern ^FT-[a-zA-Z0-9-]+
   */
  tempFormulaCode?: string
}

/** 策略下的公式关联 */
export interface PriceAbstractStrategyValue {
  /**
   * 策略编码
   * @pattern ^AS-[a-zA-Z0-9-]+
   */
  strategyCode: string
  /** 策略值列表中的公式编码 */
  formulaCode: string
  /** 值类型（全局配置表category = 10) */
  valueKeyType: string
  /** 材质编码或者工艺编码 */
  mateOrCraftCode: string
}

export interface StrategyTreeDeepCloneDTO {
  /** 策略树编码 */
  strategyTreeCode?: string
  /** 选中测试公式 */
  chooseFormulaList?: PriceAbstractStrategyValue[]
  /** 选中替换测试公式 */
  chooseTempFormulaList?: PriceAbstractStrategyTreeFormulaRel[]
}

export interface CopyTreeDTO {
  /** 原策略树编码 */
  primeTreeCode?: string
  /**
   * 复制策略树编码
   * @pattern ^SR-[a-zA-z0-9-]+
   */
  copyTreeCode: string
  /** 复制策略树名称 */
  copyTreeName: string
}

/** 单个替换策略下的编码 */
export interface StrategyValueVO {
  /** 策略编码 */
  strategyCode?: string
  /** 原编码 */
  rawCode?: string
  /** 替换编码 */
  tempCode?: string
  /** 替换类型(公共变量使用V 公式使用T) */
  codeType?: string
}

export interface StrategyValueBatchDTO {
  /** 策略编码集合 */
  strategyCodeList?: string[]
  /** 工艺材质信息集合 */
  formulaRelList?: CraftOrMateFormulaRel[]
}

/** 抽象策略分类 */
export interface PriceAbstractStrategyCategory {
  /**
   * 策略分类编码
   * @pattern ^SC-[a-zA-Z0-9-]+
   */
  strategyCateCode: string
  /**
   * 策略分类父编码
   * @pattern ^SC-[a-zA-Z0-9-]+
   */
  parentCateCode?: string
  /** 分类名称 */
  cateName: string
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

/** 策略组分类 */
export interface PriceAbstractStrategyOrgCategory {
  /**
   * 策略组分类编码
   * @pattern ^OC-[a-zA-Z0-9-]+
   */
  strategyGroupCateCode: string
  /**
   * 策略组分类父编码
   * @pattern ^OC-[a-zA-Z0-9-]+
   */
  parentCateCode?: string
  /** 分类名称 */
  cateName: string
  /**
   * 排序
   * @format int32
   * @max 128
   */
  sortNo?: number
  /**
   * 软删除
   * @format int32
   */
  isDel?: number
}
