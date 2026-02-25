<template>
  <div v-compute>
    <div class="text-3xl">反馈管理</div>
  </div>
  <div class="app-container flex !p-0">
    <!-- <el-aside class="override-aside p-0">
      <Category
        :get-api="CategoryAPI.getCategoryList"
        :create-api="CategoryAPI.saveCategory"
        :delete-api="CategoryAPI.deleteCategory"
        :update-api="CategoryAPI.updateCategory"
        :search-api="CategoryAPI.getCategoryList"
        :code="'cateCode'"
        :name="'cateName'"
        :prefix="'CO'"
        :type="'companyInfo'"
        :showSearchBox="false"
        :showCheckbox="false"
        @change="handleNodeClick"
      />
    </el-aside> -->

    <el-main class="p-1 pl-5 w-auto">
      <el-form
        v-show="showSearch"
        ref="queryRef"
        :model="queryForm"
        :inline="true"
        label-width="68px"
      >
        <!-- <el-form-item style="width: 258px">
          <el-date-picker
            v-model="dateRange"
            type="daterange"
            placeholder="请选择时间"
            class="mr-5"
            clearable
            start-placeholder="开始时间"
            end-placeholder="结束时间"
            value-format="YYYY-MM-DD"
            @change="handleQuery({ page: 1 })"
          />
        </el-form-item> -->
        <el-form-item prop="conditions">
          <el-input
            v-model="queryForm.conditions"
            placeholder="请输入关键词搜索"
            clearable
            style="width: 150px"
            @keydown.enter.prevent="handleQuery"
            @clear="handleQuery({ page: 1 })"
          />
        </el-form-item>
        <!-- <el-form-item prop="userPhone">
          <el-input
            v-model="queryForm.content"
            placeholder="请输入新闻内容"
            clearable
            style="width: 150px"
            @keyup.enter="handleQuery"
            @clear="handleQuery({ page: 1 })"
          />
        </el-form-item> -->
        <!-- <el-form-item prop="curStatus">
          <el-select
            v-model="queryParams.curStatus"
            placeholder="用户状态"
            clearable
            style="width: 240px"
            @change="handleQuery"
          >
            <el-option
              v-for="dict in sysNormalDisable"
              :key="dict.value"
              :label="dict.label"
              :value="dict.value"
            />
          </el-select>
        </el-form-item> -->
        <el-form-item>
          <el-button type="primary" icon="Search" @click="handleQuery">
            搜索
          </el-button>
          <el-button icon="Refresh" @click="resetQuery"> 重置 </el-button>
        </el-form-item>
        <el-form-item>
          <!-- <el-button
            class="ml-4"
            icon="Plus"
            type="primary"
            @click="handleAddNews"
          >
            新增
          </el-button> -->
          <el-button
            type="danger"
            :disabled="!selection.length"
            @click="deleteList"
          >
            批量删除
          </el-button>
        </el-form-item>
      </el-form>

      <el-table
        border
        height="640px"
        v-loading="loading"
        :data="dataList"
        ref="tableRef"
        row-key="suggestId"
        @selection-change="handleSelect"
      >
        <el-table-column type="selection" width="50" align="center" />
        <el-table-column
          key="suggestId"
          align="center"
          label="编号"
          prop="suggestId"
          width="100"
        />
        <el-table-column
          key="userName"
          label="用户名"
          align="center"
          prop="userName"
        />
        <el-table-column key="title" label="内容" align="center" prop="title" />
        <el-table-column
          key="fileList"
          label="图片"
          align="center"
          prop="fileList"
        >
          <template #default="scope">
            <div class="flex gap-3">
              <div v-for="(item, index) in scope.row.fileList">
                <el-image
                  :src="item"
                  fit="cover"
                  class="w-[48px] h-[48px] border-[1px] border-solid border-gray-200 rounded-md z-[130]"
                  :preview-src-list="scope.row.fileList"
                  :initial-index="index"
                  :hide-on-click-modal="true"
                  :preview-teleported="true"
                />
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column
          key="suggestReplyStatus"
          label="回复状态"
          align="center"
          prop="suggestReplyStatus"
        >
          <template #default="scope">
            <el-tag v-if="scope.row.suggestReplyStatus === 0" type="info"
              >未回复</el-tag
            >
            <el-tag v-else type="success">已回复</el-tag>
          </template>
        </el-table-column>
        <el-table-column
          key="createTime"
          label="创建时间"
          align="center"
          prop="createTime"
        >
          <template #default="scope">
            {{ parseTime(scope.row.createTime) }}
          </template>
        </el-table-column>
        <!-- <el-table-column
          label="创建时间"
          align="center"
          prop="createTime"
          width="160"
        >
          <template #default="scope">
            <span>{{ parseTime(scope.row.createTime) }}</span>
          </template>
        </el-table-column> -->
        <el-table-column
          label="操作"
          align="center"
          width="150"
          show-overflow-tooltip
          class-name="small-padding fixed-width"
        >
          <template #default="{ row }">
            <div class="table-op">
              <span class="text-primary" @click="suggestReply(row)">回复</span>
              <router-link
                :to="{
                  name: ROUTE_NAME_ENUM.SUGGEST_DETAIL_ROUTE,
                  query: { id: row.suggestId }
                }"
              >
                <span class="text-primary">详情</span>
              </router-link>

              <span class="text-red-500" @click="handleDelete(row)">删除</span>
            </div>
          </template>
        </el-table-column>
      </el-table>
      <div class="flex justify-end">
        <pagination
          v-show="total > 0"
          v-model:page="queryForm.pageNum"
          v-model:limit="queryForm.pageSize"
          :total="total"
          @pagination="getList"
        />
      </div>
    </el-main>
  </div>

  <template>
    <qy-dialog
      :model-value="suggestReplyFlag"
      title="回复"
      width="960px"
      draggable
      @confirm="submitReply"
      @cancel="closeDialog"
    >
      <el-col :span="24" class="max-h-[70vh] overflow-auto">
        <!-- 反馈详情 -->
        <div
          v-if="clickRow.suggestId"
          class="border border-gray-200 rounded-lg bg-white shadow-sm overflow-hidden"
        >
          <div
            class="bg-gray-50 px-5 py-3 border-b border-gray-200 flex items-center gap-2"
          >
            <el-icon><Document /></el-icon>
            <span class="text-lg font-semibold text-gray-800">反馈详情</span>
          </div>
          <div class="p-5 space-y-6">
            <div>
              <div class="text-gray-500 text-sm mb-1">反馈人</div>
              <div class="text-gray-900 font-medium">
                {{ clickRow.userName }}
              </div>
            </div>
            <div>
              <div class="text-gray-500 text-sm mb-1">内容</div>
              <div class="text-gray-900 leading-relaxed">
                {{ clickRow.title }}
              </div>
            </div>
            <div>
              <div class="text-gray-500 text-sm mb-2">图片</div>
              <div class="flex flex-wrap gap-3">
                <el-image
                  v-for="(item, index) in clickRow.fileList"
                  :key="index"
                  :src="item"
                  fit="cover"
                  class="w-24 h-24 border border-gray-200 rounded-md hover:shadow-lg transition-transform transform hover:scale-105"
                  :preview-src-list="clickRow.fileList"
                  :initial-index="index"
                  :hide-on-click-modal="true"
                  :preview-teleported="true"
                />
              </div>
            </div>
            <div>
              <div class="text-gray-500 text-sm mb-4">回复内容</div>
              <div class="relative pl-6 border-l-2 border-gray-200 space-y-6">
                <div
                  v-for="(item, index) in clickRow.replyList"
                  :key="index"
                  class="relative"
                >
                  <div
                    class="absolute -left-[11px] top-1 w-5 h-5 rounded-full border-2 border-blue-500 bg-white flex items-center justify-center"
                  >
                    <div class="w-2 h-2 bg-blue-500 rounded-full"></div>
                  </div>
                  <div
                    @click="delReply(item)"
                    class="absolute right-3 bottom-1 text-sm text-red-500 hover:underline cursor-pointer"
                  >
                    删除
                  </div>
                  <div
                    class="bg-gray-50 border border-gray-200 rounded-md p-3 shadow-sm hover:shadow-md transition"
                  >
                    <div class="text-gray-900 mb-1">
                      {{ item.replyContent }}
                    </div>
                    <div class="text-xs text-gray-500 flex gap-4">
                      <span>回复人: {{ item.replyUserName }}</span>
                      <span>{{ parseTime(item.replyTime) }}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 新增回复 -->
        <div class="mt-6 border border-gray-200 rounded-lg bg-white shadow-sm">
          <div
            class="bg-gray-50 px-5 py-3 border-b border-gray-200 flex items-center gap-2"
          >
            <el-icon><ChatDotRound /></el-icon>
            <span class="text-lg font-semibold text-gray-800">新增回复</span>
          </div>
          <div class="p-5 space-y-3">
            <el-input
              v-model="replyContent"
              type="textarea"
              :rows="3"
              placeholder="请输入回复内容"
            />
          </div>
        </div>
      </el-col>
    </qy-dialog>
  </template>
