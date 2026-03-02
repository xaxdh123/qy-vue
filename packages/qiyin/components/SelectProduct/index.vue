<template>
  <append-dialog
    :open="props.open"
    width="1400px"
    top="20px"
    title="选择产品"
    ref="appendDialogRef"
    :selected="selection"
    :selectCate="props.selectCate"
    :selection="props.single ? 'single' : 'multi'"
    :isSide="true"
    :type-selection-props="{
      disabled: !!props.attrKeyType
    }"
    :query-params="{
      type: props.attrKeyType ? props.attrKeyType : '',
      category: selectCategories.map((category) => category),
      pageSize: 20
    }"
    :query="props.getPageRequest"
    :table-props="{
      height: '500'
    }"
    tag-name="finishedProductName"
    main-key="finishedProductCode"
    @close="emit('close')"
    @submit="handleSubmit"
  >
    <template #side="{ state, cate, form, getData, changeIndexShow }">
      <div class="mr-2 max-h-[720px]">
        <Category
          ref="cateRef"
          :get-api="props.getCategoryRequest"
          :search-api="props.searchApi"
          code="cateProductCode"
          prefix="SG"
          :selectCate="props.selectCate"
          :state="cate"
          @change="handleCategoryChange"
          @showIndex="handleShowIndex"
        />
      </div>
    </template>
    <template #cols>
      <el-table-column prop="finishedProductCode" label="产品编码" align="center" />
      <el-table-column prop="finishedProductName" label="产品名称" align="center" />
      <el-table-column prop="productCateName" label="产品分类" align="center" />
      <el-table-column prop="remark" label="备注" align="center" />
      <el-table-column prop="productTypeName" label="产品类型" align="center" />
    </template>
  </append-dialog>
</template>

<script setup name="SelectSellingware" lang="jsx">
import { RequestAPI } from '@api/index'
import appendDialog from '../Dialog'
import Category from './Category'
import { nextTick, ref, watch } from 'vue'
import { noop, debounce } from 'lodash-es'

const props = defineProps({
  open: {
    type: Boolean,
    default: false
  },
  attrKeyType: {
    type: String,
    default: ''
  },
  selection: {
    type: Array,
    default: () => []
  },
  single: {
    type: Boolean,
    default: false
  },
  single: false,
  selectable: {
    type: Boolean,
    default: true
  },
  selectCate: {
    type: Array,
    default: () => []
  },
  getCategoryRequest: {
    type: Function,
    default: noop
  },
  getPageRequest: {
    type: Function,
    default: noop
  },
  /**
   * 搜索分类api接口
   */
  searchApi: {
    type: Function,
    default: () => {
      return {}
    }
  }
})

const tableRef = ref(null)
const cateRef = ref(null)
const selectCategories = ref([])
const appendDialogRef = ref(null)

const emit = defineEmits(['close', 'select', 'changeIndexShow'])

const handleCategoryChange = debounce((val) => {
  selectCategories.value = val

  nextTick(() => {
    appendDialogRef.value?.handleConditionChange()
  })
}, 200)

function handleSubmit(state) {
  emit('select', state.selection, cateRef.value.iscateSelect())
}
const handleShowIndex = (val) => {
  selectCategories.value = val
  nextTick(() => {
    appendDialogRef.value?.handleConditionChange()
  })
}
</script>
