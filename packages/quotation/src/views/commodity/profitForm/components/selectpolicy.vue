<template>
  <qy-dialog
    title="选择策略组"
    :model-value="props.open"
    destroy-on-close
    draggable
    @opened="init"
    @confirm="submit"
    @cancel="handleClosed"
    width="1200px"
    align-center
    append-to-body
  >
    <div class="flex justify-between">
      <div class="w-[90%] selected-attrs">
        <span class="whitespace-nowrap">已选项</span>
        <div v-if="state.selection.length">
          <el-tooltip
            content="拖拽选择调整顺序"
            placement="right"
            effect="light"
          >
            <div>
              <draggable
                v-model="state.selection"
                item-key="attrCode"
                class="cursor-move"
                @start="state.drag = true"
                @end="state.drag = false"
              >
                <template #item="{ element }">
                  <el-tag
                    closable
                    class="mb-0.5"
                    style="margin-right: 6px"
                    @close="handleCloseTag(element)"
                  >
                    {{ element.strategyGroupName }}
                  </el-tag>
                </template>
              </draggable>
            </div>
          </el-tooltip>
        </div>
        <div v-else>
          <el-tag type="info"> 无 </el-tag>
        </div>
      </div>
    </div>
    <div class="mt-4">
      <el-form inline>
        <div class="flex justify-between">
          <div>
            <el-form-item label="分类">
              <el-tree-select
                v-model="queryForm.category"
                class="w-full"
                style="width: 200px"
                :data="state.categories"
                clearable
                placeholder="请选择分类"
                check-strictly
                :render-after-expand="false"
                @change="handleConditionChange"
              />
            </el-form-item>

            <el-form-item label="搜索">
              <el-input
                v-model="queryForm.conditions"
                clearable
                style="width: 200px"
                @keydown.enter.prevent="handleConditionChange"
              />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="handleConditionChange">
                查询
              </el-button>
            </el-form-item>
          </div>
          <div>
            <el-button
              type="primary"
              @click="state.dialogOpen = true"
              v-if="props.append"
            >
              新增
            </el-button>
            <slot name="bar" />
          </div>
        </div>
      </el-form>
      <div style="max-height: 605px">
        <div>
          <div>
            <el-table
              ref="tableRef"
              :data="state.tableData"
              v-loading="loading"
              @select="handleSelect"
              @select-all="handleSelectAll1"
              @row-click="pushRow"
              row-key="strategyGroupCode"
              border
              height="550px"
            >
              <el-table-column type="selection" reserve-selection width="35" />
              <el-table-column
                label="编码"
                align="center"
                property="strategyGroupCode"
              />
              <el-table-column
                property="strategyGroupName"
                label="名称"
                align="center"
              />
              <el-table-column
                property="strategyGroupDescription"
                label="策略类型"
                align="center"
                ><template #default="{ row }">
                  <div @click.stop="">
                    <el-checkbox
                      @change="changeBox($event, row)"
                      v-for="item in row.orgLimitVOList"
                      :label="item.strategyTypeName"
                      :value="item.strategyTypeCode"
                      v-model="item.flag"
                    />
                  </div> </template
              ></el-table-column>
              <el-table-column label="操作 " align="center">
                <template #default="{ row }"
                  ><span
                    @click.stop="edit(row)"
                    class="text-blue-600 cursor-pointer"
                    v-hasPermi="['quotation:policyGroup:edit']"
                    >编辑</span
                  ></template
                >
              </el-table-column>
            </el-table>
          </div>

          <div>
            <pagination
              class="!mb-0"
              v-show="state.total > 0"
              v-model:page="queryForm.page"
              v-model:limit="queryForm.pageSize"
              :total="state.total"
              @pagination="handleConditionChange"
            />
          </div>
        </div>
      </div>
    </div>
    <el-dialog v-model="state.pasteDataDialog" title="粘贴数据" z-index="2000">
      <div>
        <el-input type="textarea" v-model="state.pasteData" :rows="8">
        </el-input>
        <div class="mt-2 text-right">
          <el-button @click="state.pasteDataDialog = false">取消</el-button>
          <el-button type="primary" @click="setSelection(state.pasteData)"
            >确认</el-button
          >
        </div>
      </div>
    </el-dialog>
    <slot
      name="dialog"
      :state="state"
      :form="queryForm"
      :getData="handleConditionChange"
    />
  </qy-dialog>
