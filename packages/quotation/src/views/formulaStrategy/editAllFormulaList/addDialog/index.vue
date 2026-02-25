<template>
  <div class="w-full h-full overflow-y-auto hide-scrollbar add-dialog">
    <el-tabs v-model="activeTagName" type="card">
      <el-tab-pane label="变量" name="first">
        <Dialog
          v-if="attrFlag"
          :open="attrFlag"
          :category="attrType.category"
          :categoryFormatter="attrType.categoryFormatter"
          :query="attrType.query"
          :tagName="attrType.tagName"
          :mainKey="attrType.mainKey"
          :selection="attrType.selection"
          :title="attrType.title"
          @close="handleClose"
          @submit="saveAttr"
          :append="attrType.append"
          :attr-type="attrType"
          :type="attrType.type || null"
          :tableData="attrType.tableData"
          :selected="attrType.selected"
          @tags-dragger-to-recycle="handleDraggerToRecycle"
          @tags-dragger-to-tree="handleDraggerToTree"
          @select-change="handleSelectChange"
        >
          <template v-slot:customInput>
            <el-form-item style="margin-right: 24px" label="变量类型">
              <el-select
                v-model="attrType.name"
                placeholder="请选择"
                style="width: 120px"
                @change="handleTypeChange"
              >
                <el-option
                  v-for="(item, index) in attrTypeList"
                  :key="item.name"
                  :label="item.label"
                  :value="item.name || index"
                ></el-option>
              </el-select>
            </el-form-item>
          </template>

          <template v-slot:cols>
            <!-- 外部入参 -->
            <template v-if="attrType.name === 'attributeVOList'">
              <el-table-column prop="attrCode" label="编码" align="center" />
              <el-table-column prop="attrName" label="名称" align="center" />
              <el-table-column label="内容列表" align="center">
                <template #default="{ row }">
                  <div class="w-full flex-wrap mt-2">
                    <el-tag
                      class="ml-2 m-1 cursor-pointer"
                      color="#adbac4"
                      style="color: #fff; background: #adbac4"
                    >
                      {{ row.attrName }}
                    </el-tag>
                  </div>
                </template>
              </el-table-column>
            </template>

            <!-- 表单入参 -->
            <template v-else-if="attrType.name === 'formVOList'">
              <el-table-column
                prop="formCode"
                label="编码"
                align="center"
                width="100px"
              />
              <el-table-column
                prop="formName"
                label="名称"
                align="center"
                width="100px"
              />
              <el-table-column label="内容列表" align="center">
                <template #default="{ row }">
                  <!-- style="border: 1px solid red"
                  v-draggable="{
                    options: {
                      group: {
                        name: 'tree-node',
                        pull: 'clone',
                        put: false
                      },
                      animation: 150,
                      ghostClass: 'opacity-0',
                      onEnd: (evt) => draggleToRecycle(evt, item)
                    }
                  }" -->
                  <div class="flex flex-wrap">
                    <div
                      class="mr-1 mb-1"
                      v-for="item in row.attributelist"
                      :key="item.attrCode"
                      data-group="tree-node-container"
                    >
                      <el-tag
                        class="cursor-pointer relative"
                        @click="handleSelectChange(row, item)"
                      >
                        {{ item.attrName }}
                        <!-- <span
                      v-if="selectedCount > 0"
                      class="absolute -top-2 -right-2 w-4 h-4 bg-red-400 rounded-full text-[11px] text-white text-center flex justify-center items-center"
                      >{{ selectedCount }}
                    </span> -->
                      </el-tag>
                    </div>
                  </div>
                </template>
              </el-table-column>
              <el-table-column
                prop="formMatchName"
                label="表单匹配项"
                width="120"
                align="center"
              />
              <el-table-column label="操作" align="center" width="100px">
                <template #default="{ row }">
                  <span
                    style="cursor: pointer; color: #165dff"
                    @click="edit(row)"
                    v-hasPermi="['quotation:form:edit']"
                  >
                    编辑
                  </span>
                </template>
              </el-table-column>
            </template>

            <!-- 计算模型 -->
            <template v-else-if="attrType.name === 'formModelVOList'">
              <el-table-column
                prop="formModelCode"
                label="编码"
                align="center"
                width="150px"
              />
              <el-table-column
                prop="formModelName"
                label="名称"
                align="center"
                width="150px"
              />
              <el-table-column label="内容列表" align="center">
                <template #default="{ row }">
                  <div class="flex flex-wrap">
                    <div
                      class="mr-1 mb-1"
                      v-if="
                        row.priceFormList &&
                        row.priceFormList.length &&
                        row.priceFormList[0].attributelist
                      "
                      v-for="item in row.priceFormList[0].attributelist"
                      :key="item.attrCode"
                    >
                      <!-- data-group="tree-node-container"
                  v-draggable="{
                    options: {
                      group: {
                        name: 'tree-node',
                        pull: 'clone',
                        put: false
                      },
                      animation: 150,
                      ghostClass: 'opacity-0'
                    }
                  }" -->
                      <el-tag
                        class="cursor-pointer"
                        @click="handleSelectChange(row, item)"
                      >
                        {{ item.attrName }}
                        <!-- <span
                      v-if="item.selectedCount > 0"
                      class="absolute -top-2 -right-2 w-4 h-4 bg-red-400 rounded-full text-[11px] text-white text-center flex justify-center items-center"
                      >{{ item.selectedCount }}
                    </span> -->
                      </el-tag>
                    </div>
                  </div>
                </template>
              </el-table-column>
              <el-table-column label="操作" align="center" width="150px">
                <template #default="{ row }">
                  <span
                    style="cursor: pointer; color: #165dff"
                    @click="edit(row)"
                    >编辑</span
                  >
                </template>
              </el-table-column>
            </template>

            <!-- 公式入参 -->
            <template v-else-if="attrType.name === 'formulaCombinationVOList'">
              <el-table-column prop="formulaCode" label="编码" />
              <el-table-column
                prop="formulaName"
                label="名称"
                show-overflow-tooltip
              />

              <el-table-column prop="formulaDescription" label="说明" />
              <el-table-column label="操作">
                <template #default="{ row }">
                  <span
                    @click="edit(row)"
                    style="cursor: pointer; color: #165dff"
                    >编辑</span
                  >
                </template>
              </el-table-column>
            </template>

            <!-- 公共变量 -->
            <template v-else-if="attrType.name === 'variableList'">
              <el-table-column
                label="编码"
                property="publicVariableCode"
                align="center"
              />

              <el-table-column
                property="publicVariableName"
                label="名称"
                align="center"
              />
              <el-table-column
                property="publicVariableRealValue"
                label="变量值"
                align="center"
              />
              <el-table-column label="操作" align="center" width="100px"
                ><template #default="{ row }">
                  <span
                    style="cursor: pointer; color: #165dff"
                    @click="edit(row)"
                    v-hasPermi="['quotation:commonVariable:edit']"
                    >编辑</span
                  >
                </template></el-table-column
              >
            </template>

            <!-- 自定义区间 -->
            <template v-else-if="attrType.name === 'rangeVOList'">
              <el-table-column prop="rangeCode" label="编码" />
              <el-table-column prop="rangeName" label="名称" />
              <el-table-column prop="rangeDescription" label="说明" />
              <el-table-column prop="rangeDescription" label="操作"
                ><template #default="{ row }"
                  ><span
                    style="cursor: pointer; color: #165dff"
                    @click="edit(row)"
                    >编辑</span
                  ></template
                ></el-table-column
              >
            </template>

            <!-- 中间箱变量 -->
            <template v-else-if="attrType.name === 'intermediateBoxConfigList'">
              <el-table-column prop="intermediateBoxCode" label="编码" />
              <el-table-column prop="intermediateBoxName" label="名称" />
              <el-table-column prop="intermediateBoxValue" label="内容列表" />
            </template>

            <!-- 自定义函数 -->
            <template v-else-if="attrType.name === 'selfDefineConfigList'">
              <el-table-column prop="selfDefineFuncCode" label="编码" />
              <el-table-column prop="selfDefineFuncName" label="名称" />
              <el-table-column prop="selfDefineFuncDesc" label="函数声明" />
              <el-table-column prop="selfDefineFuncExample" label="使用例子" />
            </template>

            <!-- 符号 -->
            <template v-else-if="attrType.name === 'symbol'">
              <el-table-column prop="symbolValue" label="符号" />
            </template>

            <template v-else> </template>
          </template>

          <template #dialog="{ state, getData }">
            <!-- 表单入参 -->
            <template v-if="attrType.name === 'formVOList'">
              <el-dialog
                v-model="state.dialogOpen"
                @close="state.dialogOpen = false"
                width="1200px"
                title="新增表单"
                :append-to-body="true"
                draggable
                align-center
                :z-index="2000"
                ><div v-hasPermi="['quotation:form:append']">
                  <AppendForm
                    v-if="state.dialogOpen"
                    @close="
                      (val) => {
                        state.dialogOpen = false
                        getData()
                        selecAdd = val
                      }
                    "
                  ></AppendForm></div
              ></el-dialog>
            </template>

            <!-- 计算模型 -->
            <template v-else-if="attrType.name === 'formModelVOList'">
              <el-dialog
                v-model="state.dialogOpen"
                @close="state.dialogOpen = false"
                width="1200px"
                title="新增计算模型"
                align-center
                :append-to-body="true"
                draggable
                :z-index="2000"
                ><AddFormModel
                  v-if="state.dialogOpen"
                  @close="
                    (val) => {
                      state.dialogOpen = false
                      getData()
                      selecAdd = val
                    }
                  "
                ></AddFormModel
              ></el-dialog>
            </template>

            <!-- 公式入参 -->
            <template v-else-if="attrType.name === 'formulaCombinationVOList'">
              <el-dialog
                v-model="state.dialogOpen"
                @close="state.dialogOpen = false"
                width="1200px"
                title="新增公式"
                :append-to-body="true"
                draggable
                align-center
                :z-index="2000"
                ><Addformula
                  v-if="state.dialogOpen"
                  @close="
                    (val) => {
                      state.dialogOpen = false
                      getData()
                      selectAdd = val
                    }
                  "
                ></Addformula
              ></el-dialog>
            </template>

            <!-- 公共变量 -->
            <template v-else-if="attrType.name === 'variableList'">
              <el-dialog
                v-model="state.dialogOpen"
                @close="state.dialogOpen = false"
                width="1200px"
                title="新增变量"
                :append-to-body="true"
                align-center
                draggable
                :z-index="2000"
                ><div v-hasPermi="['quotation:commonVariable:append']"></div>
                <AddPublicVariable
                  v-if="state.dialogOpen"
                  @close="
                    (val) => {
                      state.dialogOpen = false
                      getData()
                      selecAdd = val
                    }
                  "
                ></AddPublicVariable
              ></el-dialog>
            </template>

            <!-- 自定义区间 -->
            <template v-else-if="attrType.name === 'rangeVOList'">
              <el-dialog
                v-model="state.dialogOpen"
                @close="state.dialogOpen = false"
                width="1200px"
                title="新增自定义区间"
                :append-to-body="true"
                draggable
                align-center
                :z-index="2000"
                ><AddCustomInterval
                  v-if="state.dialogOpen"
                  @close="
                    (val) => {
                      state.dialogOpen = false
                      getData()
                      selectAdd = val
                    }
                  "
                ></AddCustomInterval
              ></el-dialog>
            </template>

            <template v-else></template>
          </template>
        </Dialog>
      </el-tab-pane>
      <el-tab-pane label="入参组" name="second">
        <ActuallyInputDialog
          :open="attrFlag"
          @close="handleClose"
          @select-change="handleActuallyInputSelectChange"
        >
        </ActuallyInputDialog>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>
