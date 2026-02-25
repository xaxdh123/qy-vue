<template>
  <div class="w-full flex justify-center">
    <el-skeleton animated :rows="16" v-if="!detail" />
    <div class="w-full" v-else>
      <div class="header-container">
        <el-descriptions title="收款信息：" :column="4" border size="">
          <el-descriptions-item
            label="订单号"
            label-align="right"
            align="center"
          >
            {{ detail.erpSystemOrderNo }}
          </el-descriptions-item>
          <el-descriptions-item label="店铺" label-align="right" align="center">
            {{ detail.financeFlowList?.[0]?.financeFlow?.flowStoreName ?? '' }}
          </el-descriptions-item>
          <el-descriptions-item
            label="客户旺旺"
            label-align="right"
            align="center"
          >
            {{ detail.financeFlowList?.[0]?.financeFlow?.flowTbName ?? '' }}
          </el-descriptions-item>
          <el-descriptions-item label="状态" label-align="right" align="center">
            <div class="type-container">
              <el-select
                v-model="detail.curStatus"
                tag-type="danger"
                placeholder="Select"
              >
                <el-option
                  v-for="item in curStatus"
                  :key="item.id"
                  :label="item.text"
                  :value="item.id"
                />
              </el-select>
            </div>
          </el-descriptions-item>
          <el-descriptions-item
            label="创建人"
            label-align="right"
            align="center"
          >
            {{ detail.createUserName }}
          </el-descriptions-item>
          <el-descriptions-item
            label="创建时间"
            label-align="right"
            align="center"
          >
            {{ detail.createTime ? YYYYMMDD(detail.createTime) : '' }}
          </el-descriptions-item>
          <el-descriptions-item
            label="备注"
            label-align="right"
            align="center"
            span="2"
          >
            <el-input
              type="textarea"
              rows="2"
              v-model="detail.remark"
            ></el-input>
          </el-descriptions-item>
          <el-descriptions-item label="总额" label-align="right" align="center">
            {{ detail.erpOrderTotalFee }}
          </el-descriptions-item>
          <el-descriptions-item label="实收" label-align="right" align="center">
            <el-input v-model="detail.erpOrderTotalPay"></el-input>
          </el-descriptions-item>
          <el-descriptions-item label="未收" label-align="right" align="center">
            {{ detail.erpOrderNotPay ?? '0' }}
          </el-descriptions-item>
          <el-descriptions-item label="类型" label-align="right" align="center">
            <el-select
              v-model="detail.erpOrderPayType"
              placeholder="Select"
              style="width: 240px"
            >
              <el-option
                v-for="item in configs34"
                :key="item.globalKey"
                :label="item.globalValue"
                :value="item.globalKey"
              />
            </el-select>
          </el-descriptions-item>
          <el-descriptions-item
            label="其他原因"
            label-align="right"
            align="center"
          >
            <el-input v-model="detail.erpSystemOtherReason"></el-input>
          </el-descriptions-item>
          <el-descriptions-item
            label="收款凭证"
            label-align="right"
            align="left"
            span="1"
          >
            <CopyImgUpload
              size="80px"
              :multiple="false"
              :modelValue="detail.erpOrderPayImg"
              :ref="
                (el) => {
                  patImgRef = el
                }
              "
            />
          </el-descriptions-item>
          <el-descriptions-item
            label="收款账户"
            label-align="right"
            align="left"
            span="1"
            v-if="detail.financeAccount"
          >
            <el-select
              v-model="detail.financeAccount.accountId"
              remote
              filterable
              remote-show-suffix
              :remote-method="remoteMethod"
              :loading="loading"
              value-key="value"
              style="width: 240px"
            >
              <el-option
                v-for="item in options"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              />
            </el-select>
          </el-descriptions-item>
          <el-descriptions-item label="税费" label-align="right" align="center">
            <el-input v-model="detail.erpOrderPayTax"></el-input>
          </el-descriptions-item>
          <el-descriptions-item
            label="类型描述"
            label-align="right"
            align="center"
          >
            <div class="flex">
              <el-radio-group v-model="detail.erpOrderPayTypeReasonType">
                <el-radio
                  v-for="itemC in configs"
                  :label="itemC.globalKey"
                  :key="itemC.globalKey"
                  size="large"
                  >{{ itemC.globalValue }}</el-radio
                >
              </el-radio-group>
              <el-input
                v-model="detail.erpOrderPayTypeReasonText"
                type="textarea"
              ></el-input>
            </div>
          </el-descriptions-item>
          <el-descriptions-item
            label="其他金额"
            label-align="right"
            align="center"
          >
            <el-input v-model="detail.erpOrderOtherFee"></el-input>
          </el-descriptions-item>
          <el-descriptions-item
            label="加急金额"
            label-align="right"
            align="center"
          >
            <el-input v-model="detail.erpOrderRushFee"></el-input>
          </el-descriptions-item>
        </el-descriptions>
        <!-- 优化展示 -->
        <!-- <h4 class="font-bold">
          订单信息:
        </h4>
        <el-form class="ml-4">
          
        </el-form> -->
        <!-- <h4 class="font-bold">
          收款信息:
        </h4>
        <div class="ml-4">
          222
        </div>
        <h4 class="font-bold">
          金额信息:
        </h4>
        <div class="ml-4">
          222
        </div> -->
      </div>
      <div class="mt-2">
        <el-descriptions title="产品列表："></el-descriptions>
        <div class="w-full" v-if="flowList.length">
          <div v-for="(itemF, indexF) in flowList" :key="indexF">
            <div v-if="!itemF.financeFlow.flowSplice" class="pt-2 pb-2">
              <payment :data="itemF" />
              <ProductTables
                class="ml-4"
                :data="itemF"
                @emitPrice="($evnet) => getPrice($evnet, indexF)"
              />
            </div>
          </div>
          <div v-for="(itemS, indexS) in spliceTipList">
            <div v-if="itemS" class="bg-gray-100 pt-2 pb-2 rounded-[4px]">
              <div class="h-[30px] pl-2 text-[14px] font-bold">
                {{ itemS }}
              </div>
              <div v-for="(item, index) in flowList" :key="index">
                <div v-if="item.financeFlow.flowSplice == itemS">
                  <payment :data="item" v-if="item.showPay" />
                  <ProductTables
                    class="ml-4"
                    :data="item"
                    @emitPrice="($evnet) => getPrice1($evnet, index)"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="mt-2">
        <el-descriptions title="财审历史："></el-descriptions>
        <qy-table
          :data="historyList"
          border
          max-height="400px"
          tooltip-effect="dark"
        >
          <cols />
        </qy-table>
      </div>
      <div class="mt-2">
        <el-descriptions title="补差单"></el-descriptions>
        <qy-table
          :data="compensationOrderList"
          border
          max-height="400px"
          tooltip-effect="dark"
        >
          <cols />
        </qy-table>
      </div>
    </div>
  </div>
