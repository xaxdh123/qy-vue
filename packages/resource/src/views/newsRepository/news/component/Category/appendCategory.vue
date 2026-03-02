<template>
  <el-dialog
    :model-value="props.open"
    :title="
      props.cateParams ? (props.disabled ? '查看分类' : '编辑分类') : '新增分类'
    "
    width="1560"
    draggable
    align-center
    @closed="emit('closed')"
  >
    <div v-loading="loading">
      <el-form
        ref="formRef"
        :label-width="80"
        :model="form"
        :rules="rules"
        status-icon
      >
        <el-form-item label="分类名称" :prop="props.name">
          <el-input v-model="form[props.name]" :disabled="props.disabled" />
        </el-form-item>

        <el-row :gutter="20">
          <!--部门数据-->
          <el-col :span="6" :xs="24" v-if="!props.phoneFlag">
            <div class="flex mb-2 justify-items-end items-end">
              <el-input
                class="w-full"
                size="small"
                v-model="deptSearch"
                clearable
                placeholder="输入部门名称,按回车键查询"
                @keydown.enter.prevent="searchDept"
                @clear="searchDept"
              />
            </div>
            <div class="text-orange-400 text-center text-xs">
              ** 提示 选择部门, 部门所有成员自动可见分类 **
            </div>
            <div v-if="depts.length">
              <div v-for="dept in depts" :key="dept">
                <el-checkbox
                  class="font-bold pl-4"
                  :disabled="props.disabled"
                  :model-value="dept.checked"
                  @change="(check) => handleCheckAllChange(dept, check)"
                >
                  部门全选
                </el-checkbox>
                <el-scrollbar
                  height="550px"
                  class="border border-gray-300 border-solid mb-2 p-2 rounded-md"
                >
                  <div class="grid grid-cols-2 mx-2">
                    <el-checkbox
                      class="w-[120px] overflow-hidden truncate"
                      v-for="item in dept.data.filter((val) => val.show)"
                      :model-value="item.checked"
                      :disabled="props.disabled"
                      :key="item"
                      :label="item.deptName"
                      @change="(check) => handleCheckedDeptsChange(item, check)"
                    >
                      <span :class="[item.isDel === -1 ? 'line-through' : '']">
                        {{ item.deptName }}
                      </span>
                    </el-checkbox>
                  </div>
                </el-scrollbar>
              </div>
            </div>
          </el-col>
          <el-col :span="18" :xs="24">
            <div class="mb-2 flex items-end justify-items-end">
              <div class="flex items-end justify-items-end w-full">
                <el-input
                  class="w-[200px] ml-4"
                  size="small"
                  v-model="conditions"
                  clearable
                  placeholder="输入部门名称搜索"
                  @keydown.enter.prevent="search('dept')"
                  @clear="search('dept')"
                />
                <el-input
                  class="w-[200px] ml-4"
                  size="small"
                  v-model="userSearch"
                  clearable
                  placeholder="输入用户名称搜索"
                  @keydown.enter.prevent="search"
                  @clear="search"
                />
                <el-button
                  @click="search"
                  type="primary"
                  size="small"
                  class="ml-4"
                  >查询</el-button
                >
              </div>
            </div>
            <div class="text-orange-400 text-left text-xs">
              ** 选择可见人员【选填】 **
            </div>
            <el-checkbox
              class="font-bold pl-4"
              :disabled="props.disabled"
              :model-value="usersChecked"
              @change="(check) => handleChecuserkAllChange(check)"
            >
              人员全选
            </el-checkbox>

            <div v-if="users.length">
              <el-scrollbar
                height="550px"
                class="border border-gray-300 border-solid mb-2 p-2 rounded-md"
              >
                <div
                  v-for="user in users.filter((val) => val.show)"
                  :key="user"
                >
                  <div class="bg-blue-50 p-1">
                    <el-checkbox
                      class="font-bold"
                      :model-value="user.checked"
                      :disabled="props.disabled"
                      @change="
                        (check) => handleCheckAllChange(user, check, 'user')
                      "
                    >
                      部门:{{ user.deptName }}
                    </el-checkbox>
                  </div>
                  <div class="grid grid-cols-8 mx-2 pl-4 mb-2">
                    <el-checkbox
                      class="w-[120px] overflow-hidden truncate"
                      v-for="item in user.data.filter((val) => val.show)"
                      :model-value="item.checked"
                      :key="item"
                      :disabled="props.disabled"
                      :label="item.userName"
                      @change="
                        (check) =>
                          handleCheckedDeptsChange(item, check, 'user', user)
                      "
                    >
                      <div class="w-full truncate">
                        {{ item.userName }}
                      </div>
                    </el-checkbox>
                  </div>
                </div>
              </el-scrollbar>
            </div>
          </el-col>
        </el-row>

        <div class="text-right">
          <el-button type="primary" @click="confirm" :disabled="props.disabled">
            提交
          </el-button>
          <el-button @click="emit('closed')"> 取消 </el-button>
        </div>
      </el-form>
    </div>
  </el-dialog>
</template>

<script setup>
import { ElMessage } from 'element-plus'
import { PermissionApiAPI } from '@qiyin/api/__generated__/index'

const props = defineProps({
  open: {
    type: Boolean,
    default: false
  },
  disabled: {
    type: Boolean,
    default: false
  },
  parentCateCode: {
    type: String,
    default: ''
  },
  cateParams: {
    type: Object,
    default: null
  },
  detail: {
    type: Object,
    default: null
  },
  createApi: {
    type: Function,
    default: () => {}
  },
  updateApi: {
    type: Function,
    default: () => {}
  },
  getApi: {
    type: Function,
    default: () => {}
  },
  code: {
    type: String,
    default: ''
  },
  name: {
    type: String,
    default: 'cateName'
  }
})
const usersChecked = ref(false)
const conditions = ref('')
const userSearch = ref('')
const deptSearch = ref('')
const depts = ref([])
const users = ref([])
const emit = defineEmits(['closed', 'success'])
const formRef = ref(null)
const loading = ref(false)
const form = reactive({
  parentCateCode: props.parentCateCode,
  [props.name]: '',
  sortNo: 1
})

