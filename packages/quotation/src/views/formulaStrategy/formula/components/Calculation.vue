<template>
  <div class="table-controls m-2 ml-0">
    <el-row justify="end" style="margin-bottom: 10px">
      <el-button type="primary" @click="addFlag = true">新增</el-button>
      <el-button type="danger" @click="delList">批量删除</el-button></el-row
    >
    <el-table
      ref="leftTable"
      height="350px"
      :data="leftTableData"
      border
      stripe
      @selection-change="handleLeftSelectionChange"
    >
      <el-table-column
        width="40px"
        type="selection"
        :selectable="handleSelectable"
      />
      <el-table-column
        align="center"
        label="编码"
        property="formModelCode"
        show-overflow-tooltip
        ><template #default="{ row }">
          <span
            class="text-blue-600 underline detail"
            v-hasPermi="['quotation:formula:detail']"
            @click="particulars(row)"
          >
            {{ row.formModelCode }}
          </span></template
        ></el-table-column
      >

      <el-table-column prop="formModelName" label="名称" align="center" />
      <el-table-column label="内容列表" align="center">
        <template #default="{ row }">
          <el-badge
            v-for="(item, index) in row.priceFormList[0].attributelist"
            :key="item?.formCode"
            :value="item.count"
            class="item"
            :hidden="item.count <= 0"
          >
            <el-tag
              class="ml-2 m-1 cursor-pointer"
              color="#479AC7"
              style="color: #fff"
              @mousedown="getXY"
              @click="addBottom(row, index)"
            >
              {{ item?.attrName }}
            </el-tag>
          </el-badge>
        </template>
      </el-table-column>

      <el-table-column prop="ActualValue" label="实际入参" align="center">
        <template #default="{ row }">
          <div class="w-full flex-wrap">
            <div class="w-full flex flex-wrap mt-2">
              <el-tag
                v-for="(item, index) in row?.ActualValue"
                :key="index"
                type="success"
                class="ml-2 m-1"
                @dblclick="editInput(item)"
                @close="handleClose(item, row.ActualValue)"
              >
                {{ item.inputParamGroupName }}
              </el-tag>
            </div>
          </div>
        </template>
      </el-table-column>
      <el-table-column label="操作" align="center"
        ><template #default="{ row }"
          ><span class="btn" @click="edit(row)">编辑</span
          ><span class="btn" @click="addValToRow(row)">选择实际入参</span
          ><span class="del" @click="del(row)">删除</span></template
        ></el-table-column
      >
    </el-table>

    <el-dialog
      v-model="ActualValueFlag"
      @close="ActualValueFlag = false"
      title="请选择实际入参"
      :modal="false"
      width="15%"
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

    <Dialog
      v-if="addFlag"
      :open="addFlag"
      :category="FormModeCategoryAPI.getCategoryList"
      :categoryFormatter="['cateName', 'cateFormCode']"
      :query="FormulaTogetherAPI.getFormModel"
      :tagName="'formModelName'"
      :mainKey="'formModelCode'"
      :selection="'multi'"
      :title="'选择计算模型'"
      @close="addFlag = false"
      @submit="save"
      :append="true"
      :select="selecAdd"
    >
      <template v-slot:cols>
        <el-table-column
          width="150px"
          prop="formModelCode"
          label="编码"
          align="center"
        />
        <el-table-column
          width="200px"
          prop="formModelName"
          label="名称"
          align="center"
        />
        <el-table-column label="内容列表">
          <template #default="{ row }">
            <el-tag
              v-for="item in row.priceFormList[0].attributelist"
              :key="item.attrCode"
              class="ml-2 mb-1.5"
            >
              {{ item.attrName }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column width="150px" label="操作" align="center">
          <template #default="{ row }">
            <span
              class="btn"
              @click="editModel(row)"
              v-hasPermi="['quotation:formCalculationModel:edit']"
              >编辑</span
            >
          </template>
        </el-table-column>
      </template>
      <template #dialog="{ state, getData }">
        <el-dialog
          v-model="state.dialogOpen"
          @close="state.dialogOpen = false"
          width="1200px"
          titel="新增计算模型"
          :append-to-body="true"
          draggable
          align-center
          z-index="2000"
          top="20px"
          ><div v-hasPermi="['quotation:formCalculationModel:append']">
            <AddFormModel
              v-if="state.dialogOpen"
              @close="
                (val) => {
                  state.dialogOpen = false
                  getData()
                  selecAdd = val
                }
              "
            ></AddFormModel></div
        ></el-dialog>
      </template>
    </Dialog>
    <AddDialogBox
      v-if="AddDialogBoxDialogOpen"
      :open="AddDialogBoxDialogOpen"
      @close="AddDialogBoxDialogOpen = false"
      :defaultCodes="actualCodes"
      @saveActualValue="saveActualValue"
    ></AddDialogBox>
  </div>
</template>

<script name="Calculation" setup>
import formulaStore from '@/store/modules/formula'
import AddDialogBox from '@/components/SelectActualInput/index.vue'
import AddFormModel from '@/components/AddFormModel/addModel.vue'
import { FormulaTogetherAPI } from '@/api/system'

import FormModeCategoryAPI from '@/api/__generated__/FormModeCategory'
import { defineEmits, onActivated } from 'vue'

import { ElMessage } from 'element-plus'
import Dialog from '@qiyin/components/Dialog'

const props = defineProps({
  // 表格最小高度
  minHeight: {
    type: String,
    default: '300px'
  },
  // 表格最大高度
  maxHeight: {
    type: String,
    default: '500px'
  },

  // 表格行数据的Key
  tableRowKey: {
    type: Function,
    default(row) {
      return row.formModelCode
    }
  },
  // 按钮文本
  buttonTexts: {
    type: Array,
    default() {
      return ['添加', '删除']
    }
  }
})

const type = 'GC_FP_MODEL'
const emit = defineEmits(['addrow', 'delexpression', 'upActualValue'])
const addFlag = ref(false)
const selecAdd = ref()
const addBottom = (row, index) => {
  let data = row.priceFormList[0].attributelist[index]

  if (row.modelKey == 'GC_ML_MK' || row.modelKey == 'GC_ML_SORT') {
    if (row.ActualValue == null || row.ActualValue.length == 0) {
      return ElMessage.error('请选择实际入参')
    }
  }
  if (row.ActualValue && row.ActualValue.length) {
    if (row.ActualValue.length == 1) {
      data.selectActualValue = row.ActualValue[0]

      if (data.count) {
        data.count += 1
      } else {
        data.count = 0
        data.count += 1
      }

      emit('addrow', data, type)
    } else {
      seData.value = data

      ActualValueFlag.value = true
    }
  } else {
    data.selectActualValue = null
    if (data.count) {
      data.count += 1
    } else {
      data.count = 0
      data.count += 1
    }

    emit('addrow', data, type)
  }
}
const selectParameter = (val) => {
  ActualValueFlag.value = false
  seData.value.selectActualValue = val
  if (seData.value.count) {
    seData.value.count += 1
  } else {
    seData.value.count = 0
    seData.value.count += 1
  }

  emit('addrow', seData.value, type)
}
const flag = ref(false)

const leftSelection = ref([])

const leftTable = ref()

const hasArr = ref({})
const ActualValueFlag = ref(false)
const seData = ref()
const AddDialogBoxDialogOpen = ref(false)

const top = ref()
const left = ref()
const actualCodes = ref([])
// 分割线
const getXY = (event) => {
  top.value = event.clientY - 130 + 'px'
  left.value = event.clientX + 'px'
}
const leftTableData = ref([])
watch(
  () => formulaStore().CalculationList,
  () => {
    leftTableData.value = formulaStore().CalculationList
  },
  { immediate: true }
)

// handlePaginationCallBack()
const handleLeftSelectionChange = (selection) => {
  leftSelection.value = selection
}
const keyValue = 'formModelCode'

const addValToRow = (val) => {
  hasArr.value = val
  if (val.ActualValue) {
    actualCodes.value = val.ActualValue.map((i) => i.inputParamGroupCode)
  } else {
    actualCodes.value = []
  }
  AddDialogBoxDialogOpen.value = true
}
const saveActualValue = (selection) => {
  hasArr.value.ActualValue = selection

  hasArr.value.priceFormList.map((item) => {
    item.attributelist.map((item2) => {
      item2.ActualValue = selection
    })
  })
  emit('upActualValue', hasArr.value, type)
  AddDialogBoxDialogOpen.value = false
  formulaStore().setCalculationList(leftTableData.value)
}

const save = ({ selection }) => {
  if (leftTableData.value.length) {
    leftTableData.value.map((item) => {
      selection = selection.filter(
        (i) => i.formModelCode !== item.formModelCode
      )
    })

    leftTableData.value = [...leftTableData.value, ...selection]
  } else {
    leftTableData.value = selection
  }
  leftTableData.value.map((item) => {
    item.priceFormList[0].attributelist.map((item2) => {
      item2.formModelCode = item.formModelCode
      item2.modelKey = item.modelKey
    })
  })

  formulaStore().setCalculationList(leftTableData.value)

  addFlag.value = false
}
const delList = () => {
  leftSelection.value.map((item) => {
    leftTableData.value = leftTableData.value.filter(
      (i) => i.formModelCode != item.formModelCode
    )
  })
  formulaStore().setCalculationList(leftTableData.value)
  emit('delexpression', leftSelection.value, type)
}
const del = (val) => {
  leftTableData.value = leftTableData.value.filter(
    (i) => i.formModelCode != val.formModelCode
  )
  formulaStore().setCalculationList(leftTableData.value)
  emit('delexpression', [val], 'GC_FP_MODEL')
}

const editModel = (val) => {
  window.open(
    `/quotation/formulaStrategy/formCalculationModel/modelseditAppend?code=${val.formModelCode}`
  )
}
const particulars = (val) => {
  window.open(
    `/quotation/formulaStrategy/formCalculationModel/modelsdetailsAppend?code=${val.formModelCode}`
  )
}
const edit = (val) => {
  window.open(
    '/quotation/formulaStrategy/formCalculationModel/modelseditAppend?code=' +
      val.formModelCode
  )
}
const editInput = (val) => {
  window.open(
    '/quotation/formulaStrategy/actualInput/actualInputEdit?code=' +
      val.inputParamGroupCode
  )
}
</script>

<style scoped>
/* @import './style/styles.css'; */
.el-tag {
  cursor: pointer;
}
.btn {
  color: #165dff;
  cursor: pointer;
  margin-right: 8px;
}
.del {
  color: red;
  cursor: pointer;
}
:deep(.cell) {
  overflow: visible;
}
.detail {
  cursor: pointer;
}
:deep(.el-table .cell) {
  overflow: visible;
}
</style>