</template>

<script setup lang="jsx" name="AuditDetail">
import payment from './payment.vue'
import ProductTables from './productTables.vue'
import { uniqueId, uniq } from 'lodash-es'
import { curStatus, payList } from '../config.js'
import { onMounted, ref } from 'vue'
import { useCol, useFormItem, useReload, useRefresh } from '@qiyin/hooks'
import to from 'await-to-js'
import { timeFormat, amountFormatter, YYYYMMDD } from '@qiyin/utils'
import { FlowAPI, RequestAPI } from '@api/index'
import { useBottomBar, useConfig, afterSubmit } from '@/hooks'
import CopyImgUpload from '@qiyin/components/CopyImgUpload'
import { pakoParse } from '@qiyin/utils/string'
import { useRouter, useRoute } from 'vue-router'
const useSubmit = afterSubmit()
const quoteData = ref({})
const patImgRef = ref(null)
const props = defineProps({
  open: {
    type: Boolean,
    default: true
  }
})
const {
  mapping: mapping34,
  configs: configs34,
  getConfig: getConfig34
} = useConfig(34)
const { mapping, configs, getConfig } = useConfig(35)
const radio1 = ref('1')
const route = useRoute()
const refresh = useRefresh()
const historyList = ref([])
const compensationOrderList = ref([])
const flowList = ref([])
const spliceTipList = ref([])
const detail = ref(null)
const accountList = ref([])
const options = ref([])
const loading = ref(false)
const updateLoading = ref(false)
const FormData = ref([])

