<template>
  <div class="attribute-wrapper flex">
    <!-- <div v-compute>
        <div class="text-3xl">图片管理</div>
      </div> -->
    <el-aside class="override-aside p-0 hide-scrollbar">
      <!-- <el-input
          v-model="distributorQuery.conditions"
          placeholder="请输入分类名称"
          clearable
          prefix-icon="Search"
          class="mb-1"
          @input="getCategories"
        /> -->
      <!-- <el-tree
        class="max-h-[600px]"
        ref="deptTreeRef"
        :data="categories"
        :props="{ label: 'picCateName', children: 'children' }"
        :expand-on-click-node="false"
        highlight-current
        default-expand-all
        @node-click="handleNodeClick"
      /> -->

      <Category
        :get-api="Admin.getCategoryList"
        :create-api="Admin.savePicCategory"
        :delete-api="Admin.delPicCategory"
        :update-api="Admin.upPicCategory"
        :search-api="Admin.getCategoryList"
        :code="'picCateCode'"
        :name="'picCateName'"
        :prefix="'GC-PIC'"
        :showCheckbox="false"
        @change="handleNodeClick"
      />
    </el-aside>

    <el-main class="p-1 pl-5">
      <div v-compute class="table-controls mt-2">
        <el-form inline>
          <el-form-item>
            <el-select
              v-model="queryForm.code"
              @change="getImages({ page: 1 })"
            >
              <el-option
                v-for="item in distributorList"
                :key="item.code"
                :label="item.value"
                :value="item.code"
              />
            </el-select>
          </el-form-item>
          <!-- <el-form-item>
            <el-select
              v-model="queryForm.picBelongType"
              clearable
              @change="getImages({ page: 1 })"
            >
              <el-option
                v-for="item in categories"
                :key="item.globalKey"
                :label="item.globalValue"
                :value="item.globalKey"
              />
            </el-select>
          </el-form-item> -->
          <!-- <el-form-item>
            <el-button @click="getAfterList({ page: 1 })" type="primary">
              查询
            </el-button>
          </el-form-item> -->
          <el-form-item style="float: right">
            <el-button
              class="text-right"
              v-hasPermi="['market:img:append']"
              @click="
                router.push({
                  name: 'AppendImage',
                  query: {
                    type: queryForm?.picBelongType?.[0] ?? null
                  }
                })
              "
              type="primary"
            >
              新增
            </el-button>
            <el-button
              v-hasPermi="['market:img:batchDelete']"
              type="danger"
              :disabled="!selection.length"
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
          v-loading="loading"
          :data="tableData"
          height="100%"
          row-key="picId"
          border
          style="width: 100%"
          @selection-change="handleSelect"
        >
          <el-table-column type="selection" reserve-selection width="35" />
          <el-table-column
            prop="picBelongType"
            label="类型"
            show-overflow-tooltip
            align="center"
          >
            <template #default="{ row }">
              <span>
                {{ maaping[row.picBelongType] }}
              </span>
            </template>
          </el-table-column>
          <el-table-column prop="picUrl" label="图片" align="center">
            <template #default="{ row }">
              <el-popover
                placement="right"
                :width="400"
                :disabled="!row.picUrl"
                trigger="hover"
              >
                <template #reference>
                  <div
                    class="flex items-center justify-center max-h-[80px] h-[80px]"
                  >
                    <el-image
                      v-if="row.picUrl && !typeImage(row)"
                      :src="row.picUrl"
                      fit="contain"
                      class="h-full w-full"
                      alt=""
                    />
                    <div
                      v-else-if="row.picUrl && typeImage(row)"
                      class="image-slot text-gray-500 space-y-1.5 text-[0.8rem] h-full w-full bg-indigo-50 flex flex-col items-center justify-center rounded"
                    >
                      <video
                        class="avatar h-full w-full"
                        controls
                        :src="row.picUrl"
                      ></video>
                    </div>
                    <div
                      v-else
                      class="image-slot text-gray-500 space-y-1.5 text-[0.8rem] h-full w-full bg-indigo-50 flex flex-col items-center justify-center rounded"
                    >
                      <div>暂无图片</div>
                      <el-icon>
                        <icon-picture />
                      </el-icon>
                    </div>
                  </div>
                </template>
                <div>
                  <el-image
                    v-if="row.picUrl && !typeImage(row)"
                    :src="row.picUrl"
                    style="max-height: 300px"
                    fit="cover"
                    alt=""
                  />
                  <template v-else> 暂无图片 </template>
                </div>
              </el-popover>
            </template>
          </el-table-column>
          <el-table-column
            prop="picText"
            label="标题"
            show-overflow-tooltip
            align="center"
          />
          <el-table-column
            prop="value"
            label="内容"
            show-overflow-tooltip
            align="center"
          />
          <el-table-column
            prop="curStatus"
            label="状态"
            show-overflow-tooltip
            align="center"
          >
            <template #default="{ row }">
              <div :class="row.curStatus === 0 ? '' : 'text-red-500'">
                {{ row.curStatus === 0 ? '启用' : '禁用' }}
              </div>
            </template>
          </el-table-column>
          <el-table-column
            prop="sortNo"
            label="排序"
            show-overflow-tooltip
            align="center"
          />
          <el-table-column label="操作" show-overflow-tooltip align="center">
            <template #default="{ row }">
              <div class="table-op">
                <router-link
                  v-hasPermi="['market:img:detail']"
                  :to="{
                    name: ROUTE_NAME_ENUM.IAMGE_DETAIL_ROUTE,
                    query: { picId: row.picId }
                  }"
                >
                  <span class="text-primary">详情</span>
                </router-link>
                <router-link
                  v-hasPermi="['market:img:edit']"
                  :to="{
                    name: ROUTE_NAME_ENUM.IAMGE_EDIT_ROUTE,
                    query: { picId: row.picId }
                  }"
                >
                  <span class="text-primary">编辑</span>
                </router-link>
                <span
                  v-hasPermi="['market:img:delete']"
                  class="text-red-500"
                  @click="delImg(row)"
                  >删除</span
                >
              </div>
            </template>
          </el-table-column>
        </el-table>
      </wrapper>
      <div v-compute class="flex justify-end">
        <Pagination
          v-show="total > 0"
          v-model:page="queryForm.page"
          v-model:limit="queryForm.pageSize"
          :total="total"
          @pagination="getImages"
        />
      </div>
    </el-main>
  </div>
