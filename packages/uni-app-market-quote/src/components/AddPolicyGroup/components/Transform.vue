<template>
  <el-dialog
    @close="close"
    v-model="replaceFlag"
    title="替换"
    width="60%"
    append-to-body="true"
    @open="open"
    close-on-press-escape
  >
    <div class="selected-attrs">
      <span>选择替换公式</span>
      <div v-if="selection.length" class="tag-wrapper">
        <draggable
          v-model="selection"
          item-key="formulaCode"
          class="cursor-move"
          @start="drag = true"
          @end="drag = false"
        >
          <template #item="{ element }">
            <el-tag
              closable
              style="margin-right: 6px"
              @close="handleCloseTag(element)"
            >
              {{ element.formulaName }}
            </el-tag>
          </template>
        </draggable>
      </div>
      <div class="tag-wrapper" v-else>无</div>
    </div>
    <el-row
      ><el-col :span="8"
        >分类：
        <el-select
          v-model="listForm.category"
          class="m-2"
          placeholder="请选择分类"
          size="default"
          @change="getFormList"
        >
          <el-option
            v-for="item in formCateList"
            :key="item.formCateCode"
            :label="item.cateName"
            :value="item.formCateCode"
          /> </el-select></el-col
      ><el-col :span="12"
        >搜索：<el-input
          v-model="listForm.conditions"
          placeholder="编码/名称"
          @keydown.enter="getFormList"
        /><el-button type="primary" @click="getFormList"
          >查询</el-button
        ></el-col
      ><el-col :span="4"
        ><el-button type="primary" @click="addForm">新建公式</el-button></el-col
      ></el-row
    >

    <el-table
      ref="formMultipleTableRef"
      :data="form.tableData"
      style="width: 100%; margin-top: 20px"
      @selection-change="handleSelectionChange"
      :header-cell-class-name="delCheckBox"
      @select="list"
    >
      <el-table-column type="selection" width="55" />
      <el-table-column label="编码" width="220" property="formulaCode" />

      <el-table-column property="formulaName" label="名称" width="220" />

      <el-table-column property="formulaDescription" label="说明" width="320" />
      <el-table-column property="address" label="操作">
        <template #default="{ row }">
          <span @click="copy(row)" class="btn">复制</span
          ><span @click="edit(row)" class="btn">编辑</span></template
        >
      </el-table-column>
    </el-table>
    <pagination
      v-show="form.total > 0"
      v-model:page="listForm.page"
      v-model:limit="listForm.pageSize"
      :total="form.total"
      @pagination="getFormList"
    />
    <el-row justify="end" style="margin-top: 30px">
      <el-button type="primary" @click="save">确定</el-button>
      <el-button type="primary" @click="close">取消</el-button>
    </el-row>
  </el-dialog>
</template>
<script setup>
import { ref, reactive, defineProps, defineEmits, watch, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import FormulaTogetherAPI from '@/api/__generated__/FormulaTogether'
import PriceFormCategoryAPI from '@/api/__generated__/PriceFormCategory'
import AbstractStrategyAPI from '@/api/__generated__/AbstractStrategy'
import TechnologyAPI from '@/api/__generated__/Technology'
import customInterval from '@/store/modules/customInterval'
import PriceVariableCategoryAPI from '@/api/__generated__/PriceVariableCategory'
import FormulaCombinationCategoryAPI from '@/api/__generated__/FormulaCombinationCategory'

import craft from '@/api/system/craft'
import draggable from 'vuedraggable'
const props = defineProps({
  replaceFlag: {
    type: Boolean,
    default: false
  },
  typeData: {
    type: Object,
    default: {}
  },
  code: {
    type: String,
    default: ''
  }
})
const { variableCategoryList } = PriceVariableCategoryAPI
const { getVariable, getCombinationPage } = FormulaTogetherAPI
const { upStrategyTemp } = AbstractStrategyAPI
const { getCombinationCategoryList } = FormulaCombinationCategoryAPI
const emit = defineEmits()
const router = useRouter()
const form = reactive({
  tableData: [],
  total: 0
})
const listForm = reactive({
  page: 1,
  pageSize: 10,
  conditions: '',
  code: '',
  category: '',
  type: '',
  required: '',
  togetherType: '',
  orgCode: ''
})

const formCateList = ref([])
const formCate = ref('')
const input = ref('')
const selection = ref([])
const formMultipleTableRef = ref()
const getFormList = async () => {
  const { data } = await getCombinationPage(listForm)
  form.tableData = data.records
  if (selection.value.length) {
    form.tableData.map((item) => {
      if (item.formulaCode == selection.value[0].formulaCode) {
        nextTick(() => {
          formMultipleTableRef.value.toggleRowSelection(item, true)
        })
      }
    })
  }
  form.total = data.total
}

const getFormCtaeList = async () => {
  const { data } = await getCombinationCategoryList()
  formCateList.value = data
  let obj = {
    cateName: '未分类',
    cateCode: ''
  }
  formCateList.value.unshift(obj)
}
const open = () => {
  if (props.typeData.tempFormulaTogetherVO) {
    selection.value[0] = props.typeData.tempFormulaTogetherVO
  }

  getFormList()
  getFormCtaeList()
}

const list = (val, row) => {
  if (val.length > 1) {
    formMultipleTableRef.value.toggleRowSelection(val[0], false)
  } else {
  }
}
const addForm = () => {
  router.push({ path: '/formulaStrategy/formula/addformula' })
}

const edit = (row) => {
  router.push({
    path: '/formulaStrategy/formula/Editformula',
    query: { id: row.formulaCode, title: '编辑公式' }
  })
}

const handleSelectionChange = (val) => {
  if (val.length > 1) {
    val.splice(0, 1)
  }
  selection.value = val
}
const delCheckBox = ({ columnIndex }) => {
  if (columnIndex === 0) {
    return 'checkbox'
  }
}
const save = async () => {
  emit('saveReplace', selection.value[0])
  emit('closeForm')
}

const handleCloseTag = (element) => {
  selection.value = []
  formMultipleTableRef.value.clearSelection()
}
const close = () => {
  selection.value = []
  formMultipleTableRef.value.clearSelection()
  emit('closeForm')
}
</script>
<style scoped lang="scss">
.el-input {
  width: 200px;
  margin-right: 10px;
}
.el-select {
  margin: 0;
}
.btn {
  margin-right: 5px;
  cursor: pointer;
}
.del {
  background-color: red;
  color: #fff;
  cursor: pointer;
}
:deep(.checkbox) {
  .el-checkbox {
    display: none;
  }
}
.tag-wrapper {
  display: inline-block;
  margin-bottom: 20px;
}
</style>
