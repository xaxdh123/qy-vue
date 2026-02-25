<template>
  <div class="app-container">
    <el-row justify="center">
      <el-col :span="18">
        <div class="append-header">
          <router-link
            v-if="!props.embed"
            to="expansionFormulaList"
            style="display: flex"
            class="hover:text-blue-500 transition-colors"
          >
            <el-icon :size="24" style="margin: auto">
              <Back />
            </el-icon>
            <h2>
              {{
                route.name === 'ExpansionFormulaAppend'
                  ? '新增展开公式'
                  : route.name === 'ExpansionFormulaEdit'
                    ? '编辑展开公式'
                    : '详情展开公式'
              }}
            </h2>
          </router-link>
        </div>

        <el-form
          ref="formRef"
          :label-width="100"
          :rules="rules"
          :model="selectform"
          label-position="right"
        >
          <el-row justify="space-between">
            <el-col :span="10">
              <el-form-item label="名称" prop="expansionFormulaName">
                <el-input
                  v-model="selectform.expansionFormulaName"
                  :disabled="onlyready"
                  autofocus
                  maxlength="28"
                  show-word-limit
                  @input="capitalize"
                />
              </el-form-item>
              <el-form-item label="分类" prop="expansionFormulaCateCode">
                <el-tree-select
                  v-model="selectform.expansionFormulaCateCode"
                  class="w-full"
                  :data="categories"
                  clearable
                  placeholder="请选择分类"
                  check-strictly
                  :disabled="onlyready"
                  :render-after-expand="false"
                />
              </el-form-item>
              <el-form-item label="排序" prop="sortNo">
                <el-input v-model="selectform.sortNo" :disabled="onlyready" />
              </el-form-item>
              <el-form-item label="长" prop="lengthFormulaCode">
                <div class="content-wrapper">
                  <span v-if="islengthList.length">
                    <el-tag
                      v-for="iitem in islengthList"
                      :key="iitem.formulaCode"
                      style="margin-right: 4px; cursor: pointer"
                      @click="edit(iitem)"
                    >
                      {{ iitem.formulaName }}
                    </el-tag>
                    <el-button
                      v-if="!onlyready"
                      size="small"
                      type="primary"
                      @click="addLength()"
                      class="ml-1"
                    >
                      修改
                    </el-button>
                  </span>
                  <span v-else style="margin-right: 4px">
                    <el-tag type="info">无</el-tag>
                    <el-button
                      v-if="!onlyready"
                      size="small"
                      type="primary"
                      @click="addLength()"
                      class="ml-1"
                    >
                      添加
                    </el-button>
                  </span>
                </div>
              </el-form-item>
              <el-form-item label="宽" prop="widthFormulaCode">
                <div class="content-wrapper">
                  <span v-if="isbreadth.length">
                    <el-tag
                      v-for="iitem in isbreadth"
                      :key="iitem.formulaCode"
                      style="margin-right: 4px; cursor: pointer"
                      @click="edit(iitem)"
                    >
                      {{ iitem.formulaName }}
                    </el-tag>
                    <el-button
                      v-if="!onlyready"
                      size="small"
                      type="primary"
                      @click="addWidth"
                      class="ml-1"
                    >
                      修改
                    </el-button>
                  </span>
                  <span v-else style="margin-right: 4px">
                    <el-tag type="info">无</el-tag>
                    <el-button
                      v-if="!onlyready"
                      size="small"
                      type="primary"
                      @click="addWidth"
                      class="ml-1"
                    >
                      添加
                    </el-button>
                  </span>
                </div>
              </el-form-item>
              <el-form-item label="刀线" prop="knifeLineFormulaCode">
                <div class="content-wrapper">
                  <span v-if="dart.length">
                    <el-tag
                      v-for="iitem in dart"
                      :key="iitem.formulaCode"
                      style="margin-right: 4px; cursor: pointer"
                      @click="edit(iitem)"
                    >
                      {{ iitem.formulaName }}
                    </el-tag>
                    <el-button
                      v-if="!onlyready"
                      size="small"
                      type="primary"
                      @click="addDart"
                      class="ml-1"
                    >
                      修改
                    </el-button>
                  </span>
                  <span v-else style="margin-right: 4px">
                    <el-tag type="info">无</el-tag>
                    <el-button
                      v-if="!onlyready"
                      size="small"
                      type="primary"
                      @click="addDart"
                      class="ml-1"
                    >
                      添加
                    </el-button>
                  </span>
                </div>
              </el-form-item>
              <el-form-item label="压线长" prop="knifeLineFormulaCode">
                <div class="content-wrapper">
                  <span v-if="lineLength.length">
                    <el-tag
                      v-for="iitem in lineLength"
                      :key="iitem.formulaCode"
                      style="margin-right: 4px; cursor: pointer"
                      @click="edit(iitem)"
                    >
                      {{ iitem.formulaName }}
                    </el-tag>
                    <el-button
                      v-if="!onlyready"
                      size="small"
                      type="primary"
                      @click="addLineLength"
                      class="ml-1"
                    >
                      修改
                    </el-button>
                  </span>
                  <span v-else style="margin-right: 4px">
                    <el-tag type="info">无</el-tag>
                    <el-button
                      v-if="!onlyready"
                      size="small"
                      type="primary"
                      @click="addLineLength"
                      class="ml-1"
                    >
                      添加
                    </el-button>
                  </span>
                </div>
              </el-form-item>
            </el-col>
            <el-col :span="10">
              <el-form-item label="编码" prop="expansionFormulaCode">
                <el-input
                  v-model="selectform.expansionFormulaCode"
                  :disabled="onlyready || route.name == 'ExpansionFormulaEdit'"
                  placeholder="输入名称后自动填充"
                  maxlength="28"
                  show-word-limit
                >
                  <template #prepend> FW- </template>
                </el-input>
              </el-form-item>

              <el-form-item label="说明" prop="expansionFormulaDescription">
                <el-input
                  v-model="selectform.expansionFormulaDescription"
                  :disabled="onlyready"
                  :rows="6"
                  type="textarea"
                  maxlength="100"
                />
              </el-form-item>
              <el-form-item label="状态" prop="curStatus">
                <el-radio-group
                  v-model="selectform.curStatus"
                  :disabled="onlyready"
                >
                  <el-radio :label="0" size="large"> 启用 </el-radio>
                  <el-radio :label="-1" size="large"> 禁用 </el-radio>
                </el-radio-group>
              </el-form-item>
              <el-form-item label="刀线图片" prop="knifeLineUrl">
                <el-upload
                  class="avatar-uploader"
                  :http-request="sendImg"
                  :show-file-list="false"
                  :on-success="handleAvatarSuccess"
                  :before-upload="beforeAvatarUpload"
                >
                  <img
                    v-if="selectform.knifeLineUrl"
                    :src="selectform.knifeLineUrl"
                    style="width: 126px; height: 126px"
                  />
                  <el-icon v-else class="avatar-uploader-icon"
                    ><Plus
                  /></el-icon>
                </el-upload>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row
            v-if="embed && loadingValue"
            class="mt-3 flex justify-center w-full"
          >
            <el-form-item>
              <slot />
            </el-form-item>
          </el-row>
        </el-form>
      </el-col>
    </el-row>
    <div
      style="margin-top: 180px"
      v-if="route.name == 'ExpansionFormulaDetail' && !props.embed"
    >
      <Log :code="route.query.code" :isGet="num"></Log>
    </div>
    <SelectRadioFormula
      v-if="materialFlag"
      :open="materialFlag"
      :defaultCodes="formTable.map((i) => i.formulaCode)"
      @close="materialFlag = false"
      @save="saveFormula"
    ></SelectRadioFormula>

    <SaveData
      v-if="loadSetupDialog"
      :open="loadSetupDialog"
      @close="loadSetupDialog = false"
      :name="SETUP_EXPANSIONFORMULA_KEY"
      @getData="loadSetup"
    ></SaveData>
  </div>
