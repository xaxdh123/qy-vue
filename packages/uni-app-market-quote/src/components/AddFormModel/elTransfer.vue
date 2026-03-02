<template>
  <div class="transfer">
    <div class="transfer-panel">
      <p class="transfer-panel-header">
        <span>{{ titleTexts && titleTexts[0] }}</span>
        <span />
        <!-- <span>{{ leftSelection.length }}/{{ leftTableData.length }}</span> -->
      </p>
      <div v-if="showQuery">
        <el-form :inline="true" :model="leftQueryCondition" class="query-form">
          <slot name="leftCondition" :scope="leftQueryCondition" />
          <el-form-item>
            <el-button type="primary" @click="onLeftQuerySubmit()">
              {{ queryTexts[0] }}
            </el-button>
          </el-form-item>
        </el-form>
      </div>
      <el-table
        ref="leftTable"
        size="small"
        :max-height="maxHeight"
        :height="minHeight"
        :data="leftTableData"
        :row-key="tableRowKey"
        :row-style="handleRowStyle"
        border
        stripe
        @row-click="handleLeftRowClick"
        @selection-change="handleLeftSelectionChange"
      >
        <el-table-column
          width="40px"
          type="selection"
          :selectable="handleSelectable"
        />
        <el-table-column
          v-for="col in leftColumns"
          :key="col.id"
          :prop="col.id"
          :label="col.label"
          :width="col.width"
        >
          <template #default="scope">
            <slot :scope="{ row: scope.row, col: col }">
              <div v-if="col.id == 'attributelist'">
                <el-tag
                  v-for="i in scope.row[col.id]"
                  :key="i.attrLimitDevelopValue"
                  style="margin-right: 6px; margin-bottom: 4px"
                >
                  {{ i.attrName }}
                </el-tag>
              </div>
              <!-- <el-link v-else-if="col.id == 'formName'" type="primary">
                {{
                  scope.row[col.id] !== null || undefined
                    ? scope.row[col.id]
                    : '关联表单'
                }}
              </el-link> -->
              <span v-else>{{ scope.row[col.id] }}</span>
            </slot>
          </template>
        </el-table-column>
      </el-table>
      <el-pagination
        v-if="showPagination"
        :current-page="pageIndex"
        :page-sizes="[10, 20, 50, 100]"
        :page-size="pageSize"
        :pager-count="5"
        :total="totalSize"
        layout="total, sizes, prev, pager, next"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      />
    </div>
    <div class="transfer-buttons">
      <el-button
        type="primary"
        :class="buttonClasses"
        :disabled="leftSelection.length === 0"
        @click="addToRight"
      >
        <span v-if="buttonTexts[0] !== undefined" class="button-text">{{
          buttonTexts[0]
        }}</span>
        <i class="el-icon-arrow-right" />
      </el-button>
      <el-button
        type="primary"
        :class="buttonClasses"
        :disabled="rightSelection.length === 0"
        @click="addToLeft"
      >
        <i class="el-icon-arrow-left" />
        <span v-if="buttonTexts[1] !== undefined" class="button-text">{{
          buttonTexts[1]
        }}</span>
      </el-button>
    </div>
    <div class="transfer-panel">
      <p class="transfer-panel-header">
        <span>{{ titleTexts && titleTexts[1] }}</span>
        <!-- <span>{{ rightSelection.length }}/{{ rightTableData.length }}</span> -->
        <span />
      </p>
      <div v-if="showQuery">
        <el-form :inline="true" :model="rightQueryCondition" class="query-form">
          <slot name="rightCondition" :scope="rightQueryCondition" />
          <el-form-item>
            <el-button type="primary" @click="onRightQuerySubmit()">
              {{ queryTexts[1] }}
            </el-button>
          </el-form-item>
        </el-form>
      </div>
      <el-table
        ref="rightTable"
        size="small"
        :max-height="maxHeight"
        :height="minHeight"
        :data="calcRightTableData"
        :row-key="tableRowKey"
        border
        stripe
        @row-click="handleRightRowClick"
        @selection-change="handleRightSelectionChange"
      >
        <el-table-column width="40px" type="selection" />
        <el-table-column
          v-for="col in rightColumns || leftColumns"
          :key="col.id"
          :prop="col.id"
          :label="col.label"
          :width="col.width"
        >
          <template #default="scope">
            <slot :scope="{ row: scope.row, col: col }">
              <div v-if="col.id == 'attributelist'">
                <el-tag
                  v-for="i in scope.row[col.id]"
                  :key="i.attrLimitDevelopValue"
                  style="margin-right: 6px; margin-bottom: 4px"
                >
                  {{ i.attrName }}
                </el-tag>
              </div>
              <span v-else>{{ scope.row[col.id] }}</span>
            </slot>
          </template>
        </el-table-column>
      </el-table>
      <el-pagination
        v-if="showPagination"
        :total="rightTableData.length"
        layout="total"
      />
    </div>
  </div>
  <addform-code-dialog
    v-if="formCodeAttDialogOpen"
    :open="formCodeAttDialogOpen"
    title="绑定表单"
    @close="formCodeAttDialogOpen = false"
    @add-attribute="attformcodefun"
  />
