<template>
  <el-dialog
    v-model="props.open"
    title="选择策略树"
    @closed="emit('close')"
    draggable
    :append-to-body="true"
    top="50px"
    z-index="2000"
    @opened="init"
  >
    <div class="controls">
      <el-form inline>
        <el-form-item label="分类">
          <el-tree-select
            v-model="queryForm.category"
            class="w-full"
            :data="cateList"
            clearable
            placeholder="请选择分类"
            check-strictly
            :render-after-expand="false"
            @change="getStrategyList"
          />
        </el-form-item>
        <el-form-item label="搜索">
          <el-input
            v-model="queryForm.conditions"
            clearable
            style="width: 200px"
            @keydown.enter="getStrategyList"
            @clear="getStrategyList"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="getStrategyList"> 查询 </el-button>
        </el-form-item>
      </el-form>
    </div>
    <el-table
      ref="singleTableRef"
      :data="StrategyList"
      style="width: 100%"
      border
      height="500px"
      @row-click="select"
      v-loading="loading"
    >
      <el-table-column property="strategyTreeCode" label="编码" />
      <el-table-column property="strategyTreeName" label="名称" />
      <el-table-column property="strategyTreeDescription" label="说明" />
    </el-table>
    <pagination
      v-show="total > 0"
      v-model:page="queryForm.page"
      v-model:limit="queryForm.pageSize"
      :total="total"
      @pagination="getStrategyList"
    />
    <Formula
      v-if="strategyTreeFlag"
      :open="strategyTreeFlag"
      @close="strategyTreeFlag = false"
      :code="row?.strategyTreeCode"
      @save="save"
      :replace="props.replace"
    ></Formula>
  </el-dialog>
</template>
<script setup>
import { ref, defineEmits, defineProps, reactive, watch } from 'vue'
import TreeCategoryAPI from '@/api/__generated__/TreeCategory'
import AbstractStrategyTreeAPI from '@/api/__generated__/AbstractStrategyTree'
import { arrayToTree, addPropertyToTree } from '@/utils/dataProcess'
import { ElButton, ElMessage } from 'element-plus'
import Formula from './formula.vue'
const props = defineProps({
  open: {
    type: Boolean,
    default: false
  },
  code: {
    type: String,
    default: ''
  },
  replace: {
    type: Object,
    default: null
  }
})
const emit = defineEmits()
const StrategyList = ref([])
const row = ref()
const selecAdd = ref()
const addTree = ref()
const strategyTreeFlag = ref(false)
const loading = ref(true)
const cateList = ref([])
const total = ref(0)

const queryForm = reactive({
  page: 1,
  pageSize: 20,
  conditions: '',
  code: '',
  category: [],
  type: '',
  togetherType: '',
  orgCode: ''
})
const init = async () => {
  const { data } = await TreeCategoryAPI.getCategoryList()
  const tree = arrayToTree(data, 'strategyTreeCateCode')
  addPropertyToTree(tree, 'cateName', 'strategyTreeCateCode')
  cateList.value = tree
  await getStrategyList()
  loading.value = false
}
const getStrategyList = async () => {
  loading.value = true
  let arr = []

  if (queryForm.category.length) {
    let data = findItemByCode(cateList.value, queryForm.category)

    const temparr = []
    arr = await getCateAttrCode([data])
    function getCateAttrCode(arr) {
      for (let j = 0; j < arr.length; j++) {
        if (arr[j].strategyTreeCateCode) {
          1
          temparr.push(arr[j].strategyTreeCateCode) // 添加hidden
        }
        if (arr[j].children) {
          getCateAttrCode(arr[j].children)
        }
      }

      return temparr
    }
  }

  const body = {
    ...queryForm,
    category: arr,
    conditions: queryForm.conditions.trim()
  }

  const res = await AbstractStrategyTreeAPI.getStrategyTreeList(body)
  StrategyList.value = res.data.records
  total.value = res.data.total
  loading.value = false
}
function findItemByCode(arr, code) {
  for (const item of arr) {
    if (item.strategyTreeCateCode === code) {
      return item
    }

    if (item.children && item.children.length > 0) {
      const found = findItemByCode(item.children, code)
      if (found) {
        return found
      }
    }
  }

  return null
}
const select = (val) => {
  row.value = val
  strategyTreeFlag.value = true
}
const save = (val) => {
  strategyTreeFlag.value = false
  emit('save', val)
}
watch(
  () => selecAdd.value,
  async () => {
    if (selecAdd.value) {
      select(selecAdd.value)
    }
  }
)
</script>
<style></style>
