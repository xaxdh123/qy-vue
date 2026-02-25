<template>
  <!-- 材质 -->
  <el-table
    :data="props.data"
    style="width: 99%; margin: 5px auto; z-index: 1"
    row-key="originMaterialSpuCode"
    v-if="props.data"
    :border="true"
    :lazy="false"
    ref="tableRef"
    @row-click="dbSelect"
  >
    <el-table-column type="expand">
      <template #default="{ row }">
        <!-- 公式详情 目前只有策略树能看到 -->
        <CorrelationFormula
          v-if="row.formulaTogetherVO != null"
          :children="
            isStrategyTree
              ? row.formulaTogetherVO.tempFormulaTogetherVO
                ? row.formulaTogetherVO.tempFormulaTogetherVO
                : row.formulaTogetherVO
              : row.formulaTogetherVO
          "
          @openFormula="openFormula"
          @openVariable="openVariable"
          @openInputParamGroup="openInputParamGroup"
          :expandFlag="expandFlag"
          :isStrategyTree="isStrategyTree"
          :show="show"
          @dbSelect="dbSelect"
        >
        </CorrelationFormula>
      </template>
    </el-table-column>
    <el-table-column label="材质" prop="materialSpuName">
      <!-- <template #default="{ row }">
      {{ row.materialSpuName }}
      <div v-if="row.isEdit">
        <qySelectAdd
          v-if="row.isEdit"
          v-model="row.originMaterialSpuCode"
          placeholder="请输入..."
          size="small"
          class="flex flex-grow"
          :multi="qySelectMaterialObj.multi"
          :dialog-cols="qySelectMaterialObj.cols"
          :dialogTitle="qySelectMaterialObj.title"
          :query-method="qySelectMaterialObj.query"
          :select-name="qySelectMaterialObj.tagName"
          :select-value="qySelectMaterialObj.mainKey"
          :category-method="qySelectMaterialObj.category"
          :category-name="qySelectMaterialObj.categoryName"
          :category-value="qySelectMaterialObj.categoryValue"
          :append-dialog="qySelectMaterialObj.appendDialog"
          :childKey="qySelectMaterialObj.childKey"
          :childName="qySelectMaterialObj.childName"
          :childValue="qySelectMaterialObj.childValue"
          :parent-selectable="qySelectMaterialObj.parentSelectable"
          @open-dialog="qySelectMaterialObj.dialogOpen = true"
          @change="(val) => handleChange(row, val, 'material')"
          @confirm-dialog="
            (val) => handleConfirmDialog(row, val, 'material')
          "
        >
          <template #btnText>选择</template>
          <template #appendDialog="{ state, getData }">
            <el-dialog
              v-model="state.dialogOpen"
              @close="state.dialogOpen = false"
              width="1000px"
              :title="qySelectMaterialObj.appendDialogTitle"
              :append-to-body="true"
              draggable
              align-center
              :z-index="2000"
            >
              <component
                :is="qySelectMaterialObj.appendComponent"
                v-if="state.dialogOpen"
                @close="
                  (val) => {
                    state.dialogOpen = false
                    getData()
                  }
                "
              />
            </el-dialog>
          </template>
        </qySelectAdd>
      </div>
    </template> -->
    </el-table-column>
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
        <!-- {{ row.formulaTogetherVO?.formulaName }} -->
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
            @change="(val) => handleChange(row, val, 'material')"
            @confirm-dialog="(val) => handleChange(row, val, 'material')"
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
      v-if="isStrategyTree"
      label="替换后的公式编码"
      prop="formulaTogetherVO.tempFormulaTogetherVO.formulaCode"
    />
    <el-table-column
      v-if="isStrategyTree"
      label="替换后的公式名称"
      prop="formulaTogetherVO.tempFormulaTogetherVO.formulaName"
    />
    <el-table-column label="操作" width="240">
      <template #default="{ row }">
        <div v-if="isStrategyTree && !show && row.formulaTogetherVO">
          <el-button @click="openFormula(row)" link type="primary" size="small">
            选择公式
          </el-button>
        </div>
        <div v-else>
          <el-button
            @click="editMaterial(row)"
            link
            type="primary"
            v-if="!row.isEdit"
          >
            编辑
          </el-button>
          <div v-if="row.isEdit" class="flex">
            <el-button type="primary" link @click="editSuccessMaterial(row)">
              完成
            </el-button>
            <el-button type="primary" link @click="editCancelMaterial(row)">
              取消
            </el-button>
            <el-button
              type="primary"
              link
              @click="loadDefaultFormula(row, 'material')"
            >
              加载默认公式
            </el-button>
          </div>
        </div>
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
import { ElButton, ElMessage, ElMessageBox } from 'element-plus'
import to from 'await-to-js'
import { cloneDeep } from 'lodash-es'
import CorrelationFormula from '../CorrelationFormula.vue'
import {
  FormulaTogetherAPI,
  AbstractStrategyAPI,
  FormulaCombinationCategoryAPI
} from '@/api/__generated__'
import { useRoute } from 'vue-router'

