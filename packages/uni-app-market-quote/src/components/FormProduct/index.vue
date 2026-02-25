<template>
  <el-dialog
    :model-value="props.open"
    width="1400px"
    title="来源表单-产品"
    destroy-on-close
    draggable
    @opened="init"
    @closed="handleClosed"
  >
    <div>
      <el-form-item style="float: right;">
        <el-button
          type="primary"
          @click="addProductDialog = true"
        >
          新增产品
        </el-button>
      </el-form-item>
      <div class="selected-attrs">
        <span>已选产品</span>
        <div
          v-if="selection.length"
          class="tag-wrapper"
        >
          <el-tag
            v-for="value in selection"
            :key="value.finishedProductCode"
            closable
            @close="handleCloseTag(value)"
          >
            {{ value.finishedProductName }}
          </el-tag>
        </div>
        <div v-else>
          无
        </div>
      </div>
      <div class="controls">
        <el-form inline>
          <el-form-item label="分类">
            <el-cascader
              v-model="queryForm.category"
              class="w-full"
              clearable
              :options="categories"
              :props="{checkStrictly: true,}"
              placeholder="选择分类"
              @change="handleConditionChange"
            />
            <!-- <el-select
              v-model="queryForm.category"
              style="width: 200px;"
              @change="handleConditionChange"
            >
              <el-option
                v-for="cate in categories"
                :key="cate.cateProductCode"
                :label="cate.cateName"
                :value="cate.cateProductCode"
              />
            </el-select> -->
          </el-form-item>
          <el-form-item label="类型">
            <el-select
              v-model="queryForm.type"
              style="width: 200px;"
              @change="handleConditionChange"
            >
              <el-option
                v-for="cate in config"
                :key="cate.globalKey"
                :label="cate.globalValue"
                :value="cate.globalKey"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="搜索">
            <el-input
              v-model="queryForm.conditions"
              style="width: 200px;"
              @keydown.enter="handleConditionChange"
            />
          </el-form-item>
          <el-form-item>
            <el-button
              type="primary"
              @click="handleConditionChange"
            >
              查询
            </el-button>
          </el-form-item>
        </el-form>
      </div>
      <div>
        <el-table
          ref="tableRef"
          v-loading="loading"
          row-key="finishedProductCode"
          :data="tableData"
          border
          height="350"
          style="width: 100%"
          @selection-change="handleSelect"
        >
          <el-table-column
            type="selection"
            reserve-selection
            width="35"
          />
          <el-table-column
            prop="finishedProductCode"
            label="编码"
            width="150"
            show-overflow-tooltip
          />
          <el-table-column
            prop="finishedProductName"
            label="名称"
            width="180"
            show-overflow-tooltip
          />
          <el-table-column
            prop="attrValueType"
            label="类型"
            width="90"
            show-overflow-tooltip
          >
            <template #default="{ row }">
              <span>
                {{ productTypeMap[row.productTypeCode] }}
              </span>
            </template>
          </el-table-column>
          <el-table-column
            prop="finishedProductName"
            label="专有属性"
            show-overflow-tooltip
          >
            <template #default="{ row }">
              <div>
                <el-tag
                  v-for="attr in row.proprietaryAttrList"
                  :key="attr.productAttrType"
                  class="ml-1"
                >
                  {{ attr.productAttrName }}
                </el-tag>
              </div>
            </template>
          </el-table-column>
          <el-table-column
            prop="finishedProductName"
            label="材质属性"
            show-overflow-tooltip
          >
            <template #default="{ row }">
              <div>
                <el-tag
                  v-for="attr in row.materialAttrList"
                  :key="attr.productAttrType"
                  class="ml-1"
                >
                  {{ attr.productAttrName }}
                </el-tag>
              </div>
            </template>
          </el-table-column>
          <el-table-column
            prop="finishedProductName"
            label="工艺属性"
            show-overflow-tooltip
          >
            <template #default="{ row }">
              <div>
                <el-tag
                  v-for="attr in row.craftAttrRelList"
                  :key="attr.productAttrType"
                  class="ml-1"
                >
                  {{ attr.productAttrName }}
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
            @pagination="products"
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
    v-model="addProductDialog"
    width="1400px"
    draggable
    destroy-on-close
    top="20px"
    append-to-body
  >
    <add-product
      ref="addAttributeRef"
      show-submit
      :onlyattr-key-type="queryForm.type"
      @on-submit="() => {
        addProductDialog = false
        products()
      }"
    />
  </el-dialog>
