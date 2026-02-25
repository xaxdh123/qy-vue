<template>
  <div>
    <div v-compute class="mb-2">
      <div>
        <el-form size="small">
          <div class="flex flex-wrap gap-x-2">
            <form-items class="" @keydown.enter="handleQuery" />
            <el-button type="primary" class="w-15 ml-4" @click="handleQuery">
              查询
            </el-button>
          </div>
        </el-form>
      </div>
      <div class="flex justify-end">
        <el-button @click="shopReportDialog" plain >店铺报表</el-button>
        <el-button @click="sync" :loading="syncLoading" plain>同步</el-button>
        <el-button @click="shopReportForm" plain>日报数据</el-button>
        <el-button
          type="primary"
          @click="router.push({ name: 'ShopAppend' })"
          v-hasPermi="['erp:shops:append']"
          plain
          >新建</el-button
        >
        <el-button
          type="danger"
          :disabled="selection.length === 0"
          @click="deleteList"
           v-hasPermi="['erp:shops:delete']"
          plain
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
        <el-table-column type="selection" width="38" />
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
    <!-- <el-dialog
      width="50%"
      v-if="selectShop"
      @closed="selectShop = null"
      :model-value="selectShop"
      :title="`店铺报表：${selectShop.shopName}`"
      destroy-on-close
      draggable
      align-center
    >
      <report :detail="selectShop" />
    </el-dialog> -->
    <typeset
      v-if="typesetStoreName"
      :store-name="typesetStoreName"
      @close="typesetStoreName = null"
    />
    <GoodsMatchDialog
      v-if="selectedShopForMatch"
      v-model:visible="goodsMatchVisible"
      :shop-info="selectedShopForMatch"
      @close="selectedShopForMatch = null"
    />
    <qyDialog
      width="1600px"
      :modelValue="shopReportDialogFlag"
      destroy-on-close
      title="店铺报表"
      @cancel="() => (shopReportDialogFlag = false)"
      @confirm="() => (shopReportDialogFlag = false)"
    >
      <ShopReportDialog />
    </qyDialog>
  </div>
</template>

<script setup lang="jsx" name="Shop">
import {
  useCol,
  useCreateInstance,
  useFormItem,
  useHeight,
  useOperateMode
} from '@qiyin/hooks'
import { FlowAPI, ShopAPI, RequestAPI, S3API } from '@api/index'
import { useRequest } from 'vue-request'
import Pagination from '@qiyin/components/Pagination'
import { useRouter, useRoute, RouterLink } from 'vue-router'
import { ROUTE_NAME_ENUM } from '@/utils/qiyin/enum'
import { timeFormat, amountFormat } from '@qiyin/utils'
import QyDialog from '@qiyin/components/qyDialog'
import QyTable from '@qiyin/components/qyTable'
import report from './report.vue'
import { ElButton, ElImage, ElMessage, ElMessageBox, ElTag } from 'element-plus'
import to from 'await-to-js'
import typeset from './typeset'
import useUserStore from '@/store/modules/user'
import GoodsMatchDialog from './GoodsMatchDialog.vue'
import ShopReportForm from './shopReportForm'
import ShopReportDialog from './report2.vue'

const list = ref([])
const total = ref(0)
const tableRef = ref(null)
const selectShop = ref(null)
const selection = ref([])
const router = useRouter()
const route = useRoute()
const syncLoading = ref(false)
const typesetStoreName = ref()
const goodsMatchVisible = ref(false)
const selectedShopForMatch = ref(null)
const shopReportDialogFlag = ref(false)
const userStore = useUserStore()
const { run, loading, data } = useRequest(ShopAPI.getErpShopList)
const query = reactive({
  page: 1,
  pageSize: 20
})

const createInstance = useCreateInstance()
const { wrapper, vCompute } = useHeight()

