<template>
  <div>
    <div v-compute>
      <el-form size="small">
        <div class="flex flex-wrap space-x-4">
          <form-items @keydown.enter="handleQuery" />
          <el-button type="primary" class="w-15 ml-2" @click="handleQuery">
            查询
          </el-button>
        </div>
      </el-form>
    </div>
    <div v-compute class="flex justify-end mb-2">
      <div class="flex items-center space-x-2">
        <router-link :to="{ name: 'DSGoodsMatch' }">
          <el-button type="primary" plain> 新增 </el-button>
        </router-link>
        <el-button
          plain
          type="danger"
          :disabled="selection.length === 0"
          @click="deleteList"
        >
          批量删除
        </el-button>
      </div>
    </div>
    <wrapper>
      <qy-table
        ref="tableRef"
        v-compute.target
        v-loading="loading"
        :data="list"
        border
        height="100%"
        tooltip-effect="dark"
        row-key="produceFlowId"
        @selection-change="handleSelect"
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
      @pagination="handleQuery"
    />
  </div>
</template>

<script setup lang="jsx" name="DSGoodsList">
import { useCol, useFormItem, useHeight, useOperateMode } from '@qiyin/hooks'
import { FlowAPI, MatchAPI, RequestAPI, SdmatchAPI } from '@api/index'
import { useRequest } from 'vue-request'
import Pagination from '@qiyin/components/Pagination'
import { useRouter, useRoute, RouterLink } from 'vue-router'
import { ROUTE_NAME_ENUM } from '@/utils/qiyin/enum'
import { ElMessageBox, ElMessage } from 'element-plus'
import to from 'await-to-js'

const list = ref([])
const total = ref(0)
const tableRef = ref(null)
const loading = ref(true)

const router = useRouter()
const route = useRoute()

const query = reactive({
  page: 1,
  pageSize: 20
})
const selection = ref([])
const spus = ref([])

const { wrapper, vCompute } = useHeight()

const { modelForm, formItems, formItem } = useFormItem([
  {
    label: '匹配规则id',
    key: 'matchId',
    type: 'string'
  },
  {
    label: '货品编码',
    key: 'matchSdCode',
    type: 'string'
  },
  {
    label: '货品名称',
    key: 'matchSdName',
    type: 'string'
  }
  // {
  //   label: '匹配报价名',
  //   key: 'matchQuoteName',
  //   type: 'string'
  // },
  // {
  //   label: '匹配点三分类',
  //   key: 'matchDiansanCategory',
  //   type: 'select',
  //   props: {
  //     clearable: true
  //   },
  //   options: computed(() =>
  //     spus.value.map((i) => ({
  //       label: i.title,
  //       value: i.outerId
  //     }))
  //   )
  // }
])

const { cols } = useCol(
  [
    {
      type: 'setup'
    },
    {
      type: 'selection'
    },
    {
      label: '匹配规则id',
      prop: 'matchId'
    },
    {
      label: '货品名称',
      prop: 'matchSdName',
      render(h, { row }) {
        return (
          <RouterLink
            class="text-blue-600 underline cursor-pointer"
            to={{
              name: ROUTE_NAME_ENUM.DSGOODS_MATCH_DETAIL,
              query: {
                matchId: row.matchId
              }
            }}
          >
            {row.matchSdName}
          </RouterLink>
        )
      }
    },
    {
      label: '货品编码',
      prop: 'matchSdCode'
    },
    // {
    //   label: '匹配报价名',
    //   prop: 'matchQuoteName'
    // },
    // {
    //   label: '匹配点三分类',
    //   prop: 'matchDiansanCategory'
    // },
    // {
    //   label: '匹配长度属性编码',
    //   prop: 'matchLengthAttrCode'
    // },
    // {
    //   label: '匹配宽度属性编码',
    //   prop: 'matchWidthAttrCode'
    // },
    // {
    //   label: '匹配数量属性编码',
    //   prop: 'matchCountAttrCode'
    // },
    // {
    //   label: '匹配款数属性编码',
    //   prop: 'matchKindAttrCode'
    // },
    {
      label: '操作',
      type: 'menu',
      menus: [
        {
          permission: '[erp:DSGoods:Edit]',
          label: '编辑',
          function({ row }) {
            router.push({
              name: ROUTE_NAME_ENUM.DSGOODS_MATCH_EDIT,
              query: { matchId: row.matchId }
            })
          }
        },
        {
          permission: '[erp:DSGoods:delete]',
          label: '删除',
          function({ row }) {
            deleteGood(row)
          }
        }
      ]
    }
  ],
  {
    showOverflowTooltip: true,
    id: 'erpDSGoodsList'
  }
)

async function handleQuery(pagination) {
  loading.value = true
  query.page = pagination?.page || query.page
  const [err, res] = await to(
    SdmatchAPI.getMatchList({
      ...query,
      ...modelForm
    })
  )
  list.value = res.data.records
  total.value = res.data.total
  loading.value = false
}

function handleSelect(select) {
  selection.value = select
}

async function deleteList() {
  ElMessageBox.confirm('确定批量删除选中的货品匹配规则吗?', '批量删除', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    loading.value = true
    const res = await SdmatchAPI.delProductMatch(
      selection.value.map((i) => i.matchId)
    )
    if (res.code === 200) {
      ElMessage.success('批量删除成功')
      query.page = 1
      handleQuery()
      tableRef.value.clearSelection()
    } else ElMessage.error(res.msg)
    loading.value = false
  })
}

function deleteGood({ matchId }) {
  ElMessageBox({
    title: '删除',
    message: '确认要删除该货品匹配规则吗？',
    type: 'warning',
    showCancelButton: true,
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    beforeClose: async (action, instance, done) => {
      if (action === 'confirm') {
        instance.confirmButtonLoading = true
        instance.confirmButtonText = '删除中...'
        const [err, res] = await to(SdmatchAPI.delProductMatch([matchId]))
        if (!err) {
          ElMessage.success('删除成功')
          handleQuery()
          done()
        } else {
          ElMessage.error(res.msg)
        }
        instance.confirmButtonLoading = false
      } else {
        done()
      }
    }
  })
}

async function init() {
  await handleQuery()
  // const [spuErr, spuRes] = await to(RequestAPI.getSpus())
  // if (!spuErr) {
  //   spus.value = spuRes.data
  // }
}

init()
</script>
<style>
.el-table .warning-row {
  --el-table-tr-bg-color: var(--el-color-error-light-9);
}

.el-table .success-row {
  --el-table-tr-bg-color: var(--el-color-success-light-9);
}
</style>
