<template>
  <div class="w-9/12 mx-auto">
    <router-link
      v-if="!props.showSubmit"
      :to="{ name: 'Machine' }"
      class="my-4 inline-flex items-center hover:text-blue-500 transition-colors"
    >
      <el-icon :size="24" class="mr-2">
        <Back />
      </el-icon>
      <h2 class="my-0">
        {{ title }}
      </h2>
    </router-link>
    <h2 v-else>新增机器</h2>
    <div v-if="!initLoading">
      <div class="mt-4">
        <machine-form
          ref="formRef"
          :detail="detail"
          :detailSetup="detailSetup"
        />
      </div>
      <div class="mt-10">
        <machine-info
          ref="infoRef"
          :detail="detail"
          :detailSetup="detailSetup"
          @set-attr="handleSetAttr"
        />
        <formula
          :detail="detail"
          :limits="attrs"
          @change="(list) => (quoteList = list)"
        />
        <logItem v-if="props.isDetailLog" :code="detail?.workshopMachineNo" />
      </div>
      <div v-if="props.showSubmit" class="mt-4">
        <el-button type="primary" @click="handleSubmit"> 提交 </el-button>
      </div>
    </div>
    <div v-else>
      <el-skeleton :rows="17" animated />
    </div>
    <qy-dialog
      v-model="wasteCalDialog"
      title="耗损计算"
      width="500px"
      draggable
    >
      <div class="space-y-4">
        <el-input
          v-model="wasteForm.wasteNum"
          placeholder="请输入数量"
          :disabled="wasteCalLoading"
        ></el-input>
        <div>
          <div class="font-bold mb-2">测价属性列表</div>
          <el-checkbox
            class="w-full [&_.el-checkbox\_\_label]:w-full [&_.el-checkbox\_\_label]:flex [&_.el-checkbox\_\_label]:justify-between"
            checked
            disabled
            v-for="attr in detail.machineSuitable.valueRelList"
          >
            <span>
              {{ attr.machineAttrDisplayValue }}
            </span>
            <span v-if="attr.wasteRes">
              耗损结果：<span class="font-bold text-red-400">
                {{ amountFormatter(attr.wasteRes / 100) }}
              </span>
            </span>
            <span v-else> 待计算耗损结果 </span>
          </el-checkbox>
        </div>
        <div class="flex justify-end items-center">
          <el-button type="primary" @click="calWaste" :loading="wasteCalLoading"
            >提交</el-button
          >
        </div>
      </div>
    </qy-dialog>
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
// import { MachineAPI } from '@/api/system'
import { MachineAPI } from '@api/index'
import machineForm from './machineForm'
import machineInfo from './machineInfo'
import { afterSubmit, useBottomBar, usePageTitle, useReload } from '@/hooks'
import { useRequest } from 'vue-request'
import { ElButton, ElMessage } from 'element-plus'
import { ROUTE_NAME_ENUM, SETUP_ENUM } from '@/utils/enum'
import logItem from '@/components/Log'
import to from 'await-to-js'
import formula from './formula'
import { amountFormatter } from '@qiyin/utils'

const useSubmit = afterSubmit()
const detail = ref(null)
const initLoading = ref(true)
const detailSetup = ref(null)
const loadSetupDialog = ref(false)
const attrs = ref([])
const quoteList = ref([])
const wasteCalDialog = ref(false)
const wasteCalLoading = ref(false)
const wasteRes = ref()
const wasteForm = reactive({
  wasteNum: '',
  attr: null
})
const isEdit = computed(() => route.name === ROUTE_NAME_ENUM.MACHINE_EDIT_ROUTE)
const isDetail = computed(
  () => route.name === ROUTE_NAME_ENUM.MACHINE_DETAIL_ROUTE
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
const title = usePageTitle({
  [ROUTE_NAME_ENUM.MACHINE_EDIT_ROUTE]: '机器编辑',
  [ROUTE_NAME_ENUM.MACHINE_DETAIL_ROUTE]: '机器详情',
  [ROUTE_NAME_ENUM.MACHINE_APPEND_ROUTE]: '新增机器'
})
const route = useRoute()
const router = useRouter()
provide('pageState', {
  isEdit,
  isDetail
})

if (!props.showSubmit) {
  useBottomBar((h) => {
    if (!isDetail.value) {
      return (
        <>
          <div>
            <ElButton type="primary" onClick={submit}>
              提交
            </ElButton>
            <ElButton type="primary" plain onClick={saveSetup}>
              保存
            </ElButton>
            {(isEdit.value || isDetail.value) && (
              <ElButton
                type="success"
                success
                plain
                onClick={() => (wasteCalDialog.value = true)}
              >
                预览
              </ElButton>
            )}
          </div>
        </>
      )
    } else {
      return (
        <ElButton
          type="success"
          success
          plain
          onClick={() => (wasteCalDialog.value = true)}
        >
          预览
        </ElButton>
      )
    }
  })
}

useReload('workshopMachineId', init)

const emit = defineEmits(['on-submit'])

const resolveNum = (val) => (val === '∞' ? 2147483647 : +val)

const formRef = ref(null)
const infoRef = ref(null)
const submitLoading2 = ref(false)

const { loading, run, data, error } = useRequest(
  isEdit.value ? MachineAPI.updateMachine : MachineAPI.saveMachine
)
const SETUP_STORAGE_KEY = SETUP_ENUM.SETUP_MACHINE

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
  if (isEdit.value || isDetail.value || route.query?.workshopMachineId) {
    if (!route.query.workshopMachineId && !route.query.workshopMachineCode)
      return ElMessage.error('未找到机器编码信息')
    const res = await MachineAPI.getMachineDetails({
      code: route.query.workshopMachineId || route.query.workshopMachineCode
    })
    detail.value = res.data
    attrs.value = [
      {
        displayValue: '默认',
        developValue: 'default'
      },
      ...(res.data.machineSuitable.valueRelList ?? []).map((i) => ({
        displayValue: i.machineAttrDisplayValue,
        developValue: i.machineAttrDevelopValue
      }))
    ]
  }
  const setup = localStorage.getItem(SETUP_STORAGE_KEY)
  if (setup && route.name === ROUTE_NAME_ENUM.MACHINE_APPEND_ROUTE) {
    loadSetupDialog.value = true
  } else {
    initLoading.value = false
  }
}

