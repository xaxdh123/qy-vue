<template>
  <qy-dialog
    :model-value="props.open"
    width="900px"
    top="45px"
    destroy-on-close
    draggable
    @opened="init"
    :layout="false"
    @cancel="handleClosed"
  >
    <div class="my-2 font-bold text-base">
      大版号：{{ props.type.produceTypesetNo }}
    </div>
    <qy-table border :data="tableData" height="500">
      <cols />
    </qy-table>
  </qy-dialog>
</template>

<script setup lang="jsx">
import to from 'await-to-js'
import { TypesetAPI } from '@api/index'
import { reactive, ref, computed } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage, dayjs, ElLink } from 'element-plus'
import { RootAPI } from '@/api/system'
import { useCol, useHeight } from '@qiyin/hooks'
import qyDialog from '@qiyin/components/qyDialog/index.vue'

const props = defineProps({
  open: {
    type: Boolean,
    default: false
  },
  type: {
    type: Object,
    default: null
  }
})

const tableData = ref([])

const { cols } = useCol(
  [
    {
      label: '机器编号',
      prop: 'machineNo'
    },
    {
      label: '创建时间',
      prop: 'createTime',
      render(h, { row }) {
        return dayjs(new Date(row.createTime)).format('YYYY-MM-DD HH:mm:ss')
      }
    },
    {
      label: '更新时间',
      prop: 'updateTime',
      render(h, { row }) {
        return dayjs(new Date(row.updateTime)).format('YYYY-MM-DD HH:mm:ss')
      }
    }
  ],
  { showOverflowTooltip: true }
)

const emit = defineEmits(['add', 'close'])

function handleClosed() {
  emit('close')
}

function submitForm() {}

async function init() {
  const [err, res] = await to(
    TypesetAPI.getTypesetRecord({
      no: props.type.produceTypesetNo
    })
  )
  if (!err) {
    tableData.value = res.data
  }
}
</script>
