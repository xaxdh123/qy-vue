<template>
  <append-dialog
    :open="props.open"
    width="1400px"
    top="20px"
    title="选择商品"
    :selected="selection"
    :selectCate="props.selectCate"
    :selection="props.single ? 'single' : 'multi'"
    :isSide="true"
    :category="RequestAPI.getSellingWareCategory"
    :category-formatter="['cateName', 'sellingWareCateCode']"
    :type-selection-props="{
      disabled: !!props.attrKeyType
    }"
    :query-params="{
      type: props.attrKeyType ? props.attrKeyType : ''
    }"
    :query="RequestAPI.getAllSellingWare"
    :table-props="{
      height: '500'
    }"
    tag-name="sellingWareName"
    main-key="sellingWareCode"
    @close="emit('close')"
    @submit="handleSubmit"
    :response-formatter="formatRes"
  >
    <template #category="{ state,cate, form, getData,changeIndexShow }">
      <Category
      ref="cateRef"
        :get-api="RequestAPI.getSellingWareCategory"
        :search-api="RequestAPI.getSellingWareCategory"
        code="sellingWareCateCode"
        prefix="SG"
        :selectCate="props.selectCate"
        :state="cate"
        @change="(node)=>{
          getData(node)
        }"
        @showIndex="(node)=>{
          changeIndexShow(node)
        }"
      />
    </template>
    <template #cols>
      <el-table-column prop="date" label="图片" align="center" width="100px">
        <template #default="{ row }">
          <el-popover
            class="left w-[172px]"
            :width="400"
            placement="right"
            trigger="hover"
          >
            <template #reference>
              <div class="flex items-center h-[80px]">
                <el-image
                  v-if="row.sellingWareUrl"
                  :src="row.sellingWareUrl"
                  alt=""
                />
                <div
                  v-else
                  class="image-slot text-gray-500 space-y-1.5 text-[0.8rem] h-full w-full bg-indigo-50 flex flex-col items-center justify-center rounded"
                >
                  <div>暂无图片</div>
                  <el-icon>
                    <icon-picture />
                  </el-icon>
                </div>
              </div>
            </template>
            <img :src="row?.sellingWareUrl" class="img w-full h-full" alt="" />
          </el-popover>
        </template>
      </el-table-column>
      <el-table-column prop="sellingWareCode" label="商品编码" align="center" />
      <el-table-column prop="sellingWareName" label="商品名称" align="center" />
      <el-table-column
        prop="sellingWareCateName"
        label="商品分类"
        align="center"
      />
      <el-table-column
        prop="sellingWareDescription"
        label="商品描述"
        align="center"
      />
      <el-table-column
        prop="sellingWarePerWeight"
        label="重量"
        align="center"
      />
    </template>
  </append-dialog>
</template>

<script setup name="" lang="jsx">
import { RequestAPI } from '@lib/api'
import appendDialog from './selectDialog'
import Category from './Category/index.vue'
import { ref } from 'vue'

import {
  ElTableColumn,
  ElImage,
  ElPopover,
  ElIcon
} from 'element-plus'
import { Picture as IconPicture } from '@element-plus/icons-vue'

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
    default: () => [],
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
  }
})
watch(props.selection, (newVal) => {
  console.log(newVal, 'newVal')
})
const tableRef = ref(null)
const cateRef = ref(null)


const emit = defineEmits(['close', 'add-attribute','getData','changeIndexShow'])


function handleSubmit(state) {

  emit('add-attribute', state.selection, cateRef.value?.iscateSelect())
}

function formatRes(res) {
  return {
    data: {
      records: res.data,
      total: 0
    }
  }
}
</script>
