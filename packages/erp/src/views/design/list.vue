<template>
  <div>
    <div v-compute>
      <qy-query-form
        label-position="top"
        size="small"
        v-model="queryForm"
        :model
        :options="{
          syncQuery: true,
          compact: true,
          id: 'DesignListQueryForm'
        }"
        :query-loading="isLoading"
        @query="getList"
        item-draggable
      >
      </qy-query-form>
      <div class="flex justify-end my-1">
        <el-button type="primary" @click="sync" :loading="syncLoading" class=""
          >拉取</el-button
        >
        <el-button
          type="warning"
          @click="batchsync"
          :loading="batchSyncLoading"
          class="ml-2"
          >批量同步</el-button
        >
        <el-button
          type="primary"
          text
          @click="batchsyncgd"
          :loading="batchSyncgcLoading"
          class="ml-2"
          >找不到我的工单?
        </el-button>
      </div>
    </div>
    <wrapper>
      <qy-table
        ref="tableRef"
        v-compute.target
        v-loading="isLoading"
        :data="list"
        border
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
</template>

<script setup name="DesignList" lang="jsx">
import { useRouter } from 'vue-router'
import {
  BoardAPI,
  DianSanAPI,
  DesignAPI,
  RequestAPI,
  GlobalAPI
} from '@api/index'
import to from 'await-to-js'
import {
  dayjs,
  ElMessage,
  ElMessageBox,
  ElDialog,
  ElButton
} from 'element-plus'
import {
  useCol,
  useHeight,
  useAfterSubmit,
  useCreateInstance
} from '@qiyin/hooks'
import { timeFormat } from '@qiyin/utils'
import { getCurrentInstance, onMounted, computed } from 'vue'
// import Deal from './component/addDeal.vue'
import Deal from '@/components/upLoadFile'
import showText from './component/showText.vue'
import useUserStore from '@/store/modules/user'
import { storeToRefs } from 'pinia'

import qyDialog from '@qiyin/components/qyDialog/index.vue'
import ElTableColumn from 'element-plus/es/components/table/src/tableColumn'
import { defineFormModel } from '@qiyin/components/qyQueryForm'

useAfterSubmit(getList)
const isLoading = ref(false)
const total = ref(0)
const list = ref()
const router = useRouter()
const syncLoading = ref(false)
const batchSyncLoading = ref(false)
const batchSyncgcLoading = ref(false)
const { wrapper, vCompute } = useHeight({})
const lists = ref([
  { label: '已完成', value: 1 },
  {
    label: '未完成',
    value: 0
  }
])
const option = ref([
  { label: '已提交', value: '已提交' },
  {
    label: '未提交',
    value: '未提交'
  }
])
const selection = ref([])
const createInstance = useCreateInstance()
const queryForm = ref({})
const model = defineFormModel(
  computed(() => {
    return [
      { label: '设计单号', key: 'produceTypesetNo', type: 'string' },
      { label: '创建人', key: 'createUser', type: 'string' },
      { label: '设计师', key: 'workerName', type: 'string' },
      { label: '文件名', key: 'title', type: 'string' },
      {
        type: 'select',
        key: 'submitStatus',
        label: '提交状态',
        value: '未提交',
        options: option.value,
        props: {
          clearable: true
        }
      },
      {
        type: 'date',
        key: 'createTime',
        label: '创建时间',
        props: {
          type: 'datetimerange'
        }
      }
    ]
  })
)

const query = reactive({
  posName: '',
  auditOpName: '',
  opThirdNick: '',
  code: '',
  flag: '',
  picUrl: '',
  manuscriptType: '',
  sputitles: '',
  orderCode: '',
  filepath: '',
  title: '',
  buyerNick: '',
  supplierName: '',
  status: '',
  workerName: '',
  workerThirdNick: '',
  createTime: '',
  lockReasonName: '',
  remark: '',
  orderRemark: '',
  fileData: '',
  updateTime: '',
  page: 1,
  pageSize: 20,
  createStartTime: '',
  createEndTime: ''
})

const user = useUserStore()
const { diansanUsername } = storeToRefs(user)

const { cols } = useCol(
  [
    {
      type: 'setup'
    },
    {
      type: 'selection'
    },
    {
      label: '设计工单编号',
      width: 140,
      prop: 'code',
      fixed: 'left'
    },
    {
      label: '文件名',
      prop: 'title',
      width: 380,
      copy: true,
      fixed: 'left'
    },

    {
      label: '文件地址',
      prop: 'filepath',
      width: 380,
      copy: true
    },
    {
      label: '工单状态',
      prop: 'status'
    },
    {
      label: '提交状态',
      prop: 'submitStatus'
    },
    {
      label: '设计师',
      prop: 'workerName'
    },
    {
      label: '业务员',
      prop: 'auditOpName'
    },
    {
      label: '工单文件',
      prop: 'fileData',
      render(h, { row }) {
        return (
          <ElButton
            size="small"
            link
            type="primary"
            onClick={() => {
              getText(row.fileData)
            }}
          >
            查看
          </ElButton>
        )
      }
    },
    {
      label: '店铺名称',
      prop: 'posName',
      width: 120
    },
    {
      label: '订单编号',
      prop: 'orderCode',
      width: 380
    },
    {
      label: '客户网名',
      prop: 'buyerNick',
      width: 380
    },
    {
      label: '供应商',
      prop: 'supplierName'
    },
    {
      label: '备注',
      prop: 'remark'
    },
    {
      label: '更新时间',
      width: 160,
      formatter: timeFormat,
      prop: 'updateTime'
    },
    {
      label: '创建时间',
      width: 160,
      formatter: timeFormat,
      prop: 'createTime'
    },
    {
      label: '操作',
      prop: 'setting',
      fixed: 'right',
      showOverflowTooltip: false,
      render(h, { row }) {
        return (
          <div>
            {row.submitStatus !== '已提交' && (
              <elButton
                size="small"
                type="success"
                onClick={() => {
                  addDeal(row)
                }}
              >
                上传
              </elButton>
            )}
          </div>
        )
      }
    }
  ],
  {
    formatter(row, col, value) {
      return value === 'null' ? '' : value
    },
    showOverflowTooltip: true,
    id: 'erpDesignList'
  }
)

