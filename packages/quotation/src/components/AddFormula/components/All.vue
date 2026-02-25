<template>
  <div class="centernt" ref="container">
    <div class="left">
      <div class="symbol">
        <el-button @click="handleSymbols('+')" :disabled="onlyready">
          +
        </el-button>
      </div>
      <div class="symbol">
        <el-button @click="handleSymbols('-')" :disabled="onlyready">
          -
        </el-button>
      </div>
      <div class="symbol">
        <el-button @click="handleSymbols('*')" :disabled="onlyready">
          *
        </el-button>
      </div>
      <div class="symbol">
        <el-button @click="handleSymbols('/')" :disabled="onlyready">
          /
        </el-button>
      </div>
      <div class="brackets">
        <el-button @click="handleSymbols('(')" :disabled="onlyready">
          (
        </el-button>
      </div>
      <div class="brackets">
        <el-button @click="handleSymbols(')')" :disabled="onlyready">
          )
        </el-button>
      </div>
    </div>

    <el-table
      :data="formulaStore().ExternalList"
      border
      height="338px"
      max-height="338px"
    >
      <el-table-column
        prop="attrName"
        label="内容列表"
        align="center"
        show-overflow-tooltip
      >
        <template
          #default="scope"
          v-if="
            formulaStore().ExternalList &&
            formulaStore().ExternalList.length !== 0
          "
        >
          <el-badge
            :hidden="scope.row.count <= 0"
            :value="scope.row.count"
            class="item"
          >
            <el-button
              class="GC_FP_OUTSIDE"
              size="small"
              :disabled="onlyready"
              @click="addBottom(scope.row, 'GC_FP_OUTSIDE')"
            >
              {{ scope.row?.attrName }}
            </el-button>
          </el-badge>
        </template>
      </el-table-column>
    </el-table>

    <el-table
      :data="formTableList"
      border
      height="338px"
      max-height="338px"
      :width="width"
    >
      <el-table-column
        label="表单入参"
        prop="attrName"
        align="center"
        style="width: 100%"
        show-overflow-tooltip
      >
        <template #header="{}">
          <div class="table-header">
            <div
              v-if="
                formulaStore().FormList && formulaStore().FormList.length == 0
              "
              class="table-header-title"
            >
              表单入参
            </div>
            <div v-else class="table-header-select">
              <el-select
                v-model="formCode"
                @change="formSelctchange"
                :disabled="onlyready"
              >
                <el-option
                  v-for="(item, index) in formulaStore().FormList"
                  :key="item.formCode"
                  :value="item.formCode"
                  :label="item.formName"
                />
              </el-select>
            </div>
          </div>
        </template>
        <template #default="scope" v-if="formTableList.length !== 0"
          ><el-badge
            :hidden="scope.row.count <= 0"
            :value="scope.row.count"
            class="item"
          >
            <el-button
              class="GC_FP_FORM"
              size="small"
              @mousedown="getXY"
              :disabled="onlyready"
              @click="addBottom(scope.row, 'GC_FP_FORM')"
            >
              {{ scope.row?.attrName }}
            </el-button>
          </el-badge>
        </template>
      </el-table-column>
    </el-table>

    <el-table :data="Calculation" border height="338px" max-height="338px">
      <el-table-column
        label="计算模型"
        prop="formName"
        align="center"
        show-overflow-tooltip
      >
        <template #header="{}">
          <div class="table-header">
            <div
              v-if="
                formulaStore().CalculationList &&
                formulaStore().CalculationList.length == 0
              "
              class="table-header-title"
            >
              计算模型
            </div>
            <div v-else class="table-header-select">
              <el-select
                v-model="formModelCode"
                @change="CalculationSelctchange"
                :disabled="onlyready"
              >
                <el-option
                  v-for="(item, index) in formulaStore().CalculationList"
                  :key="item.formModelCode"
                  :value="item.formModelCode"
                  :label="item.formModelName"
                />
              </el-select>
            </div>
          </div>
        </template>
        <template #default="scope" v-if="Calculation.length !== 0"
          ><el-badge
            :hidden="scope.row.count <= 0"
            :value="scope.row.count"
            class="item"
          >
            <el-button
              class="GC_FP_MODEL"
              size="small"
              @click="addBottom(scope.row, 'GC_FP_MODEL')"
              @mousedown="getXY"
              :disabled="onlyready"
            >
              {{ scope.row?.attrName }}
            </el-button>
          </el-badge>
        </template>
      </el-table-column>
    </el-table>

    <el-table
      :data="formulaStore().FormulaList"
      border
      height="338px"
      max-height="338px"
    >
      <el-table-column
        prop="formulaName"
        label="内容列表"
        align="center"
        show-overflow-tooltip
      >
        <template
          #default="scope"
          v-if="formulaStore().FormulaList && formulaStore().FormulaList !== 0"
        >
          <el-badge
            :hidden="scope.row.count <= 0"
            :value="scope.row.count"
            class="item"
          >
            <el-button
              class="GC_FP_FORMULA"
              size="small"
              @click="addBottom(scope.row, 'GC_FP_FORMULA')"
              :disabled="onlyready"
            >
              {{ scope.row?.formulaName }}
            </el-button>
          </el-badge>
        </template>
      </el-table-column>
    </el-table>

    <el-table
      :data="formulaStore().PublicVariablesList"
      border
      height="338px"
      max-height="338px"
    >
      <el-table-column
        prop="publicVariableName"
        label="内容列表"
        align="center"
        show-overflow-tooltip
      >
        <template
          #default="scope"
          v-if="
            formulaStore().PublicVariablesList &&
            formulaStore().PublicVariablesList.length !== 0
          "
        >
          <el-badge
            :hidden="scope.row.count <= 0"
            :value="scope.row.count"
            class="item"
          >
            <el-button
              class="GC_FP_VARIABLE"
              size="small"
              @click="addBottom(scope.row, 'GC_FP_VARIABLE')"
              :disabled="onlyready"
            >
              {{ scope.row?.publicVariableName }}
            </el-button>
          </el-badge>
        </template>
      </el-table-column>
    </el-table>

    <el-table
      :data="formulaStore().CustomizedList"
      border
      height="338px"
      max-height="338px"
    >
      <el-table-column prop="rangeName" label="内容列表" align="center">
        <template
          #default="scope"
          v-if="
            formulaStore().CustomizedList &&
            formulaStore().CustomizedList.length !== 0
          "
        >
          <el-badge
            :hidden="scope.row.count <= 0"
            :value="scope.row.count"
            class="item"
          >
            <el-button
              class="GC_FP_RANGE"
              size="small"
              @click="addBottom(scope.row, 'GC_FP_RANGE')"
              @mousedown="getXY"
              :disabled="onlyready"
            >
              {{ scope.row?.rangeName }}
            </el-button>
          </el-badge>
        </template>
      </el-table-column>
    </el-table>

    <el-table
      :data="formulaStore().BoxVariablesList"
      border
      height="338px"
      max-height="338px"
    >
      <el-table-column
        prop="intermediateBoxName"
        label="内容列表"
        align="center"
        show-overflow-tooltip
      >
        <template
          #default="scope"
          v-if="
            formulaStore().BoxVariablesList &&
            formulaStore().BoxVariablesList.length !== 0
          "
        >
          <el-badge
            :hidden="scope.row.count <= 0"
            :value="scope.row.count"
            class="item"
          >
            <el-button
              class="GC_FP_BOX"
              size="small"
              @click="addBottom(scope.row, 'GC_FP_BOX')"
              :disabled="onlyready"
            >
              {{ scope.row?.intermediateBoxName }}
            </el-button>
          </el-badge>
        </template>
      </el-table-column>
    </el-table>

    <el-table
      :data="formulaStore().CustomFunList"
      border
      height="338px"
      max-height="338px"
    >
      <el-table-column
        prop="selfDefineFuncName"
        label="内容列表"
        align="center"
      >
        <template
          #default="scope"
          v-if="
            formulaStore().CustomFunList &&
            formulaStore().CustomFunList.length !== 0
          "
        >
          <el-badge
            :hidden="scope.row.count <= 0"
            :value="scope.row.count"
            class="item"
          >
            <el-button
              class="GC_FP_FUNCTION"
              size="small"
              @click="addBottom(scope.row, 'GC_FP_FUNCTION')"
              @mousedown="getXY"
              :disabled="onlyready"
            >
              {{ scope.row?.selfDefineFuncName }}
            </el-button>
          </el-badge>
        </template>
      </el-table-column>
    </el-table>
  </div>
  <el-dialog
    v-model="ActualValueFlag"
    @close="ActualValueFlag = false"
    width="15%"
    :modal="false"
    title="请选择实际入参"
    :show-close="false"
    :style="{ position: 'absolute', top: top, left: left }"
    z-index="2000"
  >
    <el-row justify="center">
      <el-tag
        v-for="item in seData.ActualValue"
        :key="item.inputParamGroupCode"
        @click="selectParameter(item)"
        >{{ item.inputParamGroupName }}</el-tag
      >
    </el-row>
  </el-dialog>