</template>

<script setup>
import { arrayToTree, addPropertyToTree } from '@/utils/dataProcess'
import SaveData from '@/components/saveData'
import { FormulaWidgetCategoryAPI } from '@api/index'
import UploadAPI from '@/api/system/upload'
import { ElMessage, ElButton, ElLink } from 'element-plus'
import { useBottomBar, usePinyin } from '@qiyin/hooks'
import { useIndex } from './use-index'
import Log from '@/components/Log'
import { useRouter } from 'vue-router'
import { ref, reactive, defineEmits, defineProps, onActivated } from 'vue'
import SelectRadioFormula from '@/components/SelectRadioFormula/index.vue'
import afterSubmit from '@/hooks/afterSubmit'
import { customPinyin, pinyin } from 'pinyin-pro'
const useSubmit = afterSubmit()
const router = useRouter()
const state = reactive({})
const props = defineProps({
  open: {
    type: Boolean,
    default: false
  },
  embed: {
    type: Boolean,
    default: false
  },
  embedCode: {
    type: String,
    default: null
  }
})

const submitLoading = ref(false)
const loadSetupDialog = ref(false)
const { PriceVariableCategoryAPI, ExpansionFormulaWidgetAPI, selectform } =
  useIndex(state, props)
const route = useRoute()

