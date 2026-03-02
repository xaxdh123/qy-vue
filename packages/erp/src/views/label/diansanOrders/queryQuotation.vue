<template>
  <qy-dialog
    :model-value="props.open"
    width="1296px"
    top="20px"
    destroy-on-close
    draggable
    layout="[]"
    @cancel="handleClosed"
  >
    <el-form inline>
      <div class="flex justify-between">
        <div>
          <el-form-item>
            <el-input
              v-model="queryForm.fileName"
              clearable
              style="width: 200px"
            />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleSubmit"> 添加 </el-button>
          </el-form-item>
        </div>
        <div>
          <el-button type="primary" @click="handleBatchSubmit">
            批量添加
          </el-button>
        </div>
      </div>
    </el-form>

    <qy-table
      id="out-table"
      ref="tableRef"
      :data="tableData"
      row-key="designCode"
      border
      height="500"
    >
      <cols />
    </qy-table>
    <template #footer>
      <div class="w-full text-center">
        <el-button
          :loading="isLoading"
          type="primary"
          class="w-[180px]"
          @click="ExrelFunc"
        >
          导出excel
        </el-button>
      </div>
    </template>
  </qy-dialog>
</template>

<script setup name="User" lang="jsx">
import to from 'await-to-js'
import { BoardAPI, DianSanAPI } from '@api/index'
import { reactive, ref, computed, getCurrentInstance } from 'vue'
import { useRoute } from 'vue-router'
import { Eleme } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { RootAPI } from '@/api/system'
import qyDialog from '@qiyin/components/qyDialog/index.vue'
import { usePaginationSelect, useCol, useCreateInstance } from '@qiyin/hooks'
import datchSubmitIndex from './batchSubmit'
import { amountFormatter, YYYYMMDD } from '@qiyin/utils'
import Exrel from '@/plugins/download'
import {exportPreviewIp} from '@/utils/xlsx'


const createInstance = useCreateInstance(getCurrentInstance())

const queryForm = reactive({
  fileName: ''
})

const props = defineProps({
  open: {
    type: Boolean,
    default: false
  }
})

const isLoading = ref(false)
const tableData = ref([])
const route = useRoute()

const { cols, updateCol } = useCol(
  computed(() => {
    let nemuData = [
      {
        type: 'setup'
      },
      {
        label: '文件名',
        prop: 'fileName',
        width: 140,
        copy: true
      },
      {
        label: '订单号',
        prop: 'thirdOrderNo'
      },

      {
        label: '店铺',
        prop: 'storeName'
      },
      {
        label: '客户ID',
        prop: 'thirdUserNick'
      },
      {
        label: '实付金额',
        prop: 'totalPay',
        formatter: (a, b, v) => amountFormatter(v / 100)
      },
      {
        label: '操作',
        prop: 'setting',
        render(h, { row }) {
          return (
            <div>
              <el-button
                type="primary"
                link
                onClick={() => {
                  refresh(row.fileName)
                }}
              >
                查找
              </el-button>
              <el-button
                type="primary"
                link
                onClick={() => {
                  tableData.value = tableData.value.filter(
                    (val) => val.fileName !== row.fileName
                  )
                }}
              >
                删除
              </el-button>
            </div>
          )
        }
      }
    ]
    return nemuData
  }),
  { showOverflowTooltip: true, id: 'erpFileDesignCreat' }
)

const emit = defineEmits(['add', 'close'])

async function handleSubmit() {
  if(queryForm.fileName === '') return ElMessage.warning('请输入文件名')
  const [err, res] = await to(
    DianSanAPI.getOrderByFileName({
      fileName: queryForm.fileName
    })
  )
  if (!err) {
    tableData.value.push({ ...res.data, fileName: queryForm.fileName })
    if (!res.data) {
      ElMessage.error('查找失败，请重新查找！！！')
    }
  }
}

async function refresh(data) {
  const [err, res] = await to(
    DianSanAPI.getOrderByFileName({
      fileName: data
    })
  )
  if (!err) {
    if(tableData.value.findIndex(val=>val.fileName === data)){
      tableData.value[tableData.value.findIndex(val=>val.fileName === data)] = res.data
    }
    if (!res.data) {
      ElMessage.error('查找失败，请重新查找！！！')
    }
  }
}

// 导出
async function ExrelFunc() {
  isLoading.value = true
  exportPreviewIp(tableData.value)
  // await Exrel.Excel('out-table')
  isLoading.value = false
}

function handleBatchSubmit() {
  const { destroy } = createInstance(
    <datchSubmitIndex
      open
      title="输入文件名, 每行一条"
      onClose={() => destroy()}
      onAdd={(data) => {
        tableData.value.push(...data)
        destroy()
      }}
    />
  )
}

function handleClosed() {
  emit('close')
}
</script>
<style scoped>
:deep(.el-tooltip__trigger) {
  width: 100% !important;
}

:deep(.el-upload--text) {
  height: 100% !important;
  width: 100% !important;
}
</style>
