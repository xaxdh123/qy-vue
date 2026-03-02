<template>
  <el-row justify="end" v-if="!isStrategyTree && !show">
    <div class="flex justify-end">
      <el-button @click="expand(true)" :disabled="onlyready">展开</el-button
      ><el-button @click="expand(false)" :disabled="onlyready">折叠</el-button>
    </div></el-row
  >
  <qy-table
    class="mt-2"
    :data="tableData"
    :border="true"
    row-key="id"
    :row-style="addback"
    v-loading="loading"
    ref="tableRef"
    :lazy="false"
  >
    <el-table-column type="expand">
      <template #default="props">
        <qy-table
          :data="props.row.material"
          style="width: 98%; margin: 0 auto; z-index: 1"
          row-key="originMaterialSpuCode"
          v-if="props.row.material"
          :border="true"
          :lazy="false"
          ref="material"
          @row-click="dbSelect"
        >
          <el-table-column type="expand">
            <template #default="props">
              <CorrelationFormula
                v-if="props.row.formulaTogetherVO != null"
                :children="
                  isStrategyTree
                    ? props.row.formulaTogetherVO.tempFormulaTogetherVO
                      ? props.row.formulaTogetherVO.tempFormulaTogetherVO
                      : props.row.formulaTogetherVO
                    : props.row.formulaTogetherVO
                "
                @openInputParamGroup="openInputParamGroup"
                :expandFlag="expandFlag"
                :isStrategyTree="isStrategyTree"
                :show="show"
                @dbSelect="dbSelect"
              >
              </CorrelationFormula>
            </template>
          </el-table-column>
          <el-table-column label="材质" prop="materialSpuName" />
          <el-table-column
            label="公式编码"
            prop="formulaTogetherVO.formulaCode"
          />
          <el-table-column
            label="公式名称"
            prop="formulaTogetherVO.formulaName"
          />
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
        </qy-table>

        <qy-table
          :data="props.row.craft"
          style="width: 98%; margin: 0 auto; z-index: 1"
          @expand-change="get"
          row-key="effectCraftCode"
          v-if="props.row.craft"
          :border="true"
          :lazy="false"
          ref="craft"
          @row-click="dbSelect"
        >
          <el-table-column type="expand">
            <template #default="props">
              <AssemblyUnit
                :children="props.row"
                v-if="props.row.proprietaryCraftAttrRels != null"
                @openStrategy="openStrategy"
                @openExpansion="openExpansion"
                @openFormula="openFormula"
                @openVariable="openVariable"
                :expandFlag="expandFlag"
                :isStrategyTree="isStrategyTree"
                @openInputParamGroup="openInputParamGroup"
                :show="show"
              ></AssemblyUnit>
              <CorrelationFormula
                v-if="props.row.formulaTogetherVO != null"
                :children="
                  isStrategyTree
                    ? props.row.formulaTogetherVO.tempFormulaTogetherVO
                      ? props.row.formulaTogetherVO.tempFormulaTogetherVO
                      : props.row.formulaTogetherVO
                    : props.row.formulaTogetherVO
                "
                @openVariable="openVariable"
                @openFormula="openFormula"
                :expandFlag="expandFlag"
                :isStrategyTree="isStrategyTree"
                @openInputParamGroup="openInputParamGroup"
                :show="show"
                @dbSelect="dbSelect"
              >
              </CorrelationFormula>
            </template>
          </el-table-column>
          <el-table-column label="工艺" prop="effectCraftName" />
          <el-table-column
            label="公式编码"
            prop="formulaTogetherVO.formulaCode"
          />
          <el-table-column
            label="公式名称"
            prop="formulaTogetherVO.formulaName"
          />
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
          <el-table-column label="操作" v-if="isStrategyTree && !show">
            <template #default="{ row }">
              <span
                @click="openFormula(row)"
                class="btn"
                v-if="row.formulaTogetherVO"
                >选择公式</span
              >
            </template></el-table-column
          >
        </qy-table>
        <qy-table
          :data="props.row.widgetList"
          style="width: 98%; margin: 0 auto; z-index: 1"
          row-key="finishedProductCode"
          v-if="props.row.widgetList.length > 0"
          :border="true"
          :lazy="false"
          ref="finished"
        >
          <el-table-column type="expand">
            <template #default="props">
              <AssemblyUnit2
                @openFormula="openFormula"
                @openExpansion="openExpansion"
                @openStrategy="openStrategy"
                @openVariable="openVariable"
                :children="props.row"
                :expandFlag="expandFlag"
                :isStrategyTree="isStrategyTree"
                @openInputParamGroup="openInputParamGroup"
                :show="show"
                @dbSelect="dbSelect"
              ></AssemblyUnit2>
            </template>
          </el-table-column>
          <el-table-column label="部件" prop="finishedProductName" />
          <el-table-column label="编码" prop="finishedProductCode" />
          <el-table-column label="策略" prop="strategyVO.strategyName" />
          <el-table-column label="展开方式" v-if="!isStrategyTree"
            ><template #default="{ row }">
              <el-tag
                class="tag"
                v-for="item in row.expansionList"
                :key="item.expansionCode"
                >{{ item.expansionName }}</el-tag
              >
            </template></el-table-column
          >
        </qy-table>
      </template>
    </el-table-column>
    <el-table-column label="产品" prop="finishedProductName" />
    <el-table-column label="编码" prop="finishedProductCode" />
    <el-table-column label="策略" prop="strategyVO.strategyName" />
    <el-table-column label="展开方式" v-if="!isStrategyTree">
      <template #default="{ row }">
        <el-tag
          class="tag"
          v-for="item in row.expansionList"
          :key="item.expansionCode"
          >{{ item.expansionName }}</el-tag
        >
      </template>
    </el-table-column>
  </qy-table>
