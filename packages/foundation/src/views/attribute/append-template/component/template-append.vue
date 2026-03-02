<template>
  <div class="app-container">
    <el-row justify="center">
      <el-col :span="18" v-if="!loading">
        <div class="append-header">
          <router-link
            :to="{ name: ROUTE_NAME_ENUM.ATTR_TEMPLATE_ROUTE }"
            style="display: flex"
            class="hover:text-blue-500 transition-colors"
          >
            <el-icon :size="24" style="margin: auto">
              <Back />
            </el-icon>
            <h2>
              <!-- {{ route.name === ROUTE_NAME_ENUM.ATTR_TEMPLATE_EDIT_ROUTE ? '编辑属性值模板' : '新增属性值模板' }} -->
              {{ Pagetitle }}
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
              <el-form-item label="名称" prop="limitModelName">
                <el-input
                  ref="formRefName"
                  v-model="form.limitModelName"
                  autofocus
                  maxlength="28"
                  show-word-limit
                />
              </el-form-item>
              <el-form-item label="分类" prop="limitModelCate">
                <el-tree-select
                  v-model="form.limitModelCate"
                  class="w-full"
                  :data="categories"
                  placeholder="请选择分类"
                  check-strictly
                  :render-after-expand="false"
                />
              </el-form-item>
              <el-form-item label="选择" prop="attrIsMulti">
                <el-radio-group v-model="form.attrIsMulti">
                  <el-radio :label="0" size="large"> 单选 </el-radio>
                  <el-radio :label="1" size="large"> 多选 </el-radio>
                </el-radio-group>
              </el-form-item>
              <el-form-item label="排序" prop="sortNo">
                <el-input v-model="form.sortNo" />
              </el-form-item>
              <el-form-item label="状态" prop="curStatus">
                <el-radio-group
                  v-model="form.curStatus"
                  style="margin: -4px 20px"
                >
                  <el-radio :label="0" size="large"> 启用 </el-radio>
                  <el-radio :label="-1" size="large"> 禁用 </el-radio>
                </el-radio-group>
              </el-form-item>
            </el-col>
            <el-col :span="10">
              <el-form-item label="编码" prop="limitModelCode">
                <el-input
                  v-model="form.limitModelCode"
                  :formatter="(value) => getFirstLetter(value)"
                  :readonly="
                    route.name === ROUTE_NAME_ENUM.ATTR_TEMPLATE_EDIT_ROUTE
                  "
                  placeholder="输入名称后自动填充"
                  maxlength="28"
                  show-word-limit
                  :disabled="
                    route.name === ROUTE_NAME_ENUM.ATTR_TEMPLATE_EDIT_ROUTE
                  "
                >
                  <template #prepend>
                    {{ CODE_ENUM.ATTR_TEMPLATE_CODE }}-
                  </template>
                </el-input>
              </el-form-item>
              <el-form-item label="单位" prop="attrUnit">
                <el-select
                  v-model="form.attrUnit"
                  style="width: 100%"
                  placeholder="选择单位"
                >
                  <el-option
                    v-for="unit in units"
                    :key="unit.globalKey"
                    :label="unit.globalValue"
                    :value="unit.globalKey"
                  />
                </el-select>
              </el-form-item>
              <el-form-item label="备注" prop="remark">
                <el-input
                  v-model="form.remark"
                  :rows="6"
                  type="textarea"
                  maxlength="100"
                  show-word-limit
                  placeholder="请输入备注，可不填"
                />
              </el-form-item>
            </el-col>
          </el-row>
          <div class="attribute-type-container">
            <el-row justify="space-between">
              <el-col :span="8">
                <el-form-item label="类型" prop="limitModelType">
                  <el-select
                    v-model="form.limitModelType"
                    style="width: 100%"
                    placeholder="选择类型"
                    :disabled="
                      route.name === ROUTE_NAME_ENUM.ATTR_TEMPLATE_EDIT_ROUTE
                    "
                    @change="changeType"
                  >
                    <el-option
                      v-for="t in typeOptions"
                      :key="t.globalKey"
                      :label="t.globalValue"
                      :value="t.globalKey"
                    />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item
                  style="font-weight: 700"
                  label="默认值"
                  :prop="
                    form.limitModelType === KEY_TYPE_ENUM.INTEGER ||
                    form.limitModelType === KEY_TYPE_ENUM.TEXT
                      ? 'limitModelDefault.singleModel.value'
                      : 'limitModelDefault'
                  "
                >
                  <el-input
                    v-if="
                      form.limitModelType === KEY_TYPE_ENUM.INTEGER ||
                      form.limitModelType === KEY_TYPE_ENUM.TEXT
                    "
                    v-model="form.limitModelDefault.singleModel.value"
                    :readonly="tableContentKeys.includes(form.limitModelType)"
                  />
                  <div
                    v-else-if="
                      (form.attrIsMulti < 1 &&
                        form.limitModelType !== KEY_TYPE_ENUM.INTEGER) ||
                      (form.attrIsMulti < 1 &&
                        form.limitModelType !== KEY_TYPE_ENUM.TEXT)
                    "
                    class="multi-default"
                  >
                    <el-tag
                      v-for="value in form.limitModelDefault.single"
                      :key="value.attrLimitDevelopValue"
                      :value="value.attrLimitDevelopValue"
                      :label="value.attrLimitDisplayValue"
                      closable
                      @close="handleCloseTag(value)"
                    >
                      {{ value.attrLimitDisplayValue }}
                    </el-tag>
                  </div>
                  <div v-else class="multi-default">
                    <el-tag
                      v-for="value in form.limitModelDefault.multi"
                      :key="value.attrLimitDevelopValue"
                      :value="value.attrLimitDevelopValue"
                      :label="value.attrLimitDisplayValue"
                      closable
                      @close="handleCloseTag(value)"
                    >
                      {{ value.attrLimitDisplayValue }}
                    </el-tag>
                  </div>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row justify="space-between">
              <el-col :span="12" />
            </el-row>
            <el-row justify="center">
              <el-col :span="24">
                <el-form-item label="内容" prop="limits">
                  <div
                    v-if="!tableContentKeys.includes(form.limitModelType)"
                    style="min-height: 250px"
                  >
                    <span>无</span>
                  </div>
                  <div v-else style="width: 100%">
                    <div class="table-operations">
                      <append-value-model />
                      <el-button
                        style="margin-left: 8px"
                        type="primary"
                        link
                        @click="sheetEditOpen = true"
                      >
                        高级编辑
                      </el-button>
                      <el-button
                        link
                        style="margin-left: 8px"
                        type="danger"
                        :disabled="tempSelection.length === 0"
                        @click="deleteList"
                      >
                        批量删除
                      </el-button>
                    </div>
                    <div class="table-wrapper">
                      <el-table
                        ref="tableRef"
                        v-loading="tableLoading"
                        :data="tableData"
                        row-key="label"
                        border
                        style="width: 100%"
                        @selection-change="handleSelect"
                      >
                        <el-table-column
                          type="selection"
                          reserve-selection
                          width="40"
                        />
                        <el-table-column
                          prop="attrLimitDisplayValue"
                          label="显示值"
                        />
                        <el-table-column
                          prop="attrLimitDevelopValue"
                          label="出参值"
                        >
                          <template #default="{ row }">
                            <router-link
                              v-if="
                                form.limitModelType === KEY_TYPE_ENUM.FROM_MK
                              "
                              class="text-blue-600 underline"
                              :to="getCodePath(row.spu, true)"
                            >
                              {{ row.attrLimitDevelopValue }}
                            </router-link>
                            <router-link
                              v-else-if="
                                form.limitModelType !==
                                  KEY_TYPE_ENUM.SINGLE_LIST &&
                                form.limitModelType !== KEY_TYPE_ENUM.FROM_MK
                              "
                              class="text-blue-600 underline"
                              :to="getCodePath(row.attrLimitDevelopValue, true)"
                            >
                              {{ row.attrLimitDevelopValue }}
                            </router-link>
                            <template v-else>
                              {{ row.attrLimitDevelopValue }}
                            </template>
                          </template>
                        </el-table-column>
                        <el-table-column prop="sortNo" label="排序" />
                        <el-table-column label="操作">
                          <template #default="{ row }">
                            <div class="row-operations">
                              <el-button
                                link
                                type="primary"
                                :disabled="isDisabled(row).status"
                                @click="setDefaultValue(row)"
                              >
                                设为默认值
                              </el-button>
                              <el-link
                                type="danger"
                                @click="deleteAttribute(row)"
                              >
                                删除
                              </el-link>
                            </div>
                          </template>
                        </el-table-column>
                      </el-table>
                    </div>
                  </div>
                </el-form-item>
              </el-col>
            </el-row>
          </div>
        </el-form>
      </el-col>
      <el-col v-else :span="18">
        <el-skeleton :rows="17" animated />
      </el-col>
    </el-row>
    <add-tem
      v-if="dialogOpen.addTem"
      :open="dialogOpen.addTem"
      :cate-params="appendCategoryParam"
      @close="dialogOpen.addTem = false"
      @tem-attr="temAttr"
    />
    <sheet-edit
      :open="sheetEditOpen"
      :sheet-table-data="
        tableData.map((item) => {
          return {
            value: item.attrCode,
            label: item.attrLimitDisplayValue,
            sortNo: item.sortNo
          }
        })
      "
      @close="sheetEditOpen = false"
      @handle-export-data="handleExportData"
    />
    <form-attribute
      v-if="dialogOpen.formAttribute"
      :open="dialogOpen.formAttribute"
      :default-codes="tableTemData"
      title="来源表单-属性"
      @close="dialogOpen.formAttribute = false"
      @add-attribute="handleAddAttributes"
    />
    <form-craft
      v-if="dialogOpen.formCraft"
      :open="dialogOpen.formCraft"
      :default-codes="tableTemData"
      @close="dialogOpen.formCraft = false"
      @add-attribute="handleAddAttributes"
    />
    <form-material
      :open="dialogOpen.formMaterial"
      :sku-arr="form.spuVoList"
      title="来源表单-材质"
      @close="dialogOpen.formMaterial = false"
      @add-material="handleAddAttributes"
    />
    <form-product
      v-if="dialogOpen.formProduct"
      :open="dialogOpen.formProduct"
      :default-codes="tableTemData"
      @close="dialogOpen.formProduct = false"
      @add-attribute="handleAddAttributes"
    />
    <qy-dialog
      v-model="loadSetupDialog"
      title="加载保存内容"
      draggable
      width="300px"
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
import { useReload } from '@qiyin/hooks'
import { GlobalAPI, BasicModel, MaterialAPI, CraftAPI } from '@/api/system'
import addTem from '../addTem.vue'
import sheetEdit from '../../sheet-edit.vue'
import formMaterial from '@/components/SubstituteMaterial'
import formCraft from '@/components/FormCraft'
import formProduct from '@/components/FormProduct'
import formAttribute from '@/components/SelectAttribute'
import { ElMessage, ElButton, ElLink } from 'element-plus'
import { useBottomBar, usePageTitle, usePinyin, afterSubmit } from '@/hooks'
import { tableSelectAttrType } from '@const'
import { CODE_ENUM, KEY_TYPE_ENUM, ROUTE_NAME_ENUM } from '@/utils/enum'
import to from 'await-to-js'
import { arrayToTree, addPropertyToTree } from '@/utils/dataProcess'
import { getFirstLetter, getCodePath } from '@/utils'
const route = useRoute()
const formRef = ref(null)
const router = useRouter()
const categories = ref([])
const dialogTag = ref('')
const tableData = ref([])
const tableTemData = ref([])
const tempSelection = ref([])
const tableRef = ref(null)
const sku = ref([])
const attrTemplates = ref([])
const submitLoading = ref(false)
const tableLoading = ref(false)
const dialogOpen = reactive({
  addAttribute: false,
  formAttribute: false,
  formMaterial: false,
  formCraft: false,
  addTem: false,
  formProduct: false
})
const loading = ref(true)
const loadSetupDialog = ref(false)
const sheetEditOpen = ref(false)
const units = ref([])
const appendCategoryParam = ref({})
const tableIndex = ref({})
const typeOptions = ref([])
const tableContentKeys = ref(tableSelectAttrType)
const form = reactive({
  limitModelCode: '',
  limitModelName: '',
  limitModelCate: route.query.limitModelCateCode || '',
  limitModelType: '',
  sortNo: 1,
  curStatus: 0,
  updateVersion: 0,
  attrIsMulti: 0,
  isDel: 0,
  modelLimit: [],
  limitModelDefault: {
    multi: [],
    single: [],
    singleModel: {}
  },
  attrUnit: '',
  spuVoList: [],
  remark: '',
})

