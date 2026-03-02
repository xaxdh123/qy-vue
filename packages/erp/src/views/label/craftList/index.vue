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
        <router-link :to="{ name: 'LabelGoodsMatch' }">
          <el-button type="primary" plain> 新增 </el-button>
        </router-link>
        <el-button type="primary" @click="sync" :loading="syncLoading"
          >同步</el-button
        >

        <el-button
          type="danger"
          plain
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
        row-key="craftId"
        @selection-change="handleSelect"
      >
        <cols />
        <el-table-column label="操作" :width="100">
          <template #default="{ row }">
            <div>
              <el-popconfirm
                v-if="row.updateRow"
                title="确认修改吗?"
                @confirm="handleUpdate(row)"
              >
                <template #reference>
                  <el-button link type="success" size="small"> 确认 </el-button>
                </template>
              </el-popconfirm>
              <el-button
                v-else
                type="primary"
                size="small"
                link
                @click="row.updateRow = true"
              >
                修改
              </el-button>
            </div>
          </template>
        </el-table-column>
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

<script setup lang="jsx" name="LabelGoodsCraftList">
import { useCol, useFormItem, useHeight, useOperateMode } from '@qiyin/hooks'
import { FlowAPI, MatchAPI, RequestAPI, DianSanAPI } from '@api/index'
import { useRequest } from 'vue-request'
import Pagination from '@qiyin/components/Pagination'
import { useRouter, useRoute, RouterLink } from 'vue-router'
import { ROUTE_NAME_ENUM } from '@/utils/qiyin/enum'
import {
  ElMessageBox,
  ElMessage,
  ElSelect,
  ElOption,
  ElButton,
  ElPopconfirm
} from 'element-plus'
import to from 'await-to-js'
import { defineComponent, defineProps } from 'vue'

const list = ref([])
const total = ref(0)
const tableRef = ref(null)
const loading = ref(true)
const syncLoading = ref(false)

const query = reactive({
  page: 1,
  pageSize: 20
})
const selection = ref([])

const { wrapper, vCompute } = useHeight()

const { modelForm, formItems, formItem } = useFormItem([
  {
    label: '工艺名称',
    key: 'craftName',
    type: 'string'
  },
  {
    label: '工艺类型',
    key: 'craftType',
    type: 'select',
    options: [
      {
        label: '无属性',
        value: 0
      },
      {
        label: '1个数字属性',
        value: 1
      }
    ]
  },
  {
    label: '工艺编码',
    key: 'craftCode',
    type: 'string'
  }
])

const { cols } = useCol(
  [
    {
      type: 'selection'
    },
    {
      label: 'id',
      prop: 'craftId',
      width: 75
    },
    {
      label: '工艺名称',
      prop: 'craftName'
    },
    {
      label: '工艺编码',
      prop: 'craftCode'
    },
    {
      label: '属性类型',
      prop: 'craftType',
      render(h, { row }) {
        return <CraftTypeComp row={row} />
      }
    }
  ],
  {
    showOverflowTooltip: true
  }
)

const CraftTypeComp = defineComponent({
  props: {
    row: Object
  },
  setup(props) {
    const update = ref(false)
    const options = [
      {
        label: '无属性',
        value: 0
      },
      {
        label: '1个数字属性',
        value: 1
      }
    ]
    return () => (
      <div>
        <ElSelect
          size="small"
          modelValue={+props.row.craftType}
          onUpdate:modelValue={(val) => {
            props.row.craftType = val
          }}
          disabled={!props.row.updateRow}
        >
          {options.map((i) => (
            <ElOption key={i.value} label={i.label} value={i.value}></ElOption>
          ))}
        </ElSelect>
      </div>
    )
  }
})

async function handleUpdate(row) {
  const [err, res] = await to(
    DianSanAPI.updateDsCraft({
      craftId: row.craftId,
      craftType: row.craftType
    })
  )
  if (!err) {
    ElMessage.success('更新成功')
    row.updateRow = false
  }
}

async function sync() {
  syncLoading.value = true
  const [err, res] = await to(DianSanAPI.saveErpDiansanCraft())
  if (!err) {
    ElMessage.success('同步成功')
    handleQuery()
  }
  syncLoading.value = false
}

async function handleQuery(pagination) {
  loading.value = true
  query.page = pagination?.page || query.page
  const [err, res] = await to(
    DianSanAPI.getDsCraftPage({
      ...query,
      ...modelForm
    })
  )
  list.value = res.data.records.map((i) => ({
    ...i,
    updateRow: false
  }))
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
    const res = await MatchAPI.delProductMatch(
      selection.value.map((i) => i.matchId)
    )
    if (res.code === 200) {
      ElMessage.success('批量删除成功')
      queryForm.page = 1
      handleQuery()
      tableRef.value.clearSelection()
    } else ElMessage.error(res.msg)
    loading.value = false
  })
}

async function init() {
  await handleQuery()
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