</template>

<script setup>
import { ProductAPI, GlobalAPI } from '@/api/system'
import addProduct from '@/views/product/append'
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
const addProductDialog = ref(false)
const addAttributeRef = ref(false)
const selection = ref([])
const setSelected = ref([])
const categories = ref([])
const config = ref([])
const tableData = ref([])
const total = ref(0)
const tableRef = ref(null)
const loading = ref(false)
const queryForm = reactive({
  page: 1,
  pageSize: 10,
  category: [],
  conditions: '',
  type: ''
})

const emit = defineEmits(['close', 'add-attribute'])

async function productCategory () {
  const { data } = await ProductAPI.getProductCategory()
  return data
}

async function productType () {
  const { data } = await GlobalAPI.getConfig(7)
  return data
}

async function products (pagination) {
  queryForm.page = pagination?.page || queryForm.page
  const body = {
    ...queryForm,
    category: queryForm.category === null ? [] : queryForm.category.length === 0 ? [] : [queryForm.category[queryForm.category.length - 1]]
  }
  const res = await ProductAPI.getProductPage(body)
  tableData.value = res.data.records
  for (const item of selection.value) {
    if (setSelected.value.map(i => i.finishedProductCode).includes(item.finishedProductCode)) continue
    tableRef.value.toggleRowSelection(item, true)
    setSelected.value.push(item)
  }
  total.value = res.data.total

  return res
}

async function handleConditionChange () {
  loading.value = true
  await products()
  loading.value = false
}

function handleSelect (selectedRows) {
  selection.value = selectedRows
}

function handleClosed () {
  emit('close')
}

function handleAddAttribute () {
  emit('add-attribute', selection.value.map((item) => ({
    label: item.finishedProductName,
    value: item.finishedProductCode,
    sortNo: 1
  })), 'formProduct', props.list, props.unique)
}

function handleCloseTag (value) {
  let flag = false
  // eslint-disable-next-line array-callback-return
  props.defaultData.split(',').map(value1 => {
    if (value.finishedProductCode === value1) flag = true
  })
  if (flag) {
    return ElMessage.error('默认值不能删除')
  }
  selection.value = selection.value.filter(i => i.finishedProductCode !== value.finishedProductCode)
  const selectedRows = tableRef.value.getSelectionRows()
  const row = selectedRows.find(i => i.finishedProductCode === value.finishedProductCode)
  if (row) tableRef.value.toggleRowSelection(row, false)
}

async function init () {
  const category = await productCategory()
  // categories.value = [{ cateProductCode: '', cateName: '所有分类' }, ...category]
  const tree = arrayToTree(category, 'cateProductCode')
  addPropertyToTree(tree, 'cateName', 'cateProductCode')
  categories.value = tree
  const configRes = await productType()
  config.value = [{ globalKey: '', globalValue: '所有类型' }, ...configRes]
  const defaultDetails = await getSelectionAttrDetails()
  if (defaultDetails)selection.value.push(...defaultDetails)
  await handleConditionChange()
}

async function getSelectionAttrDetails () {
  if (props.selectionTable.length) {
    const selections = props.selectionTable.map(i => {
      return new Promise((resolve) => {
        ProductAPI.getProductDetails({
          code: i.value
        }).then(res => resolve(res.data))
      })
    })

    const res = await Promise.all(selections)
    return res
  }
}

const productTypeMap = computed(() => {
  const mapping = {}
  for (const item of config.value) {
    mapping[item.globalKey] = item.globalValue
  }
  return mapping
})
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
