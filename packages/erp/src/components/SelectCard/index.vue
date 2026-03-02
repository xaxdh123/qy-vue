<template>
  <append-dialog
    :open="props.open"
    width="1200px"
    top="20px"
    title="选择产品"
    selection="single"
    :selected="props.defaultCodes"
    :query="MpzjmatchAPI.getMpzjProductList"
    :table-props="{
      height: '530',
      selectable: (row) => {
        return !row.match
      }
    }"
    :isAllQuery="true"
    :response-formatter="formatRes"
    tag-name="Name"
    main-key="code"
    search-key="Name"
    @close="emit('close')"
    @submit="handleSubmit"
  >
    <template #cols>

      <el-table-column label="ID" prop="ID" show-overflow-tooltip width="220"/>
      <el-table-column label="名称" prop="Name" show-overflow-tooltip />
      <el-table-column label="展示名称" prop="ShowName" show-overflow-tooltip />
      <el-table-column label="第一层分类信息" show-overflow-tooltip>
        <el-table-column
          label="ID"
          prop="ClassifyList[0].FirstLevel.ID"
          show-overflow-tooltip
        >
        </el-table-column>
        <el-table-column
          label="名称"
          prop="ClassifyList[0].FirstLevel.Name"
          show-overflow-tooltip
        >
        </el-table-column>
      </el-table-column>
      <el-table-column label="第二层分类信息" show-overflow-tooltip>
        
        <el-table-column
          label="ID"
          prop="ClassifyList[0].SecondLevel.ID"
          show-overflow-tooltip
        >
        </el-table-column>
        <el-table-column
          label="名称"
          prop="ClassifyList[0].SecondLevel.Name"
          show-overflow-tooltip
        >
        </el-table-column>
      </el-table-column>
    </template>
  </append-dialog>
</template>

<script setup lang="ts">
import { QuoteAPI, MpzjmatchAPI } from '@api/index'
import appendDialog from '@/components/erpDialog/index.vue'
import { ref } from 'vue'
import { usePaginationSelect } from '@qiyin/hooks'
// interface

type PropsType = {
  /**
   * 是否打开
   */
  open: boolean
  /**
   * 已选中的
   */
  defaultCodes?: string[]
}

const props = withDefaults(defineProps<PropsType>(), {
  open: false,
  defaultCodes: () => []
})

// const { selection, defaultSelection, setDefaultSelect } = usePaginationSelect({
//   service: MpzjmatchAPI.getMpzjProductDetails,
//   defaultCodes: props.defaultCodes
// })
// setDefaultSelect()

function formatRes(res) {
  return {
    data: {
      records: res.data,
      total: 0
    }
  }
}

const addAttributeRef = ref(false)

const emit = defineEmits(['close', 'add'])

function handleSubmit(state) {
  emit('add', state.selection)
}
</script>