</template>

<script name="EltTransfer" setup>
import { nextTick, watch } from 'vue'
import { ElMessage } from 'element-plus'
import addformCodeDialog from './components/addformCodeDialog.vue'
import { selectrow, bottomTabledata } from './use-index'
const formCodeAttDialogOpen = ref(false)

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
  // 显示条件查询
  showQuery: {
    type: Boolean,
    default: false
  },
  // 显示分页
  showPagination: {
    type: Boolean,
    default: false
  },
  // 左侧分页回调
  paginationCallBack: {
    type: Function,
    default: function () {
      return new Promise((resolve, reject) => {
        try {
          resolve({ total: 0, data: null })
        } catch (error) {
          reject(error)
        }
      })
    }
  },
  // 标题文本
  titleTexts: {
    type: Array,
    default() {
      return ['待选项', '已选项']
    }
  },
  // 按钮文本
  buttonTexts: {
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
  // 左侧参数
  leftColumns: {
    type: Array,
    default() {
      return []
    }
  },
  // 右侧参数
  rightColumns: {
    type: Array,
    default() {
      return undefined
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
  leftTableData: {
    type: Array,
    default() {
      return undefined
    }
  },
  // 表格行数据的Key
  tableRowKey: {
    type: Function,
    default(row) {
      return row.formAttributeCode
    }
  }
})
const emits = defineEmits([
  'update:tableData',
  'changge',
  'update-left',
  'update:left-table-data'
])
// const leftTableData = ref([])
const rightTableData = ref([])
const pageIndex = ref(1)
const pageSize = ref(20)
const totalSize = ref(1)
const leftSelection = ref([])
const rightSelection = ref([])
const leftQueryCondition = ref({})
const rightQueryCondition = ref({})
const rightConditionTemp = ref(undefined)

const leftTable = ref()
const rightTable = ref()
const state = reactive({})

const attformcodefun = (data) => {
  const { attrCode } = data
  const { formCode, formName, attributelist } = data.row ? data.row : {}

  // let isfind = props.leftTableData.find(item => item.formAttributeCode === attrCode)

  // isfind = {
  //   ...isfind, formCode, formName, attributelist
  // }

  const arr = props.leftTableData.map((item) => {
    if (item.formAttributeCode === attrCode) {
      item = {
        ...item,
        formCode,
        formName,
        attributelist
      }
    }
    return item
  })

  emits('update:left-table-data', arr)
  formCodeAttDialogOpen.value = false
  selectable()
}
const hasButtonTexts = computed(() => {
  return props.buttonTexts.length === 2
})
const buttonClasses = computed(() => {
  return ['transfer-button', { 'is-with-texts': hasButtonTexts }]
})
const disabledLeftButton = computed(() => {
  return !leftSelection.value.some(
    (leftRow) =>
      !rightTableData.value.some((rightRow) =>
        checkObjectIsEqual(leftRow, rightRow)
      )
  )
})
const calcRightTableData = ref([])
// const calcRightTableData = computed(() => {

//   return [...rightTableData.value]
// })

// const openForCodeDialogFun = (row) => {
//   formCodeAttDialogOpen.value = true
//   selectrow.value = row.formAttributeCode
// }
const handlePaginationCallBack = async () => {
  if (props.showPagination || props.paginationCallBack) {
    const condition = {
      pageIndex: pageIndex.value,
      pageSize: pageSize.value,
      ...leftQueryCondition.value
    }
    const res = await props.paginationCallBack()
  }
}

// handlePaginationCallBack()
const handleLeftSelectionChange = (selection) => {
  leftSelection.value = selection
}
const handleRightSelectionChange = (selection) => {
  rightSelection.value = selection
}
const handleLeftRowClick = () => {
  if (
    rightTableData.value.some((rightRow) => checkObjectIsEqual(rightRow, row))
  ) {
    props.leftTableData.toggleRowSelection(row)
  }
}
const handleRightRowClick = (row) => {
  rightTable.value.toggleRowSelection(row)
}
const handleSizeChange = (val) => {
  pageSize.value = val
  handlePaginationCallBack()
}
const handleCurrentChange = (val) => {
  pageIndex.value = val
  handlePaginationCallBack()
}
const handleRowStyle = ({ row }) => {
  // if (rightTableData.value.some(rightRow => checkObjectIsEqual(rightRow, row))) {
  //   return {
  //     color: 'blue'
  //   }
  // }
  // return {}
}
const handleSelectable = (row) => {
  // return !rightTableData.value.some(rightRow => checkObjectIsEqual(rightRow, row))
  let flag = !rightTableData.value.find(
    (item) => item.formAttributeCode === row.formAttributeCode
  )
  if (row.formCode != null && flag) {
    return true
  } else {
    return false
  }
}
const selectable = (row) => {
  if (row.formCode) {
    return true
  } else {
    return true
  }
}
const addToRight = () => {
  let row = leftTable.value.getSelectionRows()
  const diff = leftSelection.value.filter((val) => {
    return rightTableData.value.indexOf(val) === -1
  })
  const flag = diff.filter((item) => item.formCode)

  // if (flag.length === 0) {
  //   ElMessage.info('选中的数据内需要关联表单')
  //   return
  // }

  rightTableData.value = row
  // rightTableData.value.push(...diff)
  emits('update:tableData', rightTableData.value)

  calcRightTableData.value = rightTableData.value
  // emit('input', rightTableData.value)
}
const addToLeft = () => {
  rightSelection.value.forEach((item) => {
    const index = rightTableData.value.findIndex((rightRow) =>
      checkObjectIsEqual(rightRow, item)
    )
    if (index !== -1) {
      rightTableData.value.splice(index, 1)
      const leftRow = props.leftTableData.find((leftRow) =>
        checkObjectIsEqual(leftRow, item)
      )
      // if (leftRow) {
      //   props.leftTableData?.toggleRowSelection(leftRow, false)
      // }
    }
  })
  rightSelection.value = []
  rightTable.value.clearSelection()
  emits('update:tableData', rightTableData.value)
  // this.$emit('input', this.rightTableData)
}
const onLeftQuerySubmit = () => {
  handlePaginationCallBack()
}
const onRightQuerySubmitt = () => {
  rightConditionTemp.value = JSON.parse(
    JSON.stringify(this.rightQueryCondition)
  )
}
const checkObjectIsEqual = (rowObj1, rowObj2) => {
  return props.tableRowKey(rowObj1) === props.tableRowKey(rowObj2)
}
const clear = () => {
  rightTableData.value = []
  // this.$refs.leftTable.clearSelection()
  leftTable.value.clearSelection()
  for (const key in leftQueryCondition.value) {
    // leftQueryCondition[key] = undefined
    leftQueryCondition.value = {
      [key]: undefined
    }
  }
  for (const key in this.rightQueryCondition) {
    // rightQueryCondition[key] = undefined
    rightQueryCondition.value = {
      [key]: undefined
    }
  }
  pageIndex.value = 1
  handlePaginationCallBack()
}

watch(
  () => props.leftTableData,
  (newval) => {
    newval.forEach((item) => {
      const newCodeArr = bottomTabledata.value.map((i) => i.formAttributeCode)
      if (newCodeArr.includes(item.formAttributeCode)) {
        leftSelection.value.push(item)
      }
    })
    nextTick(() => {
      leftSelection.value.forEach((item) => {
        leftTable.value.toggleRowSelection(item)
      })
    })
  }
)

watch(
  () => bottomTabledata.value,
  (newval) => {
    rightTableData.value = newval
    calcRightTableData.value = newval
  }
)

const init = () => {
  nextTick(() => {
    if (bottomTabledata.value.length) {
      calcRightTableData.value = bottomTabledata.value
      rightTableData.value = bottomTabledata.value
    }
  })
}
init()
// export default {
//   name: 'EltTransfer',
//   props: {

//   },
//   data () {
//     return {
//       leftTableData: [],
//       rightTableData: this.tableData || [],
//       pageIndex: 1,
//       pageSize: 20,
//       totalSize: 0,
//       leftSelection: [],
//       rightSelection: [],
//       leftQueryCondition: {},
//       rightQueryCondition: {},
//       rightConditionTemp: undefined
//     }
//   },
//   computed: {
//     hasButtonTexts () {
//       return this.buttonTexts.length === 2
//     },
//     buttonClasses () {
//       return ['transfer-button', { 'is-with-texts': this.hasButtonTexts }]
//     },
//     disabledLeftButton () {
//       return !this.leftSelection.some(leftRow => !this.rightTableData.some(rightRow => this.checkObjectIsEqual(leftRow, rightRow)))
//     },
//     calcRightTableData () {
//       if (this.showQuery && this.rightConditionTemp) {
//         const conditionKeys = Object.keys(this.rightConditionTemp)
//         return this.rightTableData.filter(data => {
//           return conditionKeys.some(key => {
//             const rowCellData = data[key]
//             const condVal = this.rightConditionTemp[key].trim()
//             if (rowCellData) {
//               return String(rowCellData).indexOf(condVal) > -1
//             }
//             return true
//           })
//         })
//       }
//       return this.rightTableData
//     }
//   },
//   created () {
//     this.handlePaginationCallBack()
//   },
//   methods: {
//     handleLeftSelectionChange (selection) {
//       this.leftSelection = selection
//     },
//     handleRightSelectionChange (selection) {
//       this.rightSelection = selection
//     },
//     handleLeftRowClick (row) {
//       if (!this.rightTableData.some(rightRow => this.checkObjectIsEqual(rightRow, row))) {
//         this.$refs.leftTable.toggleRowSelection(row)
//       }
//     },
//     handleRightRowClick (row) {
//       this.$refs.rightTable.toggleRowSelection(row)
//     },
//     handleSizeChange (val) {
//       this.pageSize = val
//       this.handlePaginationCallBack()
//     },
//     handleCurrentChange (val) {
//       this.pageIndex = val
//       this.handlePaginationCallBack()
//     },
//     handlePaginationCallBack () {
//       if (this.showPagination || this.paginationCallBack) {
//         const condition = {
//           pageIndex: this.pageIndex,
//           pageSize: this.pageSize,
//           ...this.leftQueryCondition
//         }
//         this.paginationCallBack.call(null, condition).then(result => {
//
//           if (result && Array.isArray(result.data)) {
//             this.leftTableData = result.data
//             this.totalSize = result.total
//           }

//           this.$nextTick(() => {
//             this.leftTableData.forEach(leftRow => {
//               const isHave = this.rightTableData.some(rightRow => this.checkObjectIsEqual(rightRow, leftRow))
//               this.$refs.leftTable.toggleRowSelection(leftRow, isHave)
//             })
//           })
//         })
//       }
//     },
//     handleRowStyle ({ row }) {
//       if (this.rightTableData.some(rightRow => this.checkObjectIsEqual(rightRow, row))) {
//         return {
//           color: 'blue'
//         }
//       }
//       return {}
//     },
//     handleSelectable (row) {
//       return !this.rightTableData.some(rightRow => this.checkObjectIsEqual(rightRow, row))
//     },
//     addToRight () {
//       for (const item of this.leftSelection) {
//         const isHave = this.rightTableData.some(rightRow => this.checkObjectIsEqual(rightRow, item))
//         if (!isHave) {
//           this.rightTableData.push(item)
//         }
//       }
//       this.$emit('input', this.rightTableData)
//     },
//     addToLeft () {
//       this.rightSelection.forEach(item => {
//         const index = this.rightTableData.findIndex(rightRow => this.checkObjectIsEqual(rightRow, item))
//         if (index !== -1) {
//           this.rightTableData.splice(index, 1)
//           const leftRow = this.leftTableData.find(leftRow => this.checkObjectIsEqual(leftRow, item))
//           if (leftRow) {
//             this.$refs.leftTable.toggleRowSelection(leftRow, false)
//           }
//         }
//       })
//       this.$emit('input', this.rightTableData)
//     },
//     onLeftQuerySubmit () {
//
//
//       this.handlePaginationCallBack()
//     },
//     onRightQuerySubmit () {
//
//
//       this.rightConditionTemp = JSON.parse(JSON.stringify(this.rightQueryCondition))
//     },
//     checkObjectIsEqual (rowObj1, rowObj2) {
//       return this.tableRowKey(rowObj1) === this.tableRowKey(rowObj2)
//     },
//     clear () {
//       this.rightTableData = []
//       this.$refs.leftTable.clearSelection()
//       for (const key in this.leftQueryCondition) {
//         this.leftQueryCondition[key] = undefined
//       }
//       for (const key in this.rightQueryCondition) {
//         this.rightQueryCondition[key] = undefined
//       }
//       this.pageIndex = 1
//       this.handlePaginationCallBack()
//     }
//   }
// }
</script>

<style scoped>
.transfer {
  font-size: 14px;
  display: flex;
  justify-content: center;
  align-items: center;
}
.el-icon-arrow-right,
.el-icon-arrow-left {
  font-size: 40px;
  cursor: pointer;
}
.transfer-panel {
  border: 1px solid #ebeef5;
  border-radius: 4px;
  overflow: hidden;
  background: #fff;
  display: inline-block;
  width: calc((100% - 100px) / 2);
  max-height: 100%;
  box-sizing: border-box;
  position: relative;
}
.transfer-panel .transfer-panel-header {
  height: 40px;
  line-height: 40px;
  background: #f5f7fa;
  margin: 0;
  padding-left: 15px;
  border-bottom: 1px solid #ebeef5;
  -webkit-box-sizing: border-box;
  box-sizing: border-box;
  color: #000;
}
.transfer-panel-header span:last-child {
  position: absolute;
  right: 15px;
}
.transfer-buttons {
  display: inline-block;
  vertical-align: middle;
  width: 100px;
}
.transfer-button {
  display: block;
  margin: 0 auto;
  padding: 10px;
  border-radius: 4px;
  color: #fff;
  background-color: #409eff;
  font-size: 0;
}
.transfer-button .button-text {
  margin-left: 2px;
  margin-right: 5px;
}
.transfer-button.is-with-texts {
  border-radius: 4px;
}
.transfer-button.is-disabled,
.transfer-button.is-disabled:hover {
  border: 1px solid #dcdfe6;
  background-color: #f5f7fa;
  color: #c0c4cc;
}
.transfer-button:first-child {
  margin-bottom: 10px;
}
.transfer-button:nth-child(2) {
  margin: 0 auto;
}
.transfer-button i,
.transfer-button span {
  font-size: 14px;
}
.query-form {
  margin: 5px;
}
</style>

<style>
.query-form .el-form-item {
  margin-bottom: 0;
}
</style>
