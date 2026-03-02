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

      <el-table-column prop="selfDefineFuncCode" label="编码" align="center" />
      <el-table-column prop="selfDefineFuncName" label="名称" align="center"
        ><template #default="{ row }">
          <div class="w-full flex-wrap mt-2">
            <el-badge :value="row.count" class="item" :hidden="row.count <= 0">
              <el-tag
                class="ml-2 m-1 cursor-pointer"
                @click="addBottom(row)"
                color="#6699cc"
                style="color: #fff"
                @mousedown="getXY"
              >
                {{ row.selfDefineFuncName }}
              </el-tag>

              <!-- <el-button>   {{ row.attrName }}</el-button> -->
            </el-badge>
          </div>
        </template></el-table-column
      >
      <el-table-column
        prop="selfDefineFuncDesc"
        label="函数声明"
        align="center"
      />
      <el-table-column
        prop="selfDefineFuncExample"
        label="使用例子"
        align="center"
      />
      <el-table-column prop="ActualValue" label="实际入参" align="center">
        <template #default="{ row }">
          <div class="w-full flex flex-wrap mt-2">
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
          ><span class="btn" @click="edit(row)">编辑</span
          ><span class="btn" @click="addValToRow(row)">选择实际入参</span
          ><span class="del" @click="del(row)">删除</span></template
        ></el-table-column
      >
    </el-table>
  </div>

  <el-dialog
    v-model="ActualValueFlag"
    title="请选择实际入参"
    @close="ActualValueFlag = false"
    :modal="false"
    width="15%"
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
    :category="false"
    :query="FormulaTogetherAPI.getFunction"
    :tagName="'selfDefineFuncName'"
    :mainKey="'selfDefineFuncCode'"
    :selection="'multi'"
    :title="'选择自定义函数'"
    @close="addFlag = false"
    @submit="save"
    :append="false"
  >
    <template v-slot:cols>
      <el-table-column
        width="150"
        align="center"
        prop="selfDefineFuncCode"
        label="编码"
      />
      <el-table-column
        width="180"
        align="center"
        prop="selfDefineFuncName"
        label="名称"
      />
      <el-table-column prop="selfDefineFuncDesc" label="函数声明" />
      <el-table-column
        width="200"
        align="center"
        prop="selfDefineFuncExample"
        label="使用例子"
      />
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

<script name="CustomFunctions" setup>
import AddDialogBox from '@/components/SelectActualInput/index.vue'
import FormulaTogetherAPI from '@/api/__generated__/FormulaTogether'
import formulaStore from '@/store/modules/formula'
import { defineEmits, onActivated } from 'vue'
import { ElMessage } from 'element-plus'
import Dialog from '@qiyin/components/Dialog'

const props = defineProps({
  tableData: {
    type: Array,
    default() {
      return []
    }
  },
  value: {
    type: Array,
    default() {
      return []
    }
  },

  // 查询按钮文本
  queryTexts: {
    type: Array,
    default() {
      return ['查询', '筛选']
    }
  },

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
      return row.selfDefineCode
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
const type = 'GC_FP_FUNCTION'
const emit = defineEmits(['addrow', 'delexpression', 'upActualValue'])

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

const hasArr = ref([])

const keyValue = 'selfDefineFuncCode'
const AddDialogBoxDialogOpen = ref(false)
const leftSelection = ref([])

const seData = ref()
const leftTable = ref()

const ActualValueFlag = ref(false)
const left = ref()
const top = ref()
const leftTableData = ref([])
const addFlag = ref(false)
const actualCodes = ref([])
const hasButtonTexts = computed(() => {
  return props.buttonTexts.length === 2
})

watch(
  () => formulaStore().CustomFunList,
  () => {
    leftTableData.value = formulaStore().CustomFunList
  },
  { immediate: true }
)
const getXY = (event) => {
  top.value = event.clientY - 130 + 'px'
  left.value = event.clientX + 'px'
}

// handlePaginationCallBack()
const handleLeftSelectionChange = (selection) => {
  leftSelection.value = selection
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
const saveActualValue = (selection) => {
  hasArr.value.ActualValue = selection

  AddDialogBoxDialogOpen.value = false
  emit('upActualValue', hasArr.value, type)
  formulaStore().setCustomFunList(leftTableData.value)
}

const save = ({ selection }) => {
  if (leftTableData.value.length) {
    leftTableData.value.map((item) => {
      selection = selection.filter(
        (i) => i.selfDefineFuncCode !== item.selfDefineFuncCode
      )
    })

    leftTableData.value = [...leftTableData.value, ...selection]
  } else {
    leftTableData.value = selection
  }

  formulaStore().setCustomFunList(leftTableData.value)

  addFlag.value = false
}
const delList = () => {
  leftSelection.value.map((item) => {
    leftTableData.value = leftTableData.value.filter(
      (i) => i.selfDefineFuncCode != item.selfDefineFuncCode
    )
  })
  formulaStore().CustomFunList = leftTableData.value
  emit('delexpression', leftSelection.value, type)
}
const del = (val) => {
  leftTableData.value = leftTableData.value.filter(
    (i) => i.selfDefineFuncCode != val.selfDefineFuncCode
  )
  formulaStore().CustomFunList = leftTableData.value
  emit('delexpression', [val], type)
}
const edit = (val) => {
  window.open('/quotation/dataSystem/function?code=' + val.selfDefineFuncCode)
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
</style>
