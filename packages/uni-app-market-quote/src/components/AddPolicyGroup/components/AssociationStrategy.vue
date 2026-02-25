<template>
  <el-dialog
    v-model="SelectiveFlag"
    title="工艺"
    @close="clsoe"
    close-on-press-escape
  >
    <el-row style="margin-bottom: 10px"
      >工艺:
      <div v-if="selection.length == 0">无</div>
      <el-tag @close="delSelection" closable="true" v-else>{{
        selection[0].effectCraftName
      }}</el-tag></el-row
    >
    <el-row style="margin-top: 20px; margin-bottom: 20px">
      <el-col :span="8">
        分类:<el-select
          v-model="cateName"
          @change="getCateData"
          placeholder="请选择分类"
        >
          <el-option
            v-for="item in categories"
            :key="item.cateCraftCode"
            :label="item.cateName"
            :value="item.cateName"
          /> </el-select
      ></el-col>

      <el-col :span="7"
        ><el-input v-model="select" placeholder="请输入编码/名称"
      /></el-col>
      <el-col :span="2"></el-col>
      <el-col :span="7"
        ><el-button type="primary" @click="search">查询</el-button></el-col
      >
    </el-row>
    <el-table
      ref="selectionMultipleTableRef"
      :data="craft.tableData"
      style="width: 100%"
      @selection-change="handleSelectionChange"
      :header-cell-class-name="classNa"
    >
      <el-table-column type="selection" width="55" />
      <el-table-column label="编码" property="effectCraftCode" width="120">
      </el-table-column>
      <el-table-column property="effectCraftName" label="名称" width="120" />
      <el-table-column property="address" label="操作" show-overflow-tooltip
        ><template #default="scope"></template
      ></el-table-column>
    </el-table>
    <pagination
      v-show="craft.total > 0"
      v-model:page="listForm.page"
      v-model:limit="listForm.pageSize"
      :total="craft.total"
      @pagination="init"
    />
    <el-row>
      <el-button type="primary" @click="save">确定</el-button>
      <el-button @click="clsoe">取消</el-button>
    </el-row>
  </el-dialog>
</template>
<script setup>
import { defineProps, defineEmits, ref, reactive } from 'vue'
import TechnologyAPI from '@/api/__generated__/Technology'
const { getCraftList, getCategory } = TechnologyAPI
const props = defineProps({
  SelectiveFlag: {
    type: Boolean,
    default: true
  }
})
const emit = defineEmits()
const categories = ref([])
const selectionMultipleTableRef = ref()
const clsoe = () => {
  emit('clsoSelective')
}
const listForm = reactive({
  page: 1,
  pageSize: 10,
  code: '',
  conditions: '',
  category: '',
  type: '',
  required: ''
})
const craft = reactive({
  tableData: [],
  total: 0
})
const select = ref('')
const selection = ref([])
const handleSelectionChange = (val) => {
  selectionMultipleTableRef.value.clearSelection()
  selectionMultipleTableRef.toggleRowSelection(val, true)
  selection.value = val
}
const cateName = ref('')
const classNa = ({ columnIndex }) => {
  if (columnIndex === 0) {
    return 'checkbox'
  }
}
const getSelectiveProcess = async () => {
  const { data } = await getCraftList(listForm)
  craft.tableData = data.records
}
getSelectiveProcess()
const getCateData = (val) => {
  categories.value.map((item) => {
    if (item.cateName == val) {
      listForm.category = item.cateCraftCode
    }
  })
  getSelectiveProcess()
}
const getCate = async () => {
  const { data } = await getCategory()
  categories.value = data
}
getCate()
const search = () => {
  listForm.conditions = select.value
  getSelectiveProcess()
}
const init = () => {
  getSelectiveProcess()
}
const delSelection = () => {
  selection.value = []
  selectionMultipleTableRef.value.clearSelection()
}
const save = () => {
  emit('saveSelectiveProcess', selection.value)
}
</script>
<style scoped lang="scss">
:deep(.checkbox) {
  .el-checkbox {
    display: none;
  }
}
</style>