<script setup lang="ts">
import { ref, onBeforeMount, watch, h } from 'vue'
import Dialog from './dialog.vue'
import AppendForm from '@/components/AddForm/appendForm.vue'
import AddFormModel from '@/components/AddFormModel/addModel.vue'
import Addformula from '@/components/AddFormula/addformula.vue'
import AddPublicVariable from '@/components/AddPublicVariable/commonVariableAppend.vue'
import AddCustomInterval from '@/components/AddCustomInterval/customIntervalAppend'
import vDraggable from '../treeOrg/directives/v-draggable'
import ActuallyInputDialog from './actuallyInputDialog'

import {
  FormulaTogetherAPI,
  PriceFormAPI,
  PriceVariableCategoryAPI,
  PriceFormCategoryAPI,
  FormModeCategoryAPI,
  FormulaCombinationCategoryAPI,
  RangeCategoryAPI
} from '@/api/__generated__/index.ts'

const props = defineProps({
  open: {
    type: Boolean,
    default: false
  },
  selectList: {
    type: Array,
    default: () => []
  },
  openTagName: {
    type: String,
    default: 'first'
  }
})
const activeTagName = ref('first')
watch(
  () => props.openTagName,
  (newVal) => {
    activeTagName.value = newVal
  },
  {
    immediate: true
  }
)

