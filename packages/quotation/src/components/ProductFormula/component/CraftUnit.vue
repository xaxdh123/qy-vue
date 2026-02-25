<template>
  <el-table
    :data="props.data"
    style="width: 99%; margin: 5px auto; z-index: 1"
    @expand-change="get"
    row-key="effectCraftCode"
    v-if="props.data"
    :border="true"
    :lazy="false"
    ref="tableRef"
    @row-click="dbSelect"
  >
    <el-table-column type="expand">
      <template #default="{ row }">
        <AssemblyUnit
          :children="row"
          v-if="row.proprietaryCraftAttrRels != null"
          @openStrategy="openStrategy"
          @openExpansion="openExpansion"
          @openFormula="openFormula"
          @openVariable="openVariable"
          :expandFlag="expandFlag"
          :isStrategyTree="props.isStrategyTree"
          @openInputParamGroup="openInputParamGroup"
          :show="show"
        ></AssemblyUnit>
        <!-- 公式详情 -->
        <CorrelationFormula
          v-if="row.formulaTogetherVO != null"
          :children="
            props.isStrategyTree
              ? row.formulaTogetherVO.tempFormulaTogetherVO
                ? row.formulaTogetherVO.tempFormulaTogetherVO
                : row.formulaTogetherVO
              : row.formulaTogetherVO
          "
          @openVariable="openVariable"
          @openFormula="openFormula"
          :expandFlag="expandFlag"
          :isStrategyTree="props.isStrategyTree"
          @openInputParamGroup="openInputParamGroup"
          :show="show"
          @dbSelect="dbSelect"
        >
        </CorrelationFormula>
      </template>
    </el-table-column>
    <el-table-column label="工艺" prop="effectCraftName" />
    <el-table-column label="公式编码" prop="formulaTogetherVO.formulaCode">
      <template #default="{ row }">
        <el-tag
          v-if="row.formulaTogetherVO?.formulaCode"
          :closable="row.isEdit"
          @close="handleFormulaClose(row)"
        >
          {{ row.formulaTogetherVO?.formulaCode }}
        </el-tag>
      </template>
    </el-table-column>
    <el-table-column label="公式名称" prop="formulaTogetherVO.formulaName">
      <template #default="{ row }">
        <el-tag
          v-if="row.formulaTogetherVO?.formulaName"
          :closable="row.isEdit"
          @close="handleFormulaClose(row)"
        >
          {{ row.formulaTogetherVO?.formulaName }}
        </el-tag>
        <div v-if="row.isEdit">
          <qySelectAdd
            v-if="row.isEdit"
            v-model="row.formulaTogetherVO"
            placeholder="请输入..."
            size="small"
            class="flex flex-grow"
            :multi="qySelectFormulaObj.multi"
            :dialog-cols="qySelectFormulaObj.cols"
            :dialogTitle="qySelectFormulaObj.title"
            :query-method="qySelectFormulaObj.query"
            :select-name="qySelectFormulaObj.tagName"
            :select-value="qySelectFormulaObj.mainKey"
            :category-method="qySelectFormulaObj.category"
            :category-name="qySelectFormulaObj.categoryName"
            :category-value="qySelectFormulaObj.categoryValue"
            :append-dialog="qySelectFormulaObj.appendDialog"
            :childKey="qySelectFormulaObj.childKey"
            :childName="qySelectFormulaObj.childName"
            :childValue="qySelectFormulaObj.childValue"
            :parent-selectable="qySelectFormulaObj.parentSelectable"
            @open-dialog="qySelectFormulaObj.dialogOpen = true"
            @change="(val) => handleChange(row, val, 'craft')"
            @confirm-dialog="(val) => handleChange(row, val, 'craft')"
          >
            <template #btnText>选择</template>
            <!-- <template #appendDialog="{ state, getData }">
                    <el-dialog
                      v-model="state.dialogOpen"
                      @close="state.dialogOpen = false"
                      width="1000px"
                      :title="qySelectFormulaObj.appendDialogTitle"
                      :append-to-body="true"
                      draggable
                      align-center
                      :z-index="2000"
                    >
                      <component
                        :is="qySelectFormulaObj.appendComponent"
                        v-if="state.dialogOpen"
                        @close="
                          (val) => {
                            state.dialogOpen = false
                            getData()
                          }
                        "
                      />
                    </el-dialog>
                  </template> -->
          </qySelectAdd>
        </div>
      </template>
    </el-table-column>
    <el-table-column
      v-if="props.isStrategyTree"
      label="替换后的公式编码"
      prop="formulaTogetherVO.tempFormulaTogetherVO.formulaCode"
    />
    <el-table-column
      v-if="props.isStrategyTree"
      label="替换后的公式名称"
      prop="formulaTogetherVO.tempFormulaTogetherVO.formulaName"
    />
    <el-table-column label="操作" width="240">
      <template #default="{ row }">
        <div v-if="isStrategyTree && !show && row.formulaTogetherVO">
          <el-button type="primary" size="small" @click="openFormula(row)" link>
            选择公式
          </el-button>
        </div>
        <div v-else>
          <el-button
            @click="editCraft(row)"
            link
            type="primary"
            v-if="!row.isEdit"
          >
            编辑
          </el-button>
          <div v-if="row.isEdit" class="flex">
            <el-button type="primary" link @click="editSuccessCraft(row)">
              完成
            </el-button>
            <el-button type="primary" link @click="editCancelCraft(row)">
              取消
            </el-button>
            <el-button
              type="primary"
              link
              @click="loadDefaultFormula(row, 'craft')"
            >
              加载默认公式
            </el-button>
          </div>
        </div>
        <!-- v-if="isStrategyTree && !show" -->
        <!--  -->
      </template>
    </el-table-column>
  </el-table>

  <!-- 选择公式 -->
  <SelectRadioFormula
    v-if="formulaFlag"
    :open="formulaFlag"
    @close="formulaFlag = false"
    @save="saveFormula"
    :defaultCodes="
      formula2.tempFormulaTogetherVO
        ? [formula2.tempFormulaTogetherVO.formulaCode]
        : []
    "
  ></SelectRadioFormula>

  <!-- 选择入参组 -->
  <InputParamGroup
    v-if="inputParamGroupFlag"
    :open="inputParamGroupFlag"
    @close="inputParamGroupFlag = false"
    @saveActualValue="saveInputParamGroup"
    :defaultCodes="
      row.tempParamGroupVO ? [row.tempParamGroupVO.inputParamGroupCode] : []
    "
  ></InputParamGroup>

  <!-- 选择变量 -->
  <SelectVariable
    v-if="variableFlag"
    :open="variableFlag"
    @close="variableFlag = false"
    @save="saveVariable"
    :defaultCodes="formula.tempVariable ? [formula.tempVariable] : []"
  ></SelectVariable>
