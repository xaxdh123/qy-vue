<template>
  <el-dialog
    v-model="props.putTogetherFlag"
    title="关联插拼组合"
    @closed="close"
    @opened="open"
    close-on-press-escape
    append-to-body
    draggable
    width="1200px"
    align-center
    z-index="2000"
  >
    <div style="display: flex; justify-content: space-between">
      <div class="selected-attrs">
        <span>设置插拼组合</span>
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
                {{ element.putTogetherName }}
              </el-tag>
            </template>
          </draggable>
        </div>
        <div class="tag-wrapper" v-else>无</div>
      </div>
      <div>
        <el-button type="primary" @click="add">新增</el-button>
        <el-button type="danger" @click="del" :disabled="selection.length == 0"
          >批量删除</el-button
        >
      </div>
    </div>

    <el-table
      ref="formMultipleTableRef"
      :data="form.tableData"
      style="width: 100%; margin-top: 20px"
      @selection-change="handleSelectionChange"
      @select="list"
      :border="true"
      @select-all="all"
      @row-click="select"
      height="400px"
    >
      <el-table-column type="selection" width="55" />

      <el-table-column
        property="putTogetherName"
        label="名称"
        align="center"
        show-overflow-tooltip
      />
      <el-table-column
        property="putTogetherDescription"
        label="说明"
        align="center"
        show-overflow-tooltip
      />

      <el-table-column label="操作" align="center">
        <template #default="{ row }"
          ><span @click.stop="openEdit(row)" class="btn">编辑</span
          ><span @click.stop="del(row)" class="del">删除</span></template
        >
      </el-table-column>
    </el-table>
    <pagination
      v-show="form.total > 0"
      v-model:page="listForm.page"
      v-model:limit="listForm.pageSize"
      :total="form.total"
      @pagination="changePage"
    />
    <el-row justify="end" style="margin-top: 30px">
      <el-button type="primary" @click="save">确定</el-button>
      <el-button type="primary" @click="close">取消</el-button>
    </el-row>
  </el-dialog>
  <EditPutTogether
    v-if="editPutTogetherFlag"
    :open="editPutTogetherFlag"
    :rowData="rowData"
    @closeEditPutTogether="closeEditPutTogether"
    :row="row"
    @saveEditPutTogether="saveEditPutTogether"
  ></EditPutTogether>
</template>
<script setup>
import { ref, reactive, defineProps, defineEmits, watch, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import PutTogetherFormulaAPI from '@/api/__generated__/PutTogetherFormula'
import EditPutTogether from './EditPutTogether.vue'
import draggable from 'vuedraggable'

import { ElMessage, ElMessageBox } from 'element-plus'
const props = defineProps({
  putTogetherFlag: {
    type: Boolean,
    default: false
  },
  row: {
    type: Object,
    default: {}
  }
})

const { putPage, delPutTogetherFormula } = PutTogetherFormulaAPI

const emit = defineEmits(['closePutTogether', 'savePutTogether'])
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
  category: [],
  type: '',
  required: '',
  togetherType: '',
  orgCode: '',
  isDel: true
})
const editPutTogetherFlag = ref(false)
const rowData = ref()
const formCateList = ref([])
const formCate = ref('')
const input = ref('')
const selection = ref([])
const formMultipleTableRef = ref()
const selectionRow = ref([])
const previousSelection = ref([])
const getFormList = async () => {
  previousSelection.value = []

  const { data } = await putPage(listForm)

  form.tableData = data.records
  form.total = data.total

  if (selection.value.length) {
    form.tableData.map((item) => {
      selection.value.map((item2) => {
        if (item.putTogetherId == item2.putTogetherId) {
          nextTick(() => {
            formMultipleTableRef.value.toggleRowSelection(item, true)
            previousSelection.value.push(item)
          })
        }
      })
    })
  }
}

const list = (row) => {
  if (previousSelection.value.length > row.length) {
    let arr = different(previousSelection.value, row)

    arr.map((item) => {
      handleCloseTag(item)
    })
  }
}
const all = (row) => {
  if (row.length == 0) {
    previousSelection.value.map((item) => {
      handleCloseTag(item)
    })
  }
}

