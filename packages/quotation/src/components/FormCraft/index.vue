<template>
  <el-dialog
    :model-value="props.open"
    width="1200px"
    title="来源表单-工艺"
    destroy-on-close
    draggable
    @opened="init"
    @closed="handleClosed"
    z-index="2000"
  >
    <div>
      <el-form-item style="float: right">
        <el-button type="primary" @click="addCraftDialog = true">
          新增工艺
        </el-button>
      </el-form-item>
      <div class="selected-attrs">
        <span>已选工艺</span>
        <div v-if="selection.length" class="tag-wrapper">
          <el-tag
            v-for="value in selection"
            :key="value.effectCraftCode"
            closable
            @close="handleCloseTag(value)"
          >
            {{ value.effectCraftName }}
          </el-tag>
        </div>
        <div v-else>无</div>
      </div>
      <div class="controls">
        <el-form inline>
          <el-form-item label="分类">
            <el-cascader
              v-model="queryForm.category"
              class="w-full"
              :options="categories"
              :props="{ checkStrictly: true }"
              placeholder="选择分类"
              clearable
              @change="handleConditionChange"
            />
            <!-- <el-select
              v-model="queryForm.category"
              style="width: 200px;"
              @change="handleConditionChange"
            >
              <el-option
                v-for="cate in categories"
                :key="cate.cateCraftCode"
                :label="cate.cateName"
                :value="cate.cateCraftCode"
              />
            </el-select> -->
          </el-form-item>
          <el-form-item label="搜索">
            <el-input
              v-model="queryForm.conditions"
              style="width: 200px"
              @keydown.enter="handleConditionChange"
            />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleConditionChange">
              查询
            </el-button>
          </el-form-item>
        </el-form>
      </div>
      <div>
        <el-table
          ref="tableRef"
          v-loading="loading"
          row-key="effectCraftCode"
          :data="tableData"
          border
          height="350"
          style="width: 100%"
          @selection-change="handleSelect"
        >
          <el-table-column type="selection" reserve-selection width="35" />
          <el-table-column
            prop="effectCraftCode"
            label="编码"
            width="120"
            show-overflow-tooltip
          />
          <el-table-column
            prop="effectCraftName"
            label="名称"
            width="180"
            show-overflow-tooltip
          />
          <el-table-column
            prop="attrValueType"
            label="互斥工艺列表"
            show-overflow-tooltip
          >
            <template #default="{ row }">
              <div class="tag-wrapper">
                <el-tag
                  v-for="craft in row.effectCraftMutexRels"
                  :key="craft.effectCraftCode"
                >
                  {{ craft.mutexCraftName }}
                </el-tag>
              </div>
            </template>
          </el-table-column>
        </el-table>
        <div class="pagination-wrapper">
          <pagination
            v-show="total > 0"
            v-model:page="queryForm.page"
            v-model:limit="queryForm.pageSize"
            :total="total"
            @pagination="crafts"
          />
        </div>

        <div class="text-center">
          <el-button
            type="primary"
            class="w-250Mt-10"
            @click="handleAddAttribute"
          >
            确定
          </el-button>
        </div>
      </div>
    </div>
  </el-dialog>
  <el-dialog
    v-model="addCraftDialog"
    width="1400px"
    draggable
    destroy-on-close
    top="20px"
    append-to-body
    z-index="2000"
  >
    <add-craft
      ref="addAttributeRef"
      show-submit
      :onlyattr-key-type="queryForm.type"
      @on-submit="
        () => {
          addCraftDialog = false
          crafts()
        }
      "
    />
  </el-dialog>
</template>

<script setup>
import { CraftAPI, GlobalAPI } from '@/api/system'
import addCraft from '@/views/craft/append'
import { arrayToTree, addPropertyToTree } from '@/utils/dataProcess'
import { ElMessage } from 'element-plus'

const props = defineProps({
  open: {
    type: Boolean,
    default: true
  },
  selectionTable: {
    type: Array,
    default: () => []
  },
  unique: {
    type: String,
    default: ''
  },
  list: {
    type: String,
    default: ''
  },
  defaultData: {
    type: String,
    default: ''
  }
})
const addCraftDialog = ref(false)
const selection = ref([])
const categories = ref([])
const setSelected = ref([])
const tableData = ref([])
const addAttributeRef = ref(false)
const total = ref(0)
const tableRef = ref(null)
const loading = ref(false)
const queryForm = reactive({
  page: 1,
  pageSize: 10,
  category: [],
  conditions: ''
})

const emit = defineEmits(['close', 'add-attribute'])

async function getCraftCategory() {
  const { data } = await CraftAPI.getCategory()
  return data
}

async function crafts(pagination) {
  queryForm.page = pagination?.page || queryForm.page
  const body = {
    ...queryForm,
    category:
      queryForm.category === null
        ? []
        : queryForm.category.length === 0
          ? []
          : [queryForm.category[queryForm.category.length - 1]]
  }
  const res = await CraftAPI.getCraftPage(body)
  tableData.value = res.data.records
  for (const item of selection.value) {
    if (
      setSelected.value
        .map((i) => i.effectCraftCode)
        .includes(item.effectCraftCode)
    )
      continue
    tableRef.value.toggleRowSelection(item, true)
    setSelected.value.push(item)
  }
  total.value = res.data.total

  return res
}

async function handleConditionChange() {
  loading.value = true
  await crafts()
  loading.value = false
}

function handleSelect(selectedRows) {
  selection.value = selectedRows
}

function handleCloseTag(value) {
  let flag = false
  // eslint-disable-next-line array-callback-return
  props.defaultData.split(',').map((value1) => {
    if (value.effectCraftCode === value1) flag = true
  })
  if (flag) {
    return ElMessage.error('默认值不能删除')
  }
  // if (value.effectCraftCode === props.defaultData) return ElMessage.error('默认值不能删除')
  selection.value = selection.value.filter(
    (i) => i.effectCraftCode !== value.effectCraftCode
  )
  const selectedRows = tableRef.value.getSelectionRows()
  const row = selectedRows.find(
    (i) => i.effectCraftCode === value.effectCraftCode
  )
  if (row) tableRef.value.toggleRowSelection(row, false)
}
function handleClosed() {
  emit('close')
}

function handleAddAttribute() {
  emit(
    'add-attribute',
    selection.value.map((item, index) => ({
      label: item.effectCraftName,
      value: item.effectCraftCode,
      sortNo: index + 1
    })),
    'formCraft',
    props.list,
    props.unique
  )
}

async function init() {
  const category = await getCraftCategory()

  const tree = arrayToTree(category, 'cateCraftCode')
  addPropertyToTree(tree, 'cateName', 'cateCraftCode')
  // categories.value = [{ cateCraftCode: '', cateName: '全部工艺' }, ...category]
  categories.value = tree
  const defaultDetails = await getSelectionAttrDetails()
  if (defaultDetails) selection.value.push(...defaultDetails)
  await handleConditionChange()
}
async function getSelectionAttrDetails() {
  if (props.selectionTable.length) {
    const selections = props.selectionTable.map((i) => {
      return new Promise((resolve) => {
        CraftAPI.craftDetails({
          code: i.value
        }).then((res) => resolve(res.data))
      })
    })

    const res = await Promise.all(selections)
    return res
  }
}
</script>

<style lang="scss" scoped>
.selected-attrs {
  display: flex;
  span {
    font-weight: bold;
  }
  div {
    margin-left: 10px;
  }
}
.controls {
  margin-top: 24px;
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
