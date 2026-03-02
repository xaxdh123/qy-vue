<template>
  <el-dialog
    :model-value="props.open"
    width="1200px"
    top="20px"
    title="工序属性选择"
    destroy-on-close
    draggable
    @opened="getProcessDetail"
    @closed="() => emit('close')"
  >
    <div>
      <div class="selected-attrs">
        <span class="w-[70px]">已选属性</span>
        <div
          v-if="selection.length"
          class="tag-wrapper"
        >
          <el-tag
            v-for="i in selection"
            :key="i.developValue"
            closable
            class="mr-1 mb-1"
            @close="handleCloseTag(i)"
          >
            {{ i.displayValue }}
          </el-tag>
        </div>
        <div v-else>
          无
        </div>
      </div>
      <div class="mt-2">
        <el-table
          ref="tableRef"
          v-loading="loading"
          row-key="attrCode"
          :data="tableData"
          border
          height="650"
          style="width: 100%"
          @selection-change="handleSelect"
        >
          <el-table-column
            prop="craftProcessCode"
            label="编码"
            width="120"
            show-overflow-tooltip
          />
          <el-table-column
            prop="craftProcessName"
            label="名称"
            width="180"
            show-overflow-tooltip
          />
          <el-table-column
            prop="processValueRelList"
            label="工序属性"
          >
            <template #default="{ row }">
              <div>
                <el-check-tag
                  v-for="attr in row.processValueRelList"
                  :key="attr.developValue"
                  class="mr-0.5 mb-0.5"
                  :checked="getChecked(attr)"
                  @change="(val) => handleSelect(val, attr, row)"
                >
                  {{ attr.displayValue }}
                </el-check-tag>
              </div>
            </template>
          </el-table-column>
        </el-table>
        <div style="text-align: center;">
          <el-button
            type="primary"
            style="width: 250px; margin-top: 10px;"
            @click="handleAdd"
          >
            确定
          </el-button>
        </div>
      </div>
    </div>
  </el-dialog>
</template>

<script setup name="SelectProcessAttribute">
import { ProcessAPI } from '@/api/system'
import { ElMessage } from 'element-plus'
import draggable from 'vuedraggable'
import addAttribute from '@/views/attribute/append'

const props = defineProps({
  /*
  打开
  */
  open: {
    type: Boolean,
    default: true
  },
  /**
   * 已选择的工序code列表
   */
  process: {
    type: Array,
    default: () => []
  }
})
const selection = ref([])
const tableData = ref([])
const tableRef = ref(null)
const loading = ref(true)

const emit = defineEmits(['close', 'add'])

async function getProcessDetail () {
  loading.value = true
  const res = await Promise.all(props.process.map(code => ProcessAPI.getProcessDetails({ code })))
  tableData.value = res.map(i => i.data)
  loading.value = false
}

function handleAdd () {
  emit('add', selection.value)
}

function getChecked (attr) {
  return selection.value.map(i => i.developValue).includes(attr.developValue)
}

function handleSelect (val, attr, row) {
  if (val) {
    selection.value.push({
      ...attr,
      process: row
    })
  } else selection.value = selection.value.filter(i => i.developValue !== attr.developValue)
}

function handleCloseTag (attr) {
  selection.value = selection.value.filter(i => i.developValue !== attr.developValue)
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

:deep(.success-row) {
  --el-table-tr-bg-color: var(--el-fill-color-light)!important;
  cursor:text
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
