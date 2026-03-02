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
      <el-table-column align="center" label="编码" show-overflow-tooltip
        ><template #default="{ row }">
          <span
            class="text-blue-600 underline detail"
            v-hasPermi="['quotation:formula:detail']"
            @click="particulars(row)"
          >
            {{ row.publicVariableCode }}
          </span></template
        ></el-table-column
      >

      <el-table-column prop="publicVariableName" label="名称" align="center"
        ><template #default="{ row }">
          <div class="w-full flex-wrap mt-2">
            <el-badge :value="row.count" class="item" :hidden="row.count <= 0">
              <el-tag
                class="ml-2 m-1 cursor-pointer"
                @click="addBottom(row)"
                color="#e8d098"
                style="color: #fff"
              >
                {{ row.publicVariableName }}
              </el-tag>

              <!-- <el-button>   {{ row.attrName }}</el-button> -->
            </el-badge>
          </div>
        </template></el-table-column
      >
      <el-table-column
        prop="publicVariableRealValue"
        label="变量值"
        align="center"
      />
      <el-table-column label="操作" align="center">
        <template #default="{ row }">
          <div>
            <span @click="edit(row)" class="btn">编辑</span>
            <span @click="del(row)" class="del">删除</span>
          </div>
        </template>
      </el-table-column>
    </el-table>
  </div>

  <Dialog
    v-if="addFlag"
    :open="addFlag"
    :category="PriceVariableCategoryAPI.variableCategoryList"
    :categoryFormatter="['cateName', 'cateVariableCode']"
    :query="FormulaTogetherAPI.getVariable"
    :tagName="'publicVariableName'"
    :mainKey="'publicVariableCode'"
    :selection="'multi'"
    :title="'选择变量入参'"
    @close="addFlag = false"
    @submit="save"
    :append="true"
    :select="selectAdd"
  >
    <template v-slot:cols>
      <el-table-column prop="publicVariableCode" label="编码" />
      <el-table-column prop="publicVariableName" label="名称" />
      <el-table-column prop="publicVariableRealValue" label="变量值" />
      <el-table-column label="操作"
        ><template #default="{ row }"
          ><span @click="edit(row)" class="btn">编辑</span></template
        ></el-table-column
      >
    </template>
    <template #dialog="{ state, getData }">
      <el-dialog
        v-model="state.dialogOpen"
        @close="state.dialogOpen = false"
        width="1200px"
        titel="新增变量"
        :append-to-body="true"
        draggable
        ><AddPublicVariable
          v-if="state.dialogOpen"
          @close="
            (val) => {
              state.dialogOpen = false
              getData()
              selectAdd = val
            }
          "
        ></AddPublicVariable
      ></el-dialog>
    </template>
  </Dialog>
</template>

<script name="PublicVariables" setup>
import FormulaTogetherAPI from '@/api/__generated__/FormulaTogether'
import PriceVariableCategoryAPI from '@/api/__generated__/PriceVariableCategory'
import AddPublicVariable from '@/components/AddPublicVariable/commonVariableAppend.vue'

import { watch, defineEmits, onActivated } from 'vue'
import formulaStore from '@/store/modules/formula'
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
      return row.publicVariableCode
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
const type = 'GC_FP_VARIABLE'
const emit = defineEmits(['addrow', 'delexpression'])
const addFlag = ref(false)
const selectAdd = ref()
const addBottom = (row) => {
  if (row.count) {
    row.count += 1
  } else {
    row.count = 0
    row.count += 1
  }

  emit('addrow', row, type)
}
const keyValue = 'publicVariableCode'

const leftSelection = ref([])

const leftTable = ref()

const leftTableData = ref([])

// handlePaginationCallBack()
const handleLeftSelectionChange = (selection) => {
  leftSelection.value = selection
}

watch(
  () => formulaStore().PublicVariablesList,
  () => {
    leftTableData.value = formulaStore().PublicVariablesList
  },
  { immediate: true }
)
const save = ({ selection }) => {
  if (leftTableData.value.length) {
    leftTableData.value.map((item) => {
      selection = selection.filter(
        (i) => i.publicVariableCode !== item.publicVariableCode
      )
    })

    leftTableData.value = [...leftTableData.value, ...selection]
  } else {
    leftTableData.value = selection
  }

  formulaStore().setPublicVariablesList(leftTableData.value)

  addFlag.value = false
}
const delList = () => {
  leftSelection.value.map((item) => {
    leftTableData.value = leftTableData.value.filter(
      (i) => i.publicVariableCode != item.publicVariableCode
    )
  })
  formulaStore().PublicVariablesList = leftTableData.value
  emit('delexpression', leftSelection.value, type)
}
const del = (val) => {
  leftTableData.value = leftTableData.value.filter(
    (i) => i.publicVariableCode != val.publicVariableCode
  )
  formulaStore().PublicVariablesList = leftTableData.value
  emit('delexpression', [val], type)
}
function different(arr1, arr2) {
  // 使用 filter 方法过滤出两个数组中的对象的 code 属性值不相同的对象
  const differentItems = arr1.filter((item1) => {
    return !arr2.some(
      (item2) => item2.publicVariableCode === item1.publicVariableCode
    )
  })

  return differentItems
}
const edit = (val) => {
  window.open(
    `/quotation/formulaStrategy/commonVariable/editCommonVariableAppend?row=${JSON.stringify(
      val
    )}`
  )
}
const particulars = (val) => {
  window.open(
    `/quotation/formulaStrategy/commonVariable/detailsVariableAppend?row=${JSON.stringify(
      val
    )}`
  )
}
</script>
<style scoped>
@import './style/styles.css';
.del {
  color: red;
  cursor: pointer;
}
.btn {
  color: #165dff;
  cursor: pointer;
  margin-right: 8px;
}
.detail {
  cursor: pointer;
}
</style>
