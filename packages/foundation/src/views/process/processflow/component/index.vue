<template>
  <div class="mx-auto w-9/12">
    <router-link
      :to="{ name: ROUTE_NAME_ENUM.PROCESSFLOW_ROUTE }"
      class="my-4 inline-flex items-center hover:text-blue-500 transition-colors"
    >
      <el-icon :size="24" class="mr-2">
        <Back />
      </el-icon>
      <h2 class="my-0">
        {{ title }}
      </h2>
    </router-link>
    <div v-if="initLoading">
      <el-skeleton :rows="17" animated />
    </div>
    <div v-else class="mt-8">
      <el-form
        ref="formRef"
        :label-width="110"
        :rules="rules"
        :model="form"
        label-position="right"
      >
        <div class="grid grid-cols-2 gap-x-20 items-start">
          <el-form-item label="名称" prop="arrangeTemplateName">
            <el-input
              ref="formRefName"
              v-model="form.arrangeTemplateName"
              autofocus
              :disabled="isDetail"
              maxlength="28"
              show-word-limit
              placeholder="请输入名称"
            />
          </el-form-item>
          <el-form-item label="编码" prop="arrangeTemplateCode">
            <el-input
              v-model="form.arrangeTemplateCode"
              placeholder="输入名称后自动填充"
              maxlength="28"
              :disabled="isDetail || isEdit"
              show-word-limit
            >
              <template #prepend> {{ CODE_ENUM.PROCESSFLOW_CODE }}- </template>
            </el-input>
          </el-form-item>
          <el-form-item label="分类" prop="arrangeTemplateCateCode">
            <el-tree-select
              v-model="form.arrangeTemplateCateCode"
              class="w-full"
              :disabled="isDetail"
              :data="categories"
              placeholder="请选择分类"
              check-strictly
              :render-after-expand="false"
            />
          </el-form-item>
          <el-form-item label="类型" prop="arrangeTemplateType">
            <el-select
              v-model="form.arrangeTemplateType"
              class="w-full"
              :disabled="isDetail"
              clearable
              @change="changeType"
            >
              <el-option
                v-for="item in config"
                :key="item.arrangeTypeCode"
                :label="item.arrangeTypeName"
                :value="item.arrangeTypeCode"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="状态" prop="curStatus">
            <el-radio-group
              v-model="form.curStatus"
              :disabled="isDetail"
              style="margin: -4px 20px"
            >
              <el-radio :label="0" size="large"> 启用 </el-radio>
              <el-radio :label="-1" size="large"> 禁用 </el-radio>
            </el-radio-group>
          </el-form-item>
          <el-form-item label="排序" prop="sortNo">
            <el-input v-model="form.sortNo" :disabled="isDetail" />
          </el-form-item>
          <el-form-item label="备注" prop="remark">
            <el-input
              v-model="form.remark"
              :disabled="isDetail"
              :rows="4"
              type="textarea"
              maxlength="100"
              show-word-limit
              placeholder="请输入备注，可不填"
            />
          </el-form-item>
        </div>
        <div class="flex justify-end mb-2 items-end">
          <div>
            <el-button
              v-if="!isDetail"
              size="small"
              type="primary"
              @click="selectAdd"
            >
              选择加工
            </el-button>
            <el-button
              v-if="!isDetail"
              size="small"
              type="danger"
              @click="deleteList"
            >
              批量删除
            </el-button>
          </div>
        </div>
        <el-table
          ref="tableRef"
          :data="form.templateChild"
          row-key="defaultProcessCode"
          border
          size="small"
          style="width: 100%"
          @selection-change="handleSelect"
        >
          <cols />
        </el-table>
      </el-form>
      <logItem
        v-if="props.isDetailLog"
        :code="route.query.arrangeTemplateCode"
      />
    </div>
    <!-- <processflow-info
      v-if="dialogOpen.template"
      :open="dialogOpen.template"
      :detail="detail"
      @close="dialogOpen.template = false"
      @change="handleAddCraft"
    /> -->
    <select-process
      v-if="dialogOpen.template"
      :open="dialogOpen.template"
      :detail="detail"
      single
      :attrKeyType="form.arrangeTemplateType"
      @close="dialogOpen.template = false"
      @add="handleAddCraft"
    />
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
<script setup>
// import { GlobalAPI, TemplateAPI } from '@/api/system'
import { GlobalAPI, TemplateAPI, ProcessAPI } from '@api/index'
import {
  usePinyin,
  usePageTitle,
  useBottomBar,
  useReload,
  afterSubmit
} from '@/hooks'
import { useCol, useFormItem } from '@qiyin/hooks'
import { CODE_ENUM, ROUTE_NAME_ENUM, SETUP_ENUM } from '@/utils/enum'
import { useRequest } from 'vue-request'
import { ElButton, ElMessage } from 'element-plus'
import processflowInfo from './processflowInfo.vue'
import logItem from '@/components/Log'
import selectProcess from '@/components/SelectProcess'
import {
  arrayToTree,
  addPropertyToTree,
  noPrefixCode
} from '@/utils/dataProcess'