</template>
<script setup>
import {
  reactive,
  ref,
  computed,
  nextTick,
  onMounted,
  defineEmits,
  defineProps
} from 'vue'
import { useRoute } from 'vue-router'
import CorrelationFormula from './CorrelationFormula.vue'
import AssemblyUnit from './AssemblyUnit.vue'
import AssemblyUnit2 from './AssemblyUnit2.vue'
import router from '@/router'
import { ElButton, ElMessage } from 'element-plus'

const props = defineProps({
  isStrategyTree: {
    type: Boolean,
    default: false
  },
  propductCode: {
    type: String,
    default: ''
  },
  isEdit: {
    type: Boolean,
    default: false
  },
  defaultData: {
    type: Object,
    default: {}
  },
  show: {
    type: Boolean,
    default: false
  }
})
const emit = defineEmits()
const route = useRoute()
const tableData = ref([])
const editData = ref({})
const expansionFlag = ref(false)
const formula = ref()
const formula2 = ref()
const formulaFlag = ref(false)
const strategFlag = ref(false)

const variableFlag = ref(false)
const loading = ref(false)
const tableRef = ref()
const expandFlag = ref(false)
const craft = ref()
const finished = ref()
const material = ref()
const expansionCodes = ref([])
const onlyready = ref(props.isEdit)
const replaceFlag = ref(true)
const policyGroupFlag = ref(false)
const inputParamGroupFlag = ref(false)
const row = ref()
const saveBody = ref()
const num = ref(0)
const selecAdd = ref()
defineExpose({
  tableData
})

const addback = (row) => {
  return { background: 'rgb(255, 240, 240)' }
}
const openExpansion = (val) => {
  if (!onlyready.value) {
    editData.value = val
    if (val.expansionList) {
      expansionCodes.value = val.expansionList.map((i) => i.expansionCode)
    } else {
      expansionCodes.value = []
    }
    expansionFlag.value = true
  }
}

