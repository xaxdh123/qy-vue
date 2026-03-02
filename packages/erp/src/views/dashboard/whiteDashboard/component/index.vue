<template>
  <div>
    <div class="app-container">
      <div v-if="initLoading" class="w-9/12 mx-auto">
        <el-skeleton :rows="17" animated />
      </div>
      <div v-else>
        <div class="flex items-center w-9/12 mx-auto">
          <router-link
            v-if="!props.showSubmit"
            :to="{ name: 'WhiteDashboard' }"
            style="display: flex"
            class="hover:text-blue-500 transition-colors"
          >
            <el-icon :size="24" style="margin: auto">
              <Back />
            </el-icon>
            <h1>{{ title[route.name] }}</h1>
          </router-link>
          <h2 v-else>新增可见范围</h2>
        </div>
        <el-row justify="center">
          <el-col :span="12">
            <el-form
              ref="formRef"
              :label-width="100"
              :rules="rules"
              :model="form"
              label-position="right"
            >
              <el-col>
                <el-form-item label="名称" prop="boardName">
                  <el-input
                    v-model="form.boardName"
                    placeholder="请输入名称"
                    :disabled="isReadonly"
                  />
                </el-form-item>
                <el-col>
                  <el-col>
                    <el-form-item label="常规白板">
                      <el-radio-group
                        v-model="form.isNormal"
                        style="margin: -4px 20px"
                        :disabled="isReadonly"
                        @change="changeRadio"
                      >
                        <el-radio :label="1" size="large"> 是 </el-radio>
                        <el-radio :label="0" size="large"> 否 </el-radio>
                      </el-radio-group>
                    </el-form-item>
                    <el-form-item label="状态集" prop="stateList">
                      <div
                        class="border border-solid border-gray-300 pr-1 w-full min-h-[80px]"
                      >
                        <el-tag
                          v-for="(iitem, index) in tagValueStatus"
                          key="index"
                          class="ml-1 mb-1"
                          :closable="!isReadonly"
                          @close="handleCloseStatus(iitem)"
                          >{{ iitem.globalValue }}</el-tag
                        >
                        <el-button
                          type="success"
                          class="ml-1 mb-1"
                          size="small"
                          @click="selectStatus = true"
                          :disabled="isReadonly"
                        >
                          选择状态
                        </el-button>
                      </div>
                    </el-form-item>
                  </el-col>
                </el-col>
                <div>
                  <el-form-item prop="createUser" label="使用人员">
                    <div
                      class="border border-solid border-gray-300 pr-1 w-full min-h-[80px]"
                    >
                      <el-tag
                        v-for="(iitem, index) in tagValue"
                        key="index"
                        class="ml-1 mb-1"
                        :closable="!isReadonly"
                        @close="handleCloseTag(iitem)"
                        >{{ iitem.userName }}</el-tag
                      >
                      <el-button
                        type="success"
                        :disabled="isReadonly"
                        class="ml-1 mb-1"
                        size="small"
                        @click="dialogOpen = true"
                      >
                        选择人员
                      </el-button>
                    </div>
                  </el-form-item>
                  <el-form-item prop="createUser" label="下个白板">
                    <el-select
                      class="w-full"
                      v-model="form.nextBoardId"
                      clearable
                    >
                      <el-option
                        v-for="item in allData"
                        :key="item.boardId"
                        :label="item.boardName"
                        :value="item.boardId"
                        :disabled="form.boardId === item.boardId"
                      />
                    </el-select>
                  </el-form-item>
                </div>
              </el-col>
              <el-col>
                <el-form-item v-if="!isReadonly">
                  <el-button
                    :loading="submitLoading"
                    @click="submitForm"
                    type="primary"
                    :disabled="isReadonly"
                  >
                    提交
                  </el-button>
                </el-form-item>
              </el-col>
            </el-form>
          </el-col>
        </el-row>
        <div v-if="isReadonly" class="px-10">
          <div class="font-bold my-2 text-sm">留言白板记录单</div>
          <el-form inline class="flex justify-between flex-wrap">
            <div>
              <el-form-item>
                <el-input
                  v-model="queryForm.fileName"
                  clearable
                  placeholder="文件名"
                />
              </el-form-item>
              <el-form-item>
                <el-select
                  v-model="queryForm.state"
                  clearable
                  placeholder="状态"
                >
                  <el-option
                    v-for="item in form.stateNameList"
                    :key="item.id"
                    :label="item.name"
                    :value="item.id"
                  />
                </el-select>
              </el-form-item>
              <el-form-item>
                <!-- <el-select
                  v-model="queryForm.createUser"
                  clearable
                  placeholder="请选择创建人"
                >
                  <el-option
                    v-for="item in nameList"
                    :key="item.id"
                    :label="item.name"
                    :value="item.id"
                  />
                </el-select> -->

                <el-autocomplete
                  v-model="queryForm.createUserName"
                  :fetch-suggestions="querySearch"
                  clearable
                  class="w-96"
                  placeholder="请输入创建人"
                  @select="handleSelect"
                >
                  <template #default="{ item }">
                    <div class="name">{{ item.name }}</div>
                  </template>
                </el-autocomplete>
              </el-form-item>
              <el-form-item>
                <el-input
                  v-model="queryForm.remark"
                  clearable
                  placeholder="备注"
                />
              </el-form-item>
              <el-form-item style="width: 308px">
                <el-date-picker
                  placeholder="创建时间"
                  v-model="dateRange"
                  value-format="YYYY-MM-DD HH:mm:ss"
                  :default-time="defaultTime2"
                  type="datetimerange"
                  range-separator="-"
                  start-placeholder="开始日期"
                  end-placeholder="结束日期"
                />
              </el-form-item>
              <el-form-item>
                <el-button @click="getRecord({ page: 1 })"> 查询 </el-button>
              </el-form-item>
            </div>
          </el-form>
          <div class="w-full">
            <tableData
              height="260px"
              :data="Record"
              :boardData="form"
              :isOperation="false"
            />
            <div class="text-right">
              <Pagination
                v-show="total > 0"
                v-model:page="queryForm.page"
                v-model:limit="queryForm.pageSize"
                :total="total"
                @pagination="getRecord"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
    <select-staff
      v-if="dialogOpen"
      :open="dialogOpen"
      @close="dialogOpen = false"
      :default-codes="
        tagValue ? tagValue.map((item) => Number(item.userId)) : []
      "
      @add="handleAdd"
    />
    <addStatus
      v-if="selectStatus"
      :open="selectStatus"
      @close="selectStatus = false"
      :row="tagValueStatus"
      @save="saveStatus"
    ></addStatus>
  </div>
