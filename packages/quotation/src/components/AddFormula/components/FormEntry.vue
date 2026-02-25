<template>
  <div class="table-controls m-2 ml-0">
    <el-row justify="end" style="margin-bottom: 10px">
      <el-button type="primary" @click="formFlag = true">新增</el-button>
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
      <el-table-column type="selection" width="40" />
      <el-table-column align="center" label="编码" width="100px"
        ><template #default="{ row }">
          <span
            class="text-blue-600 underline detail"
            v-hasPermi="['quotation:formula:detail']"
            @click="particulars(row)"
          >
            {{ row.formCode }}
          </span></template
        ></el-table-column
      >

      <el-table-column
        prop="formName"
        label="名称"
        align="center"
        width="100px"
      />
      <el-table-column prop="attributelist" label="内容列表">
        <template #default="{ row }">
          <div class="w-full flex-wrap">
            <el-badge
              v-for="(item, index) in row.attributelist"
              :key="item?.attrCode"
              :value="item.count"
              class="item"
              :hidden="item.count <= 0"
            >
              <el-tag
                class="ml-2 m-1 cursor-pointer"
                @click="addBottom(row, index)"
                @mousedown="getXY"
                color="#66cccc"
                style="color: #fff"
              >
                {{ item.attrName }}
              </el-tag></el-badge
            >
          </div>
        </template>
      </el-table-column>
      <el-table-column
        prop="formMatchName"
        label="表单匹配项"
        align="center"
        width="100px"
      />
      <el-table-column
        prop="ActualValue"
        label="实际入参"
        align="center"
        width="200px"
      >
        <template #default="{ row }">
          <div class="w-full flex flex-wrap mt-2" v-if="row.ActualValue">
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

      <el-table-column label="操作" align="center" width="200px"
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

  <SelectForm
    v-if="formFlag"
    :open="formFlag"
    :default-codes="[]"
    @close="formFlag = false"
    @save="save"
  ></SelectForm>
  <AddDialogBox
    v-if="AddDialogBoxDialogOpen"
    :open="AddDialogBoxDialogOpen"
    @close="AddDialogBoxDialogOpen = false"
    :defaultCodes="actualCodes"
    @saveActualValue="saveActualValue"
  ></AddDialogBox>
</template>

<script name="FormEntry" setup>
import formulaStore from '@/store/modules/formula'
import AddDialogBox from '@/components/SelectActualInput/index.vue'
import SelectForm from '@/components/SelectForm/index.vue'
import { defineProps, ref, reactive, onActivated, nextTick } from 'vue'

import { ElMessage } from 'element-plus'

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
      return row.formCode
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

const hasArr = ref([])
const formFlag = ref(false)
const leftSelection = ref([])

const leftTable = ref()

const top = ref()
const left = ref()
const num = ref(0)

const AddDialogBoxDialogOpen = ref(false)
const type = 'GC_FP_FORM'
const emit = defineEmits(['addrow', 'delexpression', 'upActualValue'])
const ActualValueFlag = ref(false)
const seData = ref()
const leftTableData = ref([])
const actualCodes = ref([])
const addBottom = (row, index) => {
  num.value = index
  if (row.ActualValue && row.ActualValue.length) {
    if (row.ActualValue.length == 1) {
      row.attributelist[index].selectActualValue = row.ActualValue[0]
      if (row.attributelist[index].count) {
        row.attributelist[index].count += 1
      } else {
        row.attributelist[index].count = 0
        row.attributelist[index].count += 1
      }

      emit('addrow', row.attributelist[index], type)
    } else {
      seData.value = row
      ActualValueFlag.value = true
    }
  } else {
    row.attributelist[index].selectActualValue = null
    if (row.attributelist[index].count) {
      row.attributelist[index].count += 1
    } else {
      row.attributelist[index].count = 0
      row.attributelist[index].count += 1
    }
    emit('addrow', row.attributelist[index], type)
  }
}

// 分割线
const getXY = (event) => {
  top.value = event.clientY - 130 + 'px'
  left.value = event.clientX + 'px'
}

watch(
  () => formulaStore().FormList,
  () => {
    leftTableData.value = formulaStore().FormList
    leftTableData.value.map((item) => {
      if (item.originMaterialSpuCode) {
        item.attributelist.map((item2) => {
          item2.originMaterialSpuCode = item.originMaterialSpuCode
        })
      }
    })
  },
  { immediate: true }
)

// handlePaginationCallBack()
const handleLeftSelectionChange = (selection) => {
  leftSelection.value = selection
}
const keyValue = 'formCode'

const selectParameter = (val) => {
  ActualValueFlag.value = false
  seData.value.attributelist[num.value].selectActualValue = val
  if (seData.value.attributelist[num.value].count) {
    seData.value.attributelist[num.value].count += 1
  } else {
    seData.value.attributelist[num.value].count = 0
    seData.value.attributelist[num.value].count += 1
  }

  emit('addrow', seData.value.attributelist[num.value], type)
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
const saveActualValue = (selection) => {
  hasArr.value.ActualValue = selection

  hasArr.value.attributelist.map((item) => {
    item.ActualValue = selection
  })
  emit('upActualValue', hasArr.value, type)
  AddDialogBoxDialogOpen.value = false
  formulaStore().setFormList(leftTableData.value)
}

const save = (selection) => {
  if (leftTableData.value.length) {
    leftTableData.value.map((item) => {
      selection = selection.filter((i) => i.formCode !== item.formCode)
    })

    leftTableData.value = [...leftTableData.value, ...selection]
  } else {
    leftTableData.value = selection
  }
  leftTableData.value.map((item) => {
    if (item.originMaterialSpuCode) {
      item.attributelist.map((item2) => {
        item2.originMaterialSpuCode = item.originMaterialSpuCode
      })
    }
  })
  formulaStore().setFormList(leftTableData.value)

  formFlag.value = false
}
const delList = () => {
  leftSelection.value.map((item) => {
    leftTableData.value = leftTableData.value.filter(
      (i) => i.formCode != item.formCode
    )
  })
  formulaStore().FormList = leftTableData.value
  emit('delexpression', leftSelection.value, type)
}
const del = (val) => {
  leftTableData.value = leftTableData.value.filter(
    (i) => i.formCode != val.formCode
  )
  formulaStore().FormList = leftTableData.value
  emit('delexpression', [val], type)
}
function different(arr1, arr2) {
  // 使用 filter 方法过滤出两个数组中的对象的 code 属性值不相同的对象
  const differentItems = arr1.filter((item1) => {
    return !arr2.some((item2) => item2.formCode === item1.formCode)
  })

  return differentItems
}

const particulars = (val) => {
  if (val.originMaterialSpuCode) {
    window.open(
      `/quotation/priceParameter/detailMaterial?row=${val.originMaterialSpuCode}&title=参数详情`
    )
  } else {
    window.open(
      `/quotation/formulaStrategy/form/detailsform?code=${val.formCode}`
    )
  }
}
const edit = (val) => {
  if (val.originMaterialSpuCode) {
    window.open(
      '/quotation/priceParameter/addMaterial?row=' + val.originMaterialSpuCode
    )
  } else {
    window.open('/quotation/formulaStrategy/form/editform?code=' + val.formCode)
  }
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
:deep(.cell) {
  overflow: visible;
}
.detail {
  cursor: pointer;
}
</style>
