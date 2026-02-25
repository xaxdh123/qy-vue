<template>
  <div v-compute>
    <div class="text-3xl">会员等级列表</div>
  </div>
  <div class="app-container flex !p-0">
    <el-aside
      class="override-aside p-0 !w-[220px]"
      style="border-right: 1px solid #d1d5db"
    >
      <div class="px-2 py-1">
        <el-input
          v-model="distributorQuery.conditions"
          placeholder="请输入分销商名称"
          clearable
          prefix-icon="Search"
          class="mb-1"
          @input="getDistributorList"
        />
        <div class="h-full max-h-[600px]">
          <el-tree
            ref="deptTreeRef"
            :data="distributorList"
            :props="{ label: 'distributorName', children: 'children' }"
            :expand-on-click-node="false"
            highlight-current
            default-expand-all
            @node-click="handleNodeClick"
          />
        </div>
      </div>
    </el-aside>
    <el-main class="p-1 pl-5">
      <el-form
        v-show="showSearch"
        ref="queryRef"
        :model="queryParams"
        :inline="true"
        label-width="68px"
      >
        <el-form-item style="width: 258px">
          <el-date-picker
            v-model="dateRange"
            value-format="YYYY-MM-DD"
            type="daterange"
            range-separator="-"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
          />
        </el-form-item>
        <el-form-item prop="userName">
          <el-input
            v-model="queryParams.userName"
            placeholder="请输入用户名称"
            clearable
            style="width: 150px"
            @keyup.enter="handleQuery"
            @clear="handleQuery({ page: 1 })"
          />
        </el-form-item>
        <el-form-item prop="userPhone">
          <el-input
            v-model="queryParams.userPhone"
            placeholder="请输入手机号码"
            clearable
            style="width: 150px"
            @keyup.enter="handleQuery"
            @clear="handleQuery({ page: 1 })"
          />
        </el-form-item>
        <el-form-item prop="curStatus">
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
        </el-form-item>
        <el-form-item>
          <el-button type="primary" icon="Search" @click="handleQuery">
            搜索
          </el-button>
          <el-button icon="Refresh" @click="resetQuery"> 重置 </el-button>
        </el-form-item>
      </el-form>

      <el-table
        border
        height="640px"
        v-loading="loading"
        :data="userList"
        row-key="userId"
      >
        <el-table-column type="selection" width="50" align="center" />
        <el-table-column
          key="userId"
          label="用户编号"
          align="center"
          prop="userId"
        />
        <el-table-column
          key="userName"
          label="用户名称"
          align="center"
          prop="userName"
        />
        <el-table-column
          key="userPhone"
          label="手机号码"
          align="center"
          prop="userPhone"
          width="120"
        />
        <el-table-column
          key="systemUserName"
          label="邀请人"
          align="center"
          prop="systemUserName"
          :show-overflow-tooltip="true"
        />
        <!-- <el-table-column
            key="marketRole"
            label="商品可见范围角色"
            align="center"
            prop="marketRole"
            :show-overflow-tooltip="true"
          >
            <template #default="{ row }">
              {{
                row?.marketRole
                  ? row.marketRole.map((val) => val.roleName).join(",")
                  : "暂无"
              }}
            </template>
          </el-table-column> -->
        <el-table-column
          key="marketStrategy"
          label="报价策略"
          align="center"
          prop="marketStrategy"
          :show-overflow-tooltip="true"
        >
          <template #default="{ row }">
            {{ row?.marketStrategy?.strategyTypeName }}
          </template>
        </el-table-column>
        
        <el-table-column key="curStatus" label="状态" align="center">
          <template #default="scope">
            <el-switch
              v-model="scope.row.curStatus"
              :active-value="0"
              :inactive-value="-1"
              @change="handleStatusChange(scope.row)"
            />
          </template>
        </el-table-column>
        <el-table-column
          label="创建时间"
          align="center"
          prop="createTime"
          width="160"
        >
          <template #default="scope">
            <span>{{ parseTime(scope.row.createTime) }}</span>
          </template>
        </el-table-column>
        <el-table-column
          label="操作"
          align="center"
          width="150"
          class-name="small-padding fixed-width"
        >
          <template #default="scope">
            <el-tooltip content="修改" placement="top">
              <el-button
                v-hasPermi="['market:user:edit']"
                link
                icon="Edit"
                type="primary"
                @click="handleUpdate(scope.row)"
              />
            </el-tooltip>
            <el-tooltip content="删除" placement="top">
              <el-button
                v-hasPermi="['market:user:remove']"
                link
                icon="Delete"
                type="primary"
                @click="handleDelete(scope.row)"
              />
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>
      <div class="flex justify-end">
        <pagination
          v-show="total > 0"
          v-model:page="queryParams.page"
          v-model:limit="queryParams.pageSize"
          :total="total"
          @pagination="getList"
        />
      </div>
    </el-main>

    <!-- 添加或修改用户配置对话框 -->
    <el-dialog
      draggable
      v-model="open"
      :title="title"
      width="960px"
      append-to-body
      z-index="2000"
      align-center
    >
      <el-form ref="userRef" :model="form" :rules="rules" label-width="120px">
        <el-row>
          <el-col :span="12">
            <el-form-item label="	用户名称" prop="userName">
              <el-input
                v-model="form.userName"
                placeholder="请输入用户名称"
                maxlength="30"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="用户邮箱" prop="userEmail">
              <el-input
                v-model="form.userEmail"
                placeholder="请输入用户邮箱"
                maxlength="50"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="手机号码" prop="userPhone">
              <el-input
                v-model="form.userPhone"
                placeholder="请输入手机号码"
                maxlength="11"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="24">
            <div class="flex">
              <el-form-item prop="systemUserName" label="关联渠道商">
                <div
                  v-if="form.systemUserName"
                  class="border border-solid border-gray-300 pr-1 min-w-[200px] min-h-[30px]"
                >
                  <el-tag v-if="form.systemUserName" class="ml-1 mb-1">{{
                    form.systemUserName
                  }}</el-tag>
                </div>
                <template v-else>
                  <el-input
                    type="textarea"
                    rows="4"
                    class="min-w-[660px]"
                    placeholder="请选择人员"
                  ></el-input>
                </template>
              </el-form-item>
              <el-button
                type="success"
                class="ml-2"
                @click="editSystem(form.systemUserId)"
              >
                选择邀请人
              </el-button>
            </div>
          </el-col>
        </el-row>
     

        <el-row>
          <el-col :span="12">
            <el-form-item
              v-if="form.userId == undefined"
              label="用户名称"
              prop="userName"
            >
              <el-input
                v-model="form.userName"
                placeholder="请输入用户名称"
                maxlength="30"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item
              v-if="form.userId == undefined"
              label="用户密码"
              prop="password"
            >
              <el-input
                v-model="form.password"
                placeholder="请输入用户密码"
                type="password"
                maxlength="20"
                show-password
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="状态">
              <el-radio-group v-model="form.curStatus">
                <el-radio
                  v-for="dict in sysNormalDisable"
                  :key="dict.value"
                  :label="dict.value"
                >
                  {{ dict.label }}
                </el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="24">
            <el-form-item label="用户简介">
              <el-input
                v-model="form.userIntroduce"
                type="textarea"
                placeholder="请输入内容"
              />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="submitForm"> 确 定 </el-button>
          <el-button @click="cancel"> 取 消 </el-button>
        </div>
      </template>
    </el-dialog>
    <!-- 用户导入对话框 -->

    <!-- 选择可见范围 -->
    <selecVisible
      v-if="openDialog"
      :open="openDialog"
      :defaultCodes="form?.userVisibleWares ? [form.userVisibleWares] : []"
      @close="openDialog = false"
      @add="handleAddVisible"
    />
    <selectSystem
      v-if="openSystem"
      :open="openSystem"
      :defaultCodes="form?.systemUserId ? [form.systemUserId] : []"
      @close="openSystem = false"
      @add="handleAddSystem"
    />
  </div>
