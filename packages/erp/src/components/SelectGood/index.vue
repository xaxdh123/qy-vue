<template>
  <append-dialog
    :open="props.open"
    width="1200px"
    top="20px"
    title="选择货品"
    selection="single"
    :selected="defaultSelection"
    :query="QuoteAPI.getProductOrgRelList"
    :table-props="{
      height: '530',
      selectable: (row) => {
        if (props.isAgain) {
          return true
        } else {
          console.log(!row.match);
          return !row.match
        }
      }
    }"
    tag-name="product.finishedProductName"
    main-key="code"
    @close="emit('close')"
    @submit="handleSubmit"
  >
    <template #cols>
      <el-table-column prop="tinyLogo" label="图片" width="100">
        <template #default="{ row }">
          <el-popover
            placement="right"
            :width="400"
            :disabled="!row.tinyLogo"
            trigger="hover"
          >
            <template #reference>
              <div class="flex items-center h-[80px]">
                <el-image v-if="row.tinyLogo" :src="row.tinyLogo" alt="" />
                <div
                  v-else
                  class="image-slot w-full h-full text-gray-500 space-y-1.5 text-[0.8rem] bg-indigo-50 flex flex-col items-center justify-center rounded"
                >
                  <div>暂无图片</div>
                </div>
              </div>
            </template>
            <div>
              <el-image
                v-if="row.displayImage"
                :src="row.displayImage"
                class="w-full h-full"
                alt=""
              />
              <template v-else> 暂无图片 </template>
            </div>
          </el-popover>
        </template>
      </el-table-column>
      <el-table-column label="产品信息" show-overflow-tooltip>
        <el-table-column
          label="产品名称"
          prop="product.finishedProductName"
          show-overflow-tooltip
        >
        </el-table-column>
        <el-table-column
          label="产品编码"
          prop="product.finishedProductCode"
          show-overflow-tooltip
        >
        </el-table-column>
        <el-table-column
          label="产品类型"
          prop="product.productTypeCode"
          show-overflow-tooltip
        >
        </el-table-column>
      </el-table-column>
      <el-table-column label="报价信息" prop="quote" show-overflow-tooltip>
        <el-table-column
          label="报价名称"
          prop="quote.strategyGroupName"
          show-overflow-tooltip
        >
        </el-table-column>
        <el-table-column
          label="报价编码"
          prop="quote.strategyGroupCode"
          show-overflow-tooltip
        >
        </el-table-column>
      </el-table-column>
      <el-table-column label="匹配信息" show-overflow-tooltip>
        <el-table-column
          label="货品匹配名称"
          prop="match.matchProductName"
          show-overflow-tooltip
        >
        </el-table-column>
        <el-table-column
          label="货品匹配编码"
          prop="match.matchProductCode"
          show-overflow-tooltip
        >
        </el-table-column>
      </el-table-column>
    </template>
  </append-dialog>
</template>

<script setup lang="ts">
import { QuoteAPI } from '@api/index'
import appendDialog from '@qiyin/components/Dialog/index.vue'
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
  /**
   * 是否重复选中
   */
  isAgain?: boolean
}

const props = withDefaults(defineProps<PropsType>(), {
  open: false,
  defaultCodes: () => [],
  isAgain: false
})

const { selection, defaultSelection, setDefaultSelect } = usePaginationSelect({
  service: QuoteAPI.getProductDetails,
  defaultCodes: props.defaultCodes
})
setDefaultSelect()

const addAttributeRef = ref(false)

const emit = defineEmits(['close', 'add'])

function handleSubmit(state) {
  emit('add', state.selection)
}
</script>
