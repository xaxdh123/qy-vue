<template>
  <div>
    <div class="mt-8">
      <el-col :span="24">
        <el-form-item label="日志">
          <div style="width: 100%">
            <div class="table-wrapper">
              <qy-table
                :data="tableData"
                border
                height="230"
                :span-method="
                  (row) => {
                    return spanMethod(row, ['updateTime','updateUserId'], tableData)
                  }
                "
                style="width: 100%"
              >
                <cols />
              </qy-table>
            </div>
          </div>
        </el-form-item>
      </el-col>
    </div>
    <!-- 操作日志详细 -->
    <logDialog v-if="open" :open="open" :detail="form" @close="open = false" />
  </div>
</template>
<script setup>
// import { RequestAPI } from '@api/index'
import { RequestAPI } from '@api/index'
import { useCol } from '@qiyin/hooks'
import { spanMethod } from '@qiyin/utils'
import { formatDate } from '@/utils/index'
import dayjs from 'dayjs'
// import logDialog from './logDialog.vue'

const props = defineProps({
  flowRecords: {
    type: Array,
    default: []
  }
})

const { cols } = useCol(
  [
    {
      label: '更新时间',
      prop: 'updateTime',
      render(h, { row }) {
        return dayjs(new Date(row.updateTime)).format('YYYY-MM-DD HH:mm:ss')
      },
      width: 160
    },
    {
      label: '操作人',
      prop: 'updateUserId',
      type: 'profile',
      profiles: ({ row }) => [
        {
          label: row.updateUserName,
          value: row.updateUserId
        }
      ],
      width: 120
    },
    {
      label: '操作类型',
      prop: 'recordType',
      width: 120
    },
    {
      label: '名称',
      prop: 'name'
    },
    {
      label: '部件',
      prop: 'widgetName'
    },
    {
      label: '新值',
      prop: 'newValue'
    },
    {
      label: '旧值',
      prop: 'oldValue'
    }
  ],
  { showOverflowTooltip: true }
)
const tableData = ref([])
const open = ref(false)
const form = ref({})

async function init() {
  tableData.value = props.flowRecords
}

init()
</script>