const SETUP_EXPANSIONFORMULA_KEY = 'expansionFormula_setup'

const categories = ref([])
const dart = ref([])
const breadth = ref([])
const lengthList = ref([])
const num = ref(0)
const isbreadth = ref([])
const islengthList = ref([])
const img = ref([])
const lineLength = ref([])
const formTable = ref([])
const materialWFlag = ref(false)
const materialFlag = ref(false)
const isLength = ref(1)
const loadingValue = ref(false)
// 只能查看
const onlyready = computed(() => {
  return route.name === 'ExpansionFormulaDetail'
})
// 表单名称
const formRef = ref()
const rules = reactive({
  expansionFormulaName: [
    {
      required: true,
      message: '缺少名称',
      trigger: 'blur'
    }
  ],
  expansionFormulaCateCode: [
    {
      required: true,
      message: '缺少分类',
      trigger: 'blur'
    }
  ],
  curStatus: [
    {
      required: true,
      message: '缺少材质状态',
      trigger: 'blur'
    }
  ],
  expansionFormulaCode: [
    {
      required: true,
      message: '缺少编码',
      trigger: 'blur'
    }
  ]
})

useBottomBar((h) => {
  return route.name === 'ExpansionFormulaDetail'
    ? null
    : h('div', {}, [
        h(
          ElButton,
          {
            type: 'primary',
            loading: submitLoading.value,
            onClick() {
              if (route.name === 'ExpansionFormulaEdit') {
                upVariable()
              } else {
                saveVariable()
              }
            }
          },
          { default: () => '提交' }
        ),
        h(
          ElButton,
          {
            onClick() {
              saveSetup()
            }
          },
          { default: () => '保存' }
        )
      ])
})

async function formValid() {
  if (!formRef.value) return
  const valid = await Promise.all([formRef.value.validate()])
  return valid
}

const capitalize = (val) => {
  if (
    route.name !== 'ExpansionFormulaDetail' &&
    route.name !== 'ExpansionFormulaEdit'
  ) {
    let code = pinyin(val, { pattern: 'first', type: 'array' }).join('')
    selectform.expansionFormulaCode = pinyin(code, {
      toneType: 'none'
    })
      .replace(/\s/g, '')
      .toUpperCase()
  }
}
function saveSetup() {
  const setup = {
    selectform,
    breadth: breadth.value,
    lengthList: lengthList.value,
    islengthList: islengthList.value,
    isbreadth: isbreadth.value
  }
  localStorage.setItem(SETUP_EXPANSIONFORMULA_KEY, JSON.stringify(setup))
  ElMessage.success('保存成功')
}

function loadSetup(setup) {
  Object.assign(selectform, setup.selectform)
  Object.assign(breadth.value, setup.breadth)
  Object.assign(lengthList.value, setup.lengthList)
  Object.assign(islengthList.value, setup.islengthList)
  Object.assign(isbreadth.value, setup.isbreadth)
  loadSetupDialog.value = false
}

// 初始化分类的树数据
async function init() {
  const res = await FormulaWidgetCategoryAPI.getExpansionCategoryList()
  const tree = arrayToTree(res.data, 'expansionFormulaCateCode')
  addPropertyToTree(tree, 'cateName', 'expansionFormulaCateCode')
  categories.value = tree
  selectform.expansionFormulaCateCode = route.query.cate || ''
  if (props.embed) {
    if (props.embedCode) {
      await editInit()
    } else {
      selectform.expansionFormulaCateCode = 'WC-WFL'
    }
  } else {
    if (route.query.code) {
      await editInit()
    }
  }

  if (route.name == 'ExpansionFormulaDetail') {
    onlyready.value = true
  }
  if (route.name != 'ExpansionFormulaAppend') {
    num.value += 1
  }
  const setup = localStorage.getItem(SETUP_EXPANSIONFORMULA_KEY)
  if (setup && route.name === 'ExpansionFormulaAppend') {
    loadSetupDialog.value = true
  }
  loadingValue.value = true
}

