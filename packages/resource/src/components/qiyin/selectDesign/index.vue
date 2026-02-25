<template v-if="props.open">
  <el-dialog
    :model-value="props.open"
    width="1200px"
    title="设计列表"
    destroy-on-close
    draggable
    @opened="init"
    @closed="handleClosed"
  >
    <div>
      <el-table
        ref="tableRef"
        v-loading="loading"
        row-key="flowProduceNo"
        class="mt-2"
        :data="designs"
        height="100%"
        border
      >
        <cols />
      </el-table>
    </div>
    <div>
      <div class="flex justify-center w-full mt-10">
        <el-button type="primary" class="w-[250px]" @click="add">
          确定
        </el-button>
      </div>
    </div>
  </el-dialog>
</template>
<script setup lang="tsx">
import { useCol } from '@qiyin/hooks'
import { useConfig } from '@/hooks'
import { isEmpty, timeFormat } from '@qiyin/utils'
import { ElForm, ElButton, ElTable, ElDialog, ElMessageBox } from 'element-plus'
import { ProduceAPI } from '@api/index'
import { useRequest } from 'vue-request'
import type { ProduceFlowOrderDesign } from '@api/data-contracts'
import { ref, reactive } from 'vue'
import to from 'await-to-js'
import type { CodeTemplate } from '@qiyin/types'

type PropsType = {
  open: boolean
  flowProduceNo: string[]
  /**
   * 默认选中的工序编码
   */
  defaultCodes?: CodeTemplate[]
}

const props = withDefaults(defineProps<PropsType>(), {
  open: false,
  flowProduceNo: () => [],
  defaultCodes: () => []
})

const emit = defineEmits(['close', 'add'])

const designs = ref<ProduceFlowOrderDesign[]>([])
const total = ref(0)
const tableRef = ref<InstanceType<typeof ElTable> | null>(null)
const { run, loading, error } = useRequest(ProduceAPI.getDesignByNos)

const { cols } = useCol<ProduceFlowOrderDesign>(
  [
    {
      type: 'selection',
      reserveSelection: true
    },
    {
      label: '生产大单No',
      prop: 'flowProduceNo'
    },
    {
      label: '设计名',
      prop: 'designerName'
    },
    {
      label: '设计师',
      prop: 'designerName'
    },
    {
      label: '缩略图',
      prop: 'designImage',
      type: 'image'
    },
    {
      label: '路径',
      prop: 'designFsPath'
    },
    {
      label: '设计时间',
      prop: 'designedTime',
      formatter: timeFormat
    }
  ],
  {
    showOverflowTooltip: true,
    defaultValue: '-'
  }
)

async function handleQuery() {
  const res = await run(props.flowProduceNo)
  if (error.value) return
  if (res?.data) {
    designs.value = res.data as ProduceFlowOrderDesign[]
    total.value = res.data.length as number
  }
}

async function init() {
  await handleQuery()
}

function add() {
  emit('add', tableRef.value?.getSelectionRows() || [])
}

function handleClosed() {
  emit('close')
}
</script>
