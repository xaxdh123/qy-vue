<template>
  <div class="app-container">
    <el-row justify="center">
      <el-col :span="18">
        <div class="append-header">
          <router-link
            to="/formulaStrategy/form/formList"
            style="display: flex"
            class="hover:text-blue-500 transition-colors"
          >
            <el-icon :size="24" style="margin: auto">
              <Back />
            </el-icon>
            <h2>
              {{
                route.name === 'FormAppend'
                  ? '新增表单'
                  : route.name === 'Editform'
                  ? '编辑表单'
                  : '表单详情'
              }}
            </h2>
          </router-link>
        </div>
        <el-form
          ref="formRef"
          :label-width="70"
          :rules="rules"
          :model="form"
          label-position="right"
        >
          <el-row justify="space-between">
            <el-col :span="10">
              <el-form-item label="名称" prop="formName">
                <el-input
                  ref="formRefName"
                  v-model="form.formName"
                  :disabled="onlyready"
                  autofocus
                  maxlength="28"
                  show-word-limit
                  @input="capitalize"
                />
              </el-form-item>
              <el-form-item label="分类" prop="formCateCode">
                <el-tree-select
                  v-model="form.formCateCode"
                  class="w-full"
                  :data="CategoryAList"
                  clearable
                  placeholder="请选择分类"
                  check-strictly
                  :disabled="onlyready"
                  :render-after-expand="false"
                />
              </el-form-item>
              <el-form-item label="排序" prop="sortNo">
                <el-input v-model="form.sortNo" :disabled="onlyready" />
              </el-form-item>
              <el-row style="height: 70px">
                <el-col :span="12">
                  <el-form-item label="类型" prop="formResultType">
                    <el-select
                      v-model="form.formResultType"
                      :disabled="onlyready"
                      style="width: 100%"
                      placeholder="选择类型"
                      @change="ResultTypechange"
                    >
                      <el-option
                        v-for="cate in TypeList"
                        :key="cate.globalKey"
                        :label="cate.globalValue"
                        :value="cate.globalKey"
                      />
                    </el-select>
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="分组">
                    <el-select
                      v-model="form.formGroupCode"
                      :disabled="onlyready"
                      style="width: 100%"
                      placeholder="选择分组"
                      clearable
                    >
                      <el-option
                        v-for="(cate, index) in formGroupCodeList"
                        :key="cate?.value"
                        :label="cate?.label"
                        :value="cate?.value"
                      />
                    </el-select>
                  </el-form-item>
                </el-col>

                <el-col
                  v-show="form?.formResultType !== 'GC_FORM_FIRST'"
                  :span="12"
                >
                  <el-form-item label="匹配项" prop="formMatchCode">
                    <el-select
                      v-model="form.formMatchCode"
                      :disabled="onlyready"
                      style="width: 100%"
                      placeholder="选择类型"
                      @change="changeType"
                    >
                      <el-option
                        v-for="(cate, index) in selection1"
                        :key="index"
                        :label="cate?.label || cate?.attrName"
                        :value="cate?.value || cate?.attrCode"
                      />
                    </el-select>
                  </el-form-item>
                </el-col>
                <el-col
                  style="height: 70px"
                  v-show="
                    form?.formResultType == 'GC_FORM_ASC' ||
                    form?.formResultType == 'GC_FORM_DES'
                  "
                  :span="12"
                >
                  <el-form-item label="结果项" prop="formModifyCode">
                    <el-select
                      v-model="form.formModifyCode"
                      :disabled="onlyready"
                      style="width: 100%"
                      placeholder="选择类型"
                      multiple
                      :collapse-tags="true"
                      :collapse-tags-tooltip="true"
                      @visible-change="hint"
                    >
                      <el-option
                        v-for="(cate, index) in resultList"
                        :key="index"
                        :label="cate?.label || cate?.attrName"
                        :value="cate?.value || cate?.attrCode"
                      />
                    </el-select>
                  </el-form-item>
                </el-col>
              </el-row>
            </el-col>
            <el-col :span="10">
              <el-form-item label="编码" prop="formCode">
                <el-input
                  v-model="form.formCode"
                  :disabled="onlyready || route.name == 'Editform'"
                  placeholder="输入名称后自动填充"
                  maxlength="28"
                  show-word-limit
                >
                  <template #prepend> PF- </template>
                </el-input>
              </el-form-item>

              <el-form-item label="说明" prop="formDescription">
                <el-input
                  v-model="form.formDescription"
                  :disabled="onlyready"
                  type="textarea"
                />
              </el-form-item>
              <el-form-item label="状态" prop="curStatus">
                <el-radio-group v-model="form.curStatus" :disabled="onlyready">
                  <el-radio :label="0"> 启用 </el-radio>
                  <el-radio :label="-1"> 禁用 </el-radio>
                </el-radio-group>
              </el-form-item>
            </el-col>
          </el-row>

          <el-row justify="center" class="my-4">
            <el-col :span="24">
              <set-template
                :key="`${route.name}-${route.query.code ?? ''}`"
                :data="form"
                :table-content-keys="tableContentKeys"
                :table-data="saveTableData"
                :selection="selection1"
                @template="addTemplate"
                @temp="temp"
                :recurrence="recurrence"
                :is-edit="onlyready"
                @upAttrBase="upAttrBase"
                @changeSortNo="changeSortNo"
                :attrData="attrData"
              />
            </el-col>

            <el-col :span="24">
              <el-form-item label-width="0">
                <div class="table-operations">
                  <!--
                  date:04-03
                  author:mrerdan
                  description:和材质保持一致、原型图为老版本  保留 高级编辑、属性(列)管理、SKU(行) 新增、批量删除
                 -->
                  <div></div>
                  <div>
                    <el-link
                      type="primary"
                      :disabled="onlyready"
                      @click="openSheetEdit"
                    >
                      高级编辑
                    </el-link>
                    <!-- <el-link
                    type="success"
                    :disabled="onlyready"
                    @click="setTemplateOpen = true"
                  >
                    属性(列)管理
                  </el-link> -->

                    <el-link
                      type="warning"
                      :disabled="onlyready"
                      @click="AddSku"
                    >
                      SKU(行) 新增
                    </el-link>
                    <el-link
                      type="danger"
                      :disabled="onlyready"
                      @click="deleteList"
                    >
                      批量删除
                    </el-link>
                  </div>
                </div>
                <div class="table-wrapper">
                  <el-table
                    ref="tableRef"
                    :key="selection1.map((i) => i.label).join(',')"
                    :data="tableData"
                    row-key="label"
                    border
                    min-height="230"
                    style="width: 100%"
                    @selection-change="handleSelect"
                  >
                    <el-table-column
                      type="selection"
                      reserve-selection
                      width="40"
                      v-if="tableData.length > 0"
                    />
                    <!-- <el-table-column
                      label="分组"
                      width="120"
                      prop="formGroupName"
                      show-overflow-tooltip
                    >
                    </el-table-column> -->
                    <el-table-column
                      v-if="selection1?.length"
                      v-for="(item, index) in selection1"
                      :key="index"
                      :prop="item.attrCode"
                      :label="item.attrName"
                    >
                      <template #default="{ row, $index }">
                        <template v-if="editingRow === $index">
                          <!-- 数字类型输入框 -->
                          <el-input
                            v-if="item.attrKeyType === KEY_TYPE_ENUM.INTEGER"
                            v-model="editingData[item.attrCode]"
                            placeholder="请输入数字"
                            size="small"
                          />
                          <!-- 文本类型输入框 -->
                          <el-input
                            v-else-if="item.attrKeyType === KEY_TYPE_ENUM.TEXT"
                            v-model="editingData[item.attrCode]"
                            placeholder="请输入文字"
                            size="small"
                          />
                          <!-- 选择类型下拉框 -->
                          <el-select
                            v-else
                            v-model="editingData[item.attrCode]"
                            placeholder="选择值"
                            size="small"
                            style="width: 100%"
                          >
                            <el-option
                              v-for="(unit, index) in getUniqueOptions(
                                item.basicAttributeLimitList
                              )"
                              :key="unit.attrLimitDevelopValue"
                              :label="unit.attrLimitDisplayValue"
                              :value="unit.attrLimitDisplayValue"
                            />
                          </el-select>
                        </template>
                        <template v-else>
                          {{ row[item.attrCode] || '-' }}
                        </template>
                      </template>
                    </el-table-column>
                    <el-table-column
                      prop="sortNo"
                      label="排序"
                      v-show="selection1.length"
                    >
                    </el-table-column>
                    <template v-if="tableData.length">
                      <el-table-column label="操作" fixed="right" width="200">
                        <template #default="{ row, $index }">
                          <template v-if="editingRow === $index">
                            <el-button
                              :disabled="onlyready"
                              type="success"
                              link
                              @click="saveInlineEdit($index)"
                            >
                              完成
                            </el-button>
                            <el-button
                              :disabled="onlyready"
                              type="info"
                              link
                              @click="cancelInlineEdit"
                            >
                              取消
                            </el-button>
                          </template>
                          <template v-else>
                            <el-button
                              :disabled="onlyready"
                              type="success"
                              text
                              @click="startInlineEdit(row, $index)"
                            >
                              编辑
                            </el-button>
                            <el-button
                              :disabled="onlyready"
                              type="danger"
                              text
                              @click="deleteData($index)"
                            >
                              删除
                            </el-button>
                          </template>
                        </template>
                      </el-table-column>
                    </template>
                  </el-table>
                </div>
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
        <div class="my-4" v-if="route.name != 'FormAppend'">
          <div style="margin-bottom: 10px; font-size: 14px">关联的公式</div>
          <CiteRel :code="route.query.code"></CiteRel>
        </div>
      </el-col>
    </el-row>

    <div style="margin-top: 40px" v-if="route.name == 'Detailsform'">
      <Log :code="route.query.code" :isGet="num"></Log>
    </div>

    <qy-dialog
      :model-value="choseSubmitFlag"
      title="选择提交类型"
      destroy-on-close
      draggable
      width="1000px"
      @cancel="() => (choseSubmitFlag = false)"
      @confirm="choseSubmitConfirm"
      z-index="2000"
    >
      <!-- 主容器：弹性布局 最小高度 间距 -->
      <div class="flex max-h-[410px] gap-6 p-1 h-[410px]">
        <!-- 左侧选项区域：固定宽度 不收缩 -->
        <div class="w-[230px] flex-shrink-0 left-container">
          <div class="flex flex-col gap-3">
            <!-- 选项3：只提交 -->
            <label
              class="p-4 border border-gray-200 rounded-lg transition-all duration-200 cursor-pointer hover:border-blue-500 hover:bg-blue-50/30"
              :class="{
                'border-blue-500 bg-blue-50/50 ring-1 ring-blue-500/30':
                  choseSubmitType === 3
              }"
            >
              <div class="flex items-start">
                <el-radio
                  :value="3"
                  v-model="choseSubmitType"
                  @change="changeChoseSubmitType"
                  class="mt-0.5 flex-shrink-0"
                />
                <div class="ml-2">
                  <div class="font-medium text-gray-800">只提交</div>
                  <div class="text-xs text-gray-500 mt-1 leading-relaxed">
                    仅提交表单，不关联模型
                  </div>
                </div>
              </div>
            </label>

            <!-- 选项1：关联到指定的模型 -->
            <label
              class="p-4 border border-gray-200 rounded-lg transition-all duration-200 cursor-pointer hover:border-blue-500 hover:bg-blue-50/30"
              :class="{
                'border-blue-500 bg-blue-50/50 ring-1 ring-blue-500/30':
                  choseSubmitType === 1
              }"
            >
              <div class="flex items-start">
                <el-radio
                  :value="1"
                  v-model="choseSubmitType"
                  @change="changeChoseSubmitType"
                  class="mt-0.5 flex-shrink-0"
                />
                <div class="ml-2">
                  <div class="font-medium text-gray-800">关联到指定的模型</div>
                  <div class="text-xs text-gray-500 mt-1 leading-relaxed">
                    从已有模型中选择一个进行关联
                  </div>
                </div>
              </div>
            </label>

            <!-- 选项2：关联到新增的模型 -->
            <label
              class="p-4 border border-gray-200 rounded-lg transition-all duration-200 cursor-pointer hover:border-blue-500 hover:bg-blue-50/30"
              :class="{
                'border-blue-500 bg-blue-50/50 ring-1 ring-blue-500/30':
                  choseSubmitType === 2
              }"
            >
              <div class="flex items-start">
                <el-radio
                  :value="2"
                  v-model="choseSubmitType"
                  @change="changeChoseSubmitType"
                  class="mt-0.5 flex-shrink-0"
                />
                <div class="ml-2">
                  <div class="font-medium text-gray-800">关联到新增的模型</div>
                  <div class="text-xs text-gray-500 mt-1 leading-relaxed">
                    创建新模型并关联到此表单
                  </div>
                </div>
              </div>
            </label>
          </div>
        </div>

        <!-- 右侧内容区域：弹性占满 最小宽度0 防止溢出 -->
        <div
          class="flex-1 min-w-0 right-container"
          v-if="choseSubmitType === 1 || choseSubmitType === 2"
        >
          <!-- 标题栏：底部边框 间距 字体 -->
          <div
            class="text-sm font-semibold text-gray-800 border-b border-gray-200 pb-2"
          >
            {{ choseSubmitType === 1 ? '选择要关联的模型' : '创建新模型' }}
          </div>

          <!-- 关联已有模型：表格区域 -->
          <div v-if="choseSubmitType === 1" class="h-[367px] w-full">
            <el-table
              ref="modelTableRef"
              :data="sameFormReuslt"
              width="100%"
              border
              :loading="sameFormReusltLoading"
              height="100%"
              empty-text="暂无可关联的模型"
              @row-click="handleModelRowClick"
              @selection-change="handleModelSelectionChange"
              highlight-current-row
              row-key="formModelCode"
              class="overflow-hidden"
            >
              <el-table-column type="selection" width="45" />
              <el-table-column
                prop="formModelName"
                label="模型名称"
                align="left"
              />
              <el-table-column
                prop="formModelCode"
                label="模型编号"
                align="left"
              />
              <el-table-column
                prop="formModelDescription"
                label="说明"
                show-overflow-tooltip
                align="left"
              />
            </el-table>
          </div>

          <!-- 创建新模型：子组件容器 -->
          <div
            v-if="choseSubmitType === 2"
            class="bg-white rounded-lg border border-gray-200 w-full"
          >
            <AddModel :needSumbit="false" ref="AddModelRef" />
          </div>
        </div>
      </div>
    </qy-dialog>
    <form-sku
      v-if="dialogOpen.formSku"
      :open="dialogOpen.formSku"
      :selection1="selection1"
      :selection2="selection2"
      :isflag="dialogOpen.flag"
      @close="dialogOpen.formSku = false"
      @add-sku="handleSku"
    />
    <sheet-edit
      :open="sheetEditOpen"
      :sheet-table-data="tableData"
      :temp-arr="tempTemplate"
      :select-list="selection1"
      @close="sheetEditOpen = false"
      @handle-export-data="handleExportData"
    />

    <SaveData
      v-if="loadSetupDialog"
      :open="loadSetupDialog"
      @close="loadSetupDialog = false"
      name="FORMVALUE"
      @getData="loadSetup"
    ></SaveData>
  </div>
