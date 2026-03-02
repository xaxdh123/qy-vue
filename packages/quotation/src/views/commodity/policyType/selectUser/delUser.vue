<template>
  <div class="app-container">
    <div class="flex mb-4 justify-start">
      <div class="whitespace-nowrap">已选人员</div>
      <div class="tag-wrapper ml-2">
        <el-scrollbar>
          <el-tag
            v-for="s in showFlag ? selection : selection.slice(0, 50)"
            :key="s.userId"
            closable
            class="mr-1 mb-0.5"
            @close="handleCloseTag(s)"
          >
            {{ s.userName }}
          </el-tag>
          <el-tag
            v-if="selection.length > 50 && !showFlag"
            type="info"
            @click="showFlag = true"
          >
            +{{ selection.length - 50 }}更多
          </el-tag>
          <el-tag v-if="showFlag" type="info" @click="showFlag = false">
            收起
          </el-tag>
        </el-scrollbar>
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
            show-checkbox
            @check="selectDept"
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
          height="500px"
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
        </el-table>
        <!-- <pagination
          v-show="total > 0"
          v-model:page="queryParams.pageNum"
          v-model:limit="queryParams.pageSize"
          :total="total"
          @pagination="getList"
        /> -->
      </el-col>
    </el-row>
    <div class="flex justify-end mt-5">
      <el-button @click="handleClosed">取消</el-button
      ><el-button @click="confirm">确定</el-button>
    </div>
  </div>
</template>

<script setup name="User" lang="ts">
import { PermissionApiAPI } from '@qiyin/api/__generated__/index'
import { usePaginationSelect } from '@qiyin/hooks'
import { reactive, ref, watch, getCurrentInstance, toRefs, nextTick } from 'vue'
import type { ComponentInternalInstance } from 'vue'

const { proxy } = getCurrentInstance() as ComponentInternalInstance

// interface

type PropsType = {
  open: boolean
  /**
   * 默认选中的车间编码
   */
  defaultCodes?: []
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
  code?: String
}

const props = withDefaults(defineProps<PropsType>(), {
  open: false,
  defaultCodes: () => [],
  single: false,
  queryFun: null,
  width: '1500px',
  phoneFlag: false,
  code: ''
})

const userList = ref([])
const loading = ref(true)
const showSearch = ref(true)
const total = ref(0)
const dateRange = ref([])
const deptName = ref('')
const deptOptions = ref<any>(undefined)
const showFlag = ref(false)
const tableRef = ref<InstanceType<typeof ElTable> | null>(null)
const deptIdlist = ref([])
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
    deptId: undefined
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
  console.log(value, data)
  return data.deptName.indexOf(value) !== -1
}
/** 根据名称筛选部门树 */
watch(deptName, (val) => {
  ;(proxy?.$refs.deptTreeRef as InstanceType<typeof ElTree>).filter(val)
})
/** 查询部门下拉树结构 */
function getDeptTree() {
  PermissionApiAPI.listUsingGET().then((response) => {
    let obj = {
      deptName: '所有部门',
      deptId: '',
      children: response.data
    }

    deptOptions.value = [obj]
  })
}
/** 查询用户列表 */
function getList(obj = null) {
  loading.value = true

  if (data.queryParams.deptIdList && data.queryParams.deptIdList.length === 0) {
    userList.value = []
    tableRef.value.clearSelection()
    loading.value = false
    total.value = 0
    return
  }
  if (props.queryFun) {
    const body = {
      ...data.queryParams,
      page: data.queryParams.pageNum,
      phoneNumber: data.queryParams.phonenumber,
      code: props.code
    }
    props.queryFun(body).then((res) => {
      loading.value = false
      userList.value = res.data
      total.value = res.data.length
      nextTick(() => {
        if (obj) {
          if (obj.flag) {
            nextTick(() => {
              userList.value.forEach((item) => {
                tableRef.value.toggleRowSelection(item, true)
                let arr = selection.value.filter(
                  (i) => i.userId === item.userId
                )
                if (arr.length === 0) {
                  selection.value.push(item)
                }
              })
            })
          } else {
            if (obj.node.deptId === '') {
              tableRef.value.clearSelection()
              selection.value = []
            } else {
              selection.value = selection.value.filter(
                (i) => i.deptId !== obj.node.deptId
              )

              // console.log(123132123, obj, userList.value)
              tableRef.value.clearSelection()
              userList.value.forEach((item) => {
                tableRef.value.toggleRowSelection(item, true)
              })
            }
          }
        }
      })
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
  data.queryParams.deptIdList = [d.deptId]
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
  emit('add', selection.value, false)
}

async function init() {
  getDeptTree()
  getList()
}
const selectDept = async (node, obj) => {
  // console.log('点击了', node, obj)
  obj.checkedNodes = obj.checkedNodes.filter((i) => i.deptId !== '')
  let flag = false
  if (obj.checkedNodes.length > deptIdlist.value.length) {
    flag = true
  }

  data.queryParams.deptIdList = obj.checkedNodes.map((i) => i.deptId)
  deptIdlist.value = obj.checkedNodes.map((i) => i.deptId)

  await getList({ flag: flag, node: node })
}
init()
</script>
