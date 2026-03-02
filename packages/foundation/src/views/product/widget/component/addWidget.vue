<template>
  <el-dialog
    :model-value="props.open"
    width="1300px"
    title="添加部件"
    destroy-on-close
    draggable
    @opened="init"
    @closed="handleClosed"
  >
    <div>
      <div class="selected-attrs">
        <span>已选部件</span>
        <div v-if="selection.length" class="tag-wrapper">
          <el-tag
            v-for="value in selection"
            :key="value.attrCode"
            closable
            @close="handleCloseTag(value)"
          >
            {{ value.finishedProductName }}
          </el-tag>
        </div>
        <div v-else>无</div>
      </div>
      <div class="controls">
        <el-form inline>
          <el-form-item label="分类">
            <el-select
              v-model="queryForm.category"
              style="width: 200px"
              @change="handleConditionChange"
            >
              <el-option
                v-for="cate in categories"
                :key="cate.cateProductCode"
                :label="cate.cateName"
                :value="cate.cateProductCode"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="类型">
            <el-select v-model="queryForm.type" @change="handleConditionChange">
              <el-option
                v-for="item in config"
                :key="item.globalKey"
                :label="item.globalValue"
                :value="item.globalKey"
              />
            </el-select>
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

          <el-form-item style="float: right">
            <el-button type="primary" @click="addWidget = true">
              新增部件
            </el-button>
          </el-form-item>
        </el-form>
      </div>
      <div>
        <el-table
          ref="tableRef"
          v-loading="loading"
          row-key="attrCode"
          :data="tableData"
          border
          height="350"
          style="width: 100%"
          @selection-change="handleSelect"
        >
          <el-table-column type="selection" reserve-selection width="35" />
          <el-table-column
            prop="finishedProductCode"
            label="编码"
            show-overflow-tooltip
          />
          <el-table-column
            prop="finishedProductName"
            label="名称"
            show-overflow-tooltip
          />
          <el-table-column
            prop="productTypeCode"
            label="类型"
            show-overflow-tooltip
            width="60"
          >
            <template #default="{ row }">
              <div>
                {{ row.productTypeCode === 'GC-FP-TY-FULL' ? '成品' : '部件' }}
              </div>
            </template>
          </el-table-column>
          <el-table-column
            prop="proprietaryAttrList"
            label="专有属性"
            show-overflow-tooltip
          >
            <template #default="{ row }">
              <div>
                <el-tag
                  v-for="tag in row.proprietaryAttrList"
                  :key="tag.productAttrCode"
                  size="small"
                  class="ml-1"
                >
                  {{ tag.productAttrName }}
                </el-tag>
              </div>
            </template>
          </el-table-column>
          <el-table-column
            prop="materialAttrList"
            label="材质属性"
            show-overflow-tooltip
          >
            <template #default="{ row }">
              <div>
                <el-tag
                  v-for="tag in row.materialAttrList"
                  :key="tag.productAttrCode"
                  size="small"
                  class="ml-1"
                >
                  {{ tag.productAttrName }}
                </el-tag>
              </div>
            </template>
          </el-table-column>
          <el-table-column
            prop="craftAttrRelList"
            label="工艺属性"
            show-overflow-tooltip
          >
            <template #default="{ row }">
              <div>
                <el-tag
                  v-for="tag in row.craftAttrRelList"
                  :key="tag.productAttrCode"
                  size="small"
                  class="ml-1"
                >
                  {{ tag.productAttrName }}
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
            @pagination="getWidgets"
          />
        </div>

        <div style="text-align: center">
          <el-button
            type="primary"
            style="width: 250px; margin-top: 10px"
            @click="handleAddWidget"
          >
            确定
          </el-button>
        </div>
      </div>
    </div>
  </el-dialog>
</template>

<script setup>
import { ProductAPI, GlobalAPI } from '@/api/system'

const props = defineProps({
  open: {
    type: Boolean,
    default: true
  }
})
const selection = ref([])
const categories = ref([])
const tableData = ref([])
const total = ref(0)
const tableRef = ref(null)
const config = ref([])
const loading = ref(true)
const addWidget = ref(false)
const queryForm = reactive({
  page: 1,
  pageSize: 10,
  conditions: '',
  category: [],
  code: '',
  type: ''
})

const emit = defineEmits(['close', 'add-widget'])

async function getCategories() {
  const res = await ProductAPI.getProductCategory()
  categories.value = [
    { cateName: '全部部件', cateProductCode: '' },
    ...res.data
  ]
  return categories.value
}

async function getAttrValue() {
  const { data: configRes } = await GlobalAPI.getConfig(7)
  config.value = [{ globalKey: '', globalValue: '全部类型' }, ...configRes]
  return config.value
}

async function getWidgets(pagination) {
  queryForm.page = pagination?.page || queryForm.page
  const body = {
    ...queryForm,
    type: 'GC-FP-TY-WIDGET'
  }
  const res = await ProductAPI.getProductPage(body)
  tableData.value = res.data.records
  total.value = res.data.total

  return res
}

async function handleConditionChange() {
  loading.value = true
  await getWidgets()
  loading.value = false
}

function getType(type) {
  return config.value.find((i) => i.globalKey === type)?.globalValue || ''
}

function handleSelect(selectedRows) {
  selection.value = selectedRows
}

function handleClosed() {
  emit('close')
}

function handleAddWidget() {
  emit('add-widget', selection.value)
}

function handleCloseTag(value) {
  selection.value = selection.value.filter(
    (i) => i.finishedProductCode !== value.finishedProductCode
  )
  const selectedRows = tableRef.value.getSelectionRows()
  const row = selectedRows.find(
    (i) => i.finishedProductCode === value.finishedProductCode
  )
  if (row) tableRef.value.toggleRowSelection(row, false)
}

async function init() {
  const [cates, configRes] = await Promise.all([
    getCategories(),
    getAttrValue()
  ])
  queryForm.code = cates[0].cateProductCode
  queryForm.type = configRes[0].globalKey
  await handleConditionChange()
}

// await Promise.all([getCategories, getAttrValue])
// await getCategories()
// getAttrValue()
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
