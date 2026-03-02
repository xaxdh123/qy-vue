<template>
  <div>
    <div v-if="queryId && !detail">
      <el-skeleton animated :rows="16" />
    </div>
    <div v-else class="space-y-8">
      <div>
        <div class="orders-title mb-6">商品信息</div>
        <Form
          ref="formRef"
          :detail="detail"
          v-if="(queryId && detail) || !queryId"
        />
        <!-- <div class="orders-title mb-6 mt-6">收件信息</div> -->
        <div v-if="detail.props">
          <div class="orders-title mb-6 mt-6">额外信息</div>
          <Extra :extraObj="detail.props" />
        </div>
        <div clas="">
          <div class="orders-title mb-6 mt-6">子订单</div>
          <div clas="m2-10 mr-20 w-[600px]">
            <qy-table
              ref="tableRef"
              :data="list"
              border
              tooltip-effect="dark"
              row-key="produceFlowId"
            >
              <cols />
            </qy-table>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="jsx" name="dsOrdersListDetail">
import { timeFormat, YYYYMMDD, amountFormatter } from '@qiyin/utils'
import { mark2, status, refundStatus } from './subConfig.js'
import to from 'await-to-js'
import { S3API } from '@api/index'
import Form from './form.vue'
import Extra from './extra.vue'
import { useBottomBar, useCol } from '@qiyin/hooks'
import { useRoute, useRouter } from 'vue-router'
const formRef = ref(null)
const detail = ref(null)
const detailRef = ref()
const list = ref([])
const route = useRoute()
const queryId = ref(route.query.id || route.query.refOid)
const submitLoading = ref(false)
// useBottomBar((h) => {
//   return h('div', {}, [
//     h(
//       ElButton,
//       {
//         type: 'primary',
//         loading: submitLoading.value,
//         onClick() {
//           //   save()
//         }
//       },
//       { default: () => '提交' }
//     )
//   ])
// })
const { cols } = useCol(
  [
    {
      label: '货品标题',
      prop: 'title'
    },
    {
      label: '平台SPU_ID',
      prop: 'refSpuId',
      width: 130
    },
    {
      label: '平台SKU_ID',
      prop: 'refSkuId',
      width: 130
    },
    {
      label: '货品规格',
      prop: 'standards'
    },
    {
      label: '售价合计',
      formatter: (r, c, v) => amountFormatter(v / 100),
      prop: 'totalSellPrice'
    },
    {
      label: '原价合计',
      formatter: (r, c, v) => amountFormatter(v / 100),
      prop: 'totalPrice'
    },
    {
      label: '原价',
      formatter: (r, c, v) => amountFormatter(v / 100),
      prop: 'price'
    },
    {
      label: '售价',
      formatter: (r, c, v) => amountFormatter(v / 100),
      prop: 'sellPrice'
    },
    {
      label: '应收',
      formatter: (r, c, v) => amountFormatter(v / 100),
      prop: 'totalFee'
    },
    {
      label: '单个商品应收',
      formatter: (r, c, v) => amountFormatter(v / 100),
      prop: 'singleFee',
      width: 120
    },
    {
      label: '数量',
      prop: 'num'
    },
    {
      label: '售后状态',
      prop: 'refundStatus',
      render(h, { row }) {
        return (
          <div>
            {
              refundStatus.reduce(function (obj, item) {
                obj[item.value] = item.label
                return obj
              }, {})[row.refundStatus]
            }
          </div>
        )
      }
    },
    {
      label: '订单状态',
      prop: 'status',
      render(h, { row }) {
        return (
          <div>
            {
              status.reduce(function (obj, item) {
                obj[item.value] = item.label
                return obj
              }, {})[row.status]
            }
          </div>
        )
      }
    },
    {
      label: '商品图片URL',
      type: 'image',
      prop: 'picUrl',
      width: 130
    },
    {
      label: '是否赠品',
      prop: 'isFreeGift',
      render(h, { row }) {
        return <div>{row.isFreeGift != 'false' ? '有' : '无'}</div>
      }
    },
    {
      label: '订单标记',
      prop: 'mark2',
      render(h, { row }) {
        return (
          <div>
            {
              mark2.reduce(function (obj, item) {
                obj[item.value] = item.label
                return obj
              }, {})[row.mark2]
            }
          </div>
        )
      }
    },
    {
      label: '子订单实付金额-目前仅支持淘宝平台',
      prop: 'payment',
      width: 250
    },
    {
      label: ' 平台服务费',
      formatter: (r, c, v) => amountFormatter(v / 100),
      prop: 'platServiceFee'
    }
  ],
  {
    showOverflowTooltip: true
  }
)
async function save() {
  let formData = detailRef.value?.modelForm
  let [err, res] = await to(S3API.addS3FlagRule(formData))
  if (!err) {
    ElMessage.success('新增成功')
  }
}
onMounted(() => {
  if (route.query.id) {
    getDetail({
      id: route.query.id
    })
  } else if (route.query.refOid) {
    getDetail({
      refOid: route.query.refOid
    })
  }
})
async function getDetail(params) {
  const { id, refOid } = params
  const method = id ? S3API.getS3OrderDetails : S3API.getS3OrderDetailsByOid
  let [err, res] = await to(method(params))
  if (!err) {
    let data = res.data
    data.props = data.props ? JSON.parse(data.props) : data.props
    detail.value = data
    list.value = res.data.itemList
  }
}
</script>

<style lang="postcss" scoped>
.orders-title {
  @apply border-blue-500 border-l-[6px] pl-2 border-solid
        border-t-0 border-b-0 border-r-0
        text-2xl;
}
</style>