</template>

<script setup lang="jsx">
import qySelectAdd from '@qiyin/components/qySelectAdd'
import SelectRadioFormula from '@/components/SelectRadioFormula/index.vue'
import { MaterialAPI } from '@/api/system'
import {
  reactive,
  ref,
  computed,
  nextTick,
  onMounted,
  defineEmits,
  defineProps
} from 'vue'
import { ElButton, ElMessage } from 'element-plus'
import to from 'await-to-js'
import CorrelationFormula from '../CorrelationFormula.vue'
import {
  FormulaTogetherAPI,
  FormulaCombinationCategoryAPI,
  AbstractStrategyAPI
} from '@/api/__generated__'
import InputParamGroup from '../InputParamGroup.vue'
import { cloneDeep } from 'lodash-es'
import { useRoute } from 'vue-router'

const props = defineProps({
  data: {
    type: Array,
    default: () => []
  },
  onlyRead: {
    type: Boolean,
    default: false
  },
  isStrategyTree: {
    type: Boolean,
    default: false
  },
  parentData: {
    type: Object,
    default: () => {}
  },
  show: {
    type: Boolean,
    default: false
  }
})

const tableRef = ref()
const formula2 = ref()
const formula = ref()
const formulaFlag = ref(false)
const inputParamGroupFlag = ref(false)
const route = useRoute()
const row = ref()

const replaceFlag = ref(true)
const variableFlag = ref(false)

// const qySelectCraftObj = ref({
//   dialogOpen: false,
//   label: '工艺',
//   title: '选择工艺',
//   // appendDialog: true,
//   // appendDialogTitle: '新增工艺',
//   // appendComponent: Expansion,
//   category: TechnologyAPI.getCategory,
//   query: TechnologyAPI.getCraftList,
//   multi: false,
//   tagName: 'effectCraftName',
//   mainKey: 'effectCraftCode',
//   categoryName: 'cateName',
//   categoryValue: 'cateCraftCode',
//   selectedValue: [],
//   cols: [
//     { label: '编码', prop: 'effectCraftCode' },
//     { label: '名称', prop: 'effectCraftName' }
//   ]
// })

const qySelectFormulaObj = ref({
  dialogOpen: false,
  label: '公式',
  title: '选择公式',
  // appendDialog: true,
  // appendDialogTitle: '新增公式',
  // appendComponent: Expansion,
  category: FormulaCombinationCategoryAPI.getCombinationCategoryList,
  query: FormulaTogetherAPI.getCombinationPage,
  multi: false,
  tagName: 'formulaName',
  mainKey: 'formulaCode',
  categoryName: 'cateName',
  categoryValue: 'cateCode',
  selectedValue: [],
  cols: [
    { label: '编码', prop: 'formulaCode' },
    { label: '名称', prop: 'formulaName' },
    { label: '说明', prop: 'formulaDescription' }
  ]
})

