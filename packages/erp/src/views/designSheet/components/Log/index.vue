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
                
                style="width: 100%"
              >
                <cols />
                <!-- <el-table-column label="操作">
                  <template #default="scope">
                    <el-button
                      type="primary"
                      link
                      icon="View"
                      @click="handleView(scope.row, scope.index)"
                    >
                      详细
                    </el-button>
                  </template>
                </el-table-column> -->
              </qy-table>
            </div>
          </div>
        </el-form-item>
      </el-col>
    </div>
    <!-- 操作日志详细 -->
    <logDialog
    v-if="open"
    :open="open"
    :detail="form"
    @close="open = false"
    />
  </div>
</template>
<script setup>
// import { RequestAPI } from '@api/index'

import { useCol } from '@qiyin/hooks'

import logDialog from './logDialog.vue'
import { timeFormat } from '@qiyin/utils'
const props = defineProps({
  code: {
    type: String,
    default: ''
  },
  conditions: {
    type: String,
    default: ''
  },
  getBinLogApi: {
    type: Function,
    default: () => {}
  }
})

const queryForm = reactive({
  page: 1,
  pageSize: 20,
  code: '',
  conditions: '',
  category: [],
  type: '',
  required: '',
  map: {}
})

const { cols } = useCol([
 {
    label: '操作名称',
    prop: 'name'
  },
  {
    label: '操作类型',
    prop: 'recordType'
  },
  {
    label: '操作人员',
    prop: 'updateUserName'
  },
  {
    label: '操作前状态',
    prop: 'oldValue'
  },
  {
    label: '操作后状态',
    prop: 'newValue'
  },
  {
    label: '操作时间',
    prop: 'updateTime',
    formatter: timeFormat,
  }
])
const logList = ref([])
const tableData = ref([])
const open = ref(false)
const form = ref({})

async function init() {
  const res = await props.getBinLogApi({
    ...queryForm,
    designId: props.code,
    conditions: props.conditions
  })
  // res.forEach((element) => {
  //   element.operateTime2 = formatDate(element.operateTime)
  // })
  tableData.value = res.data
}

/** 详细按钮操作 */
async function handleView(row) {
  open.value = true
  form.value = row
}

init()
</script>