const useSubmit = afterSubmit()

async function dataProcessor() {
  if (form.limitModelType === KEY_TYPE_ENUM.FROM_CRAFT) {
    tableLoading.value = true
    const [err, res] = await to(
      CraftAPI.batchDetails(tableData.value.map((i) => i.attrLimitDevelopValue))
    )
    for (const item of res.data) {
      const index = tableData.value.findIndex(
        (i) => i.attrLimitDevelopValue === item.effectCraftCode
      )
      if (index > -1) {
        tableData.value[index].model = item
      }
    }
    tableLoading.value = false
  }
}
function appendValueModel() {
  const labelMappings = {
    [KEY_TYPE_ENUM.SINGLE_LIST]: {
      label: '选择数据',
      dialog: toRef(dialogOpen, 'addTem')
    },
    [KEY_TYPE_ENUM.FROM_ATTRS]: {
      label: '选择属性',
      dialog: toRef(dialogOpen, 'formAttribute')
    },
    [KEY_TYPE_ENUM.FROM_MK]: {
      label: '选择材质',
      dialog: toRef(dialogOpen, 'formMaterial')
    },
    [KEY_TYPE_ENUM.FROM_CRAFT]: {
      label: '选择工艺',
      dialog: toRef(dialogOpen, 'formCraft')
    },
    [KEY_TYPE_ENUM.FROM_PRODUCT]: {
      label: '选择产品',
      dialog: toRef(dialogOpen, 'formProduct')
    }
  }
  return h(
    ElButton,
    {
      type: 'primary',
      link:'true',
      onClick() {
        labelMappings[form.limitModelType].dialog.value = true
        tableTemData.value = []
        tableData.value.forEach((element) => {
          if (element.tem) {
            tableTemData.value.push(element.attrLimitDevelopValue)
          }
        })
        dialogTag.value = labelMappings[form.limitModelType].dialog._key
      }
    },
    () => labelMappings[form.limitModelType].label
  )
}
// 表单 名称输入框
const formRefName = ref()
const Pagetitle = usePageTitle({
  [ROUTE_NAME_ENUM.ATTR_TEMPLATE_APPEND_ROUTE]: '新增属性值模板',
  [ROUTE_NAME_ENUM.ATTR_TEMPLATE_EDIT_ROUTE]: '编辑属性值模板'
})
const rules = reactive({
  limitModelCode: [{ message: '缺少属性模板编码', trigger: 'blur' }],
  limitModelCate: [
    {
      required: true,
      message: '缺少属性模板分类',
      trigger: 'change'
    }
  ],
  limitModelName: [
    {
      required: true,
      message: '缺少属性模板名称',
      trigger: 'blur'
    }
  ],
  attrIsMulti: [
    {
      required: true,
      message: '请选择属性为单选还是多选',
      trigger: 'change'
    }
  ],
  limitModelType: [
    {
      required: true,
      message: '缺少属性模板类型',
      trigger: 'change'
    }
  ],
  limitModelDefault: [
    {
      required: true,
      message: '缺少属性模板默认值',
      trigger: 'change',
      validator: (rule, value) => {
        if (form.attrIsMulti > 0) {
          return value.multi.length > 0
        } else {
          return value.single.length > 0
        }
      }
    }
  ],
  'limitModelDefault.singleModel.value': [
    {
      required: true,
      message: '缺少属性模板默认值',
      trigger: 'blur'
    }
  ],
  curStatus: [
    {
      required: true,
      message: '缺少属性模板状态',
      trigger: 'change'
    }
  ],
  attrUnit: [{
    required: true, message: '缺少属性单位', trigger: 'change'
  }],
  sortNo: [
    {
      required: true,
      message: '缺少属性模板排序',
      trigger: 'blur'
    }
  ]
})