const openInputParamGroup = (val) => {
  if (route.name != 'DetailStrategyTree') {
    row.value = val
    inputParamGroupFlag.value = true
  }
}
const openFormula = (val) => {
  if (!onlyready.value) {
    if (val.formulaCode) {
      formula2.value = val
    } else {
      formula2.value = val.formulaTogetherVO
    }
    formula.value = val
    formulaFlag.value = true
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

const openStrategy = (val) => {
  if (!onlyready.value) {
    editData.value = val

    strategFlag.value = true
  }
}

const openVariable = (val) => {
  if (!onlyready.value) {
    formula.value = val
    variableFlag.value = true
  }
}
const chgeData = (obj) => {
  let arr = []
  let arr2 = []
  if (obj.materialAttrList != null) {
    obj.materialAttrList.map((item) => {
      if (item.spuVoList != null) {
        item.spuVoList.map((item2) => {
          item2.parent = item.attrCode
          arr.push(item2)
        })
      }
    })
    obj.material = arr
  }
  if (obj.craftAttrList != null) {
    obj.craftAttrList.map((item) => {
      if (item.craftVoList != null) {
        item.craftVoList.map((item2) => {
          item2.parent = item.attrCode
          arr2.push(item2)
        })
      }
    })
    obj.craft = arr2
    obj.craft.map((item) => {
      item.widgetList = []
      if (item.proprietaryCraftAttrRels != null) {
        item.proprietaryCraftAttrRels.map((item2) => {
          if (item2.productVoList != null) {
            item2.productVoList.map((item3) => {
              item.widgetList.push(item3)
            })
          }
        })
      }
    })
  }
  if (obj.widgetList && obj.widgetList.length) {
    obj.widgetList.map((item) => {
      chgeData(item)
    })
  }
}

const expand = (val) => {
  expandFlag.value = val
  nextTick(() => {
    tableData.value.map((item) => {
      tableRef.value.toggleRowExpansion(item, val)
      if (item.material) {
        item.material.map((item2) => {
          nextTick(() => {
            material.value?.toggleRowExpansion(item2, val)
          })
        })
      }
      if (item.craft) {
        item.craft.map((item3) => {
          nextTick(() => {
            craft.value?.toggleRowExpansion(item3, val)
          })
        })
      }
      if (item.widgetList.length) {
        item.widgetList.map((item4) => {
          nextTick(() => {
            finished.value?.toggleRowExpansion(item4, val)
          })
        })
      }
    })
  })
}

function replaceTempFormula(
  obj,
  targetCode,
  replacement,
  parentObj = null,
  parentKey = null
) {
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

function replaceTemInputParamGroup(obj, targetCode, replacement) {
  for (const key in obj) {
    if (Array.isArray(obj[key])) {
      for (const item of obj[key]) {
        replaceTemInputParamGroup(item, targetCode, replacement, obj, key)
      }
    } else if (typeof obj[key] === 'object' && obj[key] !== null) {
      replaceTemInputParamGroup(obj[key], targetCode, replacement, obj, key)
    } else if (key === 'inputParamGroupCode' && obj[key] === targetCode) {
      // 找到目标属性时，可以在这里访问父级对象和父级键
      if (replacement) {
        obj.tempParamGroupVO = replacement
        setUniqueId(obj.tempParamGroupVO)
      } else {
        obj.tempParamGroupVO = null
      }
    }
  }
}
function replaceVariableId(obj, targetCode, replacement) {
  for (const key in obj) {
    if (Array.isArray(obj[key])) {
      for (const item of obj[key]) {
        replaceVariableId(item, targetCode, replacement)
      }
    } else if (typeof obj[key] === 'object' && obj[key] !== null) {
      replaceVariableId(obj[key], targetCode, replacement)
    } else if (key === 'publicVariableCode' && obj[key] === targetCode) {
      // 找到目标属性时，可以在这里访问父级对象和父级键
      if (replacement) {
        obj.tempVariable = replacement
        setUniqueId(obj.tempVariable)
      } else {
        obj.tempVariable = null
      }
    }
  }
}

watch(
  () => props.defaultData,
  () => {
    if (props.defaultData.finishedProductCode) {
      tableData.value[0] = props.defaultData
      chgeData(tableData.value[0])
      setUniqueId(tableData.value[0])
    }
  },
  { immediate: true }
)

const saveInputParamGroup = (val) => {
  if (val.length) {
    if (val[0].inputParamGroupCode == row.value.inputParamGroupCode)
      return ElMessage.error('请不要用相同的实际入参')

    if (row.value.isWidget) {
      tableData.value[0].widgetList.map((item) => {
        if (item.finishedProductCode == row.value.isWidget) {
          replaceTemInputParamGroup(item, row.value.inputParamGroupCode, val[0])
        }
      })
    } else {
      replaceTemInputParamGroup(
        tableData.value[0],
        row.value.inputParamGroupCode,
        val[0]
      )
    }
  } else {
    if (row.value.isWidget) {
      tableData.value[0].widgetList.map((item) => {
        if (item.finishedProductCode == row.value.isWidget) {
          replaceTemInputParamGroup(item, row.value.inputParamGroupCode, null)
        }
      })
    } else {
      replaceTemInputParamGroup(
        tableData.value[0],
        row.value.inputParamGroupCode,
        null
      )
    }
  }

  inputParamGroupFlag.value = false
}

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
      tableData.value[0].widgetList.map((item) => {
        if (item.finishedProductCode == val.isWidget) {
          body.strategyCode = item.strategyVO.strategyCode
          body.productWidgetCode = val.isWidget
        }
      })
    } else {
      body.productWidgetCode = tableData.value[0].finishedProductCode
      body.strategyCode = tableData.value[0].strategyVO.strategyCode
    }
    emit('select', body)
  }
}
</script>
<style scoped lang="scss">
.tag {
  margin-right: 5px;
  margin-top: 5px;
}
.btn {
  margin-right: 5px;
  cursor: pointer;
  color: #2d6dff;
}
.no {
  cursor: not-allowed;
}
.button {
  width: 320px;
  margin-top: 100px;
}
.centent {
  width: 80%;
  min-height: 600px;

  margin: 0 auto;
}
h2 {
  display: inline-block;
  margin: 0;
}
.title {
  width: 75%;
  margin: 0 auto;
}
</style>
