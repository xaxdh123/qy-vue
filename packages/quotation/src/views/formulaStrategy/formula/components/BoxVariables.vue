<template>
  <div class="table-controls m-2 ml-0">
    <el-row justify="end" style="margin-bottom: 10px">
      <el-button type="primary" @click="addFlag = true">新增</el-button>
      <el-button type="danger" @click="delList">批量删除</el-button></el-row
    >
    <el-table
      ref="leftTable"
      size="small"
      height="350px"
      :data="leftTableData"
      border
      stripe
      @selection-change="handleLeftSelectionChange"
    >
      <el-table-column width="40px" type="selection" />
      <el-table-column prop="intermediateBoxCode" label="编码" align="center" />
      <el-table-column prop="intermediateBoxName" label="名称" align="center"
        ><template #default="{ row }">
          <div class="w-full flex-wrap mt-2">
            <el-badge :value="row.count" class="item" :hidden="row.count <= 0">
              <el-tag
                class="ml-2 m-1 cursor-pointer"
                @click="addBottom(row)"
                color="#336699"
                style="color: #fff"
              >
                {{ row.intermediateBoxName }}
              </el-tag>

              <!-- <el-button>   {{ row.attrName }}</el-button> -->
            </el-badge>
          </div>
        </template></el-table-column
      >
      <el-table-column
        prop="intermediateBoxValue"
        label="内容列表"
        align="center"
      />
      <el-table-column prop="intermediateBoxValue" label="操作" align="center"
        ><template #default="{ row }"
          ><span class="del" @click="del(row)">删除</span>
        </template></el-table-column
      >
    </el-table>
  </div>
  <Dialog
    v-if="addFlag"
    :open="addFlag"
    :category="false"
    :query="FormulaTogetherAPI.getBoxVariable"
    :tagName="'intermediateBoxName'"
    :mainKey="'intermediateBoxCode'"
    :selection="'multi'"
    :title="'选择中间箱变量'"
    @close="addFlag = false"
    @submit="save"
    :append="false"
    width="1200px"
  >
    <template v-slot:cols>
      <el-table-column prop="intermediateBoxCode" label="编码" />
      <el-table-column prop="intermediateBoxName" label="名称" />
      <el-table-column prop="intermediateBoxValue" label="内容列表" />
    </template>
  </Dialog>
</template>

<script name="BoxVariables" setup>
import { watch, watchEffect, nextTick, defineEmits, onActivated } from 'vue'
import FormulaTogetherAPI from '@/api/__generated__/FormulaTogether'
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
      return row.intermediateBoxCode
    }
  }
})
const type = 'GC_FP_BOX'
const emit = defineEmits(['addrow', 'delexpression'])
const keyValue = 'intermediateBoxCode'

const leftSelection = ref([])

const leftTable = ref()

const addFlag = ref(false)
const leftTableData = ref([])
watch(
  () => formulaStore().BoxVariablesList,
  () => {
    leftTableData.value = formulaStore().BoxVariablesList
  },
  { immediate: true }
)
const addBottom = (row) => {
  if (row.count) {
    row.count += 1
  } else {
    row.count = 0
    row.count += 1
  }

  emit('addrow', row, type)
}

const handleLeftSelectionChange = (selection) => {
  leftSelection.value = selection
}

const save = ({ selection }) => {
  if (leftTableData.value.length) {
    leftTableData.value.map((item) => {
      selection = selection.filter(
        (i) => i.intermediateBoxCode !== item.intermediateBoxCode
      )
    })

    leftTableData.value = [...leftTableData.value, ...selection]
  } else {
    leftTableData.value = selection
  }

  formulaStore().setBoxVariablesList(leftTableData.value)
  addFlag.value = false
}
const delList = () => {
  leftSelection.value.map((item) => {
    leftTableData.value = leftTableData.value.filter(
      (i) => i.intermediateBoxCode != item.intermediateBoxCode
    )
  })
  formulaStore().BoxVariablesList = leftTableData.value
  emit('delexpression', leftSelection.value, type)
}
const del = (val) => {
  leftTableData.value = leftTableData.value.filter(
    (i) => i.intermediateBoxCode != val.intermediateBoxCode
  )
  formulaStore().BoxVariablesList = leftTableData.value
  emit('delexpression', [val], type)
}
function different(arr1, arr2) {
  // 使用 filter 方法过滤出两个数组中的对象的 code 属性值不相同的对象
  const differentItems = arr1.filter((item1) => {
    return !arr2.some(
      (item2) => item2.intermediateBoxCode !== item1.intermediateBoxCode
    )
  })

  return differentItems
}
</script>
<style scoped>
@import './style/styles.css';
.del {
  color: red;
  cursor: pointer;
}
</style>
