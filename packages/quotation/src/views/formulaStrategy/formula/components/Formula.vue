<template>
  <div class="table-controls m-2 ml-0">
    <el-row justify="end" style="margin-bottom: 10px">
      <el-button type="primary" @click="addFlag = true">新增</el-button>
      <el-button type="danger" @click="delList">批量删除</el-button></el-row
    >
    <el-table
      ref="rightTable"
      height="350px"
      :data="leftTableData"
      border
      stripe
      @selection-change="handleLeftSelectionChange"
    >
      <el-table-column type="selection" fixed="left" width="40" />
      <el-table-column align="center" label="编码" show-overflow-tooltip
        ><template #default="{ row }">
          <span
            class="text-blue-600 underline detail"
            v-hasPermi="['quotation:formula:detail']"
            @click="particulars(row)"
          >
            {{ row.formulaCode }}
          </span></template
        ></el-table-column
      >
      <el-table-column
        prop="formulaName"
        label="名称"
        show-overflow-tooltip
        align="center"
      >
        <template #default="{ row }">
          <div class="w-full flex-wrap mt-2">
            <el-badge :value="row.count" class="item" :hidden="row.count <= 0">
              <el-tag
                class="ml-2 m-1 cursor-pointer"
                @click="addBottom(row)"
                color="#00B271"
                style="color: #fff"
              >
                {{ row.formulaName }}
              </el-tag>
            </el-badge>
          </div>
        </template></el-table-column
      >
      <el-table-column prop="formulaDescription" label="说明" align="center">
      </el-table-column>
      <el-table-column label="操作" align="center">
        <template #default="{ row }">
          <span class="btn" @click="editFormula(row)">编辑</span>
          <span class="del" @click="del(row)">删除</span>
        </template>
      </el-table-column>
    </el-table>
  </div>

  <Dialog
    v-if="addFlag"
    :open="addFlag"
    :category="FormulaCombinationCategoryAPI.getCombinationCategoryList"
    :categoryFormatter="['cateName', 'cateCode']"
    :query="FormulaTogetherAPI.getCombinationPage"
    :tagName="'formulaName'"
    :mainKey="'formulaCode'"
    :selection="'multi'"
    :title="'选择公式入参'"
    @close="addFlag = false"
    @submit="save"
    :selected="[]"
    :append="true"
    :select="selectAdd"
  >
    <template v-slot:cols>
      <el-table-column prop="formulaCode" label="编码" />
      <el-table-column prop="formulaName" label="名称" show-overflow-tooltip />

      <el-table-column prop="formulaDescription" label="说明" />
      <el-table-column label="操作"
        ><template #default="{ row }"
          ><span
            @click="editFormula(row)"
            class="btn"
            v-hasPermi="['quotation:formula:edit']"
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
        titel="新增公式"
        :append-to-body="true"
        draggable
        top="10px"
        z-index="2000"
      >
        <div v-hasPermi="['quotation:formula:append']">
          <Addformula
            v-if="state.dialogOpen"
            @close="
              (val) => {
                state.dialogOpen = false
                getData()
                selectAdd = val
              }
            "
          ></Addformula></div
      ></el-dialog>
    </template>
  </Dialog>
</template>

<script name="Calculation" setup>
import formulaStore from '@/store/modules/formula'

import Addformula from '@/components/AddFormula/addformula.vue'

import { FormulaTogetherAPI, FormModeCategoryAPI } from '@/api/system'

import FormulaCombinationCategoryAPI from '@/api/__generated__/FormulaCombinationCategory'
import { defineEmits, onActivated } from 'vue'
import { useRoute } from 'vue-router'

import Dialog from '@qiyin/components/Dialog'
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
      return row.formulaCode
    }
  },
  // 按钮文本
  buttonTexts: {
    type: Array,
    default() {
      return ['添加', '删除']
    }
  },
  formulaCode: {
    type: String,
    default: ''
  }
})
const type = 'GC_FP_FORMULA'
const emit = defineEmits(['addrow', 'delexpression'])
const route = useRoute()
const addFlag = ref(false)
const addBottom = (row) => {
  if (row.count) {
    row.count += 1
  } else {
    row.count = 0
    row.count += 1
  }

  emit('addrow', row, type)
}
const selectAdd = ref()
const leftSelection = ref([])
const leftTableData = ref([])
const leftTable = ref()
const rightTable = ref()

watch(
  () => formulaStore().FormulaList,
  () => {
    leftTableData.value = formulaStore().FormulaList
  },
  { immediate: true }
)

const handleLeftSelectionChange = (selection) => {
  leftSelection.value = selection
}
const keyValue = 'formulaCode'

const save = ({ selection }) => {
  if (route.name == 'Editformula') {
    selection.map((item, index) => {
      if (item.formulaCode == route.query.code) {
        ElMessage.error('请不要将公式本身作为自己的入参')
        selection.splice(index, 1)
      }
    })
  }
  if (leftTableData.value.length) {
    leftTableData.value.map((item) => {
      selection = selection.filter((i) => i.formulaCode !== item.formulaCode)
    })

    leftTableData.value = [...leftTableData.value, ...selection]
  } else {
    leftTableData.value = selection
  }

  formulaStore().setFormulaList(leftTableData.value)
  addFlag.value = false
}
const delList = () => {
  leftSelection.value.map((item) => {
    leftTableData.value = leftTableData.value.filter(
      (i) => i.formulaCode != item.formulaCode
    )
  })
  formulaStore().FormulaList = leftTableData.value
  emit('delexpression', leftSelection.value, type)
}
const del = (val) => {
  leftTableData.value = leftTableData.value.filter(
    (i) => i.formulaCode != val.formulaCode
  )
  formulaStore().FormulaList = leftTableData.value
  emit('delexpression', [val], type)
}

const editFormula = (val) => {
  window.open(
    `/quotation/formulaStrategy/formula/Editformula?code=${val.formulaCode}&title=编辑公式`
  )
}
const particulars = (val) => {
  window.open(
    `/quotation/formulaStrategy/formula/detailsformula?code=${val.formulaCode}&title=公式详情`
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