const selectedCount = ref(8)

// console.log('#21321321321', props.selectList)
const typeList = ref([])

const selecAdd = ref()
const isCopy = ref(false)

const attrFlag = ref(true)
const attrType = ref({
  name: 'attributeVOList',
  nameV1: 'GC_FP_OUTSIDE',
  label: '外部入参',
  title: '选择外部入参',
  category: FormulaTogetherAPI.getAttrCategory,
  categoryFormatter: ['cateName', 'cateAttrCode'],
  query: FormulaTogetherAPI.getAttr,
  tagName: 'attrName',
  mainKey: 'attrCode',
  selection: 'multi',
  append: false,
  get selected() {
    const target = props.selectList.find(
      (item) => item.name === 'attributeVOList'
    )

    return target ? target.value : []
  },
  get type() {
    return typeList.value.map((i) => ({
      value: i.globalKey,
      label: i.globalValue
    }))
  },
  tableData: null
})

onBeforeMount(() => {
  getTypeList()
})

watch(
  () => props.open,
  (val) => {
    attrFlag.value = val
  },
  { immediate: true }
)

const emit = defineEmits([
  'change',
  'close',
  'select-change',
  'select-tag-change',
  'tags-dragger-to-recycle',
  'tags-dragger-to-tree'
])

const getTypeList = async () => {
  const res = await PriceFormAPI.getAttrConfig({ num: 1 })
  typeList.value = res.data
}