</template>

<script setup>
import formulaStore from '@/store/modules/formula'

import {
  onActivated,
  ref,
  reactive,
  defineProps,
  onMounted,
  defineEmits,
  nextTick
} from 'vue'
import { useIndex } from '../use-index'
import Global from '@/api/__generated__/Global'

import { ElMessage, ElMessageBox } from 'element-plus'
const state = reactive({})
const props = defineProps()
const { form } = useIndex(state, props)
const type = ref('')
const emit = defineEmits()

const onlyready = ref(false)
const formCode = ref('')
const formModelCode = ref('')
const ActualValueFlag = ref(false)
const seData = ref()
const top = ref()
const left = ref()
const container = ref(null)
const formTableList = ref([])
const Calculation = ref([])
const width = ref('120px')

// if (route.name == "Detailsformula") {
//   onlyready.value = true;
// }
const addBottom = (row, name) => {
  type.value = name
  if (name == 'GC_FP_RANGE' || name == 'GC_FP_FUNCTION') {
    if (row.ActualValue == null || row.ActualValue.length == 0) {
      ElMessage.error('请先选择实际入参')
      return
    } else if (row.ActualValue.length == 1) {
      row.selectActualValue = row.ActualValue[0]
      if (row.count) {
        row.count += 1
      } else {
        row.count = 0
        row.count += 1
      }

      emit('addrow', row, type.value)
    } else {
      seData.value = row

      ActualValueFlag.value = true
    }
  } else if (name == 'GC_FP_FORM') {
    if (row.ActualValue && row.ActualValue.length) {
      if (row.ActualValue.length == 1) {
        row.selectActualValue = row.ActualValue[0]
        if (row.count) {
          row.count += 1
        } else {
          row.count = 0
          row.count += 1
        }

        emit('addrow', row, type.value)
      } else {
        seData.value = row

        ActualValueFlag.value = true
      }
    } else {
      row.selectActualValue = null

      if (row.count) {
        row.count += 1
      } else {
        row.count = 0
        row.count += 1
      }
      emit('addrow', row, type.value)
    }
  } else if (name == 'GC_FP_MODEL') {
    if (row.modelKey == 'GC_ML_MK' || row.modelKey == 'GC_ML_SORT') {
      if (row.ActualValue == null || row.ActualValue.length == 0) {
        return ElMessage.error('请先选择实际入参')
      }
    }
    if (row.ActualValue && row.ActualValue.length) {
      if (row.ActualValue.length == 1) {
        row.selectActualValue = row.ActualValue[0]

        if (row.count) {
          row.count += 1
        } else {
          row.count = 0
          row.count += 1
        }

        emit('addrow', row, name)
      }
    } else {
      row.selectActualValue = null
      if (row.count) {
        row.count += 1
      } else {
        row.count = 0
        row.count += 1
      }

      emit('addrow', row, name)
    }
  } else if (name == 'GC_FP_OUTSIDE') {
    if (row.count) {
      row.count += 1
    } else {
      row.count = 0
      row.count += 1
    }
    let obj = JSON.parse(JSON.stringify(row))
    delete obj.selectAssembly

    emit('addrow', obj, type.value)
  } else {
    if (row.count) {
      row.count += 1
    } else {
      row.count = 0
      row.count += 1
    }

    emit('addrow', row, type.value)
  }
}
const getXY = (event) => {
  top.value = event.clientY - 130 + 'px'
  left.value = event.clientX + 'px'
}
const handleSymbols = (val) => {
  emit('addsym', val, type.value)
}
onActivated(() => {
  if (formulaStore().FormList.length == 0) {
    formTableList.value = []
  }
  if (formulaStore().CalculationList.length == 0) {
    Calculation.value = []
  }
})
watch(
  () => formulaStore().FormList,
  () => {
    if (formulaStore().FormList && formulaStore().FormList.length) {
      if (formCode.value == '') {
        formCode.value = formulaStore().FormList[0].formCode
      } else {
        let arr = []
        arr = formulaStore().FormList.filter(
          (i) => i.formCode == formCode.value
        )
        if (arr.length == 0) {
          formCode.value = formulaStore().FormList[0].formCode
        }
      }

      formulaStore().FormList.map((item) => {
        if (item.formCode == formCode.value) {
          formTableList.value = item.attributelist
        }
      })
    }
  }
)
watch(
  () => formulaStore().CalculationList,
  () => {
    if (
      formulaStore().CalculationList &&
      formulaStore().CalculationList.length
    ) {
      if (formModelCode.value == '') {
        formModelCode.value = formulaStore().CalculationList[0].formModelCode
      } else {
        let arr = []
        arr = formulaStore().CalculationList.filter(
          (i) => i.formModelCode == formModelCode.value
        )

        if (arr.length == 0) {
          formModelCode.value = formulaStore().CalculationList[0].formModelCode
        }
      }

      Calculation.value = []
      formulaStore().CalculationList.map((item) => {
        if (item.formModelCode == formModelCode.value) {
          item.priceFormList[0].attributelist.map((item2) => {
            item2.formModelCode = item.formModelCode
            item2.formModelName = item.formModelName
            Calculation.value.push(item2)
          })
        }
      })
    }
  }
)
const selectParameter = (val) => {
  ActualValueFlag.value = false
  seData.value.selectActualValue = val
  if (seData.value.count) {
    seData.value.count += 1
  } else {
    seData.value.count = 0
    seData.value.count += 1
  }
  emit('addrow', seData.value, type.value)
}