</template>

<script setup name="SuggestList">
import { getToken } from '@/utils/auth'
import { ROUTE_NAME_ENUM } from '@/utils/enum'
import { AdminAPI } from '@api/index'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getTime } from '@/utils'
import { Search } from '@element-plus/icons-vue'
import { onMounted } from 'vue'
import Category from '@/components/Category'
import { useRouter } from 'vue-router'

const queryForm = ref({
  page: 0,
  pageSize: 20,
  code: '',
  conditions: '',
  category: [],
  type: '',
  required: '',
  startTime: '',
  endTime: ''
})

const { proxy } = getCurrentInstance()
const updateTabel = function (value) {
  getList()
}
provide('updateTabel', updateTabel)

const sysNormalDisable = ref([
  { value: 0, label: '启用' },
  { value: -1, label: '禁用' }
])

const replyContent = ref('')

const dataList = ref([])
const loading = ref(true)
const showSearch = ref(true)
const ids = ref([])
const single = ref(true)
const multiple = ref(true)
const total = ref(0)
const title = ref('')
const dateRange = ref([])
const selection = ref([])
const tableRef = ref(null)
const suggestReplyFlag = ref(null)
const clickRow = ref(null)

const data = reactive({
  form: {},
  queryParams: {
    page: 1,
    pageSize: 20,
    code: '',
    conditions: '',
    distributorCode: '',
    category: [],
    type: '',
    required: '',
    userName: '',
    userPhone: ''
  },
  rules: {
    userName: [
      { required: true, message: '用户名称不能为空', trigger: 'blur' },
      {
        min: 2,
        max: 20,
        message: '用户名称长度必须介于 2 和 20 之间',
        trigger: 'blur'
      }
    ],
    userPassword: [
      { required: true, message: '用户密码不能为空', trigger: 'blur' },
      {
        min: 5,
        max: 20,
        message: '用户密码长度必须介于 5 和 20 之间',
        trigger: 'blur'
      }
    ],
    userEmail: [
      {
        type: 'email',
        message: '请输入正确的邮箱地址',
        trigger: ['blur', 'change']
      }
    ],
    userPhone: [
      {
        pattern: /^1[3|4|5|6|7|8|9][0-9]\d{8}$/,
        message: '请输入正确的手机号码',
        trigger: 'blur'
      }
    ]
  }
})

