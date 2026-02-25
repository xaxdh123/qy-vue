<template>
  <append-dialog
    :open="props.open"
    width="1200px"
    top="20px"
    title="选择本地货品"
    selection="single"
    :selected="defaultSelection"
    :query="SdmatchAPI.getMatchList"
    :table-props="{
      height: '530',
      selectable: (row) => {
        return !row.match
      }
    }"
    tag-name="name"
    main-key="code"
    @close="emit('close')"
    @submit="handleSubmit"
  >
    <template #cols>
      <el-table-column label="产品信息" show-overflow-tooltip align="center">
        <el-table-column
          label="产品名称"
          prop="matchSdName"
          show-overflow-tooltip
        >
        </el-table-column>
        <el-table-column
          label="产品编码"
          prop="matchSdCode"
          show-overflow-tooltip
        >
        </el-table-column>
      </el-table-column>
    </template>
  </append-dialog>
</template>

<script setup lang="ts">
import { QuoteAPI, SdmatchAPI } from '@api/index'
import appendDialog from '@qiyin/components/Dialog/index.vue'
import { ref } from 'vue'
import { usePaginationSelect } from '@qiyin/hooks'
// interface
console.log(89);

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

const { selection, defaultSelection, setDefaultSelect } = usePaginationSelect({
  service: QuoteAPI.getProductDetails,
  defaultCodes: props.defaultCodes
})
setDefaultSelect()

const addAttributeRef = ref(false)

const emit = defineEmits(['close', 'add'])

// function formatRes(res) {
//   return {
//     data: {
//       records: res.data,
//       total: 0
//     }
//   }
// }
function handleSubmit(state) {
  emit('add', state.selection)
}
</script>
