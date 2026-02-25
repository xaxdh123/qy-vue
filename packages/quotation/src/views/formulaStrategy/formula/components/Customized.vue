<template>
  <div>
    <div class="table-controls m-2 ml-0">
      <el-row justify="end" style="margin-bottom: 10px">
        <el-button type="primary" @click="addFlag = true">新增</el-button>
        <el-button type="danger" @click="delList">批量删除</el-button></el-row
      >
      <el-table
        ref="leftTable"
        max-height="350px"
        :height="minHeight"
        :data="leftTableData"
        :row-key="tableRowKey"
        border
        stripe
        @selection-change="handleLeftSelectionChange"
      >
        <el-table-column width="40px" type="selection" />
        <el-table-column
          align="center"
          label="编码"
          property="rangeCode"
          show-overflow-tooltip
          ><template #default="{ row }">
            <span
              class="text-blue-600 underline detail"
              v-hasPermi="['quotation:formula:detail']"
              @click="particulars(row)"
            >
              {{ row.rangeCode }}
            </span></template
          ></el-table-column
        >

        <el-table-column
          prop="rangeName"
          label="名称"
          show-overflow-tooltip
          align="center"
          ><template #default="{ row }">
            <div class="w-full flex-wrap mt-2">
              <el-badge
                :value="row.count"
                class="item"
                :hidden="row.count <= 0"
              >
                <el-tag
                  class="ml-2 m-1 cursor-pointer"
                  @click="addBottom(row)"
                  @mousedown="getXY"
                  color="#8080c0"
                  style="color: #fff"
                >
                  {{ row.rangeName }}
                </el-tag>

                <!-- <el-button>   {{ row.attrName }}</el-button> -->
              </el-badge>
            </div>
          </template></el-table-column
        >
        <el-table-column prop="rangeDescription" label="说明" align="center" />
        <el-table-column prop="rangeParams" label="所需参数" align="center" />

        <el-table-column prop="ActualValue" label="实际入参" align="center">
          <template #default="{ row, $index }">
            <div class="w-full flex-wrap">
              <el-tag
                v-for="(item, index) in row.ActualValue"
                :key="index"
                type="success"
                class="ml-2 m-1"
                @dblclick="editInput(item)"
              >
                {{ item.inputParamGroupName }}
              </el-tag>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="操作" align="center"
          ><template #default="{ row }"
            ><span class="btn" @click="editCustomized(row)">编辑</span
            ><span class="btn" @click="addValToRow(row)">选择实际入参</span
            ><span class="del" @click="del(row)">删除</span></template
          ></el-table-column
        >
      </el-table>
    </div>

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
  </div>
  <Dialog
    v-if="addFlag"
    :open="addFlag"
    :category="RangeCategoryAPI.getRangeCategoryList"
    :categoryFormatter="['cateName', 'rangeCateCode']"
    :query="FormulaTogetherAPI.getRange"
    :tagName="'rangeName'"
    :mainKey="'rangeCode'"
    :selection="'multi'"
    :title="'选择自定义区间'"
    @close="addFlag = false"
    @submit="save"
    :append="true"
    :select="selectAdd"
  >
    <template v-slot:cols>
      <el-table-column prop="rangeCode" label="编码" />
      <el-table-column prop="rangeName" label="名称" />
      <el-table-column prop="rangeDescription" label="说明" />
      <el-table-column prop="rangeDescription" label="说明"
        ><template #default="{ row }"
          ><span
            class="btn"
            @click="editCustomized(row)"
            v-hasPermi="['quotation:customInterval:edit']"
            >编辑</span
          ></template
        ></el-table-column
      >
    </template>
    <template #dialog="{ state, getData }">
      <el-dialog
        v-model="state.dialogOpen"
        @close="state.dialogOpen = false"
        width="1200px"
        titel="新增自定义区间"
        :append-to-body="true"
        draggable
        align-center
        z-index="2000"
        ><div v-hasPermi="['quotation:customInterval:append']">
          <AddCustomInterval
            v-if="state.dialogOpen"
            @close="
              (val) => {
                state.dialogOpen = false
                getData()
                selectAdd = val
              }
            "
          ></AddCustomInterval>
        </div>
      </el-dialog>
    </template>
  </Dialog>
  <AddDialogBox
    v-if="AddDialogBoxDialogOpen"
    :open="AddDialogBoxDialogOpen"
    @close="AddDialogBoxDialogOpen = false"
    :defaultCodes="actualCodes"
    @saveActualValue="saveActualValue"
  ></AddDialogBox>