// const qySelectMaterialObj = ref({
//   dialogOpen: false,
//   label: '材质',
//   title: '选择材质',
//   // appendDialog: true,
//   // appendDialogTitle: '新增材质',
//   // appendComponent: Expansion,
//   category: MaterialAPI.getMaterialCategory,
//   query: MaterialAPI.getMaterialList,
//   multi: false,
//   tagName: 'materialSpuName',
//   mainKey: 'originMaterialSpuCode',
//   categoryName: 'cateName',
//   categoryValue: 'cateMaterialCode',
//   selectedValue: [],
//   cols: [
//     { label: '编码', prop: 'originMaterialSpuCode' },
//     { label: '名称', prop: 'materialSpuName' }
//   ]
// })

const tableRef = ref()
const formula2 = ref()
const formula = ref()
const formulaFlag = ref(false)
const replaceFlag = ref(true)
const variableFlag = ref(false)
const route = useRoute()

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
  },
  parentRef: {
    type: Object,
    default: () => {}
  }
})

const dbSelect = (val) => {
  if (props.show) {
    if (val.formulaCode == null && val.formulaTogetherVO == null) return
    let body = {
      ...val
    }
    if (val.formulaCode) {
      body.formulaCode = val.formulaCode
    } else {
      body.formulaCode = val.formulaTogetherVO.formulaCode
      body.formulaName = val.formulaTogetherVO.formulaName
    }
    if (val.isWidget) {
      props.parentData[0].widgetList.map((item) => {
        if (item.finishedProductCode == val.isWidget) {
          body.strategyCode = item.strategyVO.strategyCode
          body.productWidgetCode = val.isWidget
        }
      })
    } else {
      body.productWidgetCode = props.parentData[0].finishedProductCode
      body.strategyCode = props.parentData[0].strategyVO.strategyCode
    }
    emit('select', body)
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

const openInputParamGroup = (val) => {
  if (route.name != 'DetailStrategyTree') {
    row.value = val
    inputParamGroupFlag.value = true
  }
}

const editMaterial = (row) => {
  if (!props.parentData.strategyVO?.strategyCode) {
    ElMessage.warning('当前产品/部件未绑定策略')
    return
  }
  row.isEdit = true
  row.originMaterial = cloneDeep(row)
}
const editSuccessMaterial = (row) => {
  row.isEdit = false
}
const editCancelMaterial = (row) => {
  if (row.originMaterial) {
    // 恢复原始数据
    row.originMaterialSpuCode = row.originMaterial.originMaterialSpuCode
    row.id = row.originMaterial.id
    row.parent = row.originMaterial.parent
    row.materialSpuName = row.originMaterial.materialSpuName
    row.formulaTogetherVO = cloneDeep(row.originMaterial.formulaTogetherVO)
    delete row.originMaterial
    delete row.isEdit
  }
}

const loadDefaultFormula = async (row) => {
  const [err, res] = await to(
    AbstractStrategyAPI.defaultMateLoading([row.originMaterialSpuCode])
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
  if (type == 'material') {
    row['formulaTogetherVO'] = newValue
  }
}
const handleFormulaClose = (row) => {
  if (row.formulaTogetherVO) {
    row.formulaTogetherVO = {}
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
  // console.log(123112132, obj, targetCode, replacement)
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

// const handleConfirmDialog = (row, val, type) => {
//   console.log(row, val, type)
// }

const saveVariable = (selection) => {
  if (props.isStrategyTree) {
    if (selection[0]?.publicVariableCode == formula.value.publicVariableCode)
      return ElMessage.error('请不要用相同的变量作为替换变量')
    if (formula.value.isWidget) {
      // console.log(2222222222, props.parentData)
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
      // console.log(2222222222, props.parentData)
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
    (expandedRow) =>
      expandedRow.originMaterialSpuCode === row.originMaterialSpuCode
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