async function handleCheckAllChange(data, check, tag = 'dept') {
  if (tag === 'dept') {
    depts.value[0].data.forEach((val) => {
      val.checked = check
    })
    depts.value[0].checked = check
  } else {
    const index = users.value.findIndex((val) => val === data)
    users.value[index].data.forEach((val) => {
      val.checked = check
    })
    users.value[index].checked = check
  }
}

function searchDept() {
  depts.value[0].data.forEach((val) => {
    val.show = false
    if (val.deptName.includes(deptSearch.value)) {
      val.show = true
    }
  })
}

function search() {
  users.value.forEach((val) => {
    val.show = false
    if (val?.deptName && val?.deptName.includes(conditions.value)) {
      val.data.forEach((item) => {
        item.show = false
        if (item?.userName && item?.userName.includes(userSearch.value)) {
          // 查找人员后 将部门和人员的显示值设为true
          item.show = true
          val.show = true
        }
      })
    }
  })
}

function handleChecuserkAllChange(check) {
  users.value.forEach((val) => {
    ;(val.checked = check),
      val.data.forEach((item) => {
        item.checked = check
      })
  })
  usersChecked.value = check
}

function handleCheckedDeptsChange(item, check, tag = 'dept', select) {
  if (tag === 'dept') {
    const index = depts.value[0].data.findIndex((val) => val === item)

    depts.value[0].data[index].checked = check
    const allcheck = depts.value[0].data.every((val) => val.checked === true)
    if (allcheck) {
      depts.value[0].checked = true
    } else {
      depts.value[0].checked = false
    }
  } else {
    const curIndex = users.value.findIndex((val) => val === select)

    const index = users.value[curIndex].data.findIndex((val) => val === item)
    users.value[curIndex].data[index].checked = check
    const allcheck = users.value[curIndex].data.every(
      (val) => val.checked === true
    )
    if (allcheck) {
      users.value[curIndex].checked = true
    } else {
      users.value[curIndex].checked = false
    }
    usersChecked.value = users.value.every((val) => val.checked === true)
  }
}

const rules = reactive({
  [props.name]: [
    { type: 'string', required: true, message: '分类名称不能为空' }
  ],
  sortNo: [{ type: 'number', required: true, message: '请输入分类排序' }]
})

async function confirm() {
  if (!formRef.value) return
  await formRef.value.validate(async (valid, fields) => {
    if (valid) {
      const api = props.cateParams ? props.updateApi : props.createApi
      const result = await api({
        ...form,
        [props.name]: `${form[props.name]}`,
        isDel: 0,
        knowCateRelList: [
          ...users.value
            .map((val) =>
              val.data
                .filter((val) => val.checked)
                .map((item) => ({
                  userId: item.userId,
                  deptId: '',
                  userName: item.userName,
                  deptName: ''
                }))
            )
            .flat(),
          ...depts.value[0].data
            .filter((val) => val.checked)
            .map((val) => ({
              userId: '',
              deptId: val.deptId,
              userName: '',
              deptName: val.deptName
            }))
        ]
      })

      if (result.code === 200) {
        ElMessage.success(result.msg)
        emit('success')
      } else {
        ElMessage.error(result.msg)
      }
    }
  })
}

function getDeptTree() {
  PermissionApiAPI.listUsingGET().then((response) => {
    if (props.detail) {
      let data = response.data.map((vals) => {
        const index = props.detail.knowCateRelList.findIndex(
          (val) => val.deptId === vals.deptId
        )
        if (index > -1) {
          return { ...vals, checked: true, show: true }
        } else {
          return {
            checked: false,
            ...vals,
            show: true
          }
        }
      })
      let checked = data.every((val) => val.checked === true)
      depts.value = [
        {
          show: true,
          checked,
          data
        }
      ]
    } else {
      depts.value = [
        {
          checked: false,
          data: response.data.map((val) => ({
            checked: false,
            ...val,
            show: true
          }))
        }
      ]
    }
  })
}

function getUsers() {
  PermissionApiAPI.listUsingGET4().then((response) => {
    let deps = []
    // 传入值

    response.rows.forEach((vals) => {
      const indexCur = deps.findIndex((val) => val.deptId === vals.deptId)

      const index = props?.detail?.knowCateRelList.findIndex(
        (val) => val.userId === vals.userId
      )

      // 部门分类
      if (indexCur > -1) {
        deps[indexCur].data.push({
          ...vals,
          checked: index > -1 ? true : false,
          show: true
        })
        deps[indexCur] = {
          deptId: vals.deptId,
          deptName: depts.value[0].data.find(
            (val) => val.deptId === vals.deptId
          )?.deptName,
          data: deps[indexCur].data,
          show: true,
          checked: deps[indexCur].data.every((val) => val.checked)
        }
      } else {
        let data = [{ ...vals, checked: index > -1 ? true : false, show: true }]
        deps.push({
          deptId: vals.deptId,
          deptName: depts.value[0].data.find(
            (val) => val.deptId === vals.deptId
          )?.deptName,
          data,
          show: true,
          checked: data.every((val) => val.checked)
        })
      }
    })
    users.value = deps
  })
}

async function init() {
  loading.value = true

  getDeptTree()
  getUsers()
  loading.value = false
}
init()
if (props.cateParams) Object.assign(form, props.cateParams)
</script>