</template>

<script setup>
import SaveData from '@/components/saveData/index.vue'
import formSku from './form-sku.vue'
import setTemplate from '@/components/Template/index.vue'
import sheetEdit from '@/components/SheetEdit'
import to from 'await-to-js'
import { ElMessage, ElButton, ElLink } from 'element-plus'
import { useBottomBar, useReload } from '@qiyin/hooks'
import { KEY_TYPE_ENUM } from '@/utils/enum'
import { useIndex } from './use-index'
import { nextTick, onActivated, onUnmounted, onDeactivated } from 'vue'
import { useRouter } from 'vue-router'
import PriceFormAPI from '@/api/__generated__/PriceForm'
import Log from '@/components/Log'
import CiteRel from '@/components/CiteRel/index.vue'
import afterSubmit from '@/hooks/afterSubmit'
import { customPinyin, pinyin } from 'pinyin-pro'
import AddModel from '@/components/AddFormModel/addModel.vue'
const useSubmit = afterSubmit()
// 只能查看
const onlyready = computed(() => {
  return route.name === 'Detailsform'
})
const state = reactive({})
const props = defineProps({})
const {
  form,
  getFormTypeList,
  updateForm,
  getFormCateList,
  TypeList,
  CategoryAList,

  queryData,
  recurrence
} = useIndex(state, props)
const route = useRoute()
const formDetail = ref({})
const num = ref(0)
const selection1 = ref([])
const tableRef = ref(null)
const selection2 = ref([])
const tableData = ref([])
const attrData = ref([])
const tempTemplate = ref([])
const tempSelection = ref([])
const index1 = ref(undefined)
const choseSubmitType = ref(3)
const choseSubmitFlag = ref(false)
const sameFormReuslt = ref([])
const sameFormReusltLoading = ref(false)
const currentNewModelCode = ref('')
const selectedModelCodes = ref([])
const modelTableRef = ref()
const dialogOpen = reactive({
  formMaterialAttribute: false,
  formSku: false,
  formMaterial: false,
  formCraft: false,
  formProduct: false,
  flag: false
})
const { saveVariable } = PriceFormAPI
const setTemplateOpen = ref(false)
const router = useRouter()
const formRef = ref(null)
const resultList = ref([])
const loadSetupDialog = ref(false)
const sheetEditOpen = ref(false)
const submitLoading = ref(false)
const saveTableData = ref([])
const editingRow = ref(-1)
const editingData = ref({})
const originalRowData = ref({})
const formGroupCodeList = ref([])