useBottomBar(
  () => {
    return (
      <div>
        <ElButton
          type="primary"
          loading={updateLoading.value}
          onClick={() => auditHandle()}
        >
          确认审核
        </ElButton>
      </div>
    )
  },
  { id: 'BoxOrderEdit' }
)
async function auditHandle() {
  let {
      curStatus,
      recordId,
      erpSystemOrderNo,
      erpSystemOrderId,
      erpOrderTotalPay,
      erpOrderPayImg,
      erpOrderPayType,
      erpOrderPayTypeReason,
      erpOrderPayTypeReasonType,
      erpOrderTotalFee,
      erpOrderOtherFee,
      erpSystemOtherReason,
      erpOrderRushFee,
      erpOrderPayTypeReasonText,
      erpOrderPayTax,
      financeAccount,
      remark
    } = detail.value,
    financeFlowList = []
  const form = {
    curStatus,
    recordId,
    erpSystemOrderNo,
    erpSystemOrderId,
    erpOrderTotalPay: erpOrderTotalPay * 100,
    erpOrderPayImg: patImgRef.value.fullPathList.join(','),
    erpOrderPayType,
    erpOrderPayTypeReason:
      (erpOrderPayTypeReasonText ?? '') +
      ',-,' +
      (erpOrderPayTypeReasonType ?? ''),
    erpOrderTotalFee: erpOrderTotalFee * 100,
    erpOrderOtherFee: erpOrderOtherFee * 100,
    erpOrderRushFee: erpOrderRushFee * 100,
    erpOrderPayTax: erpOrderPayTax * 100,
    erpSystemOtherReason,
    remark,
    financeFlowList: [],
    erpOrderPayAccount: financeAccount?.accountId ?? ''
  }
  FormData.value?.map((item) => {
    let produceFinanceProdList = []
    if (item.snapData.length) {
      item.snapData?.map((item2) => {
        item2.craft_attr_arr?.map((item3) => {
          produceFinanceProdList.push({
            mateName: '',
            mateCode: '',
            craftName: item3.name,
            craftCode: item3.code,
            costFee: item3.money * 100,
            quoteCode: item.erpFlowQuoteCode,
            costFeeDetail: item3.formulaDetail,
            prodName: item2.prod_name,
            prodCode: item2.prod_code
          })
        })
        item2.mate_attr_arr?.map((item4) => {
          produceFinanceProdList.push({
            prodName: item2.prod_name,
            prodCode: item2.prod_code,
            mateName: item4.name,
            mateCode: item4.mate_attr_code,
            craftName: '',
            craftCode: '',
            costFee: item4.money * 100,
            quoteCode: item.erpFlowQuoteCode,
            costFeeDetail: item4.formulaDetail
          })
        })
      })
    }
    // console.log('11111', item)
    let findObj = FormData.value.find(
      (itemF) =>
        itemF.financeFlow.flowSplice === item.financeFlow.flowSplice &&
        itemF.showPay
    )
    financeFlowList.push({
      relFlowId: item.relFlowId,
      recordId: item.recordId,
      erpProduceFlowNo: item.erpProduceFlowNo,

      erpFlowCostPay:
        findObj && item.financeFlow.flowSplice
          ? findObj.erpFlowCostPay * 100
          : item.erpFlowCostPay * 100,

      erpFlowExpressFee:
        findObj && item.financeFlow.flowSplice
          ? findObj.erpFlowExpressFee * 100
          : item.erpFlowExpressFee * 100,
      erpFlowQuoteCode: item.erpFlowQuoteCode,
      erpFlowPayImg: item.erpFlowPayImg,
      produceFinanceProdList
    })
  })
  form.financeFlowList = financeFlowList
  updateLoading.value = true
  const [err, res] = await to(FlowAPI.updateFinanceStatus(form))
  if (!err) {
    ElMessage.success('审核成功')
    useSubmit({ to: 'FinancialAudit' })
  }
  updateLoading.value = false
}