const editCraft = (row) => {
  if (!props.parentData.strategyVO?.strategyCode) {
    ElMessage.warning('当前产品/部件未绑定策略')
    return
  }
  row.isEdit = true
  row.originCraft = cloneDeep(row)
}
const editSuccessCraft = (row) => {
  row.isEdit = false
}
const editCancelCraft = (row) => {
  console.log(row)
  if (row.originCraft) {
    // 恢复原始数据
    row.effectCraftCode = row.originCraft.effectCraftCode
    row.effectCraftName = row.originCraft.effectCraftName
    row.id = row.originCraft.id
    row.parent = row.originCraft.parent
    row.formulaTogetherVO = cloneDeep(row.originCraft.formulaTogetherVO)
    delete row.originCraft
    delete row.isEdit
  }
}
const loadDefaultFormula = async (row) => {
  const [err, res] = await to(
    AbstractStrategyAPI.defaultCraftLoading([row.effectCraftCode])
  )

  if (!err) {
    const data = res.data
    console.log('defaultMaterial', res)
    const newFormulaTogetherVO = {
      formulaCode: data[0].formulaCode,
      formulaName: data[0].valueName
    }
    row['formulaTogetherVO'] = newFormulaTogetherVO
  }
}

const handleChange = async (row, val, type) => {
  let newValue = val

  if (val && Array.isArray(val) && val.length > 0) {
    newValue = val[0]
  }

  await nextTick()
  if (type == 'craft') {
    row['formulaTogetherVO'] = newValue
  }
}

const handleFormulaClose = (row) => {
  if (row.formulaTogetherVO) {
    row.formulaTogetherVO = {}
  }
}

// const handleConfirmDialog = (row, val, type) => {
//   console.log(val)
// }

const openInputParamGroup = (val) => {
  if (route.name != 'DetailStrategyTree') {
    row.value = val
    inputParamGroupFlag.value = true
  }
}

const openFormula = (val) => {
  if (!props.onlyRead) {
    if (val.formulaCode) {
      formula2.value = val
    } else {
      formula2.value = val.formulaTogetherVO
    }
    formula.value = val
    formulaFlag.value = true
  }
}

const openVariable = (val) => {
  if (!props.onlyRead) {
    formula.value = val
    variableFlag.value = true
  }
}

const saveFormula = async (selection) => {
  if (props.isStrategyTree) {
    if (selection.length) {
      if (selection[0].formulaCode == formula2.value.formulaCode)
        return ElMessage.error('请不要用相同的公式作为替换公式')

      const res = await FormulaTogetherAPI.getTempFormulaInfo({
        code: selection[0].formulaCode
      })
      if (res.code == 200) {
        if (formula.value.isWidget) {
          traverseWidgetList(
            props.parentData,
            formula2.value.formulaCode,
            res.data
          )
        } else {
          replaceTempFormula(
            props.parentData,
            formula2.value.formulaCode,
            res.data
          )
        }

        replaceFlag.value = true
      }
    } else {
      if (formula.value.isWidget) {
        traverseWidgetList(props.parentData, formula2.value.formulaCode, null)
      } else {
        replaceTempFormula(props.parentData, formula2.value.formulaCode, null)
      }
    }
  }

  formulaFlag.value = false
}
const saveVariable = (selection) => {
  if (props.isStrategyTree) {
    if (selection[0]?.publicVariableCode == formula.value.publicVariableCode)
      return ElMessage.error('请不要用相同的变量作为替换变量')
    if (formula.value.isWidget) {
      props.parentData.widgetList.map((item) => {
        if (item.finishedProductCode == formula.value.isWidget) {
          replaceTem(
            item,
            formula.value.publicVariableCode,
            selection[0],
            'publicVariableCode',
            'tempVariable'
          )
        }
      })
    } else {
      replaceTem(
        props.parentData,
        formula.value.publicVariableCode,
        selection[0],
        'publicVariableCode',
        'tempVariable'
      )
    }
  }

  variableFlag.value = false
}
const saveInputParamGroup = (val) => {
  if (val[0]?.inputParamGroupCode == row.value.inputParamGroupCode)
    return ElMessage.error('请不要用相同的实际入参')

  if (row.value.isWidget) {
    props.parentData.widgetList.map((item) => {
      if (item.finishedProductCode == row.value.isWidget) {
        replaceTem(
          item,
          row.value.inputParamGroupCode,
          val.length ? val[0] : null,
          'inputParamGroupCode',
          'tempParamGroupVO'
        )
      }
    })
  } else {
    replaceTem(
      props.parentData,
      row.value.inputParamGroupCode,
      val.length ? val[0] : null,
      'inputParamGroupCode',
      'tempParamGroupVO'
    )
  }

  inputParamGroupFlag.value = false
}

