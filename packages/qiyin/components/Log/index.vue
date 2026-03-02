<template>
  <div>
    <div class="mt-8">
      <el-col :span="24">
        <el-form-item label="日志">
          <div style="width: 100%">
            <div class="table-wrapper">
              <el-table
                :data="tableData"
                border
                height="230"
                style="width: 100%"
              >
                <cols />
                <el-table-column label="操作">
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
                </el-table-column>
              </el-table>
            </div>
          </div>
        </el-form-item>
      </el-col>
    </div>
    <!-- 操作日志详细 -->
    <logDialog v-if="open" :open="open" :detail="form" @close="open = false" :getBingLogDetailsApi="props.getBingLogDetailsApi"/>
  </div>
</template>
<script setup>
import { useCol } from '@qiyin/hooks'
import logDialog from './logDialog.vue'
import { YYYYMMDD } from '@qiyin/utils';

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
  },
  getBingLogDetailsApi: {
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
    label: '日志编号',
    prop: 'zLogId'
  },
  {
    label: '操作类型',
    prop: 'operateAction'
  },
  {
    label: '操作人员',
    prop: 'operateUser'
  },
  {
    label: '接口名称',
    prop: 'requestUrl'
  },
  {
    label: '操作日期',
    prop: 'operateTime2'
  }
])
const logList = ref([])
const tableData = ref([])
const open = ref(false)
const form = ref({})

async function init() {
  // const res = await RequestAPI.getBinLog({
    const res = await props.getBinLogApi({
    ...queryForm,
    code: props.code,
    conditions: props.conditions
  })
  res.forEach((element) => {
    element.operateTime2 = YYYYMMDD(element.operateTime)
  })
  tableData.value = res
}

/** 详细按钮操作 */
async function handleView(row) {
  open.value = true
  form.value = row
}

init()
</script>