</template>

<script setup name="Images">
import { ElMessage, ElMessageBox } from 'element-plus'
import { ROUTE_NAME_ENUM } from '@/utils/enum'
import Pagination from '@qiyin/components/Pagination'
import { useHeight } from '@qiyin/hooks'
import { nextTick, onMounted, provide, watch } from 'vue'
import { AdminAPI, AppAPI } from '@/api/__generated__'
import Admin from '@/api/__generated__/Admin'
import Category from '@/components/Category'
import { useRoute } from 'vue-router'
import useUserStore from '@/store/modules/user'

const route = useRoute()

const updateTabel = function (value) {
  queryForm.category = []
  getImages({ page: 1 })
}

provide('updateTabel', updateTabel)
const tableData = ref([])
const tableRef = ref(null)
const total = ref(0)
const loading = ref(false)
const distributorList = ref([])
const selection = ref([])
const userDistributor = ref()
const queryForm = reactive({
  page: 1,
  pageSize: 20,
  category: [],
  conditions: '',
  code: ''
})

const router = useRouter()
const { wrapper, vCompute } = useHeight({
  defaultHeight: '140px'
})
const categories = ref([])
const maaping = ref([])
const fileType = ref([
  'png',
  'jpeg',
  'gif',
  'bmp',
  'tiff',
  'svg',
  'webp',
  'heic',
  'jpg'
])

async function getType() {
  const res = await AdminAPI.getCategoryList()
  const result = [
    {
      picCateCode: '',
      picCateName: '全部',
      children: res.data
    }
  ]
  categories.value = result

  for (const item of res.data) {
    maaping.value[item.picCateCode] = item.picCateName
  }
}

const getCategories = () => {}

const handleNodeClick = (node) => {
  queryForm.picBelongType = node

  getImages()
}

function handleSelect(select) {
  selection.value = select
}
function typeImage(data) {
  const type = data.picUrl.split('.')[data.picUrl.split('.').length - 1]
  const isTypeOk = fileType.value.indexOf(type) >= 0
  if (!isTypeOk) {
    return true
  } else {
    return false
  }
}

async function getImages(pagination) {
  queryForm.page = pagination?.page || queryForm.page
  const body = {
    ...queryForm,
    conditions: queryForm.conditions.trim()
  }

  const res = await AdminAPI.getPicList(body)
  tableData.value = res.data.records
  total.value = res.data.total
  return res
}

async function handleCategoryChange(node) {
  queryForm.category = node
  loading.value = true
  await getImages()
  loading.value = false
}

async function deleteList() {
  ElMessageBox.confirm('确定批量删除选中的图片吗?', '批量删除', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    loading.value = true
    const res = await AdminAPI.deletePic(selection.value.map((i) => i.picId))
    ElMessage.success('批量删除成功')
    queryForm.page = 1
    getImages()
    tableRef.value.clearSelection()
    loading.value = false
  })
}

function delImg({ picId }) {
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
        const res = await AdminAPI.deletePic([picId])
        instance.confirmButtonLoading = false
        ElMessage.success('删除成功')
        getImages()
        done()
      } else {
        done()
      }
    }
  })
}

// 获取分销商列表
const getDistributor = async () => {
  // 获取分销商列表
  const queryForm1 = reactive({
    page: 1,
    pageSize: 99,
    category: [],
    conditions: ''
  })
  const res = await AdminAPI.getDistributorPage(queryForm1)

  let arr = res.data.records
  let array = []
  arr.map((item) => {
    array.push({
      code: item.distributorCode,
      value: item.distributorName
    })
  })

  // 获取当前用户的分销商所属
  // 先获取用户名称 用户权限
  const userName = useUserStore().name
  const userRole = useUserStore().roles

  if (userRole.includes('admin')) {
    distributorList.value = array
    queryForm.code = 'FX-ADMIN'
  } else {
    // 再根据名称去分销商列表中查询是否存在用户
    for (const li1 of array) {
      const res = await AdminAPI.getDistributorRelList({
        code: li1.code
      })
      if (res) {
        const userList = res.data
        if (userList && Object.values(userList).includes(userName)) {
          userDistributor.value = li1
          break
        }
      }
    }
    distributorList.value = array.filter(
      (item) => item.code === userDistributor.value.code
    )
    queryForm.code = userDistributor.value.code
  }

  await nextTick()
  getImages()
}

const init = async () => {
  await getType()
  await getDistributor()
}

onMounted(() => {
  init()
})

watch(
  () => route.fullPath,
  () => {
    init()
  }
)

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

.el-tabs__nav > .el-tabs__item {
  min-width: 271px !important;
  /* width: calc(100% / 6) !important; */
}

/* 在你的 CSS 文件中添加这个类 */
.hide-scrollbar {
  scrollbar-width: none;
  /* Firefox 隐藏滚动条 */
}

.hide-scrollbar::-webkit-scrollbar {
  display: none;
  /* Chrome 和 Safari 隐藏滚动条 */
}
</style>
