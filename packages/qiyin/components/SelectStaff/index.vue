<template>
  <qy-dialog
    :model-value="props.open"
    :width="props.width"
    top="20px"
    title="选择人员"
    destroy-on-close
    draggable
    @opened="init"
    @cancel="handleClosed"
    @confirm="confirm"
  >
    <div class="app-container">
      <div class="flex mb-4 justify-start">
        <div class="whitespace-nowrap">已选人员</div>
        <div class="tag-wrapper ml-2">
          <el-tag
            v-for="s in selection"
            :key="s.userId"
            closable
            class="mr-1 mb-0.5"
            @close="handleCloseTag(s)"
          >
            {{ s.userName }}
          </el-tag>
        </div>
      </div>
      <el-row :gutter="20">
        <!--部门数据-->
        <el-col :span="6" :xs="24" v-if="!props.phoneFlag">
          <div class="head-container">
            <el-input
              v-model="deptName"
              placeholder="请输入部门名称"
              clearable
              prefix-icon="Search"
              style="margin-bottom: 20px"
            />
          </div>
          <div class="head-container max-h-[550px] overflow-y-auto">
            <el-tree
              ref="deptTreeRef"
              :data="deptOptions"
              :props="{ label: 'deptName', children: 'children' }"
              :expand-on-click-node="false"
              :filter-node-method="filterNode"
              highlight-current
              default-expand-all
              @node-click="handleNodeClick"
            />
          </div>
        </el-col>
        <!--用户数据-->
        <el-col :span="18" :xs="24">
          <el-form
            v-show="showSearch"
            ref="queryRef"
            :model="queryParams"
            :inline="true"
            label-width="68px"
          >
            <el-form-item label="用户名称" prop="userName">
              <el-input
                v-model="queryParams.userName"
                placeholder="请输入用户名称"
                clearable
                style="width: 240px"
                @keyup.enter="handleQuery"
              />
            </el-form-item>
            <el-form-item label="用户昵称" prop="nickName">
              <el-input
                v-model="queryParams.nickName"
                placeholder="请输入用户名称"
                clearable
                style="width: 240px"
                @keyup.enter="handleQuery"
              />
            </el-form-item>
            <el-form-item label="手机号码" prop="phonenumber">
              <el-input
                v-model="queryParams.phonenumber"
                placeholder="请输入手机号码"
                clearable
                style="width: 240px"
                @keyup.enter="handleQuery"
              />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" icon="Search" @click="handleQuery">
                搜索
              </el-button>
              <el-button icon="Refresh" @click="resetQuery"> 重置 </el-button>
            </el-form-item>
          </el-form>

          <el-table
            ref="tableRef"
            v-loading="loading"
            :data="userList"
            row-key="userId"
            :highlight-current-row="props.single"
            @selection-change="handleSelectionChange"
            @current-change="handleCurrentChange"
            @row-click="pushRow"
          >
            <el-table-column
              v-if="!props.single"
              type="selection"
              width="50"
              align="center"
              reserve-selection
            />
            <el-table-column
              v-if="columns[0].visible"
              key="userId"
              label="用户编号"
              align="center"
              prop="userId"
            />
            <el-table-column
              v-if="columns[1].visible"
              key="userName"
              label="用户名称"
              align="center"
              prop="userName"
              :show-overflow-tooltip="true"
            />
            <el-table-column
              v-if="columns[2].visible"
              key="nickName"
              label="用户昵称"
              align="center"
              prop="nickName"
              :show-overflow-tooltip="true"
            />
            <el-table-column
              v-if="columns[3].visible && props.queryFun"
              key="deptName"
              label="部门"
              align="center"
              prop="deptName"
              :show-overflow-tooltip="true"
            />
            <el-table-column
              v-else-if="columns[3].visible"
              key="dept.deptName"
              label="部门"
              align="center"
              prop="dept.deptName"
              :show-overflow-tooltip="true"
            />
            <el-table-column
              v-if="columns[4].visible && props.queryFun"
              key="phoneNumber"
              label="手机号码"
              align="center"
              prop="phoneNumber"
              width="120"
            />
            <el-table-column
              v-else-if="columns[4].visible"
              key="phonenumber"
              label="手机号码"
              align="center"
              prop="phonenumber"
              width="120"
            />
            <el-table-column
              v-if="columns[6].visible"
              label="创建时间"
              align="center"
              prop="createTime"
              width="160"
            >
              <template #default="scope">
                <span>{{ YYYYMMDD(scope.row.createTime) }}</span>
              </template>
            </el-table-column>
          </el-table>
          <pagination
            v-show="total > 0"
            v-model:page="queryParams.pageNum"
            v-model:limit="queryParams.pageSize"
            :total="total"
            @pagination="getList"
          />
        </el-col>
      </el-row>
    </div>
  </qy-dialog>
</template>