const selectVlaue = reactive({
  formvalue: '',
  calcuvalue: ''
})
onMounted(() => {
  width.value = container.value.offsetWidth / 9 + 'px'

  if (formulaStore().CalculationList.length && formModelCode.value == '') {
    formModelCode.value = formulaStore().CalculationList[0].formModelCode
    // Calculation.value = [];
    formulaStore().CalculationList.map((item) => {
      if (item.formModelCode == formModelCode.value) {
        item.priceFormList[0].attributelist.map((item2) => {
          item2.formModelCode = item.formModelCode
          item2.formModelName = item.formModelName
          Calculation.value.push(item2)
        })
      }
    })
  }
  selectVlaue.formvalue = formulaStore().FormList
  selectVlaue.calcuvalue = formulaStore().CalculationList
})

const computationalFormula = ref('')

// 声明一个接受 表单里面的内容里被的数组对象

// 点击form的表格表头的时候切换的值
const formSelctchange = (val) => {
  formulaStore().FormList.map((item) => {
    if (item.formCode == val) {
      formTableList.value = item.attributelist
    }
  })
}
const CalculationSelctchange = (val) => {
  Calculation.value = []
  formulaStore().CalculationList.map((item) => {
    if (item.formModelCode == val) {
      item.priceFormList[0].attributelist.map((item2) => {
        item2.formModelCode = item.formModelCode
        item2.formModelName = item.formModelName
        Calculation.value.push(item2)
      })
    }
  })
}
</script>

