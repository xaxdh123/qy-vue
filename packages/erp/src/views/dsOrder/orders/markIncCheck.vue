<template>
  <el-dialog
    :model-value="props.open"
    top="50px"
    width="960px"
    title="提交生产"
    destroy-on-close
    draggable
    @opened="init"
    @closed="emit('close')"
  >
    <el-form label-position="top" size="small">
      <div class="flex flex-wrap">
        <form-items class="mr-2" @keydown.enter="handleQuery()" />
      </div>
    </el-form>

    <!-- <div class="col-span-2"> -->
    <div class="flex items-center">
      <span>选择标记: </span>
      <el-select
        v-model="flag"
        class="ml-4"
        placeholder="请选择标记"
        label="生产标记"
      >
        <el-option
          v-for="item in flags"
          :key="item.globalKey"
          :label="item.globalValue"
          :value="item.globalKey"
        />
      </el-select>
    </div>
    <qy-table
      ref="tableRef"
      class="mt-2"
      v-loading="loading"
      :data="list"
      border
      height="100%"
      tooltip-effect="dark"
      row-key="produceFlowId"
      :row-class-name="tableRowClassName"
      @selection-change="handleSelectionChange"
    >
      <cols />
    </qy-table>
    <div class="text-center mt-2">
      <el-button type="primary" @click="submit"> 确认提交生产 </el-button>
    </div>
  </el-dialog>
</template>
<script setup lang="tsx">
import { useCol, useFormItem, useHeight } from '@qiyin/hooks'
import { Search } from '@element-plus/icons-vue'
import { FlowAPI, GlobalAPI } from '@api/index'
import { toRef } from 'vue'
import { useRequest } from 'vue-request'
import { ElMessageBox, ElMessage, ElButton } from 'element-plus'
import Pagination from '@qiyin/components/Pagination'
import to from 'await-to-js'
import { RouterLink } from 'vue-router'
import { ROUTE_NAME_ENUM } from '@/utils/qiyin/enum'
import { FLAG_TYPES, DINGDAN_STATUS } from '@/utils/d3/enum'
import { ref, reactive, toRefs } from 'vue'
import { useRouter } from 'vue-router'
type PropsType = {
  open: boolean
}

const props = withDefaults(defineProps<PropsType>(), {
  open: false
})

const emit = defineEmits(['close', 'success'])

const flag = ref('')
const flags = ref([])
const selections = ref([])

const list = ref([])
const total = ref(0)
const commentID = ref(0)
const tableRef = ref(null)
const errorOrder = ref(null)
const submitLoading = ref(false)
const successOrders = ref([])
const markDialog = ref(false)

const router = useRouter()
const { modelForm, formItems, formItem } = useFormItem([
  { label: '生产大单号', key: 'flowProduceNo', type: 'string' },
  { label: '订单编号', key: 'systemOrderNoInfo', type: 'string' },
  { label: '店铺名称', key: 'flowStoreName', type: 'string' },
  { label: '物流单号', key: 'flowLogisticsNo', type: 'string' },
  { label: '物流单号', key: 'flowLogisticsNo', type: 'string' },
  // {
  //   label: '大单状态',
  //   key: 'curStatus',
  //   disabled: true,
  //   value: '已提交'
  // },
  {
    asKey: 'query',
    size: 'default',
    render(h) {
      return (
        <div class="mt-6">
          <ElButton type="primary" onClick={() => handleQuery()}>
            查询
          </ElButton>
          {/* <ElButton onClick={() => resetQuery()}>重置</ElButton> */}
        </div>
      )
    }
  }
])

const { run, loading, data } = useRequest(FlowAPI.getProduceFlowList)
const query = reactive({
  ...toRefs(modelForm),
  page: 1,
  pageSize: 20
})

function tableRowClassName({ row }) {
  return errorOrder.value === row.flowProduceNo
    ? 'warning-row'
    : successOrders.value.includes(row.flowProduceNo)
    ? 'success-row'
    : ''
}

function handleClosed() {
  emit('close')
}

async function handleQuery(pagination?) {
  query.page = pagination?.page || query.page
  const res = await run({
    ...query,
    curStatus: 0
  })

  list.value = res.data.records
  total.value = res.data.total
}
// handleQuery()

const { cols } = useCol(
  [
    { type: 'selection', reserveSelection: true },
    {
      label: 'id',
      prop: 'produceFlowId',
      width: 80,
      render(h, { row }) {
        return (
          <div class="mt-2 space-x-1">
            <span
              onClick={() => {
                redirect({
                  name: ROUTE_NAME_ENUM.PRODUCE_ORDER_DETAIL,
                  query: { produceFlowId: row.produceFlowId }
                })
              }}
              class="text-blue-600 underline cursor-pointer"
            >
              {row.produceFlowId}
            </span>
          </div>
        )
      }
    },
    {
      label: '生产大单号',
      prop: 'flowProduceNo',
      render(h, { row }) {
        return (
          <div class="mt-2 space-x-1">
            <span
              onClick={() => {
                redirect({
                  name: ROUTE_NAME_ENUM.PRODUCE_ORDER_DETAIL,
                  query: { produceFlowId: row.produceFlowId }
                })
              }}
              class="text-blue-600 underline cursor-pointer"
            >
              {row.flowProduceNo}
            </span>
          </div>
        )
      }
    },
    {
      label: '大单状态',
      prop: 'curStatus',
      width: 100,
      render(h, { row }) {
        return row.curStatus ? '已提交' : '未完成'
      }
    },
    { label: '订单编号', prop: 'systemOrderNoInfo' },
    { label: '客户旺旺', prop: 'flowTbName' },
    { label: '店铺名称', prop: 'flowStoreName' }
  ],
  {
    width: 200,
    showOverflowTooltip: true
  }
)

function handleSelectionChange(rows) {
  selections.value = rows
}

async function submit() {
  if (flag.value === '') return ElMessage.warning('请选择标记')
  if (!selections.value.length) return ElMessage.warning('请选择大单')

  const selection = selections.value.map((val) => {
    return new Promise((resolve) => {
      FlowAPI.pushProduceFlow({
        flowProduceNo: val.flowProduceNo,
        mark: flag.value,
        produceFlowId: val.produceFlowId
      }).then((res) => resolve(res.data))
    })
  })
  const res = await Promise.all(selection)
  emit('close')
}

async function init() {
  const res = await GlobalAPI.getConfig({ num: 15 })
  flags.value = res.data
  handleQuery()
}
</script>
