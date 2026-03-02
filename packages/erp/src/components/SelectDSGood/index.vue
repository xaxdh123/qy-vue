<template>
  <el-dialog
    v-model="props.open"
    width="1400px"
    top="20px"
    title="选择货品"
    :response-formatter="formatRes"
    class="p-2"
    tag-name="name"
    main-key="code"
    @close="emit('close')"
    @submit="handleSubmit"
  >
    <el-form inline>
      <el-form-item label="搜索">
        <el-input
          v-model="query"
          clearable
          style="width: 200px"
          @keydown.enter.prevent="handleConditionChange"
        />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="handleConditionChange">
          查询
        </el-button>
      </el-form-item>
    </el-form>

    <qy-table
      ref="tableRef"
      :data="tableDisplay"
      v-loading="loading"
      highlight-current-row
      height="650"
      @row-click="pushRow"
    >
      <el-table-column label="产品信息" show-overflow-tooltip align="center">
        <el-table-column label="产品名称" prop="name" show-overflow-tooltip>
        </el-table-column>
        <el-table-column label="产品编码" prop="id" show-overflow-tooltip>
        </el-table-column>
      </el-table-column>
    </qy-table>
    <div class="mt-2 text-right">
      <el-button @click="emit('close')">取消</el-button>
      <el-button type="primary" @click="setSelection">确认</el-button>
    </div>
  </el-dialog>
</template>

<script setup lang="ts">
import { QuoteAPI, SdmatchAPI } from '@api/index'
import appendDialog from '@qiyin/components/Dialog/index.vue'
import { ref } from 'vue'
import { usePaginationSelect } from '@qiyin/hooks'
import to from 'await-to-js'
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
const tableData = ref([])
const tableDisplay = ref([])
const tableRef = ref()
const loading = ref(true)

const { selection, defaultSelection, setDefaultSelect } = usePaginationSelect({
  service: QuoteAPI.getProductDetails,
  defaultCodes: props.defaultCodes
})
setDefaultSelect()

const addAttributeRef = ref(false)

const emit = defineEmits(['close', 'add'])
const query = ref('')

function handleConditionChange() {
  tableDisplay.value = tableData.value.filter((val) =>
    val.name.includes(query.value)
  )
}

function setSelection() {
  console.log(selection.value,9);
  
  emit('add', selection.value)
}
function pushRow(row) {
  selection.value = row
}
function formatRes(res) {
  return {
    data: {
      records: res.data,
      total: 0
    }
  }
}
function handleSubmit(state) {
  emit('add', state.selection)
}
async function init() {
  loading.value = true
  const [err, res] = await to(SdmatchAPI.getSdMenu())
  if (!err) {
    tableData.value = res.data
    tableDisplay.value = res.data
  }
  loading.value = false
}
init()
</script>