</template>

<script setup lang="jsx">
import to from 'await-to-js'
import selectStaff from '@qiyin/components/SelectStaff'
import addStatus from '@/components/addStatus/index.vue'
import { GlobalAPI, DianSanAPI, BoardAPI } from '@api/index'
import { ElMessage, dayjs } from 'element-plus'
import Pagination from '@qiyin/components/Pagination'
import { useRoute, useRouter } from 'vue-router'
import { useReload } from '@qiyin/hooks'
import { afterSubmit } from '@/hooks'
import { useCol, useHeight, useCreateInstance } from '@qiyin/hooks'
import clsx from 'clsx'
import daban from '../../messageDashboard/component/daban.vue'
import { getCurrentInstance } from 'vue'
import tableData from '../../messageDashboard/component/tableData.vue'

const props = defineProps({
  open: {
    type: Boolean,
    default: false
  },
  title: {
    type: String,
    default: '添加选值'
  },
  startTime: {
    type: String,
    default: null
  }
})
const createInstance = useCreateInstance()
const queryForm = reactive({
  fileName: '',
  createTime: '',
  completeUserName: '',
  createUserName: '',
  createUser: '',
  completeTime: '',
  state: '',
  remark: '',
  page: 1,
  pageSize: 20
})

const defaultTime2 = ref([
  new Date(2000, 1, 1, 0, 0, 0),
  new Date(2000, 2, 1, 23, 59, 59)
])
const nameList = ref([])
const allData = ref([])
const dateRange = ref([])
const useSubmit = afterSubmit()
const total = ref(0)
const initLoading = ref(false)
const submitLoading = ref(false)
const router = useRouter()
const selectStatus = ref(false)
const route = useRoute()
const title = reactive({
  WhiteAppend: '新增白板',
  WhiteEdit: '编辑白板',
  WhiteDetail: '白板详情'
})

const form = reactive({
  boardId: 0,
  boardName: '',
  visibleIds: '',
  isNormal: 1,
  stateList: '',
  createTime: '',
  createUser: 0,
  remark: '',
  sortNo: 0,
  curStatus: 0,
  isDel: 0,
  nextBoardId: '',
  updateVersion: 0
})
const Record = ref([])
const dialogOpen = ref(false)
const selectionStatus = ref([])
const tagValue = ref([])
const tagValueStatus = ref([])
const dataList = ref([])
const formRef = ref(null)
const rules = reactive({
  boardName: [
    {
      required: true,
      message: '缺少名称',
      trigger: 'blur'
    }
  ]
})

const isReadonly = computed(() => (route.name === 'WhiteDetail' ? true : false))
const emit = defineEmits(['add', 'close'])