</template>

<script name="Customized" setup>
import formulaStore from '@/store/modules/formula'
import AddDialogBox from '@/components/SelectActualInput/index.vue'
import Dialog from '@qiyin/components/Dialog'

import RangeCategoryAPI from '@/api/__generated__/RangeCategory'
import FormulaTogetherAPI from '@/api/__generated__/FormulaTogether'

import { defineEmits, onActivated } from 'vue'
import { ElMessage } from 'element-plus'
import AddCustomInterval from '@/components/AddCustomInterval/customIntervalAppend'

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
      return row.rangeCode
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
const type = 'GC_FP_RANGE'
const addFlag = ref(false)
const emit = defineEmits(['addrow', 'delexpression', 'upActualValue'])
const flag = ref(false)
const ActualValueFlag = ref(false)
const top = ref()
const left = ref()

const hasArr = ref({})
const selectAdd = ref()
const leftSelection = ref([])
const leftTableData = ref([])
const seData = ref()
const leftTable = ref(null)

const AddDialogBoxDialogOpen = ref(false)
const actualCodes = ref([])

watch(
  () => formulaStore().CustomizedList,
  () => {
    leftTableData.value = formulaStore().CustomizedList
  },
  { immediate: true }
)
// 分割线
const addBottom = (row) => {
  if (row.ActualValue == null || row.ActualValue.length == 0) {
    ElMessage.error('请先选择实际入参')
  } else if (row.ActualValue.length == 1) {
    row.selectActualValue = row.ActualValue[0]
    if (row.count) {
      row.count += 1
    } else {
      row.count = 0
      row.count += 1
    }

    emit('addrow', row, type)
  } else {
    seData.value = row
    ActualValueFlag.value = true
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

// handlePaginationCallBack()
const handleLeftSelectionChange = (selection) => {
  leftSelection.value = selection
}
const keyValue = 'rangeCode'

const saveActualValue = (selection) => {
  let arr = hasArr.value.rangeParams.split(',')
  let arr2 = selection.filter(
    (item) => item.groupRelVOList.length == arr.length
  )
  if (arr2.length < selection.length) {
    ElMessage({
      message:
        '实际入参的参数数量需要与区间所需参数数量一致，已帮您剔除不合法的的实际入参了',
      type: 'warning'
    })
  }

  hasArr.value.ActualValue = arr2
  AddDialogBoxDialogOpen.value = false
  emit('upActualValue', hasArr.value, type)
  formulaStore().setCustomizedList(leftTableData.value)
}
const getXY = (event) => {
  top.value = event.clientY - 130 + 'px'
  left.value = event.clientX + 'px'
}
const addValToRow = (val) => {
  hasArr.value = val

  if (val.ActualValue) {
    actualCodes.value = val.ActualValue.map((i) => i.inputParamGroupCode)
  } else {
    actualCodes.value = []
  }
  AddDialogBoxDialogOpen.value = true
}

const save = ({ selection }) => {
  if (leftTableData.value.length) {
    leftTableData.value.map((item) => {
      selection = selection.filter((i) => i.rangeCode !== item.rangeCode)
    })

    leftTableData.value = [...leftTableData.value, ...selection]
  } else {
    leftTableData.value = selection
  }

  formulaStore().setCustomizedList(leftTableData.value)

  addFlag.value = false
}
const delList = () => {
  leftSelection.value.map((item) => {
    leftTableData.value = leftTableData.value.filter(
      (i) => i.rangeCode != item.rangeCode
    )
  })
  formulaStore().setCustomizedList(leftTableData.value)
  emit('delexpression', leftSelection.value, type)
}
const del = (val) => {
  leftTableData.value = leftTableData.value.filter(
    (i) => i.rangeCode != val.rangeCode
  )
  formulaStore().setCustomizedList(leftTableData.value)
  emit('delexpression', [val], type)
}

const editCustomized = (val) => {
  window.open(
    `/quotation/formulaStrategy/customInterval/editCustomInterval?code=${val.rangeCode}`
  )
}
const particulars = (val) => {
  window.open(
    `/quotation/formulaStrategy/customInterval/detailsCustomIntervals?code=${val.rangeCode}`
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
@import './style/styles.css';

.el-tag {
  margin-right: 5px;
  position: relative;
  cursor: pointer;
  margin-top: 5px;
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
.detail {
  cursor: pointer;
}
</style>