function handleSetAttr(val) {
  attrs.value = [
    {
      displayValue: '默认',
      developValue: 'default'
    },
    ...val
  ]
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
  const body = isEdit.value
    ? {
        ...formRef.value.getForm(),
        workshopMachineId: detail.value.workshopMachineId,
        updateVersion: detail.value.updateVersion,
        machineSuitableId: detail.value.machineSuitable.machineSuitableId,
        machineSuitable: detail.value.machineSuitable,
        machineSuitableVo: {
          ...infoRef.value.getForm(),
          machineSuitableId: detail.value.machineSuitable.machineSuitableId,
          machineId: detail.value.machineSuitable.machineId
        },
        processCodeList: infoRef.value.getProcess(),
        quoteList: quoteList.value
          .map((quote) => {
            return quote.formula.map((formula) => ({
              machineDevelopValue: quote.processDevelopValue,
              machineDisplayValue: quote.processDisplayValue,
              startNum: formula.startNum,
              endNum: resolveNum(formula.endNum),
              fromQuoteStartNum: resolveNum(formula.fromQuoteStartNum),
              insertLeft: +formula.insertLeft,
              startAmount: formula.wasteNumEachPlate * 100,
              quoteEachPiece: formula.wasteNumEachThousand * 100,
              machineQuoteId: formula.machineQuoteId
            }))
          })
          .flat(1)
      }
    : {
        workshopMachineId: '',
        ...formRef.value.getForm(),
        machineSuitableVo: {
          ...infoRef.value.getForm()
        },
        processCodeList: infoRef.value.getProcess(),
        quoteList: quoteList.value
          .map((quote) => {
            return quote.formula.map((formula) => ({
              machineDevelopValue: quote.processDevelopValue,
              machineDisplayValue: quote.processDisplayValue,
              startNum: formula.startNum,
              endNum: resolveNum(formula.endNum),
              fromQuoteStartNum: resolveNum(formula.fromQuoteStartNum),
              insertLeft: +formula.insertLeft,
              startAmount: formula.wasteNumEachPlate * 100,
              quoteEachPiece: formula.wasteNumEachThousand * 100
            }))
          })
          .flat(1)
      }
  const curNum = body.quoteList.findIndex((item) => item.endNum < 0)
  if (curNum > -1) return ElMessage.warning('报价公式区间值不能小于0')
  const curIndex = body.quoteList.findIndex(
    (item) => item.quoteEachPiece !== 0 || item.startAmount !== 0
  )
  if (curIndex > -1) {
    if (
      body.machineSuitableVo.spotColorFee === '' ||
      body.machineSuitableVo.spotColorNumEach === '' ||
      body.machineSuitableVo.washMachineFee === ''
    ) {
      return ElMessage.warning('请填写报价参数')
    }
  }
  const res = await run(body)
  if (error.value) return
  ElMessage.success('添加成功')
  if (props.showSubmit) {
    emit('on-submit')
  } else {
    // router.push({ name: ROUTE_NAME_ENUM.MACHINE_ROUTE })
    useSubmit({ to: ROUTE_NAME_ENUM.MACHINE_ROUTE })
  }
}

async function calWaste() {
  if (!wasteForm.wasteNum) return ElMessage.error('请输入数量')
  wasteCalLoading.value = true
  for (const attr of detail.value.machineSuitable.valueRelList) {
    const [err, res] = await to(
      MachineAPI.wasteMachine({
        machineId: detail.value.workshopMachineId,
        num: wasteForm.wasteNum,
        values: [
          {
            [attr.attrCode]: attr.machineAttrDevelopValue
          }
        ]
      })
    )
    if (!err) {
      attr.wasteRes = res.data
    }
  }

  wasteCalLoading.value = false
}

const isCopy = ref(route.query?.workshopMachineId)

init()
</script>
