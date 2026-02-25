import type {
  CrystalMarkReportQo,
  ErpCrystalMarkReport,
  ErpDiansanCraft,
  ErpDiansanCraftQo,
  ErpDiansanCraftVo,
  ErpDiansanProcessQo,
  ErpDiansanProcessVo,
  ErpDiansanSku,
  ErpDiansanSkuQo,
  ErpDiansanSkuVo,
  ErpDiansanTypesetHurry,
  ErpDiansanTypesetOrder,
  ErpDiansanTypesetOrderRel,
  ErpDiansanTypesettingQo,
  ErpDiansanTypesettingVo,
  ErpSystemOrderProd,
  JsonNode,
  RErpDiansanCraftVo,
  RErpDiansanSkuVo,
  RListErpDiansanCraft,
  RListErpDiansanProcess,
  RListErpDiansanSku,
  RListErpProductMatchSku,
  RListHashMapStringString,
  RObject,
  RPageErpCrystalMarkReport,
  RPageErpDiansanCraftVo,
  RPageErpDiansanProcessVo,
  RPageErpDiansanSkuVo,
  RPageErpDiansanTypesettingVo
} from './data-contracts'
import request from './http-client'

class DianSanAPI {
  /**
   * No description
   *
   * @tags 点三
   * @name UpdateStatusByOrder
   * @summary gen
   * @request POST:/dianSan/updateStatusByOrder
   */
  updateStatusByOrder = (data: string[], configs = {}) =>
    request<RObject, any>({
      url: `/dianSan/updateStatusByOrder`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 点三
   * @name UpdateHurryRemark
   * @summary 修改Hurry备注
   * @request POST:/dianSan/updateHurryRemark
   */
  updateHurryRemark = (data: ErpDiansanTypesetHurry, configs = {}) =>
    request<RObject, any>({
      url: `/dianSan/updateHurryRemark`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 点三
   * @name UpdateHurryColor
   * @summary 修改Hurry颜色
   * @request POST:/dianSan/updateHurryColor
   */
  updateHurryColor = (data: ErpDiansanTypesetHurry, configs = {}) =>
    request<RObject, any>({
      url: `/dianSan/updateHurryColor`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 点三
   * @name UpdateDsTypesetting
   * @summary 修改点三大版
   * @request POST:/dianSan/updateDsTypesetting
   */
  updateDsTypesetting = (data: ErpDiansanTypesettingVo, configs = {}) =>
    request<RObject, any>({
      url: `/dianSan/updateDsTypesetting`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 点三
   * @name UpdateDsSku
   * @summary 修改点三sku
   * @request POST:/dianSan/updateDsSku
   */
  updateDsSku = (data: ErpDiansanSkuVo, configs = {}) =>
    request<RObject, any>({
      url: `/dianSan/updateDsSku`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 点三
   * @name UpdateDsProcess
   * @summary 修改点三工序
   * @request POST:/dianSan/updateDsProcess
   */
  updateDsProcess = (data: ErpDiansanProcessVo, configs = {}) =>
    request<RObject, any>({
      url: `/dianSan/updateDsProcess`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 点三
   * @name UpdateDsCraft
   * @summary 修改点三工艺
   * @request POST:/dianSan/updateDsCraft
   */
  updateDsCraft = (data: ErpDiansanCraftVo, configs = {}) =>
    request<RObject, any>({
      url: `/dianSan/updateDsCraft`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 点三
   * @name UpdateCrystalMarkReport
   * @summary 修改水晶标报价
   * @request POST:/dianSan/updateCrystalMarkReport
   */
  updateCrystalMarkReport = (data: ErpCrystalMarkReport, configs = {}) =>
    request<RObject, any>({
      url: `/dianSan/updateCrystalMarkReport`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 点三
   * @name SetSkuMark
   * @summary sku打标志
   * @request POST:/dianSan/setSkuMark
   */
  setSkuMark = (data: ErpDiansanSku, configs = {}) =>
    request<RObject, any>({
      url: `/dianSan/setSkuMark`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 点三
   * @name SetSkuMarkBatch
   * @summary sku打标志
   * @request POST:/dianSan/setSkuMarkBatch
   */
  setSkuMarkBatch = (data: ErpDiansanSku[], configs = {}) =>
    request<RObject, any>({
      url: `/dianSan/setSkuMarkBatch`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 点三
   * @name SaveErpDiansanTypesetting
   * @request POST:/dianSan/saveErpDiansanTypesetting
   */
  saveErpDiansanTypesetting = (data: JsonNode, configs = {}) =>
    request<RObject, any>({
      url: `/dianSan/saveErpDiansanTypesetting`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 点三
   * @name SaveCrystalMarkReport
   * @summary 保存水晶标报价
   * @request POST:/dianSan/saveCrystalMarkReport
   */
  saveCrystalMarkReport = (data: ErpCrystalMarkReport, configs = {}) =>
    request<RObject, any>({
      url: `/dianSan/saveCrystalMarkReport`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 点三
   * @name GetTypesettingRelByWwNo
   * @summary 获取店铺未完成大版(传OrderFileName)
   * @request POST:/dianSan/getTypesettingRelByWwNo
   */
  getTypesettingRelByWwNo = (data: ErpDiansanTypesetOrderRel, configs = {}) =>
    request<RObject, any>({
      url: `/dianSan/getTypesettingRelByWwNo`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 点三
   * @name GetTypesettingCompleted
   * @summary 获取30天店铺已完成大版
   * @request POST:/dianSan/getTypesettingCompleted
   */
  getTypesettingCompleted = (data: ErpDiansanTypesettingQo, configs = {}) =>
    request<RObject, any>({
      url: `/dianSan/getTypesettingCompleted`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 点三
   * @name GetTypesettingByStore
   * @summary 获取店铺未完成大版
   * @request POST:/dianSan/getTypesettingByStore
   */
  getTypesettingByStore = (data: ErpDiansanTypesettingQo, configs = {}) =>
    request<RObject, any>({
      url: `/dianSan/getTypesettingByStore`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 点三
   * @name GetTypesettingBySevenDay
   * @summary 获取7日内店铺大版
   * @request POST:/dianSan/getTypesettingBySevenDay
   */
  getTypesettingBySevenDay = (data: ErpDiansanTypesettingQo, configs = {}) =>
    request<RObject, any>({
      url: `/dianSan/getTypesettingBySevenDay`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 点三
   * @name GetTypesetDetails
   * @summary 获取点三大版根据大版号
   * @request POST:/dianSan/getTypesetDetails
   */
  getTypesetDetails = (data: ErpDiansanTypesetOrder, configs = {}) =>
    request<RObject, any>({
      url: `/dianSan/getTypesetDetails`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 点三
   * @name GetTypesetByProd
   * @summary 获取点三大版根据货品id
   * @request POST:/dianSan/getTypesetByProd
   */
  getTypesetByProd = (data: ErpSystemOrderProd, configs = {}) =>
    request<RObject, any>({
      url: `/dianSan/getTypesetByProd`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 点三
   * @name GetDsTypesettingPage
   * @summary 获取点三大版分页列表
   * @request POST:/dianSan/getDsTypesettingPage
   */
  getDsTypesettingPage = (data: ErpDiansanTypesettingQo, configs = {}) =>
    request<RPageErpDiansanTypesettingVo, any>({
      url: `/dianSan/getDsTypesettingPage`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 点三
   * @name GetDsSkuPage
   * @summary 获取点三sku分页列表
   * @request POST:/dianSan/getDsSkuPage
   */
  getDsSkuPage = (data: ErpDiansanSkuQo, configs = {}) =>
    request<RPageErpDiansanSkuVo, any>({
      url: `/dianSan/getDsSkuPage`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 点三
   * @name GetDsSkuList
   * @summary 获取点三sku列表
   * @request POST:/dianSan/getDsSkuList
   */
  getDsSkuList = (data: ErpDiansanSkuQo, configs = {}) =>
    request<RListErpDiansanSku, any>({
      url: `/dianSan/getDsSkuList`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 点三
   * @name GetDsSkuDetails
   * @summary 获取点三sku详情
   * @request POST:/dianSan/getDsSkuDetails
   */
  getDsSkuDetails = (data: ErpDiansanSku, configs = {}) =>
    request<RErpDiansanSkuVo, any>({
      url: `/dianSan/getDsSkuDetails`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 点三
   * @name GetDsProcessPage
   * @summary 获取点三工序分页列表
   * @request POST:/dianSan/getDsProcessPage
   */
  getDsProcessPage = (data: ErpDiansanProcessQo, configs = {}) =>
    request<RPageErpDiansanProcessVo, any>({
      url: `/dianSan/getDsProcessPage`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 点三
   * @name GetDsProcessList
   * @summary 获取点三工序列表
   * @request POST:/dianSan/getDsProcessList
   */
  getDsProcessList = (data: ErpDiansanProcessQo, configs = {}) =>
    request<RListErpDiansanProcess, any>({
      url: `/dianSan/getDsProcessList`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 点三
   * @name GetDsCraftPage
   * @summary 获取点三工艺分页列表
   * @request POST:/dianSan/getDsCraftPage
   */
  getDsCraftPage = (data: ErpDiansanCraftQo, configs = {}) =>
    request<RPageErpDiansanCraftVo, any>({
      url: `/dianSan/getDsCraftPage`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 点三
   * @name GetDsCraftList
   * @summary 获取点三工艺列表
   * @request POST:/dianSan/getDsCraftList
   */
  getDsCraftList = (data: ErpDiansanCraftQo, configs = {}) =>
    request<RListErpDiansanCraft, any>({
      url: `/dianSan/getDsCraftList`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 点三
   * @name GetDsCraftDetails
   * @summary 获取点三工艺详情
   * @request POST:/dianSan/getDsCraftDetails
   */
  getDsCraftDetails = (data: ErpDiansanCraft, configs = {}) =>
    request<RErpDiansanCraftVo, any>({
      url: `/dianSan/getDsCraftDetails`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 点三
   * @name GetCrystalMarkReportPage
   * @summary 获取水晶标报价列表
   * @request POST:/dianSan/getCrystalMarkReportPage
   */
  getCrystalMarkReportPage = (data: CrystalMarkReportQo, configs = {}) =>
    request<RPageErpCrystalMarkReport, any>({
      url: `/dianSan/getCrystalMarkReportPage`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 点三
   * @name DsSkuExport
   * @summary 点三sku导出
   * @request POST:/dianSan/dsSkuExport
   */
  dsSkuExport = (data: ErpDiansanSkuQo, configs = {}) =>
    request<void, any>({
      url: `/dianSan/dsSkuExport`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 点三
   * @name DsSkuCostImport
   * @summary 点三sku导入
   * @request POST:/dianSan/dsSkuCostImport
   */
  dsSkuCostImport = (
    data: {
      /** @format binary */
      file?: File
    },
    configs = {}
  ) =>
    request<RObject, any>({
      url: `/dianSan/dsSkuCostImport`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 点三
   * @name DelTypesetHurry
   * @summary 删除未完成大版
   * @request POST:/dianSan/delTypesetHurry
   */
  delTypesetHurry = (data: ErpDiansanTypesetHurry, configs = {}) =>
    request<RObject, any>({
      url: `/dianSan/delTypesetHurry`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 点三
   * @name DelCrystalMarkReport
   * @summary 删除水晶标报价
   * @request POST:/dianSan/delCrystalMarkReport
   */
  delCrystalMarkReport = (data: string[], configs = {}) =>
    request<RObject, any>({
      url: `/dianSan/delCrystalMarkReport`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 点三
   * @name CompleteTypesettingStatus
   * @summary 完成大版
   * @request POST:/dianSan/completeTypesettingStatus
   */
  completeTypesettingStatus = (data: string[], configs = {}) =>
    request<RObject, any>({
      url: `/dianSan/completeTypesettingStatus`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 点三
   * @name CompleteDsTypesetOrder
   * @summary 完成点三大版订单
   * @request POST:/dianSan/completeDSTypesetOrder
   */
  completeDsTypesetOrder = (data: number[], configs = {}) =>
    request<RObject, any>({
      url: `/dianSan/completeDSTypesetOrder`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 点三
   * @name AddTypesetHurry
   * @summary 新增大版根据大版NO
   * @request POST:/dianSan/addTypesetHurry
   */
  addTypesetHurry = (data: ErpDiansanTypesetHurry, configs = {}) =>
    request<RObject, any>({
      url: `/dianSan/addTypesetHurry`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 点三
   * @name AddDsProcess
   * @summary 新增点三工序
   * @request POST:/dianSan/addDsProcess
   */
  addDsProcess = (data: ErpDiansanProcessVo, configs = {}) =>
    request<RObject, any>({
      url: `/dianSan/addDsProcess`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 点三
   * @name SyncTypesetHurry
   * @summary 同步已完成大版
   * @request GET:/dianSan/syncTypesetHurry
   */
  syncTypesetHurry = (configs = {}) =>
    request<RObject, any>({
      url: `/dianSan/syncTypesetHurry`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags 点三
   * @name SaveErpDiansanSpu
   * @summary 拉取点三sku
   * @request GET:/dianSan/saveErpDiansanSpu
   */
  saveErpDiansanSpu = (configs = {}) =>
    request<void, any>({
      url: `/dianSan/saveErpDiansanSpu`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags 点三
   * @name SaveErpDiansanProcess
   * @summary 拉取点三工序
   * @request GET:/dianSan/saveErpDiansanProcess
   */
  saveErpDiansanProcess = (configs = {}) =>
    request<void, any>({
      url: `/dianSan/saveErpDiansanProcess`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags 点三
   * @name SaveErpDiansanCraft
   * @summary 拉取点三工艺
   * @request GET:/dianSan/saveErpDiansanCraft
   */
  saveErpDiansanCraft = (configs = {}) =>
    request<void, any>({
      url: `/dianSan/saveErpDiansanCraft`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags 点三
   * @name GetUnCompletedTypeset
   * @summary 获取未完成大版
   * @request GET:/dianSan/getUnCompletedTypeset
   */
  getUnCompletedTypeset = (
    query: {
      name: string
    },
    configs = {}
  ) =>
    request<RObject, any>({
      url: `/dianSan/getUnCompletedTypeset`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags 点三
   * @name GetOrderByFileName
   * @summary 获取点三订单根据文件名
   * @request GET:/dianSan/getOrderByFileName
   */
  getOrderByFileName = (
    query: {
      fileName: string
    },
    configs = {}
  ) =>
    request<RObject, any>({
      url: `/dianSan/getOrderByFileName`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags 点三
   * @name GetInventorySku
   * @request GET:/dianSan/getInventorySku
   */
  getInventorySku = (configs = {}) =>
    request<void, any>({
      url: `/dianSan/getInventorySku`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags 点三
   * @name GetDsSpuList
   * @summary 获取点三spu列表
   * @request GET:/dianSan/getDsSpuList
   */
  getDsSpuList = (configs = {}) =>
    request<RListHashMapStringString, any>({
      url: `/dianSan/getDsSpuList`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags 点三
   * @name GetCompletedTypeset
   * @summary 获取已完成大版
   * @request GET:/dianSan/getCompletedTypeset
   */
  getCompletedTypeset = (configs = {}) =>
    request<RObject, any>({
      url: `/dianSan/getCompletedTypeset`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags 点三
   * @name GetAllSkuList
   * @summary 获取点三sku列表(登录放行)
   * @request GET:/dianSan/getAllSkuList
   */
  getAllSkuList = (configs = {}) =>
    request<RListErpProductMatchSku, any>({
      url: `/dianSan/getAllSkuList`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags 点三
   * @name DsSkuImportTemplate
   * @summary 点三sku导入模板
   * @request GET:/dianSan/dsSkuImportTemplate
   */
  dsSkuImportTemplate = (configs = {}) =>
    request<RObject, any>({
      url: `/dianSan/dsSkuImportTemplate`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags 点三
   * @name DsSkuCostImportTemplate
   * @summary 点三skuCost导入模板
   * @request GET:/dianSan/dsSkuCostImportTemplate
   */
  dsSkuCostImportTemplate = (configs = {}) =>
    request<RObject, any>({
      url: `/dianSan/dsSkuCostImportTemplate`,
      method: 'GET',
      ...configs
    })
}

export default new DianSanAPI()
