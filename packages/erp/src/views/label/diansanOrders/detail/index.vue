<template>
  <div>
    <div v-if="!orderDetail">
      <el-skeleton animated :rows="16" />
    </div>
    <div v-else class="space-y-4">
      <div>
        <div class="orders-title">点三订单详情</div>
        <div class="">
          <order-form ref="orderFormRef" :data="orderDetail" />
        </div>
      </div>
      <div>
        <qy-table border :data="orderDetail.orderProds">
          <el-table-column type="expand" fixed="left" width="38">
            <template #default="{ row }">
              <div class="pl-12">
                <qy-table :data="row.matchList" border>
                  <match-cols />
                </qy-table>
              </div>
            </template>
          </el-table-column>
          <cols />
        </qy-table>
      </div>
      <div>
        <logItem :conditions="String(orderDetail.systemOrderId)" />
      </div>
    </div>
  </div>
</template>

<script setup lang="jsx" name="LabelD3OrderDetail">
import logItem from '@/components/Log'
import orderForm from './form.vue'
import { OrderAPI } from '@api/index'
import { useRequest } from 'vue-request'
import { ElMessage } from 'element-plus'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { useCol, useReload } from '@qiyin/hooks'
import { amountFormatter } from '@qiyin/utils'
import { ROUTE_NAME_ENUM } from '@/utils/qiyin/enum'
import to from 'await-to-js'

const orderDetail = ref(null)
const orderFormRef = ref(null)
const route = useRoute()
const router = useRouter()
const { run, loading } = useRequest(
  route.query.systemOrderId
    ? OrderAPI.getOrderDetails
    : OrderAPI.getDetailsByThirdNo
)

async function init() {
  orderDetail.value = null
  const { systemOrderId, systemOrderNo } = route.query

  if (!systemOrderId && !systemOrderNo) {
    router.push({ name: 'Order' })
    ElMessage.warning('未找到订单id')
    return
  }
  if (systemOrderId) {
    const res = await run({ systemOrderId })
    orderDetail.value = res.data
  } else if (systemOrderNo) {
    const res = await run({ thirdOrderNo: systemOrderNo })
    orderDetail.value = res.data
  }
  orderDetail.value.orderProds.forEach((row) => {
    row.matchList.forEach((item) => {
      item.select = item.matchedId === row.matchId
    })
  })
}

async function updateMatchId(row) {
  const [err, res] = await to(
    OrderAPI.updateProdByMatch({
      matchedId: row.matchedId
    })
  )
  if (!err) {
    ElMessage.success('使用成功')
    init()
  }
}

const { cols } = useCol([
  {
    label: '货品id',
    prop: 'systemOrderLineId'
  },
  {
    label: '商品图片',
    prop: 'thirdLineProdImg',
    type: 'image'
  },
  {
    label: '商品编码',
    prop: 'thirdLineProdCode'
  },
  {
    label: '商品名称',
    prop: 'thirdLineProdName'
  },
  {
    label: '商品属性',
    prop: 'thirdLineProdProp',
    width: 500,
    render(h, { row }) {
      const prop = JSON.parse(row.thirdLineProdProp)
      return (
        <div class="grid grid-cols-2">
          {prop.cusProps
            ? Object.entries(prop.cusProps).map(([propName, propValue]) => {
                return (
                  <div class="flex">
                    <div class="font-bold mr-2">{propName}:</div>
                    <div class="text-red-500">
                      {Array.isArray(propValue)
                        ? propValue.join(',')
                        : propValue}
                    </div>
                  </div>
                )
              })
            : null}
        </div>
      )
    }
  },
  {
    label: 'SPU',
    prop: 'thirdLineProdSpuName'
  },
  {
    label: '数量',
    prop: 'thirdLineProdNum'
  },
  {
    label: '支付金额',
    prop: 'thirdLineProdPayed',
    formatter: (r, c, v) => amountFormatter(v / 100)
  },
  {
    label: '成本',
    prop: 'customCostAmount',
    formatter: (r, c, v) => amountFormatter(v / 100)
  }
])

const { cols: matchCols } = useCol([
{
    label: '匹配记录id',
    prop: 'matchedId',
    width: 130
  },
  {
    label: '规则id',
    prop: 'ownSystemMatchId',
    width: 110
  },
  {
    label: '规则名称',
    prop: 'ownSystemMatchName',
    width: 150,
    render(h, { row }) {
      return (
        <RouterLink
          class="text-blue-600 underline cursor-pointer"
          to={{
            name: ROUTE_NAME_ENUM.GOODS_MATCH_DETAIL,
            query: {
              matchId: row.ownSystemMatchId
            }
          }}
        >
          {row.ownSystemMatchName ?? '跳转'}
        </RouterLink>
      )
    }
  },

  {
    label: '报价金额',
    prop: 'quotePrice',
    width: 130,
    formatter(r, c, v) {
      return amountFormatter(v / 100)
    }
  },
  {
    label: '报价结果',
    prop: 'ownSystemQuoteResponse',
    render(h, { row }) {
      let res
      try {
        res = JSON.parse(row.ownSystemQuoteResponse)
      } catch (err) {
        res = row.ownSystemQuoteResponse
      }
      if (typeof res === 'object') {
        return (
          <el-descriptions column={2} border>
            <el-descriptions-item>
              {{
                label() {
                  return (
                    <div class="flex items-center space-x-1">
                      <span
                        class="icon-[material-symbols--code-blocks-outline-rounded]"
                        role="img"
                        aria-hidden="true"
                      ></span>
                      <span>返回编码</span>
                    </div>
                  )
                },
                default() {
                  return res.code
                }
              }}
            </el-descriptions-item>
            <el-descriptions-item>
              {{
                label() {
                  return (
                    <div class="flex items-center space-x-1">
                      <span
                        class="icon-[mdi--message-reply-text-outline]"
                        role="img"
                        aria-hidden="true"
                      ></span>
                      <span>返回信息</span>
                    </div>
                  )
                },
                default() {
                  return res.msg
                }
              }}
            </el-descriptions-item>
            <el-descriptions-item>
              {{
                label() {
                  return (
                    <div class="flex items-center space-x-1">
                      <span
                        class="icon-[material-symbols--dataset-outline]"
                        role="img"
                        aria-hidden="true"
                      ></span>
                      <span>返回结果</span>
                    </div>
                  )
                },
                default() {
                  if (!res.data) return ''
                  return Object.entries(res.data).map(([key, value]) => {
                    return <div>{`${key}:${value.priceDetail}`}</div>
                  })
                }
              }}
            </el-descriptions-item>
          </el-descriptions>
        )
      } else {
        return <span>{res}</span>
      }
    }
  },
  {
    label: '是否选中',
    width: 100,
    render(h, { row }) {
      return (
        <span class={row.select ? 'text-green-600' : ''}>
          {row.select ? (
            '当前使用'
          ) : (
            <el-button
              type="primary"
              size="small"
              onClick={() => updateMatchId(row)}
            >
              使用
            </el-button>
          )}
        </span>
      )
    }
  }
])

init()
useReload('systemOrderId', init)
</script>
<style lang="postcss">
.orders-title {
  @apply border-blue-500 border-l-[6px] pl-2 border-solid
    border-t-0 border-b-0 border-r-0
    text-2xl;
}
</style>
