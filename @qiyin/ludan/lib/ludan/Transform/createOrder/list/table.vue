<template>
  <div>
    <div class="flex items-center justify-end">
      <el-input
        style="width: 300px"
        v-model="orderNo"
        @keydown.enter.prevent="getList"
        placeholder="请输入搜索订单号"
      >
      </el-input>
      <el-button type="primary" class="ml-1" @click="getList"
        :loading="loading"
        >搜索</el-button
      >
    </div>
    <qyTable
      highlight-current-row
      height="400px"
      @row-click="handleRowClick"
      :data="list"
    >
      <cols></cols>
    </qyTable>
    <div class="flex justify-end mt-2">
      <el-config-provider :locale="locale">
      <el-pagination
        v-model:current-page="queryData.page"
        v-model:page-size="queryData.pageSize"
        :background="background"
        :page-sizes="[10, 20, 30, 50, 100, 200]"
        :pager-count="pagerCount"
        :total="total"
        layout="'total, sizes, prev, pager, next, jumper'"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      />
    </el-config-provider>
    </div>
  </div>
</template>

<script setup lang="jsx">
import zhCn from 'element-plus/dist/locale/zh-cn.mjs'
import { ElPagination } from 'element-plus'

import { useCol } from '@lib/hooks'
import { FlowAPI } from '@lib/api'
import qyTable from '@lib/ludan/components/qyTable'
import { timeFormat } from '@lib/utils'
import { dayjs, ElInput, ElButton } from 'element-plus'
const emit = defineEmits(['select'])
const loading = ref(false)
const list = ref([])
const orderNo = ref('')
const queryData = ref({
  page: 1,
  pageSize: 20
})
const locale = ref(zhCn)
const total = ref(0)
const designTypeList = ref([
  { name: '待确认', id: '-2' },
  { name: '未财审', id: '-1' },
  { name: '未完成', id: '0' },
  { name: '已提交', id: '1' },
  { name: '生产回退', id: '2' },
  { name: '冻结', id: '3' },
  { name: '排单完成', id: '4' },
  { name: '生产中', id: '5' },
  { name: '生产完成', id: '6' }
])
const { cols, updateCol } = useCol(
  [
    {
      label: '订单编号',
      prop: 'systemOrderNoInfo',
      render(h, { row }) {
        return (
          <div>
            <span
              plain
              type="primary"
              onClick={() => {}}
              class="text-blue-600"
            >
              {row.systemOrderNoInfo}
            </span>
          </div>
        )
      }
    },
    {
      label: '生产大单号',
      width: 160,
      prop: 'flowProduceNo',
      render(h, { row }) {
        return (
          <div>
            <span
              plain
              type="primary"
              onClick={() => {}}
              class="text-blue-600"
            >
              {row.flowProduceNo}
            </span>
          </div>
        )
      }
    },
    {
      label: '报价单号',
      prop: 'quoteOrderCode',
      width: 160
    },
    {
      label: '状态',
      prop: 'curStatus',
      width: 90,
      render(h, { row }) {
        return designTypeList.value.find((val) => val.id == row.curStatus).name
      }
    },
    {
      label: '标志',
      prop: 'flowMarkListName',
      width: 120
    },
    {
      label: '预估发货时间',
      formatter: timeFormat,
      width: 170,
      prop: 'orderPlanCompleteTime'
    },
    { label: '货品名称', width: 120, prop: 'flowProductName' },
    { label: '货品编号', width: 120, prop: 'flowProductCode' },
    { label: '订单数量', width: 80, prop: 'productRealNum' },
    { label: '货品备注', width: 200, prop: 'flowProductRemark' },
    {
      label: '创建时间',
      width: 150,
      prop: 'createTime',
      render(h, { row }) {
        return dayjs(new Date(row.createTime)).format('MM-DD HH:mm:ss')
      }
    },
    { label: '客户旺旺', width: 120, prop: 'flowTbName' },
    { label: '店铺名称', width: 120, prop: 'flowStoreName' },
    { label: '点三跟单员', width: 120, prop: 'thirdUserNick' },
    { label: '实际跟单员', width: 120, prop: 'userId' },
    { label: '收货省市区', width: 120, prop: 'flowRecvAddress' },
    { label: '收件人姓名', width: 120, prop: 'flowRecvName' },
    { label: '收件人电话', width: 120, prop: 'flowRecvPhone' },
    { label: '物流信息', width: 120, prop: 'flowLogisticsInfo' },
    { label: '物流单号', width: 120, prop: 'flowLogisticsNo' },
    { label: '样品信息', prop: 'flowSampleInfo' },
    {
      label: '订单设计时间',
      width: 150,
      prop: 'orderDesignedTime',
      render(h, { row }) {
        return dayjs(new Date(row.orderDesignedTime)).format('MM-DD HH:mm:ss')
      }
    },
    { label: '货品分类', prop: 'flowProductCate' },
    { label: '货品基础信息', prop: 'productSimpleInfo' },
    { label: '货品材质信息', prop: 'productSimpleMaterial' },
    { label: '货品工艺信息', prop: 'productSimpleCraft' }
  ],
  {
    width: 200,
    showOverflowTooltip: true
  }
)
function handleSizeChange(vall) {
  queryData.value.pageSize = vall
  getList()
}
function handleCurrentChange(val) {
  queryData.value.page = val
  getList()
}
async function getList() {
  loading.value = true
  let res = await FlowAPI.getPZFlowList({
    ...queryData.value,
    systemOrderNoInfo: orderNo.value
  })
  if (res.data?.records) {
    list.value = res.data.records
    total.value = res.data.total
  }
  loading.value = false
}
function handleRowClick(val) {
  emit('select', val)
}
async function init() {
  await getList()
}
init()
</script>