const handleSelectChange = (row, item) => {
  if (
    attrType.value.name === 'formVOList' ||
    attrType.value.name === 'formModelVOList'
  ) {
    emit('select-change', {
      row: row,
      attrValue: item,
      attrType: attrType.value
    })
  } else {
    emit('select-change', {
      attrType: attrType.value,
      attrValue: row
    })
  }
}

const handleActuallyInputSelectChange = (val) => {
  emit('select-change', val)
}

// const handleSelectChange = (type) => {}

const handleDraggerToRecycle = (val) => {
  // 从tags 放到回收站的item,需要在item身上留下数据data-list
  // console.log('从tags到回收站', val)
  let arr = val.nodeData
  let evt = val.event
  if (!Array.isArray(arr)) {
    arr = [arr]
  }
  let result = formatSelection(arr)[0]
  evt.item.setAttribute('data-list', JSON.stringify(result))

  emit('tags-dragger-to-recycle', {
    nodeData: result,
    event: val.event,
    needsDelete: false
  })
}

const handleDraggerToTree = (val) => {
  // console.log('从tags到树', val)
  let arr = val.nodeData
  if (!Array.isArray(arr)) {
    arr = [arr]
  }
  let result = formatSelection(arr)[0]
  emit('tags-dragger-to-tree', {
    nodeData: {
      label: result.label,
      type: result.type,
      value: result.value,
      pid: val.nodeParentId,
      id: Date.now() + Math.floor(Math.random() * 1000)
    },
    insertIndex: val.nodeIndex,
    event: val.event
  })
}