/** 查询用户列表 */
async function getList() {
  loading.value = true
  AdminAPI.getSuggestRecordsByPage(queryForm.value).then((res) => {
    dataList.value = res.data.records

    total.value = res.data.total
    loading.value = false
  })
  loading.value = false
}

function handleNodeClick(node) {
  queryForm.value.category = node

  console.log(queryForm.value)
  getList()
}

function suggestReply(row) {
  suggestReplyFlag.value = true
  clickRow.value = row
}

/** 搜索按钮操作 */
function handleQuery() {
  queryForm.value.pageNum = 1
  if (dateRange.value && dateRange.value.length) {
    queryForm.value.startTime = dateRange.value[0]
    queryForm.value.endTime = dateRange.value[1]
  }
  getList()
}
/** 重置按钮操作 */
function resetQuery() {
  dateRange.value = []
  proxy.resetForm('queryRef')
  handleQuery()
}

const delReply = (row) => {
  proxy.$modal
    .confirm('是否确认删除')
    .then(function () {
      return AdminAPI.deleteReply([row.suggestReplyId])
    })
    .then(async () => {
      getList()
      // const [err, res] = await AdminAPI.getSuggestRecordDetail({
      //   suggestId: clickRow.value.suggestId
      // })
      // if (!err) {
      //   clickRow.value = res.data
      // }
      // suggestReplyFlag.value = false
      proxy.$modal.msgSuccess('删除成功')
    })
    .catch(() => {})
}

/** 删除按钮操作 */
function handleDelete(row) {
  proxy.$modal
    .confirm('是否确认删除记录编号为"' + row.suggestId + '"的数据项？')
    .then(function () {
      return AdminAPI.deleteSuggestRecord([row.suggestId])
    })
    .then(() => {
      getList()
      proxy.$modal.msgSuccess('删除成功')
    })
    .catch(() => {})
}

async function deleteList() {
  ElMessageBox.confirm('确定批量删除选中的记录吗?', '批量删除', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    loading.value = true
    const res = await AdminAPI.deleteSuggestRecord(
      selection.value.map((i) => i.suggestId)
    )
    ElMessage.success('批量删除成功')
    queryForm.page = 1
    getList()
    tableRef.value.clearSelection()
    loading.value = false
  })
}

/** 用户状态修改  */
const handleStatusChange = (row) => {
  // const text = row.curStatus === 0 ? '启用' : '停用'
  // proxy.$modal
  //   .confirm('确认要"' + text + '""' + row.userName + '"用户吗?')
  //   .then(function () {
  //     return AdminAPI.updateUserInfo({
  //       userId: row.userId,
  //       curStatus: row.curStatus
  //     })
  //   })
  //   .then(() => {
  //     proxy.$modal.msgSuccess(text + '成功')
  //   })
  //   .catch(function () {
  //     row.curStatus = row.curStatus === '0' ? '-1' : '0'
  //   })
}
function handleSelect(select) {
  selection.value = select
}

const router = useRouter()

function handleAddNews() {
  router.push({ name: ROUTE_NAME_ENUM.WAREHOUSE_APPEND_ROUTE })
}

const submitReply = async () => {
  // 手动校验
  if (!replyContent.value || !replyContent.value.trim()) {
    ElMessage.warning('请输入回复内容')
    return
  }

  try {
    const run = AdminAPI.replySuggestRecord
    const body = {
      suggestId: clickRow.value.suggestId,
      replyContent: replyContent.value.trim()
    }

    await run(body)

    ElMessage.success('提交成功')
  } catch (error) {
    console.error('提交失败', error)
  } finally {
    suggestReplyFlag.value = false
    getList()
  }
}
const closeDialog = () => {
  suggestReplyFlag.value = false
  replyContent.value = ''
}

getList()
</script>
