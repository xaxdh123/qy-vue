<template>
  <div>
    <div class="controls">
      <el-form inline>
        <el-form-item label="分类">
          <!-- <el-cascader
            v-model="queryForm.category"
            clearable
            class="w-full"
            :options="categories"
            :props="{checkStrictly: true,}"
            placeholder="选择分类"
            @change="handleConditionChange"
          /> -->
          <el-tree-select
            v-model="queryForm.category"
            clearable
            class="w-full"
            :data="categories"
            placeholder="请选择分类"
            check-strictly
            :render-after-expand="false"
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
        <el-form-item label="搜索">
          <el-input
            v-model="queryForm.conditions"
            style="width: 400px"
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
        row-key="attrCode"
        :data="tableData"
        border
        height="350"
        highlight-current-row
        style="width: 100%"
        @current-change="handleSelect"
      >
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
</template>

<script setup name="AddWidget">
import { arrayToTree, addPropertyToTree } from '@/utils/dataProcess'

import { ProductAPI, GlobalAPI } from '@/api/system'
import { ElMessage } from 'element-plus'
import to from 'await-to-js'

const selection = ref([])
const categories = ref([])
const tableData = ref([])
const total = ref(0)
const tableRef = ref(null)
const config = ref([])
const loading = ref(true)
const queryForm = reactive({
  page: 1,
  pageSize: 10,
  conditions: '',
  category: [],
  code: '',
  type: ''
})
const emit = defineEmits(['close', 'add-widget'])

defineExpose({
  handleConditionChange
})

async function getCategories() {
  const res = await ProductAPI.getWidgetProductCategory()
  const tree = arrayToTree(res.data, 'catePartCode')
  addPropertyToTree(tree, 'cateName', 'catePartCode')
  categories.value = tree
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
    type: 'GC-FP-TY-WIDGET',
    // category: queryForm.category === null ? [] : queryForm.category.length === 0 ? [] : [queryForm.category[queryForm.category.length - 1]]
    category: queryForm.category.length === 0 ? [] : [queryForm.category]
  }

  const res = await ProductAPI.chooseProduct(body)

  tableData.value = res.data.records
  total.value = res.data.total
  return res
}

async function handleConditionChange() {
  loading.value = true
  await getWidgets()
  loading.value = false
}

function handleSelect(selectedRows) {
  selection.value = selectedRows
}

function handleAddWidget() {
  const format = (list) =>
    list?.forEach((i) => {
      i.attrName = i.productAttrName
      i.attrCode = i.productAttrCode
    })
  ;['materialAttrList', 'craftAttrRelList', 'proprietaryAttrList'].forEach(
    (list) => format(selection.value[list])
  )
  emit('add-widget', [selection.value])
}

async function init() {
  const [cates, configRes] = await Promise.all([
    getCategories(),
    getAttrValue()
  ])
  queryForm.type = configRes[0].globalKey
  await handleConditionChange()
}

init()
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
