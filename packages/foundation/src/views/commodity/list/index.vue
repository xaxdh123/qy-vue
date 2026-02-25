<template>
  <el-container class="attribute-wrapper">
    <el-aside class="override-aside">
    <div class="max-h-[570px] ">
      <Category
        :get-api="SellingAPI.getCategory"
        :delete-api="SellingAPI.deleteCategory"
        :create-api="SellingAPI.saveCategory"
        :update-api="SellingAPI.updateCategory"
        :search-api="SellingAPI.getChildCategory"
        code="sellingWareCateCode"
        name="cateName"
        :prefix="CODE_ENUM.COMMODITY_CATE_CODE"
        @change="handleCategoryChange"
      />
    </div>
    </el-aside>
    <el-main>
      <div v-compute>
        <div class="text-3xl">商品列表</div>
      </div>
      <div v-compute class="table-controls mt-2">
        <el-form inline class="flex justify-between flex-wrap">
          <div>
            <el-form-item>
              <el-input
                v-model="queryForm.conditions"
                clearable
                placeholder="商品名称"
                @keydown.enter.prevent="getCrafts({ page: 1 })"
                @clear="getCrafts({ page: 1 })"
              />
            </el-form-item>
            <el-form-item>
              <el-button @click="getCrafts({ page: 1 })"> 查询 </el-button>
            </el-form-item>
          </div>
          <div class="flex flex-wrap">
            <el-button
              class="mb-2"
              v-hasPermi="['product:commodity:append']"
              @click="batchImportS3Product"
            >
              批量导入S3商品
            </el-button>
            <el-button
              class="mb-2"
              v-hasPermi="['product:commodity:move']"
              type="warning"
              @click="isMove = true"
              :disabled="selection.length === 0"
            >
              移动分组
            </el-button>
            <el-button
              class="mb-2"
              v-hasPermi="['product:commodity:append']"
              type="primary"
              @click="handleAppendCommodity"
            >
              新增
            </el-button>
            <el-button
              class="mb-2"
              v-hasPermi="['product:commodity:batchDelete']"
              style="margin-left: 8px"
              type="danger"
              :disabled="selection.length === 0"
              @click="deleteList"
            >
              批量删除
            </el-button>
          </div>
        </el-form>
      </div>
      <wrapper>
        <el-table
          ref="tableRef"
          v-compute.target
          v-loading="loading"
          :data="tableData"
          height="100%"
          row-key="sellingWareCode"
          border
          style="width: 100%"
          @selection-change="handleSelect"
        >
          <cols />
        </el-table>
      </wrapper>
      <div v-compute class="flex justify-end">
        <Pagination
          v-show="total > 0"
          v-model:page="queryForm.page"
          v-model:limit="queryForm.pageSize"
          :total="total"
          @pagination="getCrafts"
        />
      </div>
    </el-main>
    <moving-packet
      v-if="isMove"
      :open="isMove"
      :get-api="SellingAPI.getCategory"
      :save-api="SellingAPI.moveBatch"
      :default-code="selection.map((item) => item.sellingWareCode)"
      code="sellingWareCateCode"
      name="cateName"
      :prefix="CODE_ENUM.CRAFT_CATE_CODE"
      @close="isMove = false"
      @successfulMove="
        () => {
          getCrafts()
          selection = []
          tableRef.clearSelection()
        }
      "
    />
  </el-container>
</template>

<script setup name="Commodities" lang="jsx">
import { SellingAPI, GlobalAPI } from '@api/index'
import { ElIcon, ElMessage, ElMessageBox, ElPopover } from 'element-plus'
import { CODE_ENUM, ROUTE_NAME_ENUM } from '@/utils/enum'
import Category from '@/components/Category'
import Pagination from '@qiyin/components/Pagination'
import { useHeight, useAfterSubmit, useCol } from '@qiyin/hooks'
import { provide } from 'vue'
import { getCodePath } from '@/utils'
import movingPacket from '@/components/movingPacket'
import { RouterLink } from 'vue-router'
import to from 'await-to-js'

const updateTabel = function (value) {
  queryForm.category = []
  getCrafts({ page: 1 })
}
const isMove = ref(false)
provide('updateTabel', updateTabel)
useAfterSubmit(getCrafts)

const config = ref([])
const tableData = ref([])
const tableRef = ref(null)
const total = ref(0)
const loading = ref(false)

const selection = ref([])
const queryForm = reactive({
  page: 1,
  pageSize: 20,
  category: [],
  conditions: ''
})

const router = useRouter()
const { wrapper, vCompute } = useHeight({
  defaultHeight: '180px'
})

