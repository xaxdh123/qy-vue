<template v-if="props.open">
  <qy-dialog
    :model-value="props.open"
    width="85vw"
    top="20px"
    title="大单列表"
    destroy-on-close
    draggable
    @opened="init"
    @confirm="add"
    @cancel="handleClosed"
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
      <div>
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
      </div>

      <Pagination
        v-show="total > 0"
        v-model:page="query.page"
        v-model:limit="query.pageSize"
        :total="total"
        @pagination="handleQuery"
      />
    </div>
  </qy-dialog>
</template>
<script setup lang="tsx">
import { useCol, useFormItem, usePaginationSelect } from '@qiyin/hooks'
import { useConfig } from '@/hooks'
import { isEmpty, timeFormat ,getSystem} from '@qiyin/utils'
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
import { ref, reactive, computed } from 'vue'
import OrderDetail from './orderDetail.vue'
import to from 'await-to-js'
import type { CodeTemplate } from '@qiyin/types'
import qyDialog from '@qiyin/components/qyDialog'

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
    label: '大版号',
    key: 'typesettingNo'
  },
  {
    type: 'string',
    label: '生产大单号',
    key: 'flowProduceNo'
  },
  {
    label: '订单编号',
    key: 'systemOrderNo',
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
const { cols } = useCol(
  [
    {
      type: 'selection',
      reserveSelection: true
    },
    {
      type: 'expand',
      render(h, { row }) {
        return (
          <div class="px-4 bg-gray-50">
            <OrderDetail row={row} />
          </div>
        )
      }
    },
    {
      label: '生产大单号',
      prop: 'flowProduceNo',
      width: 140,
      render(h, { row }) {
        return (
          <div>
            <router-link
              to={{
                name: 'OrderDetail',
                query: { flowProduceNo: row.flowProduceNo }
              }}
              class="text-blue-600 underline cursor-pointer"
            >
              {row.flowProduceNo}
            </router-link>
          </div>
        )
      }
    },
    {
      label: '三方订单号',
      prop: 'systemOrderNo',
      width: 180,
      render(h, { row }) {
        return (
          <div
            class="text-blue-600 underline cursor-pointer"
            onClick={() => {
              open(
                `${getSystem('erp')}box/dSDetail?systemOrderNo=${row.systemOrderNo}`
              )
            }}
          >
            {row.systemOrderNo}
          </div>
        )
      }
    },
    {
      label: '创建时间',
      prop: 'createTime',
      formatter: timeFormat,
      width: 180
    },
    {
      label: '当前状态',
      width: 100,
      prop: 'orderExtra.statusName'
    },
    {
      label: '最新进度',
      width: 200,
      render(h, { row }) {
        return (
          <ElButton link type="primary" onClick={() => {}}>
            {row.orderExtra.flowLastestProgressInfo
              ? row.orderExtra.flowLastestProgressInfo
              : '未开始'}
          </ElButton>
        )
      }
    },
    {
      label: '最新更新时间',
      prop: 'orderExtra.flowLastestProgressTime',
      formatter: timeFormat,
      width: 180
    },
    {
      label: '排件进度',
      align: 'center',
      width: 80,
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
      label: '部件进度',
      align: 'center',
      width: 80,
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
      label: '任务进度',
      width: 80,
      align: 'center',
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
      label: '计划完成时间',
      prop: 'orderPlanCompleteTime',
      formatter: timeFormat,
      width: 180
    },
    {
      label: '标志',
      width: 200,
      prop: 'orderExtra.markName'
    },
    {
      label: '来源',
      width: 80,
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
      prop: 'flowRecvAddress'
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