const useSubmit = afterSubmit()
const detail = ref([])
const title = usePageTitle({
  [ROUTE_NAME_ENUM.PROCESSFLOW_EDIT_ROUTE]: '加工编辑',
  [ROUTE_NAME_ENUM.PROCESSFLOW_DETAIL_ROUTE]: '加工详情',
  [ROUTE_NAME_ENUM.PROCESSFLOW_APPEND_ROUTE]: '新增加工'
})

const submitLoading = ref(false)
const router = useRouter()
const route = useRoute()
const isEdit = computed(
  () => route.name === ROUTE_NAME_ENUM.PROCESSFLOW_EDIT_ROUTE
)
const isDetail = computed(
  () => route.name === ROUTE_NAME_ENUM.PROCESSFLOW_DETAIL_ROUTE
)

const { loading, run, data, error } = useRequest(
  isEdit.value ? TemplateAPI.updateTemplate : TemplateAPI.saveTemplate
)

const props = defineProps({
  isDetailLog: {
    type: Boolean,
    default: false
  }
})

useReload('arrangeTemplateCode', init)

const SETUP_STORAGE_KEY = SETUP_ENUM.SETUP_PROCESSFLOW
const initLoading = ref(true)
const categories = ref([])
const selection = ref([])
const formRef = ref(null)
const tableRef = ref(null)
const formRefName = ref(null)
const states = reactive({})
const loadSetupDialog = ref(false)
const dialogOpen = reactive({
  machine: false,
  process: false,
  workshop: false,
  craft: false,
  template: false
})
const form = reactive({
  arrangeTemplateName: '',
  arrangeTemplateCode: '',
  arrangeTemplateCateCode: '',
  remark: '',
  sortNo: 1,
  curStatus: 0,
  isDel: 0,
  arrangeTemplateCateCode: route.query.attrCateCode || '',
  templateChild: [],
  factoryArrangeType: {}
})
const rules = reactive({
  arrangeTemplateName: [
    {
      required: true,
      message: '缺少加工名称',
      trigger: 'blur'
    }
  ],
  arrangeTemplateCode: [
    {
      required: true,
      message: '缺少加工编码',
      trigger: 'blur'
    }
  ],
  arrangeTemplateCateCode: [
    {
      required: true,
      message: '缺少加工分类',
      trigger: 'change'
    }
  ],
  sortNo: [
    {
      required: true,
      message: '缺少加工排序',
      trigger: 'blur'
    }
  ],
  arrangeTemplateType: [
    {
      required: true,
      message: '缺少加工类型',
      trigger: 'blur'
    }
  ],
  curStatus: [
    {
      required: true,
      message: '缺少加工状态',
      trigger: 'change'
    }
  ],
  remark: [
    {
      message: '缺少加工备注',
      trigger: 'blur'
    }
  ]
})

if (!isDetail.value) {
  useBottomBar((h) => {
    return h('div', {}, [
      h(
        ElButton,
        {
          type: 'primary',
          loading: submitLoading.value,
          onClick: submit
        },
        { default: () => '提交' }
      ),
      h(
        ElButton,
        {
          type: 'primary',
          plain: true,
          loading: submitLoading.value,
          onClick: saveSetup
        },
        { default: () => '保存' }
      )
    ])
  })
}

