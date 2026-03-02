<template>
  <el-container class="">
    <el-main>
      <div v-compute class="flex items-center justify-between">
        <div class="text-3xl">工厂地址列表</div>
      </div>
      <div v-compute class="table-controls mt-2">
        <el-form inline>
          <el-form-item>
            <el-input
              v-model="queryForm.conditions"
              clearable
              placeholder="工厂名称"
              @keydown.enter.prevent="getAddress({ page: 1 })"
              @clear="getAddress({ page: 1 })"
            />
          </el-form-item>
          <el-form-item>
            <el-button @click="getAddress({ page: 1 })"> 查询 </el-button>
          </el-form-item>
          <el-form-item style="float: right">
            <el-button
              v-hasPermi="['product:address:append']"
              type="primary"
              @click="appendFactory"
            >
              新增
            </el-button>
            <el-button
              v-hasPermi="['product:address:batchDelete']"
              style="margin-left: 8px"
              type="danger"
              :disabled="selection.length === 0"
              @click="deleteList"
            >
              批量删除
            </el-button>
          </el-form-item>
        </el-form>
      </div>
      <wrapper>
        <el-table
          ref="tableRef"
          v-compute.target
          class="table"
          :data="tableData"
          height="100%"
          :table-data="tableData"
          :show-empty-pic="false"
          border
          @selection-change="handleSelect"
        >
          <cols />
        </el-table>
      </wrapper>
    </el-main>
  </el-container>
</template>

<script setup name="Address" lang="jsx">
// import { AddressAPI } from '@/api/system'
import { AddressAPI } from '@api/index'
import { ElMessage, ElMessageBox } from 'element-plus'
import { provide } from 'vue'
import { CODE_ENUM, ROUTE_NAME_ENUM } from '@/utils/enum'
import { useCol, useHeight, useAfterSubmit } from '@qiyin/hooks'

const updateTabel = function (value) {
  queryForm.category = []
  getAddress({ page: 1 })
}
provide('updateTabel', updateTabel)
useAfterSubmit(getAddress)

const tableData = ref([])
const tableRef = ref(null)
const loading = ref(false)

// 表格 prop
const { cols } = useCol(
  [
    { type: 'setup' },
    { type: 'selection', align: 'center', label: '选择', width: 35 },
    {
      prop: 'factoryAddressName',
      align: 'left',
      label: '工厂名称',
      render: (h, { row }) => {
        return (
          <div class="table-op">
            <a
              class="text-blue-600"
              style="padding-bottom: 1PX;border-bottom: 1PX #254fc5 solid;text-decoration: none;"
              v-hasPermi={[['product:address:detail']]}
              onClick={() => {
                router.push({
                  name: ROUTE_NAME_ENUM.FACTORY_ADDRESS_DETAIL_ROUTE,
                  query: { factoryAddressId: row.factoryAddressId }
                })
              }}
            >
              <span>{row.factoryAddressName}</span>
            </a>
          </div>
        )
      }
    },
    { prop: 'administrator', label: '负责人' },
    { prop: 'adminPhone', label: '联系方式' },
    {
      prop: 'addressDetail',
      label: '详细地址',
      width: 450,
      render(h, { row }) {
        return (
          <span>
            {`${row.addressProvince}${row.addressCity}${row.addressArea}${row.addressDetail}`}
          </span>
        )
      }
    },
    {
      prop: 'curStatus',
      label: '状态',
      width: 70,
      render: (h, { row }) => (
        <span> {row.curStatus === 0 ? '启用' : '禁用'}</span>
      )
    },
    {
      label: '备注',
      prop: 'remark'
    },
    {
      prop: 'setting',
      label: '操作',
      type: 'menu',
      menus: [
        {
          permission: ['product:address:edit'],
          label: '编辑',
          function({ row }) {
            router.push({
              name: ROUTE_NAME_ENUM.FACTORY_ADDRESS_EDIT_ROUTE,
              query: { factoryAddressId: row.factoryAddressId }
            })
          }
        },
        {
          type: 'danger',
          permission: ['product:address:delete'],
          label: '删除',
          function({ row }) {
            deleteAttribute(row)
          }
        }
      ]
    }
    // {
    //   prop: 'setting',
    //   label: '操作',
    //   render: (h, { row }) => {
    //     return (
    //       <div class="table-op space-x-2">
    //         <a
    //           v-hasPermi={[['product:address:edit']]}
    //           onClick={() => {
    //             router.push({
    //               name: ROUTE_NAME_ENUM.FACTORY_ADDRESS_EDIT_ROUTE,
    //               query: { factoryAddressId: row.factoryAddressId }
    //             })
    //           }}
    //         >
    //           <span class="text-primary">编辑</span>
    //         </a>
    //         <span
    //           v-hasPermi={[['product:address:delete']]}
    //           class="text-red-500"
    //           onClick={() => deleteAttribute(row)}
    //         >
    //           删除
    //         </span>
    //       </div>
    //     )
    //   }
    // }
  ],
  {
    showOverflowTooltip: true,
    id: 'foundationAddress'
  }
)