const { modelForm, formItems, formItem } = useFormItem(
  computed(() => {
    return [
      {
        label: '店铺编码',
        key: 'shopCode',
        type: 'string'
      },
      {
        label: '店铺名称',
        key: 'shopName',
        type: 'select',
        options: computed(() => {
          return userStore.shops?.map((i) => ({
            label: i.shopName,
            value: i.shopName
          }))
        }),
        props: {
          clearable: true,
          filterable: true
        }
      },
      {
        label: '三方id',
        key: 'thirdStoreId',
        type: 'string'
      },
      {
        label: '归属平台',
        key: 'merchName',
        type: 'select',
        options: [
          {
            label: '聚合优',
            value: '聚合优'
          },
          {
            label: 'S3',
            value: 'S3'
          }
        ]
      },
      {
        label: '授权状态',
        key: 'alipayAuthStatus',
        type: 'select',
        options: [
          {
            label: '未授权',
            value: 'NOT'
          },
          {
            label: '已授权',
            value: 'ALREADY'
          },
          {
            label: '授权失效',
            value: 'INVALID'
          },
          {
            label: '无需授权',
            value: 'UNWANTED'
          }
        ]
      }
    ]
  }),
  { syncQuery: true }
)
const { cols, updateCol } = useCol(
  [
    {
      label: 'id',
      width: 40,
      fixed: 'left',
      prop: 'id'
    },
    {
      label: '店铺名称',
      fixed: 'left',
      width: 240,
      prop: 'shopName',
      render(h, { row }) {
        return (
          <RouterLink
            class="text-primary underline"
            to={{
              name: 'ShopDetail',
              query: {
                id: row.id
              }
            }}
          >
            {row.shopName}
          </RouterLink>
        )
      }
    },
    {
      label: '店铺编码',
      width: 160,
      prop: 'shopCode'
    },
    {
      label: '三方ID',
      width: 120,
      prop: 'thirdStoreId'
    },
    {
      label: '归属平台',
      width: 120,
      prop: 'merchName'
    },
    {
      label: '联系人',
      width: 120,
      prop: 'contacts'
    },
    {
      label: '创建人',
      width: 120,
      prop: 'createByName'
    },
    {
      label: '联系电话',
      width: 160,
      prop: 'mobile'
    },
    {
      label: '创建时间',
      width: 160,
      prop: 'createTime',
      formatter: timeFormat
    },
    {
      label: '店铺到期时间',
      width: 160,
      prop: 'expireDate',
      formatter: timeFormat
    },
    {
      label: '店铺佣金系数',
      prop: 'shopRatio',
      formatter: (r, c, v) => amountFormat(r, c, v / 100)
    },
    {
      label: '操作',
      type: 'menu',
      fixed: 'right',
      menus: [
        {
          label: '编辑店铺',
          permission: ['erp:shops:edit'],
          function({ row }) {
            router.push({
              name: 'ShopEdit',
              query: {
                id: row.id
              }
            })
          }
        },
        // {
        //   label: '店铺报表',
        //   function({ row }) {
        //     // selectShop.value = row
        //     router.push({
        //       name: 'ShopReport',
        //       query: {
        //         id: row.id
        //       }
        //     })
        //   }
        // },
        {
          label: '商品列表',
          permission: ['erp:shops:goodsList'],
          function({ row }) {
            selectedShopForMatch.value = row
            goodsMatchVisible.value = true
          }
        },
        {
          label: '生产进度',
          permission: ['erp:shops:productionProgress'],
          function({ row }) {
            typesetStoreName.value = row.shopName
          }
        },
        {
          label: '删除店铺',
          permission: ['erp:shops:delete'],
          function({ row }) {
            deleteShop(row)
          }
        }
      ]
    }
  ],
  {
    showOverflowTooltip: true
  }
)

async function deleteList() {
  ElMessageBox.confirm('确定批量删除选中的店铺吗?', '批量删除', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    loading.value = true
    const res = await ShopAPI.delErpShop(selection.value.map((i) => i.id))
    if (res.code === 200) {
      ElMessage.success('批量删除成功')
      queryForm.page = 1
      handleQuery()
      tableRef.value.clearSelection()
    } else ElMessage.error(res.msg)
    loading.value = false
  })
}

async function shopReportForm() {
  createInstance((destroy) => {
    return (
      <QyDialog title="店铺报表" open={true} onCancel={destroy} layout={false}>
        <ShopReportForm />
      </QyDialog>
    )
  })
}

async function shopReportDialog() {
  shopReportDialogFlag.value = true
}
async function sync() {
  syncLoading.value = true
  const [err, res] = await to(ShopAPI.getErpShop())
  if (!err) {
    ElMessage.success('同步成功')
    handleQuery()
  }
  syncLoading.value = false
}

function deleteShop({ id }) {
  ElMessageBox({
    title: '删除',
    message: '确认要删除该店铺吗？',
    type: 'warning',
    showCancelButton: true,
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    beforeClose: async (action, instance, done) => {
      if (action === 'confirm') {
        instance.confirmButtonLoading = true
        instance.confirmButtonText = '删除中...'
        const [err, res] = await to(ShopAPI.delErpShop([id]))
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

async function handleQuery(pagination) {
  if (
    !['admin', 'manageAll', 'aftersaler'].some((i) =>
      userStore.roles.includes(i)
    ) &&
    !modelForm.shopName
  ) {
    ElMessage.error('店铺不能为空')
    return
  }
  query.page = pagination?.page || query.page
  const res = await run({
    ...query,
    ...modelForm
  })
  list.value = res.data.records
  total.value = res.data.total
}

function handleSelect(select) {
  selection.value = select
}

function init() {
  if (
    !['admin', 'manageAll', 'aftersaler'].some((i) =>
      userStore.roles.includes(i)
    )
  ) {
    if (userStore.shops.length > 0) {
      modelForm.shopName = userStore.shops[0].shopName
    }
  }

  handleQuery()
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