async function editInit() {
  const code = props.embed ? props.embedCode : route.query.code
  const res = await ExpansionFormulaWidgetAPI.getExpansionFormula({
    code
  })
  if (res.data) {
    res.data.expansionFormulaCode =
      res.data.expansionFormulaCode.split('FW-')[1]

    isSubmit.value = false
    Object.assign(selectform, res.data)

    breadth.value = [
      {
        widthFormulaCode: res.data.widthFormulaCode,
        widthFormulaName: res.data.widthFormulaName
      }
    ]
    lengthList.value = [
      {
        lengthFormulaCode: res.data.lengthFormulaCode,
        lengthFormulaName: res.data.lengthFormulaName
      }
    ]
    islengthList.value = [
      {
        formulaCode: res.data.lengthFormulaCode,
        formulaName: res.data.lengthFormulaName
      }
    ]
    isbreadth.value = [
      {
        formulaCode: res.data.widthFormulaCode,
        formulaName: res.data.widthFormulaName
      }
    ]
    if (res.data.knifeLineFormulaCode) {
      dart.value = [
        {
          formulaCode: res.data.knifeLineFormulaCode,
          formulaName: res.data.knifeLineFormulaName
        }
      ]
    }
    if (res.data.pressureLineFormulaCode) {
      lineLength.value = [
        {
          formulaCode: res.data.pressureLineFormulaCode,
          formulaName: res.data.pressureLineFormulaName
        }
      ]
    }
  }
  // selectform
}
const addLength = () => {
  materialFlag.value = true

  isLength.value = 1
  formTable.value = islengthList.value
}

function addWidth() {
  isLength.value = 2
  materialFlag.value = true
  formTable.value = isbreadth.value
}
function addDart() {
  isLength.value = 3
  materialFlag.value = true
  formTable.value = dart.value
}
function addLineLength() {
  isLength.value = 4
  materialFlag.value = true
  formTable.value = lineLength.value
}

async function saveVariable() {
  const validate = await formRef.value.validate()
  //   if (editForm) {
  //     selectform.expansionFormulaCateCode = selectform.expansionFormulaCateCode.split('WC-')[1]
  //   }
  if (isbreadth.value.length == 0) return ElMessage.error('长公式不能为空')
  if (islengthList.value.length == 0) return ElMessage.error('宽公式不能为空')

  if (validate) {
    submitLoading.value = true
    const body = {
      ...selectform,
      widthFormulaName: isbreadth.value[0]?.formulaName,
      widthFormulaCode: isbreadth.value[0]?.formulaCode,
      lengthFormulaName: islengthList.value[0]?.formulaName,
      lengthFormulaCode: islengthList.value[0]?.formulaCode,
      knifeLineFormulaCode: dart.value[0]?.formulaCode,
      knifeLineFormulaName: dart.value[0]?.formulaName,
      pressureLineFormulaCode: lineLength.value[0]?.formulaCode,
      pressureLineFormulaName: lineLength.value[0]?.formulaName,
      expansionFormulaCode: `FW-${selectform.expansionFormulaCode}`,
      expansionFormulaCateCode:
        typeof selectform.expansionFormulaCateCode === 'string'
          ? `${selectform.expansionFormulaCateCode}`
          : selectform.expansionFormulaCateCode[
              selectform.expansionFormulaCateCode.length - 1
            ]
    }
    try {
      const res = await ExpansionFormulaWidgetAPI.saveExpansionFormula(body)

      if (res.code === 200) {
        ElMessage.success('提交成功')
        useSubmit({ to: 'ExpansionFormulaList' })
      }
      submitLoading.value = false
    } catch (err) {
      submitLoading.value = false
    }
  }
}
async function upVariable() {
  const validate = await formRef.value.validate()
  if (isbreadth.value.length == 0) return ElMessage.error('长公式不能为空')
  if (islengthList.value.length == 0) return ElMessage.error('宽公式不能为空')

  if (validate) {
    submitLoading.value = true
    let body = {
      ...selectform,
      widthFormulaName: isbreadth.value[0]?.formulaName,
      widthFormulaCode: isbreadth.value[0]?.formulaCode,
      lengthFormulaName: islengthList.value[0]?.formulaName,
      lengthFormulaCode: islengthList.value[0]?.formulaCode,
      knifeLineFormulaCode: dart.value[0]?.formulaCode,
      knifeLineFormulaName: dart.value[0]?.formulaName,
      pressureLineFormulaCode: lineLength.value[0]?.formulaCode,
      pressureLineFormulaName: lineLength.value[0]?.formulaName,
      expansionFormulaCode: `FW-${selectform.expansionFormulaCode}`,
      expansionFormulaCateCode:
        typeof selectform.expansionFormulaCateCode === 'string'
          ? `${selectform.expansionFormulaCateCode}`
          : selectform.expansionFormulaCateCode[
              selectform.expansionFormulaCateCode.length - 1
            ]
    }
    try {
      const res = await ExpansionFormulaWidgetAPI.upExpansionFormula(body)
      isSubmit.value = true
      ElMessage.success('编辑成功')
      if (res.code === 200) {
        router.push({
          name: 'ExpansionFormulaList'
        })
      }
      submitLoading.value = false
    } catch (err) {
      submitLoading.value = false
    }
  }
}
defineExpose({
  formValid,
  selectform,
  get: () => {
    return {
      breadth: isbreadth.value,
      lengthList: islengthList.value,
      dart: dart.value,
      lineLength: lineLength.value
    }
  }
})
const sendImg = async (opts) => {
  console.log(opts)
  const res = await UploadAPI.upload(opts.file)

  selectform.knifeLineUrl = res.urls
  console.log(selectform)
}
const saveFormula = (selection) => {
  if (isLength.value == 1) {
    islengthList.value = selection
  } else if (isLength.value == 2) {
    isbreadth.value = selection
  } else if (isLength.value == 3) {
    dart.value = selection
  } else {
    lineLength.value = selection
  }
  materialFlag.value = false
}