const { cols } = useCol(
  [
    {
      label: '订单号',
      prop: 'erpSystemOrderNo',
      copy: true
    },

    {
      label: '创建时间',
      formatter: timeFormat,
      prop: 'createTime'
    },
    {
      label: '订单总额(元)',
      width: 140,
      prop: 'erpOrderTotalFee',
      formatter: (r, c, v) => amountFormatter(v / 100)
    },
    {
      label: '实付金额(元)',
      width: 120,
      prop: 'erpOrderTotalPay',
      formatter: (r, c, v) => amountFormatter(v / 100)
    },
    {
      label: '其它费用(元)',
      width: 120,
      prop: 'erpOrderOtherFee',
      formatter: (r, c, v) => amountFormatter(v / 100)
    },
    {
      label: '加急金额(元)',
      width: 120,
      prop: 'erpOrderRushFee',
      formatter: (r, c, v) => amountFormatter(v / 100)
    },
    {
      label: '其它理由',
      width: 200,
      prop: 'erpSystemOtherReason'
    },
    {
      label: '收款凭证',
      width: 200,
      type: 'image',
      image: {
        formatter(data = []) {
          return data
        },
        size: 64,
        compressor: {
          w: 64,
          h: 64
        },
        placeholder: true
      },
      prop: 'erpOrderPayImg'
    },
    {
      //0：未确认，1：已确认未财审  5挂账中  6已结清
      label: '状态',
      width: 100,
      prop: 'curStatus',
      render: (h, { row }) => {
        return (
          <elTag
            type={
              curStatus[
                curStatus.findIndex((item) => item.id === row.curStatus)
              ].type
            }
          >
            {
              curStatus[
                curStatus.findIndex((item) => item.id === row.curStatus)
              ].text
            }
          </elTag>
        )
      }
    }
  ],
  {
    showOverflowTooltip: true
  }
)