function getText(row) {
  const { destroy } = createInstance(
    <showText
      open
      title="工单文件详情"
      data={row}
      onClose={() => destroy()}
      onAdd={() => {
        destroy()
      }}
    />
  )
}

function selectionChange(val) {
  selection.value = val
}

async function sync() {
  syncLoading.value = true
  const [err, res] = await to(DesignAPI.syncDsDesignOrder())
  if (!err) {
    ElMessage.success('拉取成功')
    getList()
  }
  syncLoading.value = false
}

async function batchsyncgd() {
  const [err, res] = await to(
    RequestAPI.getDesignerList({ name: diansanUsername.value })
  )
  const select = ref([])
  if (!err) {
    const { destroy } = createInstance(
      <qyDialog
        width={'80vw'}
        title="记录设计师配置"
        append-to-body={false}
        onCancel={() => destroy()}
        onConfirm={() => updateRemark()}
      >
        <elTable
          data={res.data}
          highlight-current-row
          onCurrentChange={handleCurrentChange}
        >
          <ElTableColumn label="姓名" prop="name"></ElTableColumn>
          <ElTableColumn label="类型名称" prop="cateName"></ElTableColumn>
          <ElTableColumn label="部门" prop="rootBizOrgName"></ElTableColumn>
          <ElTableColumn label="平台" prop="rootOrgName"></ElTableColumn>
          <ElTableColumn label="文件创建" prop="source.name"></ElTableColumn>
        </elTable>
      </qyDialog>
    )

    function handleCurrentChange(data) {
      select.value = [data]
    }
    async function updateRemark() {
      if (!select.value.length) return ElMessage.warning('请选择数据')
      const [e1, r1] = await to(
        GlobalAPI.saveConfig({
          category: 25,
          key: select.value[0].name,
          value: select.value[0].id
        })
      )
      if (!e1) {
        ElMessage.success('操作成功')
        destroy()
      }
    }
  }
}

async function batchsync() {
  batchSyncLoading.value = true
  const select = selection.value.map((val) => {
    return new Promise((resolve) => {
      DesignAPI.syncDsDesignByCode({
        code: val.code
      }).then((res) => resolve(res.code))
    })
  })
  const [err, res] = await to(Promise.all(select))
  if (!err) {
    ElMessage.success('批量同步成功')
    getList()
  }
  batchSyncLoading.value = false
}

function edit(data) {
  router.push({
    name: 'WhiteEdit',
    query: {
      boardId: data.boardId
    }
  })
}

function addDeal(data) {
  const { destroy } = createInstance(
    <Deal
      open
      title="上传列表"
      data={data}
      onClose={() => {
        destroy()
      }}
      onAdd={() => {
        getList()
        destroy()
      }}
    />
  )
}

async function getList() {
  isLoading.value = true
  const [err, res] = await to(
    DesignAPI.getDsDesignPage({
      ...query,
      ...queryForm.value,
      createTime: null,
      code: queryForm.value.produceTypesetNo,
      createStartTime: queryForm.value.createTime
        ? dayjs(queryForm.value.createTime?.[0]).format('YYYY-MM-DD HH:mm:ss')
        : null,
      createEndTime: queryForm.value.createTime
        ? dayjs(queryForm.value.createTime?.[1]).format('YYYY-MM-DD HH:mm:ss')
        : null
    })
  )
  if (!err) {
    list.value = res.data.records
    total.value = res.data.total
    isLoading.value = false
  }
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

<style scoped lang="scss">
.home {
  .col-item {
    margin-bottom: 20px;
  }

  .text-big {
    font-family:
      Avenir,
      Helvetica Neue,
      Arial,
      Helvetica,
      sans-serif;
    font-size: 24px;
    font-weight: 900;
  }

  ul {
    padding: 0;
    margin: 0;
  }

  font-family: 'open sans', 'Helvetica Neue', Helvetica, Arial, sans-serif;
  font-size: 13px;
  color: #676a6c;
  overflow-x: hidden;

  ul {
    list-style-type: none;
  }

  h3 {
    font-size: 22px;
    color: #2c73eb;
  }

  p {
    margin-top: 10px;
  }
}
</style>