const selection = ref([])
// 获取工艺列表的参数
const queryForm = reactive({
  page: 1,
  pageSize: 10,
  code: '',
  conditions: '',
  category: [],
  type: ''
})

const router = useRouter()

function handleSelect(select) {
  selection.value = select
}
const { vCompute, wrapper } = useHeight({
  defaultHeight: '210px'
})
function appendFactory() {
  router.push({ name: ROUTE_NAME_ENUM.FACTORY_ADDRESS_APPEND_ROUTE })
}

async function getAddress(pagination) {
  queryForm.page = pagination?.page || queryForm.page
  const body = {
    ...queryForm,
    conditions: queryForm.conditions.trim()
  }
  const res = await AddressAPI.getAddressList(body)
  tableData.value = res.data
  return res
}

async function deleteList() {
  ElMessageBox.confirm('确定批量删除选中的工厂地址吗?', '批量删除', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    loading.value = true
    const res = await AddressAPI.deleteAddress(
      selection.value.map((i) => i.factoryAddressId)
    )
    if (res.code === 200) {
      ElMessage.success('批量删除成功')
      queryForm.page = 1
      getAddress()
      tableRef.value.clearSelection()
    } else ElMessage.error(res.msg)
    loading.value = false
  })
}

function deleteAttribute({ factoryAddressId }) {
  ElMessageBox({
    title: '删除工厂地址',
    message: '确认要删除该工厂地址吗？',
    type: 'warning',
    showCancelButton: true,
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    beforeClose: async (action, instance, done) => {
      if (action === 'confirm') {
        instance.confirmButtonLoading = true
        instance.confirmButtonText = '删除中...'
        const res = await AddressAPI.deleteAddress([factoryAddressId])
        if (res.code === 200) {
          instance.confirmButtonLoading = false
          ElMessage.success('删除成功')
          getAddress()
          done()
        } else {
          ElMessage.error(res.msg)
        }
      } else {
        done()
      }
    }
  })
}

async function init() {
  loading.value = true
  await getAddress()
  loading.value = false
}

init()
</script>
<style scoped>
.table-controls .el-form-item {
  margin-right: 10px;
}

.tree-wrapper {
  margin-top: 12px;
  max-height: 570px;
  /* height: 70%; */
  overflow: auto;
}

.custom-tree-node {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 14px;
  padding-right: 8px;
}

.table-op span {
  font-size: 12px;
  margin-right: 6px;
  cursor: pointer;
  user-select: none;
}

.table-op .primary {
  color: var(--el-color-primary);
}

.node-icon-wrapper > * {
  margin-left: 4px;
}

.node-icon-wrapper > *:hover {
  color: var(--el-color-primary);
}
</style>