const attrTypeList = ref([
  {
    name: 'attributeVOList',
    nameV1: 'GC_FP_OUTSIDE',
    label: '外部入参',
    title: '选择外部入参',
    category: FormulaTogetherAPI.getAttrCategory,
    categoryFormatter: ['cateName', 'cateAttrCode'],
    query: FormulaTogetherAPI.getAttr,
    tagName: 'attrName',
    mainKey: 'attrCode',
    selection: 'multi',
    get selected() {
      const target = props.selectList.find(
        (item) => item.name === 'attributeVOList'
      )
      return target ? target.value : []
    },
    append: false,
    get type() {
      return typeList.value.map((i) => ({
        value: i.globalKey,
        label: i.globalValue
      }))
    },
    tableData: null
  },
  {
    name: 'formVOList',
    nameV1: 'GC_FP_FORM',
    label: '表单入参',
    title: '选择表单入参',
    category: PriceFormCategoryAPI.formCategoryList,
    categoryFormatter: ['cateName', 'cateFormCode'],
    query: FormulaTogetherAPI.getForm,
    tagName: 'formName',
    mainKey: 'formCode',
    selection: 'single',
    append: true,
    type: null,
    tableData: null,
    get selected() {
      const target = props.selectList.find((item) => item.name === 'formVOList')
      return target ? target.value : []
    }
  },
  {
    name: 'formModelVOList',
    nameV1: 'GC_FP_MODEL',
    label: '计算模型',
    title: '选择计算模型',
    category: FormModeCategoryAPI.getCategoryList,
    categoryFormatter: ['cateName', 'cateFormCode'],
    query: FormulaTogetherAPI.getFormModel,
    tagName: 'formModelName',
    mainKey: 'formModelCode',
    selection: 'multi',
    append: true,
    type: null,
    tableData: null,
    get selected() {
      const target = props.selectList.find(
        (item) => item.name === 'formModelVOList'
      )
      return target ? target.value : []
    }
  },
  {
    name: 'formulaCombinationVOList',
    nameV1: 'GC_FP_FORMULA',
    label: '公式入参',
    title: '选择公式入参',
    category: FormulaCombinationCategoryAPI.getCombinationCategoryList,
    categoryFormatter: ['cateName', 'cateCode'],
    query: FormulaTogetherAPI.getCombinationPage,
    tagName: 'formulaName',
    mainKey: 'formulaCode',
    selection: 'multi',
    append: true,
    type: null,
    tableData: null,
    get selected() {
      const target = props.selectList.find(
        (item) => item.name === 'formulaCombinationVOList'
      )
      return target ? target.value : []
    }
  },
  {
    name: 'variableList',
    nameV1: 'GC_FP_VARIABLE',
    label: '公共变量',
    title: '选择公共入参',
    category: PriceVariableCategoryAPI.variableCategoryList,
    categoryFormatter: ['cateName', 'cateVariableCode'],
    query: FormulaTogetherAPI.getVariable,
    tagName: 'publicVariableName',
    mainKey: 'publicVariableCode',
    selection: 'multi',
    append: true,
    type: null,
    tableData: null,
    get selected() {
      const target = props.selectList.find(
        (item) => item.name === 'variableList'
      )
      return target ? target.value : []
    }
  },
  {
    name: 'rangeVOList',
    nameV1: 'GC_FP_RANGE',
    label: '自定义区间',
    title: '选择自定义区间',
    category: RangeCategoryAPI.getRangeCategoryList,
    categoryFormatter: ['cateName', 'rangeCateCode'],
    query: FormulaTogetherAPI.getRange,
    tagName: 'rangeName',
    mainKey: 'rangeCode',
    selection: 'multi',
    append: true,
    type: null,
    tableData: null,
    get selected() {
      const target = props.selectList.find(
        (item) => item.name === 'rangeVOList'
      )
      return target ? target.value : []
    }
  },
  {
    name: 'intermediateBoxConfigList',
    nameV1: 'GC_FP_BOX',
    label: '中间箱变量',
    title: '选择中间箱变量',
    category: false,
    categoryFormatter: null,
    query: FormulaTogetherAPI.getBoxVariable,
    tagName: 'intermediateBoxName',
    mainKey: 'intermediateBoxCode',
    selection: 'multi',
    append: false,
    type: null,
    tableData: null,
    get selected() {
      const target = props.selectList.find(
        (item) => item.name === 'intermediateBoxConfigList'
      )
      return target ? target.value : []
    }
  },

  {
    name: 'selfDefineConfigList',
    nameV1: 'GC_FP_FUNCTION',
    label: '自定义函数',
    title: '选择自定义函数',
    category: false,
    categoryFormatter: null,
    query: FormulaTogetherAPI.getFunction,
    tagName: 'selfDefineFuncName',
    mainKey: 'selfDefineFuncCode',
    selection: 'multi',
    append: false,
    type: null,
    tableData: null,
    get selected() {
      const target = props.selectList.find(
        (item) => item.name === 'selfDefineConfigList'
      )
      return target ? target.value : []
    }
  }
  // {
  //   name: 'symbol',
  //   label: '符号',
  //   title: '选择符号',
  //   category: false,
  //   categoryFormatter: null,
  //   query: null,
  //   tagName: 'symbolValue',
  //   mainKey: 'symbolValue',
  //   selection: 'multi',
  //   append: false,
  //   type: null,
  //   tableData: symbolList.value,
  //   get selected() {
  //     const target = props.selectList.find((item) => item.name === 'symbol')
  //     return target ? target.value : []
  //   }
  // }
])
const leftTableData = ref([])

