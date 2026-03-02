<template>
  <el-dialog
    :model-value="props.open"
    width="1200px"
    title="来源表单-工艺"
    destroy-on-close
    draggable
    @opened="init"
    @closed="handleClosed"
  >
    <div>
      <div class="selected-attrs">
        <span>已选工艺</span>
        <div
          v-if="selection.length"
          class="tag-wrapper"
        >
          <el-tag
            v-for="value in selection"
            :key="value.mutexCraftCode"
            closable
            @close="handleCloseTag(value)"
          >
            {{ value.mutexCraftName }}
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
              :options="categories"
              :props="{checkStrictly: true,}"
              placeholder="选择分类"
              @change="changgeCrateCateCode"
            />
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
          row-key="craftCateCode"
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
            prop="craftCateCode"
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
                  v-for="craft in row.effectCraftMutexRels "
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

        <div style="text-align: center;">
          <el-button
            type="primary"
            style="width: 250px; margin-top: 10px;"
            @click="handleAddEffectCrafts"
          >
            确定
          </el-button>
        </div>
      </div>
    </div>
  </el-dialog>
</template>

<script setup>
import { arrayToTree, addPropertyToTree } from '@/utils/dataProcess'
import { CraftAPI } from '@/api/system'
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
const loading = ref(false)
const queryForm = reactive({
  page: 1,
  pageSize: 10,
  category: [],
  conditions: ''
})

const emit = defineEmits(['close', 'add-effect-crafts'])

async function getCraftCategory () {
  const { data } = await CraftAPI.getCategory()
  return data
}

async function crafts (pagination) {
  queryForm.page = pagination?.page || queryForm.page
  const body = {
    ...queryForm,
    category: queryForm.category.length === 0 ? [] : queryForm.category[queryForm.category.length - 1] === '' ? [] : [queryForm.category[queryForm.category.length - 1]]

  }
  const res = await CraftAPI.getCraftPage(body)
  tableData.value = res.data.records
  total.value = res.data.total
  return res
}

async function handleConditionChange () {
  loading.value = true
  await crafts()
  loading.value = false
}

function handleSelect (selectedRows) {
  selection.value = selectedRows.map(i => ({
    mutexCraftCode: i.effectCraftCode,
    mutexCraftName: i.effectCraftName
  }))
}

function handleClosed () {
  emit('close')
}

function handleAddEffectCrafts () {
  emit('add-effect-crafts', selection.value)
}

async function init () {
  const category = await getCraftCategory()
  const tree = arrayToTree(category, 'cateCraftCode')
  addPropertyToTree(tree, 'cateName', 'cateCraftCode')
  categories.value = tree

  await handleConditionChange()
}
function changgeCrateCateCode (value) {
  handleConditionChange()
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