init()
const edit = (val) => {
  if (!onlyready.value) {
    window.open(
      `/quotation/formulaStrategy/formula/Editformula?code=${val.formulaCode}`
    )
  }
}
const isSubmit = ref(false)
const isCopyValue = ref(route.query.code)
onActivated(() => {
  if (isCopyValue.value !== route.query.code) {
    isCopyValue.value = route.query.code
    init()
  } else {
    if (isSubmit.value) {
      init()
    }
  }
  // if (route.name !== 'ExpansionFormulaDetail') {
  //   useBottomBar((h) => {
  //     return h('div', {}, [
  //       h(
  //         ElButton,
  //         {
  //           type: 'primary',
  //           loading: submitLoading.value,
  //           onClick() {
  //             if (route.name === 'ExpansionFormulaEdit') {
  //               upVariable()
  //             } else {
  //               saveVariable()
  //             }
  //           }
  //         },
  //         { default: () => '提交' }
  //       ),
  //       h(
  //         ElButton,
  //         {
  //           onClick() {
  //             saveSetup()
  //           }
  //         },
  //         { default: () => '保存' }
  //       )
  //     ])
  //   })
  // }
})
</script>

<style lang="scss" scoped>
.append-container {
  padding: 10px 20px;
}
.content-wrapper {
  border: 1px solid #dfdfdf;
  width: 100%;
  border-radius: 4px;
  padding: 0px 8px 3px;
}
.append-header {
  display: flex;
  align-items: center;
  .el-icon {
    font-size: 1.3rem;
    margin-right: 8px;
    cursor: pointer;
  }
}
.form-content {
  display: flex;
}
.attribute-type-container {
  border: 1px solid #cccccc;
  padding: 14px 40px;
}
.table-operations {
  width: 100%;
  display: flex;
  justify-content: flex-end;
  align-items: center;
  margin-bottom: 8px;
  > * {
    margin-left: 10px;
  }
}
.row-operations {
  > * {
    margin-right: 8px;
  }
}

.multi-default {
  border: 1px solid #cccccc;
  padding: 4px 12px;
  border-radius: 4px;
  width: 100%;
  min-height: 32px;
  > * {
    margin-right: 6px;
  }
}
.table-wrapper {
  width: 100%;
}
.el-tag.is-closable {
  padding-right: 5px;
  margin-bottom: 10px;
  margin-right: 10px;
}
.cell .el-tag {
  margin-right: 5px;
  margin-bottom: 5px;
}

.el-icon.avatar-uploader-icon {
  font-size: 28px;
  color: #8c939d;
  width: 126px;
  height: 126px;
  text-align: center;
  border: 1px dashed #cccccc;
  &:hover {
    border: 1px dashed #739dff;
  }
}
:deep(.el-form-item__label) {
  font-weight: 600;
}
</style>