const { compensationOrderListCols } = useCol([])
const remoteMethod = (query) => {
  if (query) {
    loading.value = true
    setTimeout(() => {
      loading.value = false
      options.value = accountList.value?.filter((item) => {
        return item?.accountName?.includes(query)
      })
    }, 200)
  } else if (!query) {
    options.value = accountList.value
  } else {
    options.value = []
  }
}
const levelNum = ref(0)
//  数据 处理
function flattenWidgetList(arr) {
  const result = []
  function flatten(items, level = 0, id, fatherObj = {}) {
    level++
    if (levelNum.value < level) levelNum.value = level
    id = id ?? uniqueId()
    items?.map((item, index) => {
      fatherObj[`${level}`] = item.prod_name
      for (let index1 = level + 1; index1 < 20; index1++) {
        if (fatherObj[index1]) delete fatherObj[index1]
      }
      let mate_attr_show = [],
        craft_attr_show = []
      item.mate_attr?.map((itemM) => {
        itemM.select_sku_list?.map((itemS) => {
          mate_attr_show.push({
            name: itemS.material_spu_name + '-' + itemS.material_sku_name,
            code: itemS.origin_material_sku_code,
            money: '',
            formulaDetail: ''
          })
        })
      })
      item.craft_attr?.map((itemM) => {
        let x = itemM.select_craft_list?.map((itemS) => {
          if (itemS.own_attr.length) {
            let attr = itemS.own_attr
              ?.map((itemO) => {
                return (itemO = itemO.attr_name + ':' + itemO.attr_value)
              })
              .join(',')
            craft_attr_show.push({
              name: itemS.effect_craft_name + '[' + attr + ']',
              code: itemS.effect_craft_code,
              money: '',
              formulaDetail: ''
            })
          } else {
            craft_attr_show.push({
              name: itemS.effect_craft_name,
              code: itemS.effect_craft_code,
              money: '',
              formulaDetail: ''
            })
          }
        })
      })
      let newItem = {
        ...item,
        level,
        id,
        ...fatherObj,
        mate_attr_arr: mate_attr_show,
        mate_attr_money: mate_attr_show
          ?.map((item) => (item = item.money))
          .join(','),
        mate_attr_code: mate_attr_show
          ?.map((item) => (item = item.code))
          .join(','),
        mate_attr_show: mate_attr_show
          ?.map((item) => (item = item.name))
          .join(','),
        craft_attr_arr: craft_attr_show,
        craft_attr_show: craft_attr_show
          ?.map((item) => (item = item.name))
          .join(',')
      }
      newItem[`${level + 1}`] = item.prod_name
      result.push(newItem)
      if (Array.isArray(item.widget_list) && item.widget_list.length) {
        flatten(item.widget_list, level, id, fatherObj)
      }
    })
  }
  flatten(arr)
  return { arr: result, number: levelNum.value }
}
function sizeList(arr) {
  const result = []
  function size(items) {
    items?.map((item, index) => {
      result.push(item)
      if (Array.isArray(item.childWidgetList) && item.childWidgetList.length) {
        size(item.childWidgetList)
      }
    })
  }
  size(arr)
  return result
}
async function init() {
  await getConfig()
  await getFinancialAccount()
  await getConfig34()
  const [err, res] = await to(
    FlowAPI.getFinanceOrderBySystemNo({
      recordId: route.query.recordId
    })
  )
  console.log('查询 数据：', res)
  if (!err) {
    res.data.erpOrderTotalPay = (res.data.erpOrderTotalPay / 100).toFixed(2)
    res.data.erpOrderNotPay = (res.data.erpOrderNotPay / 100).toFixed(2)
    res.data.erpOrderOtherFee = (res.data.erpOrderOtherFee / 100).toFixed(2)
    res.data.erpOrderRushFee = (res.data.erpOrderRushFee / 100).toFixed(2)
    res.data.erpOrderTotalFee = (res.data.erpOrderTotalFee / 100).toFixed(2)
    res.data.erpOrderPayTax = (res.data.erpOrderPayTax / 100).toFixed(2)

    res.data.erpOrderPayTypeReasonText =
      res.data.erpOrderPayTypeReason?.split(',-,')[0]
    res.data.erpOrderPayTypeReasonType =
      res.data.erpOrderPayTypeReason?.split(',-,')[1]
    res.data.financeFlowList?.map((item) => {
      item.erpFlowCostPay = (item.erpFlowCostPay / 100).toFixed(2)
      item.erpFlowExpressFee = (item.erpFlowExpressFee / 100).toFixed(2)
    })
    detail.value = res.data
    historyList.value = res.data.financeOrderList
    compensationOrderList.value = res.data.compensationOrderList
    let newTableArr = res.data.financeFlowList
    newTableArr?.map((item) => {
      let arr = item.snap?.flowProductSnap
        ? JSON.parse(item.snap.flowProductSnap)
        : []
      item.snapData = flattenWidgetList([arr]).arr
      item.snapNumber = flattenWidgetList([arr]).number
      return item
    })
    // 1. 收集所有存在的erpFlowQuoteCode（去重）
    // 1. 收集所有存在的erpFlowQuoteCode（去重）
    const quoteCodeSet = new Set()
    newTableArr.forEach(item => {
      if (item.erpFlowQuoteCode) {
        quoteCodeSet.add(item.erpFlowQuoteCode)
      }
    })
    // 2. 构建erpFlowQuoteCode到接口数据的映射
    const quoteDetailMap = {}
    for (const code of quoteCodeSet) {
      // 同步请求，如需优化可用Promise.all
      const [err, res] = await to(RequestAPI.getQuoteOrderManageDetail({
        quoteOrderCode: code
      }))
      if (!err && res.data) {
        quoteDetailMap[code] = res.data
      }
    }
    // 3. 合成数据到每一项上，修正formulaDetail的处理逻辑
    newTableArr.forEach(item => {
      if (item.erpFlowQuoteCode && quoteDetailMap[item.erpFlowQuoteCode]) {
        let allCraftList = []
        let allMaterialList = []
        const detail = quoteDetailMap[item.erpFlowQuoteCode]
        const firstResult = detail.quoteOrderManageDetail?.firstResult

        // 拉平出所有物料和工艺
        function deepCollect(items) {
          items?.widgetInfoList?.forEach(widget => {
            // 合并craftResultList和materialResultList
            if (Array.isArray(widget.craftResultList)) {
              allCraftList.push(...widget.craftResultList)
            }
            if (Array.isArray(widget.materialResultList)) {
              allMaterialList.push(...widget.materialResultList)
            }
            if (
              Array.isArray(widget.childWidgetList) &&
              widget.childWidgetList.length
            ) {
              widget.childWidgetList.forEach(child =>
                deepCollect({ widgetInfoList: [child] })
              )
            }
          })
        }
        if(firstResult && firstResult.length) {
          firstResult.forEach(widgetInfoRoot => {
            deepCollect(widgetInfoRoot)
          })
        }

        // 修正formulaDetail为数组内匹配项整体，保证引用属性正确
        if (item.snapData) {
          item.snapData.forEach(listItem => {
            // craft属性
            if (Array.isArray(listItem.craft_attr_arr)) {
              listItem.craft_attr_arr.forEach(attr => {
                const match = allCraftList.find(
                  c => c.sourceAttrCode === attr.code
                )
                if (match) {
                  attr.money = match.widgetItemPrice
                  // 保证formulaDetail实际是匹配项的formulaDetail
                  attr.formulaDetail =
                    typeof match.formulaDetail === 'object'
                      ? JSON.parse(JSON.stringify(match.formulaDetail))
                      : match.formulaDetail
                }
              })
            }
            // material属性
            if (Array.isArray(listItem.mate_attr_arr)) {
              listItem.mate_attr_arr.forEach(attr => {
                const match = allMaterialList.find(
                  m => m.sourceAttrCode === attr.code
                )
                if (match) {
                  attr.money = match.widgetItemPrice
                  // 保证formulaDetail实际是匹配项的formulaDetail
                  attr.formulaDetail =
                    typeof match.formulaDetail === 'object'
                      ? JSON.parse(JSON.stringify(match.formulaDetail))
                      : match.formulaDetail
                }
              })
            }
          })
        }
        // 组装showArr，为表格展示
        if (item.snapData) {
          item.snapData.forEach(d => {
            d.showArr = [
              ...(d.mate_attr_arr ?? []),
              ...(d.craft_attr_arr ?? [])
            ]
          })
        }
      }
    })
    console.log({newTableArr})
    // return
    flowList.value = newTableArr
    FormData.value = newTableArr
    let flowOrder = res.data
    // if(flowList.value.length) {
    //   flowList.value.sort((a, b) => {
    //     return a.flowSplice - b.flowSplice
    //   })
    let newArr = uniq(flowList.value.map((item) => item.financeFlow.flowSplice))
    console.log(newArr)
    spliceTipList.value = uniq(
      flowList.value.map((item) => item.financeFlow.flowSplice)
    )
    flowList.value.forEach((itemF) => {
      let findIndex = newArr.findIndex(
        (item) => itemF.financeFlow.flowSplice === item
      )
      console.log({ newArr }, findIndex)
      if (findIndex > -1) {
        itemF.showPay = true
        newArr.splice(findIndex, 1)
      } else {
        itemF.showPay = false
      }
    })
    // console.log('flowList.value', flowList.value)
    // console.log('spliceTipList', spliceTipList.value)
    // }
    let detailRef = flowOrder
    if (!detailRef.financeAccount) {
      detailRef.financeAccount = {
        accountId: ''
      }
    }
    // console.log({ detailRef })
    detail.value = detailRef
  }
}
function getPrice(data, index) {
  FormData.value[index] = data
}
function getPrice1(data, index) {
  console.log('组合的金额修改：', data)
  FormData.value[index] = data
}
async function getFinancialAccount() {
  let [err, res] = await to(
    FlowAPI.getFinanceAccountPage({
      pageSize: 888,
      page: 1
    })
  )
  if (!err) {
    accountList.value = res.data.records?.map((item) => {
      return {
        label: item.accountName + '+' + item.accountNo,
        value: item.accountId
      }
    })
    options.value = accountList.value
  }
}
useReload('recordId', () => {
  refresh()
})
onMounted(() => {
  init()
})
</script>
<style scoped lang="scss">
.header-container {
  ::v-deep .el-descriptions__label {
    // background: #eeeeee !important;
  }
}
</style>
