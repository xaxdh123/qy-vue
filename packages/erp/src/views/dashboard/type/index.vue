<template>
  <div class="app-container home p-0 typeset-dashboard">
    <div>
      <div class="mb-4">
        <div v-compute>
          <div v-compute class="flex justify-between">
            <el-form size="small">
              <div class="flex flex-wrap">
                <form-items class="mr-6" @keydown.enter="getList()" />
                <el-button
                  type="primary"
                  class="w-15 ml-4"
                  :loading="isLoading"
                  @click="getList"
                >
                  查询
                </el-button>
              </div>
            </el-form>
            <el-button
              type="primary"
              @click="batchFinish"
              :loading="submitLoading"
              >批量完成</el-button
            >
          </div>
        </div>
        <wrapper>
          <qy-table
            ref="tableRef"
            v-compute.target
            v-loading="isLoading"
            :data="list"
            border
            height="100%"
            tooltip-effect="dark"
            row-key="produceFlowId"
            @selection-change="selectionChange"
          >
            <cols />
          </qy-table>
        </wrapper>
        <Pagination
          v-show="total > 0"
          v-model:page="query.page"
          v-model:limit="query.pageSize"
          v-compute
          :total="total"
          @pagination="getList"
        />
      </div>
    </div>
  </div>
</template>

<script setup name="TypeDashboard" lang="jsx">
import { RouterLink, useRouter } from 'vue-router'
import { BoardAPI, DianSanAPI } from '@api/index'
import addAttribute from '@/components/addUrgent'
import { MMDD } from '@qiyin/utils'
import to from 'await-to-js'
import { dayjs, ElMessage, ElMessageBox, ElDialog } from 'element-plus'
import { Search } from '@element-plus/icons-vue'
import {
  useCol,
  useFormItem,
  useHeight,
  useAfterSubmit,
  useCreateInstance
} from '@qiyin/hooks'
import { getValueByPath, isEmpty, timeFormat } from '@qiyin/utils'
import { getCurrentInstance } from 'vue'
import cutting from './component/cutting.vue'

const createInstance = useCreateInstance(getCurrentInstance())
useAfterSubmit(getList)
const isLoading = ref(false)
const total = ref(0)
const list = ref()
const router = useRouter()
const { wrapper, vCompute } = useHeight({
  defaultHeight: '136px'
})
const selection = ref([])
const submitLoading = ref(false)

const { modelForm, formItems, formItem, reset } = useFormItem(
  [
    { label: '大版号', key: 'produceTypesetNo', type: 'string' },
    { label: '文件大版名', key: 'typesetFileName', type: 'string' },
    { label: '创建人', key: 'createUser', type: 'string' },
    {
      label: '状态',
      key: 'typesetStatus',
      type: 'select',
      value: '生产中',
      options: [
        { label: '待生产', value: '待生产' },
        { label: '生产中', value: '生产中' },
        { label: '已完成', value: '已完成' }
      ]
    },
    {
      label: '工序类型',
      key: 'processType',
      type: 'select',
      value: '打样',
      options: [
        { label: '拼版', value: '拼版' },
        { label: '打样', value: '打样' }
      ]
    }
  ],
  { syncQuery: true, compact: true }
)

const query = reactive({
  page: 1,
  pageSize: 20
})

const { cols } = useCol(
  [
    {
      type: 'selection'
    },
    {
      label: '生产id',
      prop: 'produceOrderId',
      render(h, { row }) {
        return (
          <RouterLink
            class="text-primary underline"
            to={{
              name: 'TypeDetail',
              query: { produceTypesetNo: row.produceTypesetNo }
            }}
          >
            {row.produceOrderId}
          </RouterLink>
        )
      }
    },
    {
      label: '大版号',
      width: 140,
      prop: 'produceTypesetNo',
      copy: true,
      render(h, { row }) {
        return (
          <RouterLink
            class="text-primary underline"
            to={{
              name: 'TypeDetail',
              query: { produceTypesetNo: row.produceTypesetNo }
            }}
          >
            {row.produceTypesetNo}
          </RouterLink>
        )
      }
    },
    {
      label: '文件大版名',
      prop: 'typesetFileName',
      width: 280,
      copy: true
    },
    {
      label: '工序',
      prop: 'processNameList',
      width: 260
    },
    {
      label: '状态类型',
      prop: 'typesetStatus'
    },
    {
      label: '工序类型',
      prop: 'processType'
    },
    {
      label: '材质名称',
      prop: 'skuName'
    },
    {
      label: '总数量',
      width: 120,
      prop: 'totalCount'
    },
    {
      label: '创建人',
      prop: 'createUser',
      copy: true
      // type: 'profile',
      // profiles: ({ row }) => [
      //   {
      //     label: row.createUserName,
      //     value: row.createUser
      //   }
      // ]
    },
    {
      label: '创建时间',
      width: 160,
      formatter: timeFormat,
      prop: 'createTime'
    },
    {
      label: '大版缩略图',
      type: 'image',
      prop: 'orderRelList',
      image: {
        formatter(rows) {
          return rows.map((row) => row.fileUrl)
        },
        trigger: 'click'
      }
    },
    {
      label: '操作',
      type: 'menu',
      menus: [
        {
          label: '切割记录',
          function({ row }) {
            qiege(row)
          }
        }
      ],
      width: 90
    }
  ],
  {
    formatter(row, col, value) {
      return value === 'null' ? '' : value
    },
    showOverflowTooltip: true,
    id: 'typeDashboardList'
  }
)

function qiege(row) {
  const { destroy } = createInstance(
    <cutting
      open
      title="切割记录"
      type={row}
      onClose={() => destroy()}
      onAdd={() => {
        destroy()
      }}
    />
  )
}

function edit(data) {
  router.push({
    name: 'WhiteEdit',
    query: {
      boardId: data.boardId
    }
  })
}
function selectionChange(data) {
  selection.value = data
}

async function batchFinish() {
  if (!selection.value.length) return ElMessage.warning('请选择大版')
  submitLoading.value = true
  const [err, res] = await to(
    DianSanAPI.completeTypesettingStatus(
      selection.value.map((val) => val.produceTypesetNo)
    )
  )
  if (!err) {
    ElMessage.success('提交成功')
    submitLoading.value = false
  }
  getList()
}

async function getList() {
  isLoading.value = true
  const [err, res] = await to(
    DianSanAPI.getDsTypesettingPage({ ...query, ...modelForm })
  )
  if (!err) {
    list.value = res.data.records
    total.value = res.data.total
  }
  isLoading.value = false
}

async function deleteData(data) {
  const res = await BoardAPI.delErpHurryBoard({
    boardId: data.boardId
  })
  if (res.code === 200) {
    ElMessage.success('删除成功')
    getList()
  }
}

getList()
</script>