const formatSelection = (selection) => {
  let result = []
  switch (attrType.value.name) {
    case 'attributeVOList':
      result = selection.map((i) => {
        return {
          label: i.attrName,
          value: i.attrCode,
          type: 'GC_FP_OUTSIDE'
        }
      })
      break
    case 'formVOList':
      result = selection.map((i) => {
        return {
          label: i.formName,
          value: i.formCode,
          type: 'GC_FP_FORM'
        }
      })
      break
    case 'formModelVOList':
      result = selection.map((i) => {
        return {
          label: i.formModelName,
          value: i.formModelCode,
          type: 'GC_FP_MODEL'
        }
      })
      break
    case 'formulaCombinationVOList':
      result = selection.map((i) => {
        return {
          label: i.formulaName,
          value: i.formulaCode,
          type: 'GC_FP_FORMULA',
          isCopy: isCopy.value
        }
      })
      break
    case 'variableList':
      result = selection.map((i) => {
        return {
          label: i.publicVariableName,
          value: i.publicVariableCode,
          type: 'GC_FP_VARIABLE'
        }
      })
      break
    case 'rangeVOList':
      result = selection.map((i) => {
        return {
          label: i.rangeName,
          value: i.rangeCode,
          type: 'GC_FP_RANGE'
        }
      })
      break
    case 'intermediateBoxConfigList':
      result = selection.map((i) => {
        return {
          label: i.intermediateBoxName,
          value: i.intermediateBoxCode,
          type: 'GC_FP_BOX'
        }
      })
      break
    case 'selfDefineConfigList':
      result = selection.map((i) => {
        return {
          label: i.selfDefineFuncName,
          value: i.selfDefineFuncCode,
          type: 'GC_FP_FUNCTION'
        }
      })
      break
    case 'symbol':
      result = selection.map((i) => {
        return {
          label: i.symbolName,
          value: i.symbolCode,
          type: 'symbol'
        }
      })
      break
    default:
      break
  }

  return result
}

const saveAttr = ({ selection }) => {
  let result = formatSelection(selection)

  emit('change', result)
}

const handleTypeChange = (val) => {
  const selectedType = attrTypeList.value.find((item) => item.name === val)
  isCopy.value = false

  if (selectedType) {
    attrType.value = {
      ...selectedType
    }
  }
}

function handleClose() {
  emit('close')
}

const edit = (val) => {
  switch (attrType.value.name) {
    case 'formVOList':
      if (val.originMaterialSpuCode) {
        window.open(
          `/quotation/priceParameter/addMaterial?row=${val.originMaterialSpuCode}`
        )
      } else {
        window.open(
          `/quotation/formulaStrategy/form/editform?code=${val.formCode}`
        )
      }
      break
    case 'formModelVOList':
      window.open(
        `/quotation/formulaStrategy/formCalculationModel/modelseditAppend?code=${val.formModelCode}`
      )
      break
    case 'formulaCombinationVOList':
      window.open(
        `/quotation/formulaStrategy/formula/Editformula?code=${val.formulaCode}&title=编辑公式`
      )
      break
    case 'variableList':
      window.open(
        `/quotation/formulaStrategy/commonVariable/editCommonVariableAppend?row=${JSON.stringify(
          val
        )}`
      )
      break
    case 'rangeVOList':
      window.open(
        `/quotation/formulaStrategy/customInterval/editCustomInterval?code=${val.rangeCode}`
      )
      break
    default:
      break
  }
}
</script>

<style lang="scss" scoped>
/* 在你的 CSS 文件中添加这个类 */
.hide-scrollbar {
  scrollbar-width: none; /* Firefox 隐藏滚动条 */
}

.hide-scrollbar::-webkit-scrollbar {
  display: none; /* Chrome 和 Safari 隐藏滚动条 */
}

/* 使用更具体的选择器来限制作用范围 */
.add-dialog {
  // 添加一个特定的类名作为父级选择器
  :deep(.el-tabs__nav-scroll) {
    display: flex;
  }

  :deep(.el-tabs__item) {
    width: auto !important;
    padding: 15px;
    height: 30px;
  }

  :deep(.el-tabs--card > .el-tabs__header .el-tabs__item) {
    border-bottom: 1px solid #e4e5e6;
  }

  :deep(.el-tabs--card > .el-tabs__header .el-tabs__item.is-active) {
    // border-bottom: 1px solid transparent;
  }

  :deep(.el-tabs--card > .el-tabs__header) {
    border-bottom: none;
    margin-bottom: -30px;
    width: 30%;
  }

  :deep(.el-tag:hover) {
    background-color: #f0f9ff !important;
    border-color: #a0cfff !important;
  }
}
</style>