</template>

<script setup name="User">
import { getToken } from '@/utils/auth'
import {
  changeUserStatus,
  listUser,
  resetUserPwd,
  delUser,
  getUser,
  updateUser,
  addUser,
  deptTreeSelect
} from '@/api/system/user'
import { AdminAPI } from '@api/index'
import { ElMessage } from 'element-plus'
import { getTime } from '@/utils'
import selecVisible from '@/components/selectVisible'
import selectSystem from '@/components/selectSystem'
import { Search } from '@element-plus/icons-vue'

const router = useRouter()
const { proxy } = getCurrentInstance()
// const { sysNormalDisable, sysUserSex } = proxy.useDict(
//   'sysNormalDisable',
//   'sysUserSex'
// )
const sysNormalDisable = ref([
  { value: 0, label: '启用' },
  { value: -1, label: '禁用' }
])

const tagValue = ref([])
const userList = ref([])
const open = ref(false)
const openDialog = ref(false)
const openSystem = ref(false)
const tempList = ref()
const loading = ref(true)
const showSearch = ref(true)
const ids = ref([])
const single = ref(true)
const multiple = ref(true)
const total = ref(0)
const title = ref('')
const dateRange = ref([])
const deptName = ref('')
const deptOptions = ref(undefined)
const initPassword = ref(undefined)
const postOptions = ref([])
const roleOptions = ref([])

const distributorList = ref([])
const distributorQuery = reactive({
  page: 0,
  pageSize: 1000,
  code: '',
  conditions: ''
})