<script setup name="User" lang="ts">
import { PermissionApiAPI } from '@qiyin/api/__generated__/index'
import { usePaginationSelect } from '@qiyin/hooks'
import { reactive, ref, watch, getCurrentInstance, toRefs } from 'vue'
import type { ComponentInternalInstance } from 'vue'
import type { CodeTemplate } from '@qiyin/types'
import qyDialog from '@qiyin/components/qyDialog/index.vue'
import { ElTable } from 'element-plus'
import { YYYYMMDD } from '@qiyin/utils'

const { proxy } = getCurrentInstance() as ComponentInternalInstance

// interface

type PropsType = {
  open: boolean
  /**
   * 默认选中的人员编码
   */
  defaultCodes?: CodeTemplate[]
  /**
   * 是否单选
   */
  single?: boolean
  /**
   * 未绑定利润表用户接口
   */
  queryFun?: Function
  width?: String
  phoneFlag?: Boolean
}

const props = withDefaults(defineProps<PropsType>(), {
  open: false,
  defaultCodes: () => [],
  single: false,
  queryFun: null,
  width: '1500px',
  phoneFlag: false
})

const userList = ref([])
const loading = ref(true)
const showSearch = ref(true)
const total = ref(0)
const dateRange = ref([])
const deptName = ref('')
const deptOptions = ref<any>(undefined)
const tableRef = ref<InstanceType<typeof ElTable> | null>(null)

const { selection, setDefaultSelect, pushRow } = usePaginationSelect({
  tableRef,
  service: PermissionApiAPI.getUserByIdUsingPost,
  defaultCodes: props.defaultCodes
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
    pageNum: 1,
    pageSize: 10,
    userName: undefined,
    phonenumber: undefined,
    status: undefined,
    deptId: undefined,
    nickName: undefined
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
    nickName: [
      { required: true, message: '用户昵称不能为空', trigger: 'blur' }
    ],
    password: [
      { required: true, message: '用户密码不能为空', trigger: 'blur' },
      {
        min: 5,
        max: 20,
        message: '用户密码长度必须介于 5 和 20 之间',
        trigger: 'blur'
      }
    ],
    email: [
      {
        type: 'email',
        message: '请输入正确的邮箱地址',
        trigger: ['blur', 'change']
      }
    ],
    phonenumber: [
      {
        pattern: /^1[3|4|5|6|7|8|9][0-9]\d{8}$/,
        message: '请输入正确的手机号码',
        trigger: 'blur'
      }
    ]
  }
})

const { queryParams, form, rules } = toRefs(data)
const emit = defineEmits(['close', 'add'])

/** 通过条件过滤节点  */
const filterNode = (value: any, data: any) => {
  if (!value) return true
  return data.deptName.indexOf(value) !== -1
}
/** 根据名称筛选部门树 */
watch(deptName, (val) => {
  ;(proxy?.$refs.deptTreeRef as InstanceType<typeof ElTree>).filter(val)
})
/** 查询部门下拉树结构 */
function getDeptTree() {
  PermissionApiAPI.listUsingGET().then((response) => {
    deptOptions.value = response.data as any
  })
}
/** 查询用户列表 */
function getList() {
  loading.value = true
  if (props.queryFun) {
    console.log(data)
    const body = {
      ...data.queryParams,
      page: data.queryParams.pageNum,
      phoneNumber: data.queryParams.phonenumber
    }
    props.queryFun(body).then((res) => {
      loading.value = false
      userList.value = res.data.records
      total.value = (res as any).data.total
    })
  } else {
    PermissionApiAPI.listUsingGET4(data.queryParams).then((res) => {
      loading.value = false
      userList.value = res.rows
      total.value = (res as any).total
    })
  }
}

function handleClosed() {
  emit('close')
}

/** 节点单击事件 */
function handleNodeClick(d: any) {
  data.queryParams.deptId = d.deptId
  handleQuery()
}
/** 搜索按钮操作 */
function handleQuery() {
  data.queryParams.pageNum = 1
  getList()
}
/** 重置按钮操作 */
function resetQuery() {
  dateRange.value = []
  ;(proxy as any).resetForm('queryRef')
  handleQuery()
}
/** 选择条数  */
function handleSelectionChange(selectedRows: any) {
  selection.value = selectedRows
}

function handleCurrentChange(row: any) {
  if (!props.single) return
  if (row) {
    ;(proxy?.$refs.tableRef as InstanceType<typeof ElTable>).setCurrentRow(row)
    selection.value = [row]
  }
}

function handleCloseTag(value: any) {
  selection.value = selection.value.filter((i) => i.userId !== value.userId)
  // 工艺必选属性
  const selectedRows = (
    proxy?.$refs.tableRef as InstanceType<typeof ElTable>
  ).getSelectionRows()
  const row = selectedRows.find(
    (i: { userId: any }) => i.userId === value.userId
  )
  if (row)
    (proxy?.$refs.tableRef as InstanceType<typeof ElTable>).toggleRowSelection(
      row,
      false
    )
}

function confirm() {
  emit('add', selection.value)
}

async function init() {
  await setDefaultSelect()
  getDeptTree()
  getList()
}
</script>
