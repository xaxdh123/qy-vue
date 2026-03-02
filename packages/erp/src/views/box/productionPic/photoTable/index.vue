<template>
    <qy-dialog
      :model-value="props.open"
      title="删除"
      destroy-on-close
      draggable
      @confirm="confirmData"
      @opened="initSheet"
      @cancel="emit('close')"
      :confirm-props="{
        title: '确定删除',
        loading: loadingBtn,
        disabled: selection.length === 0
      }"
    >
    <qy-table
        ref="tableRef1"
        :data="dataList"
        border
        height="100%"
        tooltip-effect="dark"
        row-key="patId"
        @selection-change="handleSelect"
    >
        <cols />
    </qy-table>
    </qy-dialog>
</template>

<script setup lang="jsx">
import { useCol } from '@qiyin/hooks'
import VideoComponent from '../video/index.vue'
import { timeFormat } from "@qiyin/utils";
import { ref, defineProps, defineEmits } from 'vue'
import { OrderAPI } from '@api/index'
import to from 'await-to-js'
const props = defineProps({
    open: {
        type: Boolean,
        default: false
    },
    dataList: {
      type: Array,
      default: () => []
    }
})
const emit = defineEmits(['close'])
const loading = ref(false)
const loadingBtn = ref(false)
const tableRef1 = ref(null)
const selection = ref([])
const { cols } = useCol(
    [
        {
          type: 'selection'
        },
        {
          label: '生产大单号',
          prop: 'erpFlowNo'
        },
        {
            label: '图片',
            width: 100,
            type: 'image',
            image: {
                formatter(data = []) {
                    console.log(data, 22222)
                    return Array.isArray(data) ? data.filter((i) => !i.prodImg?.endsWith('mp4')).map(item => item.prodImg) : []
                },
                size: 64,
                compressor: {
                    w: 64,
                    h: 64
                },
                placeholder: true
            },
            prop: 'prodList'
        },
        {
          label: '视频',
          width: 120,
          prop: 'prodList',
          render: (h , { row }) => {
            return (
              <div class="flex items-center flex-wrap">
                {row?.prodList?.filter((item) => item.prodImg?.endsWith('mp4')).map(i => {
                  return (
                    <VideoComponent class="mr-2 mt-2  shrink-0" videoItem={i} /> 
                  )
                })}
              </div>
            )
          }
        },
        {
          label: '创建人',
          width: 160,
          prop: 'createName'
        },
        {
          label: '创建时间',
          width: 160,
          prop: 'createTime',
          formatter: timeFormat
        }
    ],
    {
      showOverflowTooltip: true
    }
)
function initSheet() {
  selection.value = []
}
async function confirmData() {
  loadingBtn.value = true
  const [err, res] = await to(OrderAPI.delErpExamineBatch(selection.value.map(item => item.id)))
  if (!err) {
    ElMessage.success('删除成功')
    emit('close')
  }
  loadingBtn.value = false
}
function handleSelect(val) {
  selection.value = val
}
</script>
<style scoped>

</style>