const querySearch = (queryString, cb) => {
  const results = queryString
    ? nameList.value.filter(createFilter(queryString))
    : nameList.value
  cb(results)
}

const createFilter = (queryString) => {
  return (nameList) => {
    return nameList.name.indexOf(queryString) === 0
  }
}

const handleSelect = (item) => {
  queryForm.createUser = item.id
  queryForm.createUserName = item.name
}

async function changeRadio() {
  if (form.isNormal === 0) {
    tagValueStatus.value = dataList.value
  } else {
    tagValueStatus.value = dataList.value.filter(
      (val) =>
        val.globalKey === 'GC-BOD-CREATE' || val.globalKey === 'GC-BOD-COMPL'
    )
  }
}

function handleAdd(data) {
  tagValue.value = data
  dialogOpen.value = false
}
function saveStatus(data) {
  selectionStatus.value = data
  form.stateList = data.map((item) => item.globalKey).join(',')
  tagValueStatus.value = data
  selectStatus.value = false
}

function reset() {
  ;(form.boardId = 0),
    (form.boardName = ''),
    (form.visibleIds = ''),
    (form.isNormal = 1),
    (form.stateList = ''),
    (form.createTime = ''),
    (form.createUser = 0),
    (form.remark = ''),
    (form.sortNo = 0),
    (form.curStatus = 0),
    (form.isDel = 0),
    (form.updateVersion = 0)
  tagValueStatus.value = []
  tagValue.value = []
}

function handleCloseTag(value) {
  tagValue.value = tagValue.value.filter((i) => i.userId !== value.userId)
}

function handleCloseStatus(value) {
  tagValueStatus.value = tagValueStatus.value.filter(
    (i) => i.globalKey !== value.globalKey
  )
}

async function submitForm() {
  const valid = await formRef.value?.validate()
  if (!valid) return
  submitLoading.value = true
  const run =
    route.name === 'WhiteEdit'
      ? BoardAPI.updateErpHurryBoard
      : BoardAPI.createErpHurryBoard
  let body = {
    ...form,
    visibleIds: tagValue.value.map((item) => item.userId).join(','),
    stateList: tagValueStatus.value.map((item) => item.globalKey).join(',')
  }
  const res = await run(body)
  if (res.code === 200) {
    route.name === 'WhiteEdit'
      ? ElMessage.success('编辑成功')
      : ElMessage.success('新增成功')
    reset()
    useSubmit({ to: 'WhiteDashboard' })
  }
  submitLoading.value = false
}

async function getRecord() {
  let body = {
    ...queryForm,
    boardId: route.query?.boardId,
    createUserName: queryForm.createUserName.trim(),
    createUser: queryForm.createUserName.trim()
      ? nameList.value.filter(
          (val) => val.name === queryForm.createUserName.trim()
        )[0].id
      : '',
    createStartTime: dateRange.value?.length ? dateRange.value[0] : '',
    createEndTime: dateRange.value?.length ? dateRange.value[1] : ''
  }
  const data = await BoardAPI.getBoardRecordPage(body)
  Record.value = data.data.records
  total.value = data.data.total
}

async function getNameList() {
  nameList.value = []
  const [err, res] = await to(
    BoardAPI.getBoardRecordUser({
      id: form.boardId
    })
  )
  if (!err) {
    for (const item in res.data) {
      nameList.value.push({
        id: item,
        name: res.data[item]
      })
    }
  }
}

async function init() {
  tagValue.value = []
  const data = await GlobalAPI.getConfig({ num: 24 })
  tagValueStatus.value = data.data.filter(
    (val) =>
      val.globalKey === 'GC-BOD-CREATE' ||
      val.globalKey === 'GC-BOD-COMPL' ||
      val.globalKey === 'GC-BOD-BACK'
  )

  dataList.value = data.data
  if (route.query?.boardId) {
    const res = await BoardAPI.getHurryBoardDetails({
      boardId: route.query?.boardId
    })
    if (isReadonly.value) {
      await getRecord()
    }

    Object.assign(form, res.data)
    tagValueStatus.value = res.data?.stateNameList
      ? res.data?.stateNameList.map((val) => ({
          globalKey: val.id,
          globalValue: val.name
        }))
      : []
    if (res.data?.visibleIds) {
      tagValue.value = res.data?.visibleNames
        ? res.data?.visibleNames.map((val) => ({
            userId: val.id,
            userName: val.name
          }))
        : []
    }
    if (isReadonly.value) {
      await getNameList()
    }
  }
  const [err, res2] = await to(BoardAPI.getHurryBoardList())
  if (!err) {
    allData.value = res2.data
  }
}

init()

useReload('boardId', () => {
  init()
})
</script>
<style scoped>
:deep(.el-tooltip__trigger) {
  width: 100% !important;
}
</style>