const tableContentKeys = ref([
  KEY_TYPE_ENUM.SINGLE_LIST,
  KEY_TYPE_ENUM.FROM_ATTRS,
  KEY_TYPE_ENUM.FROM_MK,
  KEY_TYPE_ENUM.FROM_PRODUCT,
  KEY_TYPE_ENUM.FROM_CRAFT
])

// 表单名称
const formRefName = ref()
const rules = reactive({
  formName: [
    {
      required: true,
      message: '缺少名称',
      trigger: 'blur'
    }
  ],
  formCateCode: [
    {
      required: true,
      message: '缺少分类',
      trigger: 'blur'
    }
  ],
  formCode: [
    {
      required: true,
      message: '缺少编码',
      trigger: 'blur'
    }
  ],
  rangeParams: [
    {
      required: true,
      message: '缺少参数',
      trigger: 'blur'
    }
  ]
})

watch(
  () => form.formResultType,
  () => {
    if (form.formResultType != 'GC_FORM_FIRST') {
      rules.formMatchCode = [
        {
          required: true,
          message: '缺少参数',
          trigger: 'blur'
        }
      ]
      if (
        form.formResultType == 'GC_FORM_ASC' ||
        form.formResultType == 'GC_FORM_DES'
      ) {
        rules.formModifyCode = [
          {
            required: true,
            message: '缺少参数',
            trigger: 'blur'
          }
        ]
      } else {
        delete rules.formModifyCode
      }
    } else {
      delete rules.formMatchCode
      delete rules.formModifyCode
    }
  }
)