const { cols, updateCol } = useCol(
  computed(() => {
    return [
      {
        type: 'selection'
      },
      {
        label: '工序信息',
        prop: 'defaultProcessName'
      },
      {
        label: '工艺',
        prop: 'defaultCraftName',
        type: 'edit-select',
        controlProps({ row }) {
          return {
            disabled: isDetail.value,
            clearable: true,
            valueKey: 'defaultCraftCode'
          }
        },
        options: ({ row }) => {
          if (states[row.defaultProcessCode]?.craftList)
            return states[row.defaultProcessCode].craftList.map((craft) => ({
              label: craft.defaultCraftName,
              value: craft
            }))
          else {
            return []
          }
        }
      },
      {
        label: '机器信息',
        prop: 'defaultMachineName',
        type: 'edit-select',
        controlProps({ row }) {
          return {
            disabled: isDetail.value,
            clearable: true,
            valueKey: 'defaultMachineCode'
          }
        },
        options: ({ row }) => {
          if (states[row.defaultProcessCode]?.machineList) {
            return states[row.defaultProcessCode].machineList.map((craft) => ({
              label: craft.defaultMachineName,
              value: craft
            }))
          } else {
            return []
          }
        }
      },
      {
        label: '车间信息',
        prop: 'defaultWorkshopName',
        type: 'edit-select',
        controlProps({ row }) {
          return {
            disabled: isDetail.value,
            clearable: true,
            valueKey: 'defaultWorkshopCode'
          }
        },
        options: ({ row }) => {
          if (states[row.defaultProcessCode]?.workshopList) {
            return states[row.defaultProcessCode].workshopList.map((craft) => ({
              label: craft.defaultWorkshopName,
              value: craft
            }))
          } else {
            return []
          }
        }
      },
      {
        label: '排序',
        prop: 'sortNo',
        type: 'edit-input'
      }
    ]
  })
)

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
  if (setup.form.templateChild.length) {
    setup.form.templateChild.forEach((val) => {
      if (val.arrangeTemplateChildId) {
        delete val.arrangeTemplateChildId
      }
    })
  }

  Object.assign(form, setup.form)
  Object.assign(states, setup.states)
  initLoading.value = false
}

function selectAdd() {
  if (!form.arrangeTemplateType) return ElMessage.warning('请选择类型')
  dialogOpen.template = true
}

function removeSetup() {
  localStorage.removeItem(SETUP_STORAGE_KEY)
  // loadSetupTag.value = false
  initLoading.value = false
}

function saveSetup() {
  const setup = {
    form: { ...form },
    states: { ...states }
  }
  localStorage.setItem(SETUP_STORAGE_KEY, JSON.stringify(setup))
  ElMessage.success('保存成功')
}

function handleSelect(select) {
  selection.value = select
}
// 车间
function formatShop(list) {
  if (list) {
    let arr = []
    list.map((val) => {
      arr.push({
        defaultWorkshopCode: val.factoryWorkshopCode,
        defaultWorkshopName: val.factoryWorkshopName
      })
    })
    return arr
  } else return []
}

function Machine(list) {
  if (list) {
    let arr = []
    list.map((val) => {
      arr.push({
        defaultMachineCode: val.workshopMachineNo,
        defaultMachineName: val.workshopMachineName
      })
    })
    return arr
  } else {
    return []
  }
}
function formatCraft(list) {
  if (list) {
    let arr = []
    list.map((val) => {
      arr.push({
        defaultCraftCode: val.effectCraftCode,
        defaultCraftName: val.effectCraftName
      })
    })
    return arr
  } else {
    return []
  }
}
const firstLetter = usePinyin(toRef(form, 'arrangeTemplateName'))
watch(firstLetter, () => {
  if (!isEdit.value) {
    form.arrangeTemplateCode = firstLetter.value
    formRef.value?.validateField(['arrangeTemplateCode'])
  }
})

async function handleAddCraft(value) {
  const curindex = form.templateChild.findIndex(
    (val) => val.defaultProcessCode === value[0].craftProcessCode
  )
  if (curindex > -1) return ElMessage.warning('重复项')
  const res = await ProcessAPI.getProcessDetails({
    code: value[0].craftProcessCode
  })

  let formSelect = {
    arrangeTemplateChildId: '',
    arrangeTemplateCode: '',
    defaultProcessCode: '',
    defaultProcessName: '',
    defaultCraftCode: '',
    defaultCraftName: '',
    defaultMachineCode: '',
    defaultMachineName: '',
    defaultWorkshopCode: '',
    defaultWorkshopName: '',
    sortNo: 1
  }
  formSelect.defaultProcessCode = value[0].craftProcessCode
  formSelect.defaultProcessName = value[0].craftProcessName

  states[value[0].craftProcessCode] = res.data
  states[value[0].craftProcessCode].craftList = formatCraft(res.data.craftList)
  states[value[0].craftProcessCode].machineList = Machine(res.data.machineList)
  states[value[0].craftProcessCode].workshopList = formatShop(
    res.data.workshopList
  )

  form.templateChild.push(formSelect)
  dialogOpen.template = false
}

// 数据改变
function changeType() {
  form.templateChild = []
}

