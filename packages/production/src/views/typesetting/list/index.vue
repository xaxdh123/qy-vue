<template>
  <div>
    <div v-compute>
      <el-form label-position="top" size="small">
        <div class="flex flex-wrap">
          <form-items class="mr-2" @keydown.enter="handleFilter()" />
        </div>
      </el-form>
    </div>
    <div v-compute class="flex justify-end space-x-2 mb-2">
      <el-button
        type="primary"
        @click="handleCreateTypesetting"
        v-hasPermi="['production:typesetting:append']"
        >新建大版
      </el-button>
    </div>
    <wrapper>
      <TypesettingsTable
        ref="tableRef"
        :data="orders"
        :handleQuery="handleQuery"
        v-compute.target
        v-loading="loading"
      />
      <!-- <el-table
        
        v-compute.target
        v-loading="loading"
        row-key="flowProduceNo"
        class="[&_.el-table\_\_expanded-cell]:bg-gray-100"
        :data="orders"
        
        height="100%"
        border
      >
        <cols />
      </el-table> -->
    </wrapper>
    <Pagination
      v-show="total > 0"
      v-model:page="query.page"
      v-model:limit="query.pageSize"
      v-compute
      :total="total"
      @pagination="handleQuery"
    />
  </div>
</template>
<script setup lang="jsx" name="TypeSettings">
import {
  useAfterSubmit,
  useCol,
  useFormItem,
  useHeight,
  useSyncQueryParams
} from '@qiyin/hooks'
import { useConfig } from '@/hooks'
import { getValueByPath, isEmpty, timeFormat } from '@qiyin/utils'
import {
  ElForm,
  ElButton,
  ElTable,
  ElMessage,
  ElMessageBox,
  ElPopover,
  ElImage,
  ElIcon
} from 'element-plus'
import { TypesettingNewAPI, OutgoAPI } from '@api/index'
import { useRequest } from 'vue-request'
import Pagination from '@qiyin/components/Pagination'
import { ref, reactive, getCurrentInstance, h, computed } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import to from 'await-to-js'
import { Picture as IconPicture } from '@element-plus/icons-vue'
import TypesettingsTable from '@/components/TypesettingsTable'

import SelectStaffByRole from '@qiyin/components/SelectStaffByRole/index.vue'
const router = useRouter()
useAfterSubmit(handleQuery)
const supplyList = ref([])
const orders = ref([])
const total = ref(0)
const tableRef = ref(null)
const applyFilter = ref(false)
const { wrapper, vCompute } = useHeight()
const CreateUser = ref([])
const { run, loading, error } = useRequest(TypesettingNewAPI.typesettingList)
const { formItems, modelForm, reset } = useFormItem(
  computed(() => {
    return [
      {
        type: 'string',
        label: '大版版号',
        key: 'flowTypesettingNo'
      },
      {
        type: 'string',
        label: '大单号',
        key: 'flowProduceNo'
      },
      {
        type: 'select',
        label: '工艺',
        key: 'craft',
        options: [
          '印刷',
          '烫金',
          '凹凸',
          '刀',
          '菲林',
          '压纹',
          '电雕',
          '其他'
        ].map((i) => {
          return {
            label: i + '版',
            value: i + '版'
          }
        }),
        props: {
          clearable: true
        }
      },
      {
        type: 'select',
        label: '外发商',
        key: 'supply',
        options: computed(() => {
          return supplyList.value.map((i) => ({
            label: i.outgoMerchantName,
            value: i.outgoMerchantName
          }))
        }),
        props: {
          clearable: true
        }
      },
      {
        type: 'string',
        label: '创建人',
        key: 'flowTypesettingNo',

        render(h, { modelForm, Component }) {
          return (
            <SelectStaffByRole v-model={CreateUser.value} onDone={() => {
              applyFilter.value = true
              handleQuery()
            }}></SelectStaffByRole>
          )
        }
      },
      {
        type: 'date',
        label: '创建时间',
        key: 'createTime',
        props: {
          type: 'datetimerange'
        },
        formatter: timeFormat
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
    ]
  }),
  { syncQuery: true }
)

const query = reactive({
  page: 1,
  pageSize: 20
})

useSyncQueryParams(query)

async function handleQuery(pagination) {
  query.page = pagination?.page || query.page
  const res = await run({
    ...query,
    ...(applyFilter.value
      ? {
          ...modelForm,
          createStartTime: modelForm.createTime?.length
            ? modelForm.createTime[0]
            : '',
          createEndTime: modelForm.createTime?.length
            ? modelForm.createTime[1]
            : '',

          userIds: CreateUser.value.length ? CreateUser.value.join(',') : ''
        }
      : {})
  })
  if (error.value) return
  if (res?.data) {
    orders.value = res.data.records
    total.value = res.data.total
  }
}

function handleCreateTypesetting() {
  const selections = tableRef.value?.getSelectionRows()
  router.push({
    name: 'AddTypesetting',
    query: {}
  })
}

function handleCreateOrder() {
  const selections = tableRef.value?.getSelectionRows()
  router.push({
    name: 'CreateArrangeOrder',
    query: {
      orders: selections.map((order) => order.flowProduceNo).join(',')
    }
  })
}

function setExpand(status) {
  for (const order of orders.value) {
    tableRef.value?.toggleRowExpansion(order, status)
  }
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

async function init() {
  const [err, res] = await to(OutgoAPI.getMerchantMainList({}))
  supplyList.value = res.data
}
// handleQuery()
init()
</script>