/** * 用户导入参数 */
const upload = reactive({
  // 是否显示弹出层（用户导入）
  open: false,
  // 弹出层标题（用户导入）
  title: '',
  // 是否禁用上传
  isUploading: false,
  // 是否更新已经存在的用户数据
  updateSupport: 0,
  // 设置上传的请求头部
  headers: { Authorization: 'Bearer ' + getToken() },
  // 上传的地址
  url: import.meta.env.VITE_APP_BASE_API + '/system/user/importData'
})
// 列显隐信息
const columns = ref([
  { key: 0, label: '用户编号', visible: true },
  { key: 1, label: '用户名称', visible: true },
  { key: 2, label: '用户昵称', visible: true },
  { key: 3, label: '部门', visible: true },
  { key: 4, label: '手机号码', visible: true },
  { key: 5, label: '状态', visible: true },
  { key: 6, label: '创建时间', visible: true }
])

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

const { queryParams, form, rules } = toRefs(data)

/** 通过条件过滤节点  */
const filterNode = (value, data) => {
  if (!value) return true
  return data.label.indexOf(value) !== -1
}
/** 根据名称筛选部门树 */
watch(deptName, (val) => {
  proxy.$refs.deptTreeRef.filter(val)
})
/** 查询部门下拉树结构 */
function getDeptTree() {
  deptTreeSelect().then((response) => {
    deptOptions.value = response.data
  })
}
/** 查询用户列表 */
function getList() {
  loading.value = true
  const body = {
    ...queryParams.value,
    conditions: queryParams.value.conditions.trim(),
    userName: queryParams.value.userName.trim(),
    userPhone: queryParams.value.userPhone.trim(),
    startTime: dateRange.value?.length ? dateRange.value[0] : '',
    endTime: dateRange.value?.length ? dateRange.value[1] : ''
  }
  AdminAPI.getUserList(body).then((res) => {
    userList.value = res.data.records
    total.value = res.data.total
    loading.value = false
  })
}

function getDistributorList() {
  AdminAPI.getDistributorPage(distributorQuery).then((res) => {
    const result = [
      {
        distributorCode: '',
        distributorName: '全部',
        children: res.data.records
      }
    ]
    distributorList.value = result
  })
}

function handleNodeClick(node) {
  queryParams.value.distributorCode = node.distributorCode
  getList()
}

/** 搜索按钮操作 */
function handleQuery() {
  queryParams.value.page = 1
  getList()
}
/** 重置按钮操作 */
function resetQuery() {
  dateRange.value = []
  proxy.resetForm('queryRef')
  handleQuery()
}
/** 删除按钮操作 */
function handleDelete(row) {
  const userIds = row.userId || ids.value
  proxy.$modal
    .confirm('是否确认删除用户编号为"' + userIds + '"的数据项？')
    .then(function () {
      return AdminAPI.updateUserInfo({
        userId: row.userId,
        isDel: -1
      })
    })
    .then(() => {
      getList()
      proxy.$modal.msgSuccess('删除成功')
    })
    .catch(() => {})
}

/** 用户状态修改  */
function handleStatusChange(row) {
  const text = row.curStatus === 0 ? '启用' : '停用'
  proxy.$modal
    .confirm('确认要"' + text + '""' + row.userName + '"用户吗?')
    .then(function () {
      return AdminAPI.updateUserInfo({
        userId: row.userId,
        curStatus: row.curStatus,
        isDel: 0
      })
    })
    .then(() => {
      proxy.$modal.msgSuccess(text + '成功')
    })
    .catch(function () {
      row.curStatus = row.curStatus === '0' ? '-1' : '0'
    })
}
/** 重置操作表单 */
function reset() {
  form.value = {
    userName: '',
    userPhone: '',
    userPassword: '',
    userAvatar: '',
    userEmail: '',
    userIntroduce: '',
    loginIp: '',
    loginDate: '',
    curStatus: 0,
    isDel: 0,
    createTime: '',
    updateTime: '',
    distributorCode: ''
  }
  tagValue.value = []
  // proxy.resetForm('userRef')
}
/** 取消按钮 */
function cancel() {
  open.value = false
  reset()
}

/** 修改按钮操作 */
function handleUpdate(row) {
  reset()
  form.value = JSON.parse(JSON.stringify(row))
  console.log(row, 21123312)
  tagValue.value = JSON.parse(JSON.stringify([row.userVisibleWares]))
  open.value = true
  title.value = '修改用户'
}
const userRef = ref()

function editSystem(data) {
  openSystem.value = true
}

function handleAddSystem(data) {
  form.value.systemUserName = data[0].userName
  form.value.systemUserId = data[0].userId
  openSystem.value = false
}

function editMarket(data) {
  tempList.value = data
  openDialog.value = true
}

function handleAddVisible(data) {
  form.value.userVisibleWares = data?.[0]?.visibleId ?? null
  form.value.userVisibleWareName = data?.[0]?.visibleName ?? null
  openDialog.value = false
}

/** 提交按钮 */
function submitForm() {
  userRef.value.validate((valid) => {
    if (valid) {
      const body = {
        ...form.value
      }
      AdminAPI.updateUserInfo(body).then((response) => {
        ElMessage.success('修改成功')
        open.value = false
        getList()
      })
    }
  })
}

// getDeptTree()
getList()
getDistributorList()
</script>
