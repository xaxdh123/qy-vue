<template>
  <div class="w-9/12 mx-auto">
    <router-link
      v-if="!props.showSubmit"
      :to="{ name: ROUTE_NAME_ENUM.WORKSHOP_ROUTE }"
      class="my-4 inline-flex items-center hover:text-blue-500 transition-colors"
    >
      <el-icon :size="24" class="mr-2">
        <Back />
      </el-icon>
      <h2>
        {{ title }}
      </h2>
    </router-link>
    <h2 v-else>新增车间</h2>
    <div v-if="!initLoading">
      <div>
        <workshop-form
          ref="formRef"
          :detail="detail"
          :showSubmit="props.showSubmit"
          :detailSetup="detailSetup"
        />
      </div>
      <div class="mt-10">
        <workshop-info
          ref="infoRef"
          :detail="detail"
          :detailSetup="detailSetup"
        />
        <logItem v-if="props.isDetailLog" :code="detail?.factoryWorkshopCode" />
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
// import { WorkshopAPI } from '@/api/system'
import { WorkshopAPI, AddressAPI } from '@api/index'
import workshopForm from './workshopForm'
import workshopInfo from './workshopInfo'
import { useBottomBar, usePageTitle, useReload, afterSubmit } from '@/hooks'
import { useRequest } from 'vue-request'
import { ElButton, ElMessage } from 'element-plus'
import { ROUTE_NAME_ENUM, SETUP_ENUM } from '@/utils/enum'
import logItem from '@/components/Log'
import to from 'await-to-js'
import { onActivated } from 'vue'

const router = useRouter()
const route = useRoute()
const formRef = ref(null)
const infoRef = ref(null)
const initLoading = ref(true)
const detail = ref(null)
const detailSetup = ref(null)
const loadSetupDialog = ref(false)
const submitLoading2 = ref(false)

const isEdit = computed(
  () => route.name === ROUTE_NAME_ENUM.WORKSHOP_EDIT_ROUTE
)
const isDetail = computed(
  () => route.name === ROUTE_NAME_ENUM.WORKSHOP_DETAIL_ROUTE
)

const SETUP_STORAGE_KEY = SETUP_ENUM.SETUP_WORKSHOP
const useSubmit = afterSubmit()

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
        <ElButton type="primary" loading={loading.value} onClick={submit}>
          提交
        </ElButton>
        <ElButton
          type="primary"
          plain
          loading={loading.value}
          onClick={saveSetup}
        >
          保存
        </ElButton>
      </div>
    )
  })
}


useReload('factoryWorkshopCode', init)

const { loading, run, data, error } = useRequest(
  props.showSubmit
    ? WorkshopAPI.saveWorkshop
    : isEdit.value
    ? WorkshopAPI.updateWorkshop
    : WorkshopAPI.saveWorkshop
)

const title = usePageTitle({
  [ROUTE_NAME_ENUM.WORKSHOP_EDIT_ROUTE]: '车间编辑',
  [ROUTE_NAME_ENUM.WORKSHOP_DETAIL_ROUTE]: '车间详情',
  [ROUTE_NAME_ENUM.WORKSHOP_APPEND_ROUTE]: '新增车间'
})
const emit = defineEmits(['on-submit'])

provide('pageState', {
  isEdit,
  isDetail
})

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
    form: formRef.value.getSetup(),
    table: infoRef.value.getSetup()
  }
  localStorage.setItem(SETUP_STORAGE_KEY, JSON.stringify(setup))
  ElMessage.success('保存成功')
}

async function init() {
  initLoading.value = true
  if (isEdit.value || isDetail.value || route.query?.factoryWorkshopCode) {
    if (!route.query.factoryWorkshopCode)
      return ElMessage.error('未找到车间编码信息')
    const res = await WorkshopAPI.getWorkshopDetails({
      code: route.query.factoryWorkshopCode
    })
    const res2 = await AddressAPI.getDetails({
      factoryAddressId: res.data.factoryAddressId
    })
    detail.value = res.data
    detail.value.factory = res2.data
  }
  if (props.showSubmit) {
    detail.value = null
  }
  const setup = localStorage.getItem(SETUP_STORAGE_KEY)
  if (setup && route.name === ROUTE_NAME_ENUM.WORKSHOP_APPEND_ROUTE) {
    loadSetupDialog.value = true
  } else {
    initLoading.value = false
  }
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

  if (!infoRef.value.getForm().factoryAddressId) {
    return ElMessage.warning('请选择地址')
  }

  const res = await run({
    ...formRef.value.getForm(),
    ...infoRef.value.getForm()
  })
  if (!error.value) {
    ElMessage.success('添加成功')
    if (props.showSubmit) {
      emit('on-submit')
    } else {
      useSubmit({to:ROUTE_NAME_ENUM.WORKSHOP_ROUTE})
      // router.push({ name: ROUTE_NAME_ENUM.WORKSHOP_ROUTE })
    }
    // router.push({ name: ROUTE_NAME_ENUM.WORKSHOP_ROUTE })
  }
}
const isCopy = ref(route.query?.factoryWorkshopCode)

init()
</script>
