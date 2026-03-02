<template>
  <div>
    <div v-compute>
      <el-form label-position="top" size="small">
        <div class="flex flex-wrap">
          <form-items class="mr-2" @keydown.enter="handleFilter()" />
      
        </div>
      </el-form>
    </div>
    <!-- <div v-compute class="flex justify-end space-x-2 mb-2">
      <el-button plain type="primary" @click="handleCreate"
        >新建外发单</el-button
      >
    </div> -->
    <wrapper>
      <el-table
        @current-change="(val) => (selection = val)"
        highlight-current-row
        ref="tableRef"
        v-loading="loading"
        v-compute.target
        row-key="flowProduceNo"
        class="[&_.el-table\_\_expanded-cell]:bg-gray-100"
        :data="orders"
        height="100%"
        border
      >
        <cols />
      </el-table>
    </wrapper>
    <Pagination
      v-compute
      v-show="total > 0"
      v-model:page="queryForm.page"
      v-model:limit="queryForm.pageSize"
      :total="total"
      @pagination="handleQuery"
    />
    <note
      v-if="dialogOpen"
      :open="dialogOpen"
      :data="editData"
      @close="dialogOpen = false"
      @save="handleSave"
    />
  </div>
</template>
<script setup lang="tsx" name="OutgoMerchantList">
import { useCol, useFormItem, useHeight } from '@qiyin/hooks'
import { ElMessage, ElTable, ElButton, ElMessageBox } from 'element-plus'
import { OutgoAPI } from '@api/index'
import { useRequest } from 'vue-request'
import { ref, reactive, getCurrentInstance, computed } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import dayjs from 'dayjs'
import { useClipboard } from '@vueuse/core'
import note from '../component/note.vue'
import { copy } from '@qiyin/utils'
import useFileStore from '@/store/modules/file'
import { to } from 'await-to-js'
const emit = defineEmits(['confirm', 'cancel'])
const router = useRouter()
const orders = ref([])
const tableRef = ref<InstanceType<typeof ElTable> | null>(null)
const { wrapper, vCompute } = useHeight()
const { run, loading, error } = useRequest(OutgoAPI.getOutgoOrderList)
const total = ref(0)
const selection = ref(null)
const applyFilter = ref(false)
const dialogOpen = ref(false)
const outgoMerchant = ref([])
const editData = ref(null)
defineExpose({
  getSelectionRows() {
    return selection.value
  }
})
const fileStore = useFileStore()
const queryForm = reactive({
  page: 1,
  pageSize: 20,
  code: '',
  conditions: '',
  category: [],
  type: ''
})