</template>
<script setup lang="tsx">
import {
  useAttrs,
  withDefaults,
  reactive,
  ref,
  watch,
  nextTick,
  provide
} from 'vue'
import { isFunction } from '@qiyin/utils'
import { ElMessage, ElTable } from 'element-plus'
import to from 'await-to-js'
import { arrayToTree, addPropertyToTree, getValueByPath } from '@qiyin/utils'
import draggable from 'vuedraggable'

import qyDialog from '@qiyin/components/qyDialog'
import OrgAPI from '@/api/__generated__/Org'
import OrgCategoryAPI from '@/api/__generated__/OrgCategory'
import { usePaginationSelect } from '@qiyin/hooks'
const attrs = useAttrs()
const emit = defineEmits(['close', 'submit'])
defineExpose({
  handleConditionChange,
  getTableRef: () => tableRef,
  getTableData: () => state.tableData
})

interface PropsTypes {
  /**
   * 弹出是否打开
   */
  open?: boolean
  /**
   * 多选、单选、无选择
   */
  selctData?: Array
  defaultCodes?: Array
}

const props = withDefaults(defineProps<PropsTypes>(), {
  open: true,
  selctData: [],
  defaultCodes: []
})

const queryForm = reactive({
  category: [],
  code: '',
  conditions: '',
  page: 1,
  pageSize: 10,
  type: ''
})

const state = reactive({
  total: 0,
  tableData: [],
  open: false,
  selection: [],
  categories: [],
  types: [],
  tableRef: null,
  drag: false,
  dialogOpen: false,
  pasteData: '',
  pasteDataDialog: false
})
const tableRef = ref()
const loading = ref(false)
const expandList = ref(0)
const refs = ref([])

watch(
  () => state.pasteDataDialog,
  () => {
    state.pasteData = ''
  }
)
const { selection, defaultSelection, setDefaultSelect } = usePaginationSelect({
  service: OrgAPI.getOrg,
  defaultCodes: props.defaultCodes
})
async function init() {
  await setDefaultSelect()
  state.selection = defaultSelection

  props.selctData.map((item) => {
    state.selection.map((item2) => {
      if (item.strategyGroupCode === item2.strategyGroupCode) {
        item2.orgLimitVOList.map((item3) => {
          if (item.strategyTypeCode === item3.strategyTypeCode) {
            item3.flag = true
          }
        })
      }
    })
  })

  await getCategory()
  await handleConditionChange()
}

async function getData(pagination?) {
  const [currentSelectRow] = state.selection
  queryForm.page = pagination?.page || queryForm.page
  const category = getCategoryQueryParam(state.categories)
  const body = {
    ...queryForm,
    conditions: queryForm.conditions.trim(),
    category
  }
  let [err, res] = await to(OrgAPI.getOrgListProfit(body))
  if (err) return
  res.data.records.map((item) => {
    item.select = []
  })
  expandList.value = 0
  state.tableData = res.data.records
  state.total = res.data.total
  nextTick(() => {
    state.tableData.map((item, index) => {
      state.selection.map((item2) => {
        if (item.strategyGroupCode === item2.strategyGroupCode) {
          item.orgLimitVOList.map((item3) => {
            item2.orgLimitVOList.map((item4) => {
              if (item3.strategyTypeCode === item4.strategyTypeCode) {
                item3.flag = item4.flag
              }
            })
          })

          tableRef.value.toggleRowSelection(item, true)
        }
      })
    })

    // tableRef.value.setCurrentRow(currentSelectRow);
  })

  return res
}

async function getCategory() {
  const [err, res] = await to(OrgCategoryAPI.getCategoryList())
  if (err) return

  const tree = arrayToTree(res.data, 'strategyGroupCateCode')
  addPropertyToTree(tree, 'cateName', 'strategyGroupCateCode')
  state.categories = tree
}

async function handleConditionChange() {
  loading.value = true
  await getData()
  loading.value = false
}

function getCategoryQueryParam(categories) {
  const { category } = queryForm
  if (!category || !category.length) return []

  const searchCategory = (list) => {
    for (const item of list) {
      if (item.value === category) return item
      const res = searchCategory(item.children)
      if (res) return res
    }
  }
  const target = searchCategory(categories)
  const cates = []
  const getList = (item, cates) => {
    cates.push(item.value)
    for (const i of item.children) {
      getList(i, cates)
    }
  }
  getList(target, cates)
  return cates
}

function submit() {
  emit('submit', state)
}

function handleClosed() {
  emit('close')
}