const firstLetter = usePinyin(toRef(form, 'limitModelName'))
const SETUP_STORAGE_KEY = 'appendAttribute_save'
watch(firstLetter, () => {
  if (route.name !== ROUTE_NAME_ENUM.ATTR_TEMPLATE_EDIT_ROUTE) {
    form.limitModelCode = firstLetter.value
  }
})

watch(() => formRefName.value, () => {
  if (route.name !== ROUTE_NAME_ENUM.ATTR_TEMPLATE_EDIT_ROUTE) {
    if(!loading.value){
      formRefName.value.focus()
    }
  }
})
useBottomBar((h) => {
  return h('div', {}, [
    h(
      ElButton,
      {
        type: 'primary',
        loading: submitLoading.value,
        onClick: async () => {
          submitLoading.value = true
          let res, err
          if (route.name === ROUTE_NAME_ENUM.ATTR_TEMPLATE_EDIT_ROUTE) {
            ;[err, res] = await to(updateAttribute())
          } else {
            ;[err, res] = await to(saveAttribute())
          }
          if (res && res.code === 200) {
            useSubmit({ to: ROUTE_NAME_ENUM.ATTR_TEMPLATE_ROUTE })
          }
          submitLoading.value = false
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
}, { id: 'AttributeTemplate'})
async function updateSpuVoList() {
  const allcode = tableData.value.map((item) => item.attrLimitDevelopValue)
  // 空数组调用getSpuBySku后台500报错,所以判断后赋值
  if (allcode.length) {
    const res = await MaterialAPI.getSpuBySku(allcode)
    form.spuVoList = res.data
  } else {
    form.spuVoList = []
  }
}

function handleAddAttributes(data) {
  if (dialogTag.value === 'formMaterial') {
    const emitData = []
    for (const item of data) {
      // for (const i of item.checked) {
      for (const i of item.selectSkus) {
        const target = item.selectSkus.find(
          (j) => j.originMaterialSkuCode === i.originMaterialSkuCode
        )
        if (target) {
          emitData.push({
            tem: true,
            attrLimitDisplayValue: target.materialSkuName,
            attrLimitDevelopValue: target.originMaterialSkuCode,
            spu: target.materialSpuCode,
            sortNo: 1
          })
        }
      }
    }

    const table = emitData
    tableData.value = []
    tableData.value.push(...table)
    updateSpuVoList()
    // form.spuVoList = data
    sku.value = []
  } else if (dialogTag.value === 'formAttribute') {
    const table = []
    for (const item of data) {
      const valueIndex = tableData.value.findIndex(
        (i) => i.attrLimitDevelopValue === item.attrCode
      )
      if (valueIndex > -1) continue
      table.push({
        tem: true,
        attrLimitDisplayValue: item.attrName,
        attrLimitDevelopValue: item.attrCode,
        sortNo: item.sortNo
      })
    }
    tableData.value.push(...table)
  } else if (dialogTag.value === 'formProduct') {
    const table = []
    for (const item of data) {
      const valueIndex = tableData.value.findIndex(
        (i) => i.attrLimitDevelopValue === item.finishedProductCode
      )
      if (valueIndex > -1) continue
      table.push({
        tem: true,
        attrLimitDisplayValue: item.finishedProductName,
        attrLimitDevelopValue: item.finishedProductCode,
        sortNo: 1
      })
    }
    tableData.value.push(...table)
  } else {
    const table = []
    for (const item of data) {
      const valueIndex = tableData.value.findIndex(
        (i) => i.attrLimitDevelopValue === item.effectCraftCode
      )
      if (valueIndex > -1) continue
      table.push({
        tem: true,
        attrLimitDisplayValue: item.effectCraftName,
        attrLimitDevelopValue: item.effectCraftCode,
        sortNo: 1
      })
    }
    tableData.value.push(...table)
  }
  dialogOpen[dialogTag.value] = false
  dataProcessor()
}

const props = defineProps({
  showSubmit: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['on-submit'])

function saveSetup() {
  const setup = {
    form,
    tableData: tableData.value
  }
  localStorage.setItem(SETUP_STORAGE_KEY, JSON.stringify(setup))
  ElMessage.success('保存成功')
}

async function init() {
  loading.value = true
  const res = await BasicModel.getModelCategory()

  const unitRes = await GlobalAPI.getConfig(2)
  const typeRes = await GlobalAPI.getConfig(1)
  const attrTemplateRes = await BasicModel.getModel({
    page: 1,
    pageSize: 10,
    category: []
  })
  attrTemplates.value = attrTemplateRes.data
  const tree = arrayToTree(res.data, 'limitModelCateCode')

  addPropertyToTree(tree, 'limitModelCateName', 'limitModelCateCode')
  categories.value = tree
  units.value = unitRes.data
  typeOptions.value = typeRes.data
  form.limitModelType = typeRes.data[0].globalKey
  form.attrUnit = unitRes.data[0].globalKey

  const setup = localStorage.getItem(SETUP_STORAGE_KEY)
  if (setup && route.name === ROUTE_NAME_ENUM.ATTR_TEMPLATE_APPEND_ROUTE)
    loadSetupDialog.value = true
  if (
    route.name === ROUTE_NAME_ENUM.ATTR_TEMPLATE_EDIT_ROUTE ||
    route.query.limitModelCode
  ) {
    await editInit()
  }
  loading.value = false
}
function flatSort(widget) {
  widget.forEach((val, index1) => {
    val.attrCode = `${CODE_ENUM.ATTR_TEMPLATE_CODE}-${form.limitModelCode}`
    val.sortNo = index1
  })
  return widget
}

async function saveAttribute() {
  if (!formRef.value) return
  const valid = await formRef.value.validate()
  if (!valid) return
  let limitModelDefault = ''
  if (
    form.limitModelDefault.multi.length ||
    form.limitModelDefault.single.length
  ) {
    limitModelDefault = form.attrIsMulti
      ? form.limitModelDefault.multi
          .map((i) => i.attrLimitDevelopValue)
          .join(',')
      : form.limitModelDefault.single[0].attrLimitDevelopValue
  }
  if (
    form.limitModelType === KEY_TYPE_ENUM.INTEGER ||
    form.limitModelType === KEY_TYPE_ENUM.TEXT
  ) {
    limitModelDefault = form.limitModelDefault.singleModel.value
  }
  const res = await BasicModel.saveModel({
    ...form,
    limitModelCode: `${CODE_ENUM.ATTR_TEMPLATE_CODE}-${form.limitModelCode}`,
    limitModelDefault,
    modelLimit:
      form.limitModelType === KEY_TYPE_ENUM.INTEGER ||
      form.limitModelType === KEY_TYPE_ENUM.TEXT
        ? []
        : flatSort(tableData.value)
  })
  ElMessage.success('提交成功')
  return res
}

async function updateAttribute() {
  if (!formRef.value) return
  const valid = await formRef.value.validate()
  if (!valid) return
  let limitModelDefault = ''
  if (
    form.limitModelDefault.multi.length ||
    form.limitModelDefault.single.length
  ) {
    limitModelDefault = form.attrIsMulti
      ? form.limitModelDefault.multi
          .map((i) => i.attrLimitDevelopValue)
          .join(',')
      : form.limitModelDefault.single[0].attrLimitDevelopValue
  }
  if (
    form.limitModelType === KEY_TYPE_ENUM.INTEGER ||
    form.limitModelType === KEY_TYPE_ENUM.TEXT
  ) {
    limitModelDefault = form.limitModelDefault.singleModel.value
  }
  const res = await BasicModel.updateModel({
    ...form,
    limitModelCode: `${CODE_ENUM.ATTR_TEMPLATE_CODE}-${form.limitModelCode}`,
    limitModelDefault,
    modelLimit:
      form.limitModelType === KEY_TYPE_ENUM.INTEGER ||
      form.limitModelType === KEY_TYPE_ENUM.TEXT
        ? []
        : flatSort(tableData.value)
  })
  ElMessage.success('编辑成功')
  return res
}

function changeType(data) {
  tableData.value = []
  // 表格值便更换需要更新spu
  updateSpuVoList()
  form.limitModelDefault = {
    multi: [],
    single: [],
    singleModel: {}
  }
}

function temAttr(data, dialog) {
  // if (tableIndex.value || tableIndex.value === 0) {
  //   const status = tableData.value[tableIndex.value].status
  //   tableData.value[tableIndex.value] = data
  //   tableData.value[tableIndex.value].status = status
  // } else {
  //   tableData.value.push({
  //     ...data,
  //     status: true
  //   })
  // }
  const labelIndex = tableData.value.findIndex(
    (i) => i.attrLimitDevelopValue === data.attrLimitDevelopValue
  )
  if (labelIndex > -1) return ElMessage.error('重复的显示值')
  const valueIndex = tableData.value.findIndex(
    (i) => i.attrLimitDevelopValue === data.attrLimitDevelopValue
  )
  if (valueIndex > -1) return ElMessage.error('重复的出参值')
  tableData.value.push(data)
  dialogOpen[dialog] = false
}

function deleteAttribute(row) {
  tableData.value = tableData.value.filter((i) => i !== row)
  form.limitModelDefault.single = form.limitModelDefault.single.filter(
    (i) => i.attrLimitDisplayValue !== row.attrLimitDisplayValue
  )
  form.limitModelDefault.multi = form.limitModelDefault.multi.filter(
    (i) => i.attrLimitDisplayValue !== row.attrLimitDisplayValue
  )
  // 删除了材质表格内的数据时候触发这个函数
  if (form.limitModelType === KEY_TYPE_ENUM.FROM_MK) {
    updateSpuVoList()
  }
}

function handleSelect(selectedRows) {
  tempSelection.value = selectedRows
}
function deleteList() {
  tempSelection.value.forEach((item1) => {
    tableData.value.forEach((item) => {
      if (item1.value === item.value) {
        tableData.value.splice(item, 1)
      }
    })
  })
  tempSelection.value = []
  // 清除选中状态
  tableRef.value.clearSelection()
}
function editTem(row, index) {
  appendCategoryParam.value = null
  tableIndex.value = null
  if (row) {
    tableIndex.value = index
    appendCategoryParam.value = row
  }
  dialogOpen.addTem = true
}

function setDefaultValue(row) {
  if (form.attrIsMulti < 1) {
    form.limitModelDefault.single = [row]
  } else {
    form.limitModelDefault.multi.push(row)
  }
  formRef.value.clearValidate()
}

function handleCloseTag(value) {
  if (form.attrIsMulti < 1) {
    form.limitModelDefault.single = form.limitModelDefault.single.filter(
      (i) => i.attrLimitDevelopValue !== value.attrLimitDevelopValue
    )
  } else {
    form.limitModelDefault.multi = form.limitModelDefault.multi.filter(
      (i) => i.attrLimitDevelopValue !== value.attrLimitDevelopValue
    )
  }
}

function isDisabled(row) {
  if (form.attrIsMulti < 1) {
    const single = form.limitModelDefault.single
    const isIncludesSingle = single
      .map((i) => i.attrLimitDevelopValue)
      .includes(row.attrLimitDevelopValue)
    return {
      status: isIncludesSingle,
      items: []
    }
  }

  const values = form.limitModelDefault.multi
  const isIncludes = values
    .map((i) => i.attrLimitDevelopValue)
    .includes(row.attrLimitDevelopValue)
  if (form.limitModelType === KEY_TYPE_ENUM.FROM_CRAFT) {
    const codes = values.map((i) => i.attrLimitDevelopValue)
    const mutex = row.model.effectCraftMutexRels.filter((i) =>
      codes.includes(i.mutexCraftCode)
    )
    return {
      status: !!mutex.length || isIncludes,
      items: mutex
    }
  }

  return {
    status: isIncludes,
    items: []
  }
}

function handleExportData(data, obj) {
  for (let i = 0; i < data.length; i++) {
    data[i].attrLimitDisplayValue = data[i].Display
    data[i].attrLimitDevelopValue = data[i].Develop
    data[i].sortNo = data[i].sort
  }
  // addPropertyToTree(data, '')
  tableData.value = data
  sheetEditOpen.value = false
}

function loadSetup() {
  let setup
  try {
    setup = JSON.parse(localStorage.getItem(SETUP_STORAGE_KEY))
  } catch (e) {
    removeSetup()
    ElMessage.error('读取保存失败')
    loadSetupDialog.value = false
  }
  Object.assign(form, setup.form)
  tableData.value = setup.tableData
}

function removeSetup() {
  localStorage.removeItem(SETUP_STORAGE_KEY)
}

function limitAdapter(limit) {
  return {
    attrLimitDisplayValue: limit.attrLimitDisplayValue,
    attrLimitDevelopValue: limit.attrLimitDevelopValue,
    sortNo: limit.sortNo
  }
}

function formatDefaultValue(value, list) {
  return value.split(',').map((value) => {
    const target = list.find((i) => i.attrLimitDevelopValue === value)
    return limitAdapter(target)
  })
}

async function editInit() {
  const { data: attributeDetail } = await BasicModel.getModelDetails({
    code: route.query.limitModelCode
  })

  attributeDetail.limitModelCode = attributeDetail.limitModelCode.split(
    CODE_ENUM.ATTR_TEMPLATE_CODE + '-'
  )[1]
  Object.assign(form, attributeDetail)
  form.limitModelDefault = {
    multi: [],
    single: [],
    singleModel: {}
  }
  if (
    form.limitModelType === KEY_TYPE_ENUM.INTEGER ||
    form.limitModelType === KEY_TYPE_ENUM.TEXT
  ) {
    form.limitModelDefault.singleModel.value = attributeDetail.limitModelDefault
  } else if (
    (form.attrIsMulti < 1 && form.limitModelType !== KEY_TYPE_ENUM.INTEGER) ||
    (form.attrIsMulti < 1 && form.limitModelType !== KEY_TYPE_ENUM.TEXT)
  ) {
    form.limitModelDefault.single = formatDefaultValue(
      attributeDetail.limitModelDefault,
      attributeDetail.modelLimit
    )
  } else {
    form.limitModelDefault.multi = formatDefaultValue(
      attributeDetail.limitModelDefault,
      attributeDetail.modelLimit
    )
  }
  tableData.value = attributeDetail.modelLimit ? attributeDetail.modelLimit : []
}

// const isCopy = ref(route.query.limitModelCode)
// onActivated(async () => {
//   useBottomBar((h) => {
//   return h('div', {}, [
//     h(
//       ElButton,
//       {
//         type: 'primary',
//         loading: submitLoading.value,
//         onClick: async () => {
//           submitLoading.value = true
//           let res, err
//           if (route.name === ROUTE_NAME_ENUM.ATTR_TEMPLATE_EDIT_ROUTE) {
//             ;[err, res] = await to(updateAttribute())
//           } else {
//             ;[err, res] = await to(saveAttribute())
//           }
//           if (res && res.code === 200) {
//             router.push({ name: ROUTE_NAME_ENUM.ATTR_TEMPLATE_ROUTE })
//           }
//           submitLoading.value = false
//         }
//       },
//       { default: () => '提交' }
//     ),
//     h(
//       ElButton,
//       {
//         onClick() {
//           saveSetup()
//         }
//       },
//       { default: () => '保存' }
//     )
//   ])
// })
// if(isCopy.value !== route.query.limitModelCode){
//   isCopy.value = route.query.limitModelCode
//   init()
// }
// })
useReload('limitModelCode',init)


init()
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
</style>
