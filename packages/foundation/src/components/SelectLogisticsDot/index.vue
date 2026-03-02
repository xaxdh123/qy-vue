<template>
  <append-dialog
    append
    :open="props.open"
    width="1200px"
    top="20px"
    title="选择物流网点"
    selection="multi"
    :selected="defaultSelection"
    :category="LogisticsAPI.getNetworkDotCategory"
    :category-formatter="['cateName', 'cateLogisticsDotCode']"
    :query="LogisticsAPI.getNetworkDotList"
    :table-props="{
      height: '530'
    }"
    tag-name="logisticsDotName"
    main-key="logisticsDotCode"
    @close="emit('close')"
    @submit="handleSubmit"
  >
    <template #cols>
      <el-table-column
        prop="logisticsDotCode"
        label="编码"
        show-overflow-tooltip
      >
        <template #default="{ row }">
          <router-link
            class="text-blue-600 underline"
            :to="getCodePath(row.logisticsDotCode, true)"
          >
            {{ row.logisticsDotCode }}
          </router-link>
        </template>
      </el-table-column>
      <el-table-column
        prop="logisticsDotName"
        label="名称"
        show-overflow-tooltip
      />
      <el-table-column prop="sortNo" label="排序" show-overflow-tooltip />
      <el-table-column prop="curStatus" label="状态" show-overflow-tooltip>
        <template #default="{ row }">
          <div :class="row.curStatus === 0 ? '' : 'text-red-500'">
            {{ row.curStatus === 0 ? '启用' : '禁用' }}
          </div>
        </template>
      </el-table-column>
    </template>
    <template #dialog="{ state, form, getData }">
      <qy-dialog
        :model-value="state.dialogOpen"
        width="1400px"
        draggable
        destroy-on-close
        append-to-body
        top="20px"
        :layout="false"
        @cancel="state.dialogOpen = false"
      >
        <add-process
          ref="addAttributeRef"
          show-submit
          @on-submit="
            () => {
              state.dialogOpen = false
              getData()
            }
          "
        />
      </qy-dialog>
    </template>
  </append-dialog>
</template>

<script setup lang="ts">
import { LogisticsAPI } from '@api/index'
import { useConfig } from '@/hooks'
import { getCodePath } from '@/utils'
import appendDialog from '@qiyin/components/Dialog/index.vue'
import { KEY_TYPE_ENUM } from '@/utils/enum'
import addProcess from '@/views/process/logistics/dot/component/index.vue'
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

const { selection, defaultSelection, setDefaultSelect } = usePaginationSelect({
  service: LogisticsAPI.getNetworkDotDetails,
  defaultCodes: props.defaultCodes
})
setDefaultSelect()

const addAttributeRef = ref(false)

const emit = defineEmits(['close', 'add'])

function handleSubmit(state) {
  emit('add', state.selection)
}
</script>
