<template v-if="props.open">
  <el-dialog
    :model-value="props.open"
    width="1200px"
    title="大单列表"
    destroy-on-close
    draggable
    @opened="init"
    @closed="handleClosed"
  >
    <div>
      <div>
        <el-form label-position="top" size="small">
          <div class="flex flex-wrap">
            <form-items class="mr-2" @keydown.enter="handleFilter()" />
          </div>
        </el-form>
      </div>
      <div>
        <el-button @click="setExpand(true)">展开</el-button>
        <el-button @click="setExpand(false)">折叠</el-button>
      </div>
      <el-table
        ref="tableRef"
        v-loading="loading"
        row-key="flowProduceNo"
        class="mt-2 [&_.el-table\_\_expanded-cell]:bg-gray-100"
        :data="orders"
        height="100%"
        border
      >
        <cols />
      </el-table>
      <Pagination
        v-show="total > 0"
        v-model:page="query.page"
        v-model:limit="query.pageSize"
        :total="total"
        @pagination="handleQuery"
      />
    </div>
    <div>
      <div class="flex justify-center w-full mt-10">
        <el-button type="primary" class="w-[250px]" @click="add">
          确定
        </el-button>
      </div>
    </div>
  </el-dialog>
</template>
<script setup lang="tsx">
import { useCol, useFormItem, usePaginationSelect } from '@qiyin/hooks'
import { useConfig } from '@/hooks'
import { isEmpty, timeFormat } from '@qiyin/utils'
import {
  ElForm,
  ElButton,
  ElTable,
  ElMessage,
  ElMessageBox
} from 'element-plus'
import { ProduceAPI } from '@api/index'
import { useRequest } from 'vue-request'
import Pagination, { type PaginationEvent } from '@qiyin/components/Pagination'
import type {
  ProduceFlowOrderQo,
  ProduceFlowOrderVo
} from '@api/data-contracts'
import { ref, reactive } from 'vue'
import OrderDetail from './orderDetail.vue'
import to from 'await-to-js'
import type { CodeTemplate } from '@qiyin/types'

type PropsType = {
  open: boolean
  /**
   * 默认选中的工序编码
   */
  defaultCodes?: CodeTemplate[]
}

const props = withDefaults(defineProps<PropsType>(), {
  open: false,
  defaultCodes: () => []
})

const emit = defineEmits(['close', 'add'])

const orders = ref<ProduceFlowOrderVo[]>([])
const total = ref(0)
const tableRef = ref<InstanceType<typeof ElTable> | null>(null)
const applyFilter = ref(false)
const { run, loading, error } = useRequest(ProduceAPI.produceList)
const { mapping, configs, getConfig } = useConfig(11)
const { selection, setDefaultSelect, handleSelect, pushRow } =
  usePaginationSelect({
    tableRef,
    defaultCodes: props.defaultCodes
  })