const handleSelectionChange = (val) => {
  selection.value = [...selectionRow.value, ...val]
  selection.value = selection.value.filter((item, index, self) => {
    return (
      index === self.findIndex((i) => i.putTogetherId === item.putTogetherId)
    )
  })
}
const changePage = () => {
  selectionRow.value = selection.value

  getFormList()
}
const save = () => {
  emit('savePutTogether', selection.value)
  emit('closePutTogether')
}
const open = () => {
  if (props.row.putFormulaList.length) {
    selection.value = props.row.putFormulaList
  }
  getFormList()
}
const handleCloseTag = (element) => {
  selection.value = selection.value.filter(
    (i) => i.putTogetherId !== element.putTogetherId
  )
  selectionRow.value = selectionRow.value.filter(
    (i) => i.putTogetherId !== element.putTogetherId
  )
  const selectedRows = formMultipleTableRef.value.getSelectionRows()
  const row = selectedRows.find(
    (i) => i.putTogetherId === element.putTogetherId
  )
  if (row) formMultipleTableRef.value.toggleRowSelection(row, false)
}
const close = () => {
  selection.value = []
  formMultipleTableRef.value.clearSelection()
  emit('closePutTogether')
}

const openEdit = (val = {}) => {
  editPutTogetherFlag.value = true
  rowData.value = val
}
const add = () => {
  editPutTogetherFlag.value = true
}
const closeEditPutTogether = () => {
  editPutTogetherFlag.value = false
  rowData.value = {}
}
const select = (row) => {
  if (selection.value) {
    let arr = selection.value.filter(
      (i) => i.putTogetherId == row.putTogetherId
    )
    if (arr.length) {
      formMultipleTableRef.value.toggleRowSelection(row, false)
    } else {
      formMultipleTableRef.value.toggleRowSelection(row, true)
    }
  } else {
    formMultipleTableRef.value.toggleRowSelection(row, true)
  }
}
const saveEditPutTogether = async (val) => {
  editPutTogetherFlag.value = false
  rowData.value = {}
  await getFormList()
  if (val) {
    let arr = form.tableData.filter((i) => i.putTogetherId == val.putTogetherId)
    if (arr.length) {
      nextTick(() => {
        formMultipleTableRef.value.toggleRowSelection(arr[0], true)
      })
    } else {
      nextTick(() => {
        formMultipleTableRef.value.toggleRowSelection(val, true)
      })
    }
  }
}
const del = async (row) => {
  ElMessageBox({
    title: '删除插拼组合',
    message: '确认要删除该插拼组合吗？',
    type: 'warning',
    showCancelButton: true,
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    beforeClose: async (action, instance, done) => {
      if (action === 'confirm') {
        instance.confirmButtonLoading = true
        instance.confirmButtonText = '删除中...'
        // eslint-disable-next-line prefer-const
        let arr = []
        if (row.putTogetherId) {
          arr = [row.putTogetherId]
        } else {
          arr = selection.value.map((item) => item.putTogetherId)
        }

        const res = await delPutTogetherFormula(arr)
        if (res.code === 200) {
          instance.confirmButtonLoading = false
          ElMessage.success('删除成功')
          getFormList()
          done()
        } else {
          ElMessage.error(res.msg)
        }
      } else {
        done()
      }
    }
  })
}
function different(arr1, arr2) {
  // 使用 filter 方法过滤出两个数组中的对象的 code 属性值不相同的对象
  const differentItems = arr1.filter((item1) => {
    return !arr2.some((item2) => item2.putTogetherId === item1.putTogetherId)
  })

  return differentItems
}
</script>
<style lang="scss" scoped>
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
  color: #165dff;
}
.del {
  cursor: pointer;
  color: red;
}

.tag-wrapper {
  display: inline-block;
  margin-left: 20px;
  margin-bottom: 20px;
}
.selected-attrs {
  height: 44px;
  line-height: 44px;
}
</style>