async function submit() {
  if (!formRef.value) return
  const valid = await formRef.value.validate()
  if (!valid) return
  if (!form.templateChild.length) return ElMessage.warning('请选择加工')
  form.templateChild.forEach((val) => {
    // 工艺code
    val.defaultCraftCode =
      val.defaultCraftName === ''
        ? ''
        : typeof val.defaultCraftName === 'object'
        ? val.defaultCraftName.defaultCraftCode
        : val.defaultCraftCode
    // 机器code
    val.defaultMachineCode =
      val.defaultMachineName === ''
        ? ''
        : typeof val.defaultMachineName === 'object'
        ? val.defaultMachineName.defaultMachineCode
        : val.defaultMachineCode
    // 车间code
    val.defaultWorkshopCode =
      val.defaultWorkshopName === ''
        ? ''
        : typeof val.defaultWorkshopName === 'object'
        ? val.defaultWorkshopName.defaultWorkshopCode
        : val.defaultWorkshopCode

    // 车间名称
    val.defaultWorkshopName =
      val.defaultWorkshopName === ''
        ? ''
        : typeof val.defaultWorkshopName === 'object'
        ? val.defaultWorkshopName.defaultWorkshopName
        : val.defaultWorkshopName
    // 机器名称
    val.defaultMachineName =
      val.defaultMachineName === ''
        ? ''
        : typeof val.defaultMachineName === 'object'
        ? val.defaultMachineName.defaultMachineName
        : val.defaultMachineName
    // 工艺名称
    val.defaultCraftName =
      val.defaultCraftName === ''
        ? ''
        : typeof val.defaultCraftName === 'object'
        ? val.defaultCraftName.defaultCraftName
        : val.defaultCraftName
  })
  const body = {
    ...form,
    arrangeTemplateCode:
      CODE_ENUM.PROCESSFLOW_CODE + '-' + form.arrangeTemplateCode
  }
  const res = await run(body)
  if (error.value) return
  ElMessage.success('提交成功')
  // router.push({ name: ROUTE_NAME_ENUM.PROCESSFLOW_ROUTE })
  useSubmit({ to: ROUTE_NAME_ENUM.PROCESSFLOW_ROUTE })
}

function deleteList() {
  selection.value.forEach((item) => {
    form.templateChild = form.templateChild.filter(
      (i) => i.defaultProcessCode !== item.defaultProcessCode
    )
  })
  tableRef.value.clearSelection()
}
const config = ref([])
async function getType() {
  const res = await TemplateAPI.getAllTypeList()
  config.value = res.data
}

async function init() {
  // 获取类型
  await getType()
  initLoading.value = true
  const { data: categoryRes } = await TemplateAPI.getCategory()
  const tree = arrayToTree(categoryRes, 'cateArrangeCode')
  addPropertyToTree(tree, 'arrangeCateName', 'cateArrangeCode')
  categories.value = tree
  if (isEdit.value || isDetail.value) {
    if (!route.query.arrangeTemplateCode)
      return ElMessage.error('未找到加工code')
    const res = await TemplateAPI.getTemplateDetails({
      code: route.query.arrangeTemplateCode
    })
    const target = res.data
    res.data.arrangeTemplateCode = res.data.arrangeTemplateCode.split(
      CODE_ENUM.PROCESSFLOW_CODE + '-'
    )[1]
    if (!target) return ElMessage.error('未找到对应加工')
    res.data.templateChild.forEach((val) => {
      val.defaultCraftName = {
        defaultCraftName: val.defaultCraftName,
        defaultCraftCode: val.defaultCraftCode
      }
      val.defaultMachineName = {
        defaultMachineName: val.defaultMachineName,
        defaultMachineCode: val.defaultMachineCode
      }
      val.defaultWorkshopName = {
        defaultWorkshopName: val.defaultWorkshopName,
        defaultWorkshopCode: val.defaultWorkshopCode
      }
    })
    Object.assign(form, res.data)
    for (const item of form.templateChild) {
      const reslimit = await ProcessAPI.getProcessDetails({
        code: item.defaultProcessCode
      })
      states[item.defaultProcessCode] = reslimit.data

      states[item.defaultProcessCode].craftList = formatCraft(
        reslimit.data.craftList
      )
      states[item.defaultProcessCode].machineList = Machine(
        reslimit.data.machineList
      )
      states[item.defaultProcessCode].workshopList = formatShop(
        reslimit.data.workshopList
      )
    }
  }
  const setup = localStorage.getItem(SETUP_STORAGE_KEY)
  if (setup && route.name === ROUTE_NAME_ENUM.PROCESSFLOW_APPEND_ROUTE) {
    loadSetupDialog.value = true
  } else {
    initLoading.value = false
  }
}

const isCopy = ref(route.query.arrangeTemplateCode)

init()
</script>