const { formItems, modelForm, reset } = useFormItem([
  {
    type: 'string',
    label: '生产大单号',
    key: 'flowProduceNo'
  },
  {
    label: '大单来源',
    key: 'flowProduceFrom',
    type: 'select',
    options: [
      {
        label: 'ERP',
        value: 'ERP'
      },
      {
        label: '点三订单',
        value: 'DisanSan'
      },
      {
        label: '分销',
        value: 'shop'
      }
    ]
  },
  {
    label: '创建人',
    key: 'flowCreateUser',
    type: 'string'
  },
  {
    label: '订单编号',
    key: 'systemOrderNo',
    type: 'string'
  },
  {
    label: '店铺',
    key: 'flowStoreName',
    type: 'string'
  },
  {
    asKey: 'query',
    size: 'default',
    render(h) {
      return (
        <div class="mt-6">
          <ElButton type="primary" onClick={() => handleFilter()}>
            查询
          </ElButton>
          <ElButton onClick={() => resetQuery()}>重置</ElButton>
        </div>
      )
    }
  }
])
const setNullValue = (val: any) => (isEmpty(val) ? '-' : val)
const { cols } = useCol<ProduceFlowOrderVo>(
  [
    {
      type: 'selection',
      reserveSelection: true
    },
    {
      type: 'expand',
      render(h, { row }) {
        return (
          <div class="px-8 bg-gray-50">
            <OrderDetail row={row} />
          </div>
        )
      }
    },
    {
      label: '生产大单No',
      prop: 'flowProduceNo',
      width: 180
    },
    {
      label: '三方订单号',
      prop: 'systemOrderNo',
      width: 180
    },
    {
      label: '当前状态',
      prop: 'orderExtra.curStatus',
      render(h, { row }) {
        return mapping[row.orderExtra?.curStatus as string]
      }
    },
    {
      label: '最新进度',
      prop: 'orderExtra.flowLastestProgressInfo'
    },
    {
      label: '最新更新时间',
      prop: 'orderExtra.flowLastestProgressTime',
      formatter: timeFormat,
      width: 180
    },
    {
      label: '已排/部件总数',
      render(h, { row }) {
        return (
          <span>
            {setNullValue(row.orderExtra?.arrangedWidgetCount)}/
            {setNullValue(row.orderExtra?.totalWidgetNum)}
          </span>
        )
      }
    },
    {
      label: '完成/部件总数',
      render(h, { row }) {
        return (
          <span>
            {setNullValue(row.orderExtra?.completeWidgetCount)}/
            {setNullValue(row.orderExtra?.totalWidgetNum)}
          </span>
        )
      }
    },
    {
      label: '完成/任务总数',
      render(h, { row }) {
        return (
          <span>
            {setNullValue(row.orderExtra?.completeProcessCount)}/
            {setNullValue(row.orderExtra?.totalProcessNum)}
          </span>
        )
      }
    },
    {
      label: '来源',
      prop: 'flowProduceFrom'
    },
    {
      label: '店铺',
      prop: 'flowStoreName'
    },
    {
      label: '客户旺旺',
      prop: 'flowTbName'
    },
    {
      label: '跟单人员',
      prop: 'thirdUserNick'
    },
    {
      label: '收件人',
      prop: 'flowRecvName'
    },
    {
      label: '收件人电话',
      prop: 'flowRecvPhone'
    },
    {
      label: '地址',
      prop: 'markList'
    },
    {
      label: '详细地址',
      prop: 'flowRecvArea',
      width: 380
    },
    {
      label: '定稿时间',
      prop: 'orderDesignedTime',
      formatter: timeFormat,
      width: 180
    },
    {
      label: '计划完成时间',
      prop: 'orderPlanCompleteTime',
      formatter: timeFormat,
      width: 180
    }
  ],
  {
    showOverflowTooltip: true,
    width: 140,
    defaultValue: '-'
  }
)

const query = reactive<ProduceFlowOrderQo>({
  page: 1,
  pageSize: 10,
  flowProduceNo: ''
})

async function handleQuery(pagination?: PaginationEvent) {
  query.page = pagination?.page || query.page
  const res = await run({
    ...query,
    ...(applyFilter.value
      ? {
          ...modelForm
        }
      : {})
  })
  if (error.value) return
  if (res?.data) {
    orders.value = res.data.records as ProduceFlowOrderVo[]
    total.value = res.data.total as number
  }
}

async function init() {
  await setDefaultSelect()
  await handleQuery()
  await getConfig()
}

function add() {
  emit('add', tableRef.value?.getSelectionRows() || [])
}

function setExpand(status: boolean) {
  for (const order of orders.value) {
    tableRef.value?.toggleRowExpansion(order, status)
  }
}

function handleClosed() {
  selection.value = []
  emit('close')
}

function handleFilter() {
  applyFilter.value = true
  query.page = 1
  handleQuery()
}

function resetQuery() {
  reset()
  applyFilter.value = false
  query.page = 1
  handleQuery()
}
</script>