const { formItems, modelForm, reset } = useFormItem([
  {
    type: 'string',
    label: '外发单号',
    key: 'outgoOrderNo'
  },
  {
    type: 'string',
    label: '外发工厂',
    render(h, { modelForm }) {
        return (
          <ElSelect
            modelValue={modelForm.outgoMerchantId}
            onUpdate:modelValue={(value) => {
              modelForm.outgoMerchantId = value
            }}
            placeholder="请选择"
            class="w-full"
            clearable
            filterable
       
          >
            {outgoMerchant.value.map((i) => {
              return (
                <ElOption
                  label={i.outgoMerchantName}
                  value={i.outgoMerchantId}
                  key={i.outgoMerchantId}
                ></ElOption>
              )
            })}
          </ElSelect>
        )
      }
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

const { cols } = useCol(
  [
    {
      label: '外发单号',
      prop: 'outgoOrderNo',
      width: 170,
      render(h, { row }) {
        return (
          <RouterLink
            class="text-blue-600 underline cursor-pointer"
            to={{
              name: 'OutgoOrderDetail',
              query: { order: row.outgoOrderNo }
            }}
          >
            {row.outgoOrderNo}
          </RouterLink>
        )
      }
    },
    {
      label: '外发工厂',
      prop: 'outgoMerchantName'
    },
    {
      label: '跟单人',
      prop: 'outgoFollowUserName'
    },
    {
      label: '完成数量',
      prop: 'outgoTargetCount'
    },
    {
      label: '最新进度',
      prop: 'outgoNewestTask'
    },
    {
      label: '状态',
      prop: 'outgoStatus',
      formatter(row, c, v) {
        const mappings = {
          0: '未生产',
          1: '生产中',
          2: '已完成'
        }
        return mappings[v]
      }
    },
    {
      label: '预估费用',
      prop: 'outgoEstimateAmount',
      width: 100,
      formatter(row) {
        return row.outgoEstimateAmount / 100 + '元'
      }
    },
    {
      label: '文件列表',
      prop: 'urlsFielList',
      formatter(row, c, v) {
        return v.map((i) => i.outgoUrlFileName).join(',')
      }
    },
    {
      label: '备注',
      prop: 'outgoRecordRemark'
    },
    {
      label: '操作人',
      prop: 'outgoOperatorName'
    },
    {
      label: '操作时间',
      prop: 'outgoOperateTime',
      formatter(row, c, v) {
        return dayjs(v).format('YYYY-MM-DD HH:mm:ss')
      }
    },
    {
      label: '操作',
      showOverflowTooltip: false,
      width: 200,
      render(h, { row }) {
        const buttons = []

       

        buttons.push(
          // <RouterLink
          //   to={{
          //     name: 'OutgoMerchantOrderEdit',
          //     query: {
          //       order: row.outgoOrderNo
          //     }
          //   }}
          // >
          //   <span
          //     class="text-primary text-xs mr-2"
          //     v-hasPermi={[['production:outgoMerchant:orderEdit']]}
          //   >
          //     编辑
          //   </span>
          // </RouterLink>,
          <RouterLink
            to={{
              name: 'RecordMerchant',
              query: {
                merchantOrder: row.outgoOrderNo
              }
            }}
          >
            <span
              class="text-primary text-xs mr-2"
              v-hasPermi={[['production:outgoMerchant:orderDeal']]}
            >
              处理外发单
            </span>
          </RouterLink>,
          <span
            class="mr-2"
            onClick={() => copyUrl(row)}
            class="text-primary text-xs cursor-pointer"
            v-hasPermi={[['production:outgoMerchant:orderCopy']]}
          >
            复制链接
          </span>,
          <el-button type="danger" link size="small" onClick={()=>{
            deleteDate(row)
          }}>删除</el-button>
        )

        return <div class="space-x-1">{buttons}</div>
      }
    }
  ],
  {
    showOverflowTooltip: true
  }
)

function handleCreate() {
  router.push({
    name: 'CreateOutgoMerchantOrder'
  })
}

async function handleQuery(pagination?) {
  loading.value = true
  queryForm.page = pagination?.page || queryForm.page
  const body = {
    ...queryForm,
    ...(applyFilter.value
      ? {
          ...modelForm
        }
      : {})
  }
  const res = await run(body)
  if (error.value) return (loading.value = false)
  if (res?.data) {
    orders.value = res.data.records
    total.value = res.data.total
  }
  loading.value = false
}

function handleFilter() {
  applyFilter.value = true
  queryForm.page = 1
  handleQuery()
}

const { text, copied, isSupported } = useClipboard()

async function copyUrl({ urlsFielList }) {
  console.log(urlsFielList, 66)
  const t = []
  for (const typesetting of urlsFielList) {
    const [Region, Bucket] = typesetting?.filePath.split('/') ?? []

    const filePath = await fileStore.readFile({
      Region,
      Bucket,
      Key: typesetting.fileSrcPath
    })
    t.push(filePath)
  }
  copy(t.map((i) => i).join('\n'))
  ElMessage.success('复制成功')
}

function resetQuery() {
  reset()
  applyFilter.value = false
  queryForm.page = 1
  handleQuery()
}
const begin = async (row) => {
  ElMessageBox.confirm(
    '确定开始该外发单【' + row.outgoOrderNo + '】吗？',
    '提示',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(async () => {
    const res = await OutgoAPI.firstStart({
      outgoOrderNo: row.outgoOrderNo
    })
    if (res.code === 200) {
      ElMessage.success('外发单开始成功')
      handleQuery()
    }
  })
}
const processTask = async (row) => {
  editData.value = row
  dialogOpen.value = true
}
const handleSave = async (data) => {
  const res = await OutgoAPI.saveTaskOrderRecord(data)
  if (res.code === 200) {
    ElMessage.success(res.msg)
    dialogOpen.value = false
    handleQuery()
  }
}
const deleteDate = async (row) => {
  ElMessageBox.confirm('确认删除外发单号为' + row.outgoOrderNo + '的外发单吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    const res = await OutgoAPI.deleteOutgoOrder({outgoOrderNo:row.outgoOrderNo})
    if (res.code === 200) {
      ElMessage.success('删除成功')
      handleQuery()
    }
  })
}
async function getOutgoMerchant() {
  outgoMerchant.value =[]
  const [err, res] = await to(OutgoAPI.getMerchantMainList({merchantType:0}))
  if (!err) {
    outgoMerchant.value.push(...res.data)
  }
  const [err2, res2] = await to(OutgoAPI.getMerchantMainList({merchantType:2}))
  if (!err2) {
    outgoMerchant.value.push(...res2.data)
  }
}
getOutgoMerchant()
handleQuery()
</script>