const { cols } = useCol(
  [
    {
      type: 'setup'
    },
    {
      type: 'selection'
    },
    {
      type: 'image',
      prop: 'sellingWareUrl',
      image: {
        width: '100%',
        height: 80,
        placeholder: true
      },
      width: 100
    },
    {
      label: '编码',
      prop: 'sellingWareCode',
      render(h, { row }) {
        return (
          <span
            class="text-blue-600 underline detail cursor-pointer"
            v-hasPermi={[['quotation:actualInput:detail']]}
            onClick={() => {
              details(row)
            }}
          >
            {row.sellingWareCode}
          </span>
        )
      }
    },
    {
      label: '名称',
      prop: 'sellingWareName'
    },
    {
      label: '分类名称',
      prop: 'sellingWareCateName'
    },
    {
      label: '排序',
      prop: 'sortNo'
    },
    {
      label: '商品说明',
      prop: 'sellingWareDescription'
    },
    {
      label: '产品名字',
      prop: 'finishedProductCode',
      render(h, { row }) {
        return (
          <RouterLink
            class="!text-blue-500"
            to={{
              name: 'ProductEdit',
              query: {
                finishedProductCode: row.finishedProductCode
              }
            }}
          >
            {row.finishedProductCode}
          </RouterLink>
        )
      }
    },
    {
      label: '是否上架',
      prop: 'curStatus',
      render(h, { row }) {
        return row.curStatus === 0 ? '否' : '是'
      }
    },
    {
      type: 'menu',
      label: '操作',
      menus: [
        {
          permission: ['product:commodity:copy'],
          label: '复制',
          function({ row }) {
            router.push({
              name: ROUTE_NAME_ENUM.COMMODITY_APPEND_ROUTE,
              query: { sellingWareCode: row.sellingWareCode, copy: true }
            })
          }
        },
        {
          permission: ['product:commodity:edit'],
          label: '编辑',
          function({ row }) {
            router.push({
              name: ROUTE_NAME_ENUM.COMMODITY_EDIT_ROUTE,
              query: { sellingWareCode: row.sellingWareCode }
            })
          }
        },
        {
          type: 'danger',
          permission: ['product:commodity:delete'],
          label: '删除',
          type: 'danger',
          function({ row }) {
            delSellingWareHandler(row)
          }
        }
      ]
    }
  ],
  {
    showOverflowTooltip: true,
    id: 'foundationCommodity'
  }
)

function handleSelect(select) {
  selection.value = select
}

const details = (row) => {
  router.push({
    name: ROUTE_NAME_ENUM.COMMODITY_DETAIL_ROUTE,
    query: {
      sellingWareCode: row.sellingWareCode
    }
  })
}

async function batchImportS3Product() {
  // 创建文件输入元素
  const input = document.createElement('input')
  input.type = 'file'
  input.accept = '.xlsx,.xls'
  input.style.display = 'none'

  // 添加文件选择事件监听器
  input.addEventListener('change', async (event) => {
    const file = event.target.files[0]

    if (!file) {
      return
    }

    // 验证文件格式
    const allowedTypes = [
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', // .xlsx
      'application/vnd.ms-excel' // .xls
    ]

    if (
      !allowedTypes.includes(file.type) &&
      !file.name.match(/\.(xlsx|xls)$/i)
    ) {
      ElMessage.error('请选择 .xlsx 或 .xls 格式的文件')
      return
    }

    // 验证文件大小（限制为50MB）
    const maxSize = 50 * 1024 * 1024 // 50MB
    if (file.size > maxSize) {
      ElMessage.error('文件大小不能超过50MB')
      return
    }

    try {
      loading.value = true
      ElMessage.info('正在上传文件，请稍候...')

      // 创建FormData对象
      const formData = new FormData()
      formData.append('file', file)

      // 调用上传接口
      const [err, res] = await to(SellingAPI.importS3SellingWare(formData))

      if (err) {
        return
      }

      if (res && res.code === 200) {
        const error = Object.entries(res.data.error).map(v=>v[0]+"=>"+v[1].join(',  ')).join('\n')
        ElMessage.success(`成功导入S3商品${res.data.success}条${";"+error}`)
        // 刷新列表
        await getCrafts()
      } else {
      }
    } catch (error) {
    } finally {
      loading.value = false
      // 清理文件输入元素
      document.body.removeChild(input)
    }
  })

  // 将输入元素添加到页面并触发点击
  document.body.appendChild(input)
  input.click()
}

function handleAppendCommodity() {
  router.push({
    name: ROUTE_NAME_ENUM.COMMODITY_APPEND_ROUTE,
    query: { craftCateCode: queryForm.category[0], copy: false }
  })
}

async function getCrafts(pagination) {
  queryForm.page = pagination?.page || queryForm.page
  const body = {
    ...queryForm,
    conditions: queryForm.conditions.trim()
  }
  const res = await SellingAPI.getList(body)
  tableData.value = res.data.records
  total.value = res.data.total
  return res
}

async function handleCategoryChange(node) {
  queryForm.category = node
  loading.value = true
  await getCrafts()
  loading.value = false
}

async function deleteList() {
  ElMessageBox.confirm('确定批量删除选中的商品吗?', '批量删除', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    loading.value = true
    const res = await SellingAPI.delSellingWare(
      selection.value.map((i) => i.sellingWareCode)
    )
    ElMessage.success('批量删除成功')
    queryForm.page = 1
    getCrafts()
    tableRef.value.clearSelection()
    loading.value = false
  })
}

function delSellingWareHandler({ sellingWareCode }) {
  ElMessageBox({
    title: '删除商品',
    message: '确认要删除该商品吗？',
    type: 'warning',
    showCancelButton: true,
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    beforeClose: async (action, instance, done) => {
      if (action === 'confirm') {
        instance.confirmButtonLoading = true
        instance.confirmButtonText = '删除中...'
        const res = await SellingAPI.delSellingWare([sellingWareCode])
        instance.confirmButtonLoading = false
        ElMessage.success('删除成功')
        getCrafts()
        done()
      } else {
        done()
      }
    }
  })
}

getCrafts()
// getAttrValue()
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
.node-icon-wrapper > * {
  margin-left: 4px;
}
.node-icon-wrapper > *:hover {
  color: var(--el-color-primary);
}
</style>
<style>
.attribute-wrapper .el-tree-node__label {
  width: 100%;
}
.attribute-wrapper .el-tree-node__content {
  margin-top: 4px;
}
</style>