function replaceTem(obj, targetCode, replacement, keyCode, tempCode) {
  for (const key in obj) {
    if (Array.isArray(obj[key])) {
      for (const item of obj[key]) {
        replaceTem(item, targetCode, replacement, keyCode, tempCode)
      }
    } else if (typeof obj[key] === 'object' && obj[key] !== null) {
      replaceTem(obj[key], targetCode, replacement, keyCode, tempCode)
    } else if (key === keyCode && obj[key] === targetCode) {
      // 找到目标属性时，可以在这里访问父级对象和父级键
      if (replacement) {
        obj[tempCode] = replacement
        setUniqueId(obj[tempCode])
      } else {
        obj[tempCode] = null
      }
    }
  }
}

function setUniqueId(obj) {
  const id = Date.now().toString(36) + Math.random().toString(36).substr(2, 5) // 生成唯一ID的函数，你可以根据需要实现它

  // 给当前对象设置唯一ID
  obj.id = id

  // 递归处理对象下的所有子对象
  for (const key in obj) {
    if (obj[key] !== null && typeof obj[key] === 'object') {
      setUniqueId(obj[key])
    } else if (Array.isArray(obj[key]) && obj[key].length > 0) {
      obj[key].forEach((item) => {
        if (item !== null && typeof item === 'object') {
          setUniqueId(item)
        }
      })
    }
  }
}

function replaceTempFormula(obj, targetCode, replacement) {
  for (const key in obj) {
    if (Array.isArray(obj[key])) {
      for (const item of obj[key]) {
        replaceTempFormula(item, targetCode, replacement, obj, key)
      }
    } else if (typeof obj[key] === 'object' && obj[key] !== null) {
      replaceTempFormula(obj[key], targetCode, replacement, obj, key)
    } else if (key === 'formulaCode' && obj[key] === targetCode) {
      // 找到目标属性时，可以在这里访问父级对象和父级键
      if (obj.strategyCode == null) {
        if (replacement) {
          obj.tempFormulaTogetherVO = replacement
          setUniqueId(obj.tempFormulaTogetherVO)
          return
        } else {
          obj.tempFormulaTogetherVO = null
        }
      }
    }
  }
}

const traverseWidgetList = (obj, targetCode, replacement) => {
  // 如果当前对象有widgetList，则遍历调用replaceTempFormula
  if (obj.widgetList && obj.widgetList.length > 0) {
    obj.widgetList.forEach((item) => {
      replaceTempFormula(item, targetCode, replacement)
    })
  }

  // 递归遍历对象属性
  for (const key in obj) {
    if (typeof obj[key] === 'object' && obj[key] !== null) {
      traverseWidgetList(obj[key], targetCode, replacement)
    } else if (Array.isArray(obj[key])) {
      obj[key].forEach((item) => {
        if (typeof item === 'object' && item !== null) {
          traverseWidgetList(item, targetCode, replacement)
        }
      })
    }
  }
}

// 展开/折叠所有行的方法
const expandAllRows = (expand = true) => {
  if (!tableRef.value) return

  const data = props.data || []

  if (expand) {
    // 展开所有行
    data.forEach((row) => {
      tableRef.value.toggleRowExpansion(row, true)
    })
  } else {
    // 折叠所有行
    data.forEach((row) => {
      tableRef.value.toggleRowExpansion(row, false)
    })
  }
}

// 展开/折叠指定行的方法
const toggleRowExpansion = (row, expand = null) => {
  if (!tableRef.value || !row) return

  // 如果没有传入 expand 参数，则切换当前状态
  const shouldExpand = expand !== null ? expand : !isRowExpanded(row)
  tableRef.value.toggleRowExpansion(row, shouldExpand)
}

// 检查指定行是否展开
const isRowExpanded = (row) => {
  if (!tableRef.value || !row) return false

  const expandedRows = tableRef.value.getExpandRows()
  return expandedRows.some(
    (expandedRow) => expandedRow.effectCraftCode === row.effectCraftCode
  )
}

// 获取所有展开的行
const getExpandedRows = () => {
  if (!tableRef.value) return []
  return tableRef.value.getExpandRows()
}

// 暴露方法给父组件
defineExpose({
  expandAllRows,
  toggleRowExpansion,
  isRowExpanded,
  getExpandedRows,
  getTableData: () => props.data || [],
  getTableRef: () => tableRef.value
})
</script>