function handleSelect(selectedRows: any, row) {
  let index = state.selection.findIndex(
    (i) => i.strategyGroupCode === row.strategyGroupCode
  )

  if (index < 0) {
    row.orgLimitVOList.map((i) => {
      i.flag = true
    })

    state.selection.push(row)
  } else {
    row.orgLimitVOList.map((i) => {
      i.flag = false
    })
    state.selection = state.selection.filter(
      (i) => i.strategyGroupCode != row.strategyGroupCode
    )
    row.select = []
  }

  // state.selection = selectedRows
}

const handleSelectAll1 = (selectedRows) => {
  if (selectedRows.length) {
    state.tableData.map((item) => {
      item.orgLimitVOList.map((i) => {
        i.flag = true
      })
      let index = state.selection.findIndex(
        (i) => i.strategyGroupCode === item.strategyGroupCode
      )
      if (index === -1) {
        state.selection.push(item)
      }
    })
  } else {
    state.tableData.map((item) => {
      item.orgLimitVOList.map((i) => {
        i.flag = false
      })
      state.selection = state.selection.filter(
        (i) => i.strategyGroupCode != item.strategyGroupCode
      )
    })
  }
}
function pushRow(row) {
  const indexTag = state.selection.findIndex(
    (val) => val.strategyGroupCode === row.strategyGroupCode
  )
  if (indexTag === -1) {
    state.selection.push(row)
    row.orgLimitVOList.map((i) => {
      i.flag = true
    })
  } else {
    state.selection = state.selection.filter(
      (i) => i.strategyGroupCode != row.strategyGroupCode
    )
    row.orgLimitVOList.map((i) => {
      i.flag = false
    })
  }
  tableRef.value.toggleRowSelection(row, indexTag === -1)
}
const changeBox = (flag, row) => {
  const indexTag = state.selection.findIndex(
    (val) => val.strategyGroupCode === row.strategyGroupCode
  )
  if (flag) {
    if (indexTag === -1) {
      state.selection.push(row)
      tableRef.value.toggleRowSelection(row, true)
    } else {
      state.selection[indexTag] = row
    }
  } else {
    let arr = row.orgLimitVOList.filter((i) => i.flag === true)
    if (arr.length === 0) {
      state.selection = state.selection.filter(
        (i) => i.strategyGroupCode != row.strategyGroupCode
      )
      tableRef.value.toggleRowSelection(row, false)
    } else {
      state.selection[indexTag] = row
    }
  }
}
function handleCloseTag(value: any) {
  state.selection = state.selection.filter((i) => i !== value)

  const selectedRows = tableRef.value.getSelectionRows()
  const row = selectedRows.find(
    (i) => i.strategyGroupCode === value.strategyGroupCode
  )
  if (row) tableRef.value.toggleRowSelection(row, false)
}
const handleSelectionChange = (val) => {
  state.tableData.map((item, index) => {
    if (item.strategyGroupCode == val.strategyGroupCode) {
      let indexTag = item.select.findIndex(
        (i) => i.strategyTypeCode === val.strategyTypeCode
      )
      if (indexTag != -1) {
        item.select.splice(indexTag, 1)

        refs.value[index].toggleRowSelection(val, false)
      } else {
        item.select.push(val)
        refs.value[index].toggleRowSelection(val, true)
      }
      if (item.select.length === 0) {
        state.selection = state.selection.filter(
          (i) => i.strategyGroupCode != item.strategyGroupCode
        )

        tableRef.value.toggleRowSelection(item, false)
      } else {
        let array = state.selection.filter(
          (i) => i.strategyGroupCode === item.strategyGroupCode
        )
        if (array.length === 0) {
          state.selection.push(item)
          tableRef.value.toggleRowSelection(item, true)
        }
      }
    }
  })
}
const edit = (val) => {
  window.open(
    `/quotation/formulaStrategy/policyGroup/editpolicyGroup?code=${val.strategyGroupCode}`
  )
}
</script>
<style lang="scss" scoped>
.selected-attrs {
  display: flex;
  span {
    font-weight: bold;
  }
  div {
    margin-left: 3px;
  }
}
.controls {
  margin-top: 24px;
}

:deep(.success-row) {
  --el-table-tr-bg-color: var(--el-fill-color-light) !important;
  cursor: not-allowed;
}
.pagination-wrapper {
  margin-bottom: 30px;
}
.tag-wrapper {
  > * {
    margin-right: 8px;
  }
}
</style>
