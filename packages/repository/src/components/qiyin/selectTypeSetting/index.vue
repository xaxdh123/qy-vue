<template>
  <el-dialog
    :model-value="props.open"
    width="1200px"
    top="10px"
    title="大单列表"
    destroy-on-close
    draggable
    @opened="handleQuery"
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
      <el-table
        ref="tableRef"
        v-loading="loading"
        row-key="flowProduceNo"
        class="mt-2 [&_.el-table\_\_expanded-cell]:bg-gray-100"
        :data="orders"
        highlight-current-row
        @current-change="handleCurrentChange"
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
      <div>
        <div class="flex justify-center w-full mt-10">
          <el-button type="primary" class="w-[250px]" @click="add">
            确定
          </el-button>
        </div>
      </div>
    </div>
  </el-dialog>
</template>
<script setup lang="tsx">
import { useCol, useFormItem } from '@qiyin/hooks'
import { ElForm, ElButton, ElTable } from 'element-plus'
import { TypesettingAPI } from '@api/index'
import { useRequest } from 'vue-request'
import { timeFormat } from '@qiyin/utils'
import Pagination, { type PaginationEvent } from '@qiyin/components/Pagination'
import type {
  ProduceArrangeTypesettingQo,
  PageProduceArrangeTypesetting
} from '@api/data-contracts'
import { ref, reactive } from 'vue'
import to from 'await-to-js'

type PropsType = {
  open: boolean
}

const props = withDefaults(defineProps<PropsType>(), {
  open: false
})

const emit = defineEmits(['close', 'add'])
const orders = ref<PageProduceArrangeTypesetting[]>([])
const total = ref(0)
const tableRef = ref<InstanceType<typeof ElTable> | null>(null)
  const currentRow = ref()
const applyFilter = ref(false)
const { run, loading, error } = useRequest(TypesettingAPI.typesettingList)
const { formItems, modelForm, reset } = useFormItem([
  {
    type: 'string',
    label: '大版No',
    key: 'flowTypesettingNo'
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

const { cols } = useCol<PageProduceArrangeTypesetting>([
  {
    label: '大版No',
    prop: 'flowTypesettingNo',
    width: 180
  },
  {
    label: '大版保存路径',
    prop: 'typesettingFilePath',
    width: 180
  },
  {
    label: '缩略图',
    prop: 'typesettingTinyImage',
    type: 'image'
  },
  {
    label: '仓储信息',
    prop: 'typesettingRepoInfo'
  },
  {
    label: '设计图列表',
    prop: 'typesettingDesginList'
  },
  {
    label: '创建时间',
    prop: 'creatTime',
    formatter: timeFormat
  }
])

const query = reactive<ProduceArrangeTypesettingQo>({
  page: 1,
  pageSize: 20,
  flowTypesettingNo: ''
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
    orders.value = res.data.records as PageProduceArrangeTypesetting[]
    total.value = res.data.total as number
  }
}

function handleFilter() {
  applyFilter.value = true
  query.page = 1
  handleQuery()
}

function handleClosed() {
  // selection.value = []
  emit('close')
}

function resetQuery() {
  reset()
  applyFilter.value = false
  query.page = 1
  handleQuery()
}

const handleCurrentChange = (val) => {
  currentRow.value = [val]
}

function add() {
  emit('add', currentRow.value)
}

handleQuery()
</script>