const choseSubmit = async () => {
  if (route.name === 'Editform') {
    await update()
  } else {
    await save()
  }
}

const AddModelRef = ref()

const choseSubmitConfirm = async () => {
  if (choseSubmitType.value == 1) {
    if (route.name === 'Editform') {
      await update(selectedModelCodes.value)
    } else {
      await save(selectedModelCodes.value)
    }
  } else if (choseSubmitType.value == 2) {
    const res = await AddModelRef.value.save()
    if (res.code == 200) {
      currentNewModelCode.value = res.data.formModelCode.startsWith('FM-')
        ? res.data.formModelCode
        : `FM-${res.data.formModelCode}`
      if (route.name === 'Editform') {
        await update([currentNewModelCode.value])
      } else {
        await save([currentNewModelCode.value])
      }
    }
  } else if (choseSubmitType.value == 3) {
    if (route.name === 'Editform') {
      ElMessage.success('修改成功')
      useSubmit({ to: 'FormList' })
    } else {
      ElMessage.success('添加成功')
      useSubmit({ to: 'FormList' })
    }
  }
}

// 当页面为详情的状况下 下面的按钮不给它

useBottomBar((h) => {
  return route.name === 'Detailsform'
    ? null
    : h('div', {}, [
        h(
          ElButton,
          {
            type: 'primary',
            loading: submitLoading.value,
            onClick() {
              choseSubmit()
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

const emit = defineEmits(['on-submit'])
const capitalize = (val) => {
  if (route.name == 'FormAppend') {
    let code = pinyin(val, { pattern: 'first', type: 'array' }).join('')
    form.formCode = pinyin(code, {
      toneType: 'none'
    })
      .replace(/\s/g, '')
      .toUpperCase()
  }
}
function saveSetup() {
  const setup = {
    form,
    table: tableData.value,
    tableTitle: selection1.value
  }

  localStorage.setItem('FORMVALUE', JSON.stringify(setup))
  ElMessage.success('保存成功')
}

function handleSelect(selectedRows) {
  tempSelection.value = selectedRows
}
function deleteList() {
  tempSelection.value.forEach((item) => {
    tableData.value = tableData.value.filter((i) => i.sortNo !== item.sortNo)
  })
  tempSelection.value = []
  // 清除选中状态
  tableRef.value.clearSelection()
}
const openSheetEdit = () => {
  if (selection1.value.length > 0) {
    sheetEditOpen.value = true
  } else {
    ElMessage.error('请先选择属性')
  }
}

const resetAllData = () => {
  // 表单重置
  formRef.value?.resetFields()
  Object.assign(form, {
    formName: '',
    formCateCode: '',
    sortNo: '',
    formResultType: '',
    formMatchCode: '',
    formModifyCode: [],
    formCode: '',
    formDescription: '',
    curStatus: 0
  })
  // 弹窗/编辑状态
  choseSubmitFlag.value = false
  choseSubmitType.value = 3
  sheetEditOpen.value = false
  loadSetupDialog.value = false
  submitLoading.value = false
  editingRow.value = -1
  editingData.value = {}
  originalRowData.value = {}
  // 表格/选择器
  tableData.value = []
  selection1.value = []
  selection2.value = {}
  tempSelection.value = []
  tempTemplate.value = []
  resultList.value = []
  saveTableData.value = []
  attrData.value = []
  selectedModelCodes.value = []
  sameFormReuslt.value = []
  // 弹窗开关
  Object.keys(dialogOpen).forEach((key) => {
    dialogOpen[key] = false
  })
  // 其他数据
  currentNewModelCode.value = ''
  index1.value = undefined
  formDetail.value = {}
  num.value = 0
  // 本地存储 + 表格选中
  // localStorage.removeItem('FORMVALUE')
  tableRef.value?.clearSelection()
  modelTableRef.value?.clearSelection()
}

async function init() {
  resetAllData()

  // 重置数据，避免旧数据残留
  selection1.value = []
  tempTemplate.value = []
  tableData.value = []
  resultList.value = []

  getFormTypeList()
  getFormCateList()

  if (route.query.code) {
    isSubmit.value = false
    const { tableheader, table, res } = await queryData(route.query.code)
    formDetail.value = res
    selection1.value = tableheader
    tempTemplate.value = tableheader
    tableData.value = table
    formGroupCodeList.value = selection1.value.map((item) => {
      return {
        label: item.attrName,
        value: item.attrCode
      }
    })

    // console.log(
    //   '12222222222',
    //   formGroupCodeList.value,
    //   formDetail.value,
    //   selection1.value,
    //   tempTemplate.value,
    //   tableData.value
    // )
  }
  // if (choseSubmitType.value == 1) {
  //   await changeChoseSubmitType(1)
  // }
  const setup = localStorage.getItem('FORMVALUE')
  if (setup && route.name === 'FormAppend') loadSetupDialog.value = true
  if (route.query.cate) {
    form.formCateCode = route.query.cate
  }
  if (route.name != 'FormAppend') {
    num.value += 1
  }
}

const ResultTypechange = (val) => {
  switch (val) {
    case 'GC_FORM_FIRST':
      form.formMatchCode = ''
      form.formModifyCode = ''
      break
    case 'GC_FORM_MATCH':
      form.formModifyCode = ''
      break
    case 'GC_FORM_UP':
      form.formModifyCode = ''
      break
    case 'GC_FORM_DOWN':
      form.formModifyCode = ''
  }
}

// 把多行数据处理成为多个单元格的数据对象
function generateNewObj(arr, obj) {
  const newAttributelist = []
  obj.attributelist.forEach((sku, index) => {
    arr.forEach((attribute) => {
      sku.productOriginMaterialSkuAttrValues.map((value) => {
        if (value.attributeCode === attribute.attrCode) {
          newAttributelist.push({
            formCode: obj.formCode,
            sortNo: index,
            attrCode: attribute.attrCode,
            attrLimitDisplayValue: value.attrValueDisplay
              ? value.attrValueDisplay
              : value.attrLimitDisplayValue,
            attrLimitDevelopValue: value.attrValueDevelop
              ? value.attrValueDevelop
              : value.attrLimitDevelopValue,
            attrName: attribute.attrName,
            attrUnit: attribute.attrUnit
          })
        }
      })
    })
  })
  obj.attributelist = newAttributelist
  return {
    ...obj,
    attributelist: newAttributelist
  }
}
const upAttrBas = (data) => {
  tempTemplate.value = data.selection
}
async function save(relModelList) {
  const valid = await formRef.value.validate()
  if (!valid) return false

  if (selection1.value.length == 0) return ElMessage.error('属性不能为空')

  let flag = true
  tableData.value.map((item) => {
    for (let key in item) {
      if (item[key] == '?') {
        flag = false
      }
    }
  })

  if (flag) {
    submitLoading.value = true
    // const valid = await formRef.value.validate()
    // if (!valid) return false
    tableData.value = tableData.value.map((item, index) => {
      return { ...item, index }
    })
    let arr = []

    tableData.value.map((item) => {
      item.productOriginMaterialSkuAttrValues.map((item2, index) => {
        item2.sortNo = item.index

        if (selection1.value[index]) {
          item2.attributeCode = selection1.value[index].attrCode
          item2.attrUnit = selection1.value[index].attrUnit
          arr.push(item2)
        }
      })
    })

    if (Array.isArray(form.formModifyCode)) {
      form.formModifyCode = form.formModifyCode.join(',')
    }
    const body = {
      ...form,
      attributelist: tableData.value,
      formCateCode:
        typeof form.formCateCode === 'string'
          ? form.formCateCode
          : form.formCateCode[form.formCateCode.length - 1],
      formCode: `PF-${form.formCode}`
    }
    if (Array.isArray(body.formModifyCode)) {
      if (body.formModifyCode.length) {
        body.formModifyCode.join(',')
      } else {
        body.formModifyCode = ''
      }
    }

    // 如果选择了关联到新增模型，添加 relModelList 参数
    if (choseSubmitType.value === 1) {
      body.relModelList = selectedModelCodes.value
    }
    if (choseSubmitType.value === 2) {
      body.relModelList = [currentNewModelCode.value]
    }

    console.log('body2222222222222222', body)

    const json = generateNewObj(selection1.value, body)
    try {
      let res = null
      if (
        relModelList &&
        (choseSubmitType.value === 2 || choseSubmitType.value === 1)
      ) {
        res = await PriceFormAPI.formRelModel(json)
      } else {
        res = await saveVariable(json)
      }
      if (res.code == 200) {
        if (relModelList) {
          if (route.name === 'Editform') {
            ElMessage.success('修改成功')
            useSubmit({ to: 'FormList' })
          } else {
            ElMessage.success('添加成功')
            useSubmit({ to: 'FormList' })
          }
        } else {
          submitLoading.value = false
          choseSubmitFlag.value = true
          selection1.value = []
          tempTemplate.value = []
          tableData.value = []
          resultList.value = []

          const { tableheader, table, res } = await queryData(
            `PF-${form.formCode}`
          )
          formDetail.value = res
          selection1.value = tableheader
          tempTemplate.value = tableheader
          tableData.value = table

          choseSubmitFlag.value = true
        }
      }
    } catch (err) {
      ElMessage.error(err)
      submitLoading.value = false
    }
  } else {
    ElMessage.error('表格中不能有？')
    submitLoading.value = false
  }
}
async function update(relModelList) {
  const valid = await formRef.value.validate()
  if (!valid) return false

  if (selection1.value.length == 0) return ElMessage.error('属性不能为空')

  let flag = true

  tableData.value.map((item) => {
    for (let key in item) {
      if (item[key] == '?') {
        flag = false
      }
    }
  })
  if (flag) {
    submitLoading.value = true
    const valid = await formRef.value.validate()
    if (!valid) return false
    tableData.value = tableData.value.map((item, index) => {
      return { ...item, index }
    })
    console.log('tableData.value', selection1.value)
    let arr = []
    tableData.value.map((item) => {
      item.productOriginMaterialSkuAttrValues.map((item2, index) => {
        item2.sortNo = item.index
        if (selection1.value[index]) {
          item2.attributeCode = selection1.value[index].attrCode
          item2.attrUnit = selection1.value[index].attrUnit
          arr.push(item2)
        }
      })
    })

    const body = {
      ...form,
      attributelist: tableData.value,
      formCateCode:
        typeof form.formCateCode === 'string'
          ? form.formCateCode
          : form.formCateCode[form.formCateCode.length - 1],
      formCode: `PF-${form.formCode}`
    }
    if (Array.isArray(body.formModifyCode)) {
      if (body.formModifyCode.length) {
        body.formModifyCode = body.formModifyCode.join(',')
      } else {
        body.formModifyCode = ''
      }
    }

    body.relModelList = relModelList

    // console.log('body2222222222222222', body)
    const json = generateNewObj(selection1.value, body)
    try {
      let res = null
      if (
        relModelList &&
        (choseSubmitType.value === 2 || choseSubmitType.value === 1)
      ) {
        res = await PriceFormAPI.formRelModel(json)
      } else {
        res = await PriceFormAPI.upForm(json)
      }
      isSubmit.value = true
      if (res.code == 200) {
        if (relModelList) {
          if (route.name === 'Editform') {
            ElMessage.success('修改成功')
            useSubmit({ to: 'FormList' })
          } else {
            ElMessage.success('添加成功')
            useSubmit({ to: 'FormList' })
          }
        } else {
          submitLoading.value = false
          choseSubmitFlag.value = true
          selection1.value = []
          tempTemplate.value = []
          tableData.value = []
          resultList.value = []

          const { tableheader, table, res } = await queryData(
            `PF-${form.formCode}`
          )
          formDetail.value = res
          selection1.value = tableheader
          tempTemplate.value = tableheader
          tableData.value = table

          choseSubmitFlag.value = true
        }
      }
    } catch (err) {
      ElMessage.error(err)
      submitLoading.value = false
    }
  } else {
    ElMessage.error('表格中不能有？')
    submitLoading.value = false
  }
}
watch(
  () => selection1.value,
  () => {
    if (form.formMatchCode != '') {
      resultList.value = selection1.value.filter(
        (i) => i.attrCode != form.formMatchCode
      )
    } else {
      resultList.value = []
      form.formModifyCode = ''
    }
  }
)

const changeChoseSubmitType = async (val) => {
  if (val == 1) {
    sameFormReusltLoading.value = true

    tableData.value = tableData.value.map((item, index) => {
      return { ...item, index }
    })
    let arr = []
    tableData.value.map((item) => {
      item.productOriginMaterialSkuAttrValues.map((item2, index) => {
        item2.sortNo = item.index
        if (selection1.value[index]) {
          item2.attributeCode = selection1.value[index].attrCode
          item2.attrUnit = selection1.value[index].attrUnit
          arr.push(item2)
        }
      })
    })

    const newFormAttr = {
      ...form,
      attributelist: arr,
      formCateCode:
        typeof form.formCateCode === 'string'
          ? form.formCateCode
          : form.formCateCode[form.formCateCode.length - 1],
      formCode: `PF-${form.formCode}`,
      formModifyCode: Array.isArray(formDetail.value.formModifyCode)
        ? formDetail.value.formModifyCode.join(',')
        : formDetail.value.formModifyCode || ''
    }
    console.log(
      'formDetail.value.formModifyCode',
      formDetail.value.formModifyCode
    )
    Object.assign(formDetail.value, newFormAttr)
    const [err, res] = await to(PriceFormAPI.getSameAttrModel(formDetail.value))
    if (!err) {
      sameFormReuslt.value = res.data
      // 如果有数据，默认选择第一个
      if (res.data && res.data.length > 0) {
        nextTick(() => {
          selectedModelCodes.value = [res.data[0].formModelCode]
          modelTableRef.value?.toggleRowSelection(res.data[0], true)
        })
      }
      sameFormReusltLoading.value = false
    }
    sameFormReusltLoading.value = false
  } else if (val == 2) {
    AddModelRef.value.setForm({
      formModelName: form.formName + '模型'
    })
  }
}

const handleModelRowClick = (row) => {
  // 切换行的选中状态
  modelTableRef.value?.toggleRowSelection(row)
}

const handleModelSelectionChange = (selection) => {
  selectedModelCodes.value = selection.map((item) => item.formModelCode)
}
const changeType = (val) => {
  resultList.value = selection1.value.filter((i) => i.attrCode != val)
  if (Array.isArray(form.formModifyCode)) {
    form.formModifyCode = form.formModifyCode.filter((item1) =>
      resultList.value.some((item2) => item1 === item2.attrCode)
    )
  }
}
const hint = (val) => {
  if (val) {
    if (form.formMatchCode == '') {
      ElMessage.error('请先选择匹配项')
    }
  }
}
function AddSku() {
  dialogOpen.flag = false
  dialogOpen.formSku = true
  selection2.value = {}
  index1.value = undefined
}
const handleExportDataWithoutAttr = () => {}
function addTemplate(data) {
  tableRef.value.clearSelection()
  tempTemplate.value = data.selection

  nextTick(() => {
    if (tempTemplate.value.length) {
      selection1.value = JSON.parse(JSON.stringify(tempTemplate.value))

      const res = selection1.value.filter(function (item, index, self) {
        return self.findIndex((el) => el.value === item.value) === index
      })
      selection1.value = res
    } else {
      // 这里的空是对象 应该取里面的空数组
      // selection1.value = data
      selection1.value = []
    }
    setTemplateOpen.value = false
    const tableDataTemp = []
    if (data.array3.length) {
      data.array3.forEach((element) => {
        if (element.materialSkuName) {
          tableDataTemp.push(element)
        }
      })
      tableData.value = tableDataTemp
    }
    editingRow.value = -1
  })
}
const temp = (data) => {
  tempTemplate.value = data

  nextTick(() => {
    if (tempTemplate.value.length) {
      selection1.value = JSON.parse(JSON.stringify(tempTemplate.value))

      const res = selection1.value.filter(function (item, index, self) {
        return self.findIndex((el) => el.value === item.value) === index
      })
      selection1.value = res

      let arr = selection1.value.filter((i) => i.attrCode == form.formMatchCode)
      if (arr.length == 0) {
        form.formMatchCode = ''
        form.formModifyCode = []
      } else {
        form.formModifyCode = form.formModifyCode.filter((item1) => {
          return selection1.value.some((item2) => item2.attrCode === item1)
        })
      }
    } else {
      // 这里的空是对象 应该取里面的空数组
      // selection1.value = data
      selection1.value = []
      form.formMatchCode = ''
      form.formModifyCode = []
    }
    tableData.value.map((item) => {
      let arr = Object.keys(item)
      let arr2 = arr.filter((item) => item.includes('BA-'))
      let arr3 = []
      selection1.value.map((item2) => {
        arr2.map((i) => {
          if (item2.attrCode != i) {
            arr3.push(i)
          }
        })
      })
      arr3.map((i) => {
        delete item[arr3]
        item.productOriginMaterialSkuAttrValues =
          item.productOriginMaterialSkuAttrValues.filter(
            (item3) => item3.attributeCode != i
          )
      })
    })

    formGroupCodeList.value = selection1.value.map((item) => {
      return {
        label: item.attrName,
        value: item.attrCode
      }
    })
  })
}
function edit(row, index) {
  index1.value = index
  selection2.value = JSON.parse(JSON.stringify(row))
  dialogOpen.formSku = true
  dialogOpen.flag = true
}

function deleteData(index) {
  tableData.value.splice(index, 1)

  // 如果正在编辑的行被删除了，取消编辑状态
  if (editingRow.value >= 0 && editingRow.value >= tableData.value.length) {
    cancelInlineEdit()
  }
}

function handleSku(data, dialog) {
  if (index1.value != undefined) {
    data.sortNo = index1.value
  } else {
    data.sortNo = tableData.value.length
  }

  if (index1.value !== undefined) {
    // if (route.name === 'MaterialEdit' && tableData.value[index1.value].edit) {
    //   data.originMaterialSkuCode = tableData.value[index1.value].originMaterialSkuCode
    // }

    tableData.value[index1.value] = data
  } else {
    tableData.value.push(data)
  }
  dialogOpen[dialog] = false
  tableData.value.sort((item1, item2) => {
    item1.sortNo - item2.sortNo
  })
}

// 开始行内编辑
function startInlineEdit(row, index) {
  editingRow.value = index
  originalRowData.value = JSON.parse(JSON.stringify(row))

  // 初始化编辑数据
  editingData.value = {}
  selection1.value.forEach((item) => {
    editingData.value[item.attrCode] = row[item.attrCode] || ''
  })
}

// 保存行内编辑
function saveInlineEdit(index) {
  // 更新表格数据
  selection1.value.forEach((item) => {
    if (editingData.value[item.attrCode] !== undefined) {
      tableData.value[index][item.attrCode] = editingData.value[item.attrCode]
    }
  })

  // 更新 productOriginMaterialSkuAttrValues
  if (tableData.value[index].productOriginMaterialSkuAttrValues) {
    selection1.value.forEach((item) => {
      const attrValue = tableData.value[
        index
      ].productOriginMaterialSkuAttrValues.find(
        (attr) =>
          attr.attrCode === item.attrCode ||
          attr.attributeCode === item.attrCode
      )
      if (attrValue && editingData.value[item.attrCode]) {
        attrValue.attrValueDisplay = editingData.value[item.attrCode]
        attrValue.attrLimitDisplayValue = editingData.value[item.attrCode]

        // 查找对应的 develop value
        const matchedOption = item.basicAttributeLimitList.find(
          (option) =>
            option.attrLimitDisplayValue === editingData.value[item.attrCode]
        )
        if (matchedOption) {
          attrValue.attrValueDevelop = matchedOption.attrLimitDevelopValue
          attrValue.attrLimitDevelopValue = matchedOption.attrLimitDevelopValue
        }
      }
    })
  }

  editingRow.value = -1
  editingData.value = {}
  originalRowData.value = {}

  // ElMessage({
  //   message: '保存成功',
  //   type: 'success'
  // })
}

// 取消行内编辑
function cancelInlineEdit() {
  editingRow.value = -1
  editingData.value = {}
  originalRowData.value = {}
}

function handleExportData(data, obj) {
  attrData.value = data
  tableData.value = data
  tableData.value.map((item, index) => {
    item.sortNo = index
  })
  // console.log(tableData.value, 33)
  sheetEditOpen.value = false

  formGroupCodeList.value = selection1.value.map((item) => {
    return {
      label: item.attrName,
      value: item.attrCode
    }
  })
}

function loadSetup(setup) {
  selection1.value = setup.tableTitle
  Object.assign(form, setup.form)

  tableData.value = setup.table
  setup.tableTitle.map((item) => {
    item.basicAttributeLimitList = []
  })
  setup.table.map((item, index) => {
    item.productOriginMaterialSkuAttrValues.map((item2) => {
      setup.tableTitle.map((item3) => {
        if (item3.attrCode == item2.attrCode) {
          item3.basicAttributeLimitList.push(item2)
        }
      })
    })
  })
  saveTableData.value = setup.tableTitle
  loadSetupDialog.value = false
}
const isSubmit = ref(false)
const isCopyValue = ref(route.query.code)
// onActivated(() => {
//   // if (route.name !== 'Detailsform') {
//   //   useBottomBar((h) => {
//   //     return h('div', {}, [
//   //       h(
//   //         ElButton,
//   //         {
//   //           type: 'primary',
//   //           loading: submitLoading.value,
//   //           onClick() {
//   //             if (route.name === 'Editform') {
//   //               update()
//   //             } else {
//   //               save()
//   //             }
//   //           }
//   //         },
//   //         { default: () => '提交' }
//   //       ),
//   //       h(
//   //         ElButton,
//   //         {
//   //           onClick() {
//   //             saveSetup()
//   //           }
//   //         },
//   //         { default: () => '保存' }
//   //       )
//   //     ])
//   //   })
//   // }
//   if (isCopyValue.value != route.query.code) {
//     isCopyValue.value = route.query.code
//     init()
//   } else {
//     if (isSubmit.value) {
//       init()
//     }
//   }
// })

// watch(
//   () => selection1.value,
//   () => {
//     console.log(selection1.value, 'selection1.value')
//   }
// )
const upAttrBase = (row) => {
  selection1.value = row?.selection || []
  tempTemplate.value = row?.selection || []

  // 子组件会同步计算出最新的 SKU 行数据（array3），父组件必须更新 tableData，否则提交仍是旧 attributelist
  if (Array.isArray(row?.array3)) {
    tableData.value = row.array3
    tableData.value.forEach((item, index) => {
      item.sortNo = index
    })
  } else {
    // 兜底：如果没有 array3，则至少把旧 tableData 中已不存在的属性列清掉
    tableData.value.forEach((item) => {
      const keys = Object.keys(item)
      const baKeys = keys.filter((k) => k.includes('BA-'))
      const toRemove = baKeys.filter(
        (k) => !selection1.value.some((s) => s.attrCode === k)
      )

      toRemove.forEach((k) => {
        delete item[k]
        if (Array.isArray(item.productOriginMaterialSkuAttrValues)) {
          item.productOriginMaterialSkuAttrValues =
            item.productOriginMaterialSkuAttrValues.filter(
              (v) => v.attributeCode != k
            )
        }
      })
    })
  }

  formGroupCodeList.value = selection1.value.map((item) => {
    return {
      label: item.attrName,
      value: item.attrCode
    }
  })

  // 检查 form.formGroupCode 是否还在新的 formGroupCodeList 中，如果不在则清空
  if (form.formGroupCode && formGroupCodeList.value.length > 0) {
    const isStillExists = formGroupCodeList.value.some(
      (item) => item.value === form.formGroupCode
    )
    if (!isStillExists) {
      form.formGroupCode = ''
    }
  }
}
const changeSortNo = (val) => {
  selection1.value = val
  selection1.value.map((item) => {
    item.label = item.attrName
  })
  tempTemplate.value = val
  tempTemplate.value.map((item) => {
    item.label = item.attrName
    item.value = item.attrCode
  })
}

// 去掉重复的选项值
const getUniqueOptions = (options) => {
  if (!options || !Array.isArray(options)) return []

  const seen = new Set()
  return options.filter((option) => {
    const key = `${option.attrLimitDisplayValue}|${option.attrLimitDevelopValue}`
    if (seen.has(key)) {
      return false
    }
    seen.add(key)
    return true
  })
}

useReload('code', init, {
  immediate: true
})
</script>

<style lang="scss" scoped>
.append-container {
  padding: 10px 20px;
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
  // border: 1px solid #cccccc;
  // padding: 14px 40px;
}
.table-operations {
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
  margin-top: 20px;
  .el-link {
    margin-left: 10px;
  }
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
.btn {
  font-size: 15px;
  color: #165dff;
  cursor: pointer;
  margin-right: 10px;
}

.left-container {
  :deep(.el-radio) {
    margin-right: 0px;
  }
}
.right-container {
  overflow-y: auto;
  scrollbar-width: none; /* Firefox */
  -ms-overflow-style: none; /* IE and Edge */
}

.right-container::-webkit-scrollbar {
  display: none; /* Chrome, Safari, and Opera */
}
</style>
