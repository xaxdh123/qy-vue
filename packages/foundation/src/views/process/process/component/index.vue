<template>
  <div class="w-9/12 mx-auto">
    <router-link
      v-if="!props.showSubmit"
      :to="{ name: ROUTE_NAME_ENUM.PROCESS_ROUTE }"
      class="my-4 inline-flex items-center hover:text-blue-500 transition-colors"
    >
      <el-icon :size="24" class="mr-2">
        <Back />
      </el-icon>
      <h2 class="my-0">
        {{ title }}
      </h2>
    </router-link>
    <h2 v-else>新增工序</h2>
    <div v-if="!initLoading">
      <div class="mt-4">
        <process-form
          ref="formRef"
          :detail="detail"
          :detailSetup="detailSetup"
          @machine-change="(val) => workshopMachineType = val"
        />
      </div>
      <div class="mt-10">
        <process-info
          ref="infoRef"
          :detail="detail"
          :detailSetup="detailSetup"
          :workshop-machine-type="workshopMachineType"
        />
        <logItem v-if="props.isDetailLog" :code="detail?.craftProcessCode" />
      </div>
      <div v-if="props.showSubmit" class="mt-4">
        <el-button type="primary" @click="handleSubmit"> 提交 </el-button>
      </div>
    </div>
    <div v-else>
      <el-skeleton :rows="17" animated />
    </div>
    <qy-dialog
      v-model="loadSetupDialog"
      title="加载保存内容"
      width="300px"
      draggable
      :layout="false"
      @cancel="loadSetupDialog = false"
    >
      <span>是否加载上次保存的内容</span>
      <template #footer>
        <span class="dialog-footer">
          <el-button
            type="danger"
            @click="
              () => {
                removeSetup()
                loadSetupDialog = false
              }
            "
            >舍弃</el-button
          >
          <el-button
            type="primary"
            @click="
              () => {
                loadSetup()
                loadSetupDialog = false
              }
            "
          >
            加载
          </el-button>
        </span>
      </template>
    </qy-dialog>
  </div>
</template>

<script setup lang="jsx">
// import { ProcessAPI } from '@/api/system'
import { ProcessAPI } from '@api/index'
import processForm from './processForm'
import processInfo from './processInfo'
import { afterSubmit, useBottomBar, usePageTitle, useReload } from '@/hooks'
import { useRequest } from 'vue-request'
import { ElButton, ElMessage } from 'element-plus'
import { ROUTE_NAME_ENUM, SETUP_ENUM } from '@/utils/enum'
import logItem from '@/components/Log'
import to from 'await-to-js'

const useSubmit = afterSubmit()
const router = useRouter()
const route = useRoute()
const loadSetupDialog = ref(false)
const submitLoading2 = ref(false)
const loadSetupTag = ref(false)
const isEdit = computed(() => route.name === ROUTE_NAME_ENUM.PROCESS_EDIT_ROUTE)
const isDetail = computed(
  () => route.name === ROUTE_NAME_ENUM.PROCESS_DETAIL_ROUTE
)

const props = defineProps({
  showSubmit: {
    type: Boolean,
    default: false
  },
  isDetailLog: {
    type: Boolean,
    default: false
  }
})

if (!isDetail.value && !props.showSubmit) {
  useBottomBar((h) => {
    return (
      <div>
        <ElButton type="primary" onClick={submit} loading={loading.value}>
          提交
        </ElButton>
        <ElButton type="primary" plain onClick={saveSetup}>
          保存
        </ElButton>
      </div>
    )
  })
}

const formRef = ref(null)
const infoRef = ref(null)
const detail = ref(null)
const detailSetup = ref(null)
const initLoading = ref(true)
const workshopMachineType = ref()

const emit = defineEmits(['on-submit'])

const { loading, run, data, error } = useRequest(
  props.showSubmit
    ? ProcessAPI.saveProcess
    : isEdit.value
    ? ProcessAPI.updateProcess
    : ProcessAPI.saveProcess
)

const title = usePageTitle({
  [ROUTE_NAME_ENUM.PROCESS_EDIT_ROUTE]: '工序编辑',
  [ROUTE_NAME_ENUM.PROCESS_DETAIL_ROUTE]: '工序详情',
  [ROUTE_NAME_ENUM.PROCESS_APPEND_ROUTE]: '新增工序'
})

provide('pageState', {
  isEdit,
  isDetail
})

useReload('craftProcessCode', init)
const SETUP_STORAGE_KEY = SETUP_ENUM.SETUP_PROCESS

function loadSetup() {
  let setup
  try {
    setup = JSON.parse(localStorage.getItem(SETUP_STORAGE_KEY))
  } catch (e) {
    removeSetup()
    ElMessage.error('读取保存失败')
    loadSetupDialog.value = false
    initLoading.value = false
  }
  detailSetup.value = JSON.parse(JSON.stringify(setup))
  initLoading.value = false
}

function removeSetup() {
  localStorage.removeItem(SETUP_STORAGE_KEY)
  // loadSetupTag.value = false
  initLoading.value = false
}

function saveSetup() {
  const setup = {
    form: formRef.value.getForm(),
    tableList: infoRef.value.getSetup()
  }
  localStorage.setItem(SETUP_STORAGE_KEY, JSON.stringify(setup))
  ElMessage.success('保存成功')
}

async function init() {
  initLoading.value = true
  if (isEdit.value || isDetail.value || route.query?.craftProcessCode) {
    if (!route.query.craftProcessCode)
      return ElMessage.error('未找到工序编码信息')
    const res = await ProcessAPI.getProcessDetails({
      code: route.query.craftProcessCode
    })
    detail.value = res.data
  }
  const setup = localStorage.getItem(SETUP_STORAGE_KEY)
  if (setup && route.name === ROUTE_NAME_ENUM.PROCESS_APPEND_ROUTE) {
    loadSetupDialog.value = true
  } else {
    initLoading.value = false
  }
  initLoading.value = false
}

async function handleSubmit() {
  submitLoading2.value = true
  let res, err
  ;[err, res] = await to(submit())

  submitLoading2.value = false
}

async function submit() {
  const valid = await Promise.all([
    formRef.value.valid(),
    infoRef.value.valid()
  ])
  if (!valid.every(Boolean)) return

  const indexCur = infoRef.value
    .getForm()
    .processWasteList.findIndex(
      (element) => element.processDevelopValue === 'default'
    )
  if (indexCur <= -1) return ElMessage.error('必须添加默认耗损')
  const res = await run({
    ...formRef.value.getForm(),
    ...infoRef.value.getForm()
  }).catch((err) => console.log(err))
  if (!error.value) {
    ElMessage.success('添加成功')
    if (props.showSubmit) {
      emit('on-submit')
    } else {
      
      useSubmit({to:ROUTE_NAME_ENUM.PROCESS_ROUTE})
      // router.push({ name: ROUTE_NAME_ENUM.PROCESS_ROUTE })
    }
  }
}

const isCopy = ref(route.query?.craftProcessCode)

init()
</script>
