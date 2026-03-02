<template>
  <el-container class="">
    <el-aside class="override-aside">
      <Category
        :get-api="DeliveryAPI.formCategoryList"
        :delete-api="DeliveryAPI.deleteCategory"
        :create-api="DeliveryAPI.saveCategory"
        :update-api="DeliveryAPI.updateCategory"
        :search-api="DeliveryAPI.getStrategyPage"
        code="cateDeliveryTimeCode"
        name="cateName"
        :prefix="CODE_ENUM.DELIVERY_CATE_CODE"
        @change="handleCategoryChange"
      />
    </el-aside>
    <el-main>
      <div v-compute>
        <div class="text-3xl">预计发货列表</div>
        <div v-compute class="mt-2 flex justify-between">
          <el-form>
            <div class="flex flex-wrap">
              <el-form-item class="mr-6" prop="conditions">
                <el-input
                  v-model="modelForm.conditions"
                  placeholder="请输入策略名称"
                  @keydown.enter="handleQuery({ page: 1 })"
                />
              </el-form-item>
              <el-button
                type="primary"
                class="w-15 ml-4"
                :loading="loading"
                @click="handleQuery({ page: 1 })"
              >
                查询
              </el-button>
            </div>
          </el-form>
          <div>
            <el-button
              type="primary"
              @click="
                router.push({
                  name: ROUTE_NAME_ENUM.ESTIMATED_SHOP_APPEND_ROUTE
                })
              "
            >
              新增
            </el-button>
            <el-button
              type="danger"
              :disabled="!selection.length > 0"
              @click="deleteShip"
            >
              批量删除
            </el-button>
          </div>
        </div>
        <qy-table
          ref="tableRef"
          v-compute.target
          v-loading="loading"
          row-key="deliveryTimeStrategyId"
          :data="tableData"
          height="100%"
          @selection-change="handleSelect"
          border
        >
          <cols />
        </qy-table>

        <Pagination
          v-show="total > 0"
          v-model:page="query.page"
          v-model:limit="query.pageSize"
          v-compute
          :total="total"
          @pagination="handleQuery"
        />
      </div>
    </el-main>
  </el-container>
</template>

<script setup name="EstimatedShop">
import { useCol, useFormItem, useHeight, useAfterSubmit } from '@qiyin/hooks'
import { useRequest } from 'vue-request'
import Pagination from '@qiyin/components/Pagination'
import to from 'await-to-js'
import { DeliveryAPI } from '@/api/__generated__'
import { ROUTE_NAME_ENUM, CODE_ENUM } from '@/utils/enum'
import Category from '@/components/Category'
import { timeFormat } from '@qiyin/utils'
import { useRoute, useRouter } from 'vue-router'
import { dayjs, ElMessage, ElMessageBox } from 'element-plus'

const route = useRoute()
const router = useRouter()
const tableRef = ref(null)
const tableData = ref([])
const total = ref(0)

const modelForm = reactive({
  conditions: ''
})
const selection = ref([])
const { run, loading } = useRequest(DeliveryAPI.getStrategyPage)

async function handleQuery(pagination) {
  query.page = pagination?.page || query.page
  for (let key in modelForm) {
    if (
      key !== 'createTime' &&
      key !== 'orderComplete' &&
      key !== 'storeList'
    ) {
      modelForm[key] = modelForm[key]?.trim?.() ?? null
    }
  }
  const res = await run({
    ...query,
    ...modelForm
  })
  tableData.value = res.data.records
  total.value = res.data.total
}

const query = reactive({
  ...toRefs(modelForm),
  page: 1,
  pageSize: 20,
  category: []
})

const { cols } = useCol(
  [
    {
      type: 'selection',
      width: 40
    },
    {
      label: '编码',
      prop: 'deliveryTimeStrategyCode'
      // render: (h, { row }) => {
      //   return h(
      //     'span',
      //     {},
      //     CODE_ENUM.DELIVERY_CODE + '-' + row.deliveryTimeStrategyCode
      //   )
      // }
    },
    {
      label: '名称',
      prop: 'deliveryTimeStrategyName'
    },
    {
      label: '类型',
      prop: 'deliveryTimeStrategyTypeName'
    },
    {
      label: '策略截单时间',
      prop: 'cutOffTime',
      render: (h, { row }) => {
        return h('span', {}, dayjs(row.cutOffTime).format('HH:mm:ss'))
      }
    },
    {
      label: '订单预处理时间(小时)',
      prop: 'orderBeforeHours'
    },
    {
      label: '订单后处理时间(小时)',
      prop: 'orderAfterHours'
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
          permission: ['product:estimatedShop:detail'],
          label: '详情',
          function({ row }) {
            router.push({
              name: ROUTE_NAME_ENUM.ESTIMATED_SHOP_DETAIL_ROUTE,
              query: {
                deliveryTimeStrategyCode: row.deliveryTimeStrategyId
              }
            })
          }
        },
        {
          permission: ['product:estimatedShop:edit'],
          label: '编辑',
          function({ row }) {
            router.push({
              name: ROUTE_NAME_ENUM.ESTIMATED_SHOP_EDIT_ROUTE,
              query: {
                deliveryTimeStrategyCode: row.deliveryTimeStrategyId
              }
            })
          }
        },
        {
          permission: ['product:estimatedShop:edit'],
          label: '复制',
          function({ row }) {
            router.push({
              name: ROUTE_NAME_ENUM.ESTIMATED_SHOP_APPEND_ROUTE,
              query: {
                deliveryTimeStrategyCode: row.deliveryTimeStrategyId,
                copy: 1
              }
            })
          }
        },
        {
          type: 'danger',
          permission: ['product:estimatedShop:delete'],
          label: '删除',
          function({ row }) {
            deleteShip(row)
          }
        }
      ]
    }
  ],
  {
    showOverflowTooltip: true,
    id: 'DeliveryTimeStrategyTable'
  }
)

function deleteShip(row) {
  // 如果没有传入row，则使用选中的项进行批量删除
  const isBatch = !row && selection.value.length > 0
  const ids = isBatch
    ? selection.value.map((item) => item.deliveryTimeStrategyId)
    : row
      ? [row.deliveryTimeStrategyId]
      : []

  if (!ids.length) {
    ElMessage.warning('请至少选择一项')
    return
  }

  const title = isBatch ? '批量删除策略' : '删除策略'
  const message = isBatch
    ? `确认要删除选中的 ${selection.value.length} 项策略吗？`
    : '确认要删除该策略吗？'

  ElMessageBox({
    title,
    message,
    type: 'warning',
    showCancelButton: true,
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    beforeClose: async (action, instance, done) => {
      if (action === 'confirm') {
        instance.confirmButtonLoading = true
        instance.confirmButtonText = '删除中...'
        const [err, res] = await to(DeliveryAPI.deleteStrategy(ids))
        if (!err) {
          instance.confirmButtonLoading = false
          ElMessage.success(isBatch ? '批量删除成功' : '删除成功')
          handleQuery()
        } else {
          ElMessage.error(res.msg)
        }
      }
      done()
    }
  })
}
function handleSelect(selectedRows) {
  selection.value = selectedRows
}
async function handleCategoryChange(node) {
  query.category = node
  loading.value = true
  await handleQuery()
  loading.value = false
}

async function init() {
  await handleQuery()
}

init()
useAfterSubmit(init)
</script>

<style lang="scss" scoped></style>