<style lang="scss" scoped>
.content-center {
  :deep(.el-tag) {
    cursor: pointer;
  }
}

:deep(.el-tabs__conten) {
  color: #fff;
}
.box {
  width: 100%;
  height: 200px;
  border: 1px solid #333;
  padding: 10px;
  position: relative;
  display: flex;
  flex-wrap: wrap;
}
:deep(.GC_FP_FORMULA) {
  background-color: #00b271;
  color: #fff;
}
:deep(.GC_FP_RANGE) {
  background-color: #8080c0;
  color: #fff;
}
:deep(.GC_FP_VARIABLE) {
  background-color: #e8d098;
  color: #fff;
}
:deep(.GC_FP_BOX) {
  background-color: #336699;
  color: #fff;
}
:deep(.GC_FP_FUNCTION) {
  background-color: #6699cc;
  color: #fff;
}
:deep(.GC_FP_FORM) {
  background-color: #66cccc;
  color: #fff;
}
:deep(.GC_FP_MODEL) {
  background-color: #479ac7 !important;
  color: #fff;
}
:deep(.GC_FP_OUTSIDE) {
  background-color: #adbac4;
  // font-size: 12px;
  // width: 100px;
  // overflow: hidden;
  // text-overflow: ellipsis;
  color: #fff;
}
:deep(.span) {
  padding: 3px 3px;
  display: inline-block;
  height: 30px;
  border-radius: 5px;
  color: #fff;
  margin: 5px 10px;
  white-space: nowrap;
  text-align: center;
  overflow: visible;
  position: relative;
  .icon {
    width: 12px;
    height: 12px;
    font-size: 20px;
    position: absolute;
    top: -16px;
    right: -3px;
    color: #333;
    cursor: pointer;
    display: none;
  }
}
:deep(.span:hover) {
  .icon {
    display: inline-block;
  }
}
:deep(.el-table__row) {
  height: 40px;
  .cell {
    height: 40px !important;
    padding-top: 10px;
  }
}
:deep(.sym) {
  width: 30px;
  font-size: 20px;
  color: #333;
  background-color: bisque;
}
.symbol {
  button {
    margin-top: 10px;
    color: #fff;
    background-color: #d591a4;
  }
}
.brackets {
  button {
    margin-top: 10px;
    color: #fff;
    background: #88ada6;
  }
}
:deep(.el-table__body) {
  width: 100% !important;
  // height:44px
}
:deep(.el-table thead) {
  color: var(--el-table-header-text-color);
  font-weight: 500;
  height: 50px;
}
.el-tag {
  cursor: pointer;
}
.el-tag {
  position: relative;
  margin-right: 5px;
  margin-top: 5px;
}

.container {
  display: inline-flex;
  align-items: flex-start;
}

.badge {
  position: relative;
}

.badge-content {
  background-color: red;
  color: white;
  padding: 2px 6px;
  border-radius: 10px;
}
.num {
  width: 20px;
  height: 18;
  color: #fff;
  background: red;
  border-radius: 50%;
  position: relative;
  top: 0;
  left: 0;
}
.item {
  position: relative;
}
:deep(.el-badge__content) {
  left: -28px;
  width: 18px;
}
.centernt {
  display: flex;
  .left {
    flex: 1;
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    border: 1px solid #e4e7ed;
    div {
      width: 100%;
      text-align: center;
    }
  }
  .el-table {
    flex: 1;
  }
}
</style>
