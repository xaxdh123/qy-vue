<template>
  <div class="mx-auto">
    <div v-if="!loading">
      <router-link
        :to="{ name: 'ArrangeOrderList' }"
        class="hover:text-blue-500 transition-colors"
      >
        <el-icon :size="24" style="margin: auto">
          <Back />
        </el-icon>
        <span class="text-3xl">排单详情</span>
      </router-link>
      <div class="mt-2">
        <div>
          <el-descriptions class="margin-top" border :column="isTablet ? 4 : 2">
            <el-descriptions-item label="排单号"
              >{{ taskDetail.normalArrangeNo }}
            </el-descriptions-item>
            <el-descriptions-item label="排单名"
              >{{ taskDetail.normalArrangeName }}
            </el-descriptions-item>
            <el-descriptions-item label="创建时间"
              >{{ YYYYMMDD(taskDetail.createTime) }}
            </el-descriptions-item>
            <el-descriptions-item label="大版号"
              >{{ taskDetail.typesettingNo }}
            </el-descriptions-item>
            <el-descriptions-item label="加工类型"
              >{{ taskDetail.normalArrangeTypeName }}
            </el-descriptions-item>
            <el-descriptions-item label="纸张类型"
              >{{ taskDetail.normalMachineTypeName }}
            </el-descriptions-item>
            <el-descriptions-item label="预估生产数量"
              >{{ taskDetail.normalArrangePlanOutputCount }}
            </el-descriptions-item>
            <el-descriptions-item label="实际生产数量"
              >{{ taskDetail.normalArrangeRealOutputCount }}
            </el-descriptions-item>
            <el-descriptions-item label="预估需求数量"
              >{{ taskDetail.normalArrangePlanInputCount }}
            </el-descriptions-item>
            <el-descriptions-item label="实际物料数量"
              >{{ taskDetail.normalArrangeRealInputCount }}
            </el-descriptions-item>
            <el-descriptions-item label="物料填充状态"
              >{{ fillStatus[taskDetail.fillStatus] }}
            </el-descriptions-item>
            <el-descriptions-item label="备注"
              >{{ taskDetail.normalArrangeRemark }}
            </el-descriptions-item>
            <el-descriptions-item label="二维码">
              <el-popover placement="right" :width="230" trigger="hover">
                <qrcode-vue :value="qrcode" :size="200" level="M" />
                <template #reference>
                  <qrcode-vue :value="qrcode" :size="50" level="M" />
                </template>
              </el-popover>
            </el-descriptions-item>
          </el-descriptions>
        </div>
      </div>
      <div>
        <h2
          class="pl-2 border-l-4 border-solid border-blue-500 border-t-0 border-r-0 border-b-0"
        >
          原材料信息
        </h2>
        <div>
          <el-table
            class="source"
            row-key="flowProduceNo"
            :data="taskDetail.arrangeOrderSourceList"
            height="100%"
            border
          >
            <colsMaterials />
          </el-table>
        </div>
      </div>
      <div>
        <h2
          class="pl-2 border-l-4 border-solid border-blue-500 border-t-0 border-r-0 border-b-0"
        >
          最新进度图
        </h2>
        <schedule
          class="source sm:w-[500px] w-[1200px] sm:h-[300px] h-[600px] mx-auto bg-gray-50"
          :scaleX="0.85"
          :scaleY="0.6"
          :chartWidth="isTablet ? 1200 : 500"
          :chartHeight="isTablet ? 600 : 300"
          :flow-produce-no="taskDetail.normalArrangeNo"
          :getApi="ArrangeAPI.getNodeByNormal"
          code="normalArrangeNo"
        />
      </div>
      <div>
        <h2
          class="pl-2 border-l-4 border-solid border-blue-500 border-t-0 border-r-0 border-b-0"
        >
          大版列表
        </h2>
        <div>
          <TypesettingsTable
            :data="details?.arrangeOrderNormalVoList[0]?.typesettingNewList"
            v-compute.target
            v-loading="loading"
          ></TypesettingsTable>
        </div>
      </div>
      <div>
        <h2
          class="pl-2 border-l-4 border-solid border-blue-500 border-t-0 border-r-0 border-b-0"
        >
          任务单列表
        </h2>
        <div>
          <el-table
            row-key="flowProduceNo"
            :data="details.arrangeOrderNormalVoList[0].taskOrderVoList"
            height="100%"
            border
          >
            <taskOrderCols />
          </el-table>
        </div>
      </div>
      <div>
        <h2
          class="pl-2 border-l-4 border-solid border-blue-500 border-t-0 border-r-0 border-b-0"
        >
          大单详情
        </h2>
        <div>
          <el-table
            row-key="flowProduceNo"
            :data="details.produceFlowOrderList"
            height="100%"
            border
          >
            <orderCols />
          </el-table>
        </div>
      </div>
    </div>
    <div v-else>
      <el-skeleton animated :rows="16" />
    </div>
  </div>
</template>
<script setup lang="tsx">
import type { PropType } from 'vue'
import { ArrangeAPI } from '@api/index'
import to from 'await-to-js'
import { useRoute } from 'vue-router'
import { useFormItem, useCol } from '@qiyin/hooks'
import { ref, computed, watch } from 'vue'
import { useConfig, useBottomBar } from '@/hooks'
import { isEmpty, YYYYMMDD, timeFormat } from '@qiyin/utils'
import type {
  ProduceFlowOrderDto,
  ProduceArrangeOrderNormalVo
} from '@api/data-contracts'
import OrderDetail from '@/views/produce/list/orderDetail.vue'
import dayjs from 'dayjs'
import QrcodeVue from 'qrcode.vue'
import {
  ElForm,
  ElButton,
  ElTable,
  ElMessage,
  ElMessageBox,
  ElPopover,
  ElImage,
  ElIcon
} from 'element-plus'
import { Picture as IconPicture } from '@element-plus/icons-vue'
import {
  orderList as orderLists,
  taskOrderList,
  typesettingList,sourceList
  produce
} from '@/utils/dataList.jsx'
import schedule from '@/components/flowChart/index'
import { useBreakpoints } from '@vueuse/core'
import TypesettingsTable from '@/components/TypesettingsTable'

const props = defineProps({
  flowProduceNo: String as PropType<string>
})

const breakpoints = useBreakpoints({
  tablet: 640,
  laptop: 1024,
  desktop: 1280
})

const isTablet = ref(breakpoints.tablet)
const fillStatus = {
  0: '无需填充',
  1: '已填充',
  2: '等待填充'
}
const details = ref<ProduceFlowOrderDto>({})
const taskDetail = ref<ProduceArrangeOrderNormalVo>(null)
const loading = ref(true)
const route = useRoute()
const qrcode = ref()

const { mapping, configs, getConfig } = useConfig(11)

const { cols: typesettingCols } = useCol(typesettingList, {
  formatter(row, col, value) {
    return value === 'null' ? '' : value
  }
})

const setNullValue = (val: any) => (isEmpty(val) ? '-' : val)

const { cols: colsMaterials } = useCol(sourceList)

const { cols: taskOrderCols } = useCol(taskOrderList, {
  showOverflowTooltip: true
})

const { cols: orderCols } = useCol(produce, {
  showOverflowTooltip: true,
  width: 140,
  defaultValue: '-'
})


async function init() {
  loading.value = true
  await getConfig()
  console.log(mapping)
  const [err, res] = await to(
    ArrangeAPI.getDetails({
      normalArrangeNo: props.flowProduceNo as string
    })
  )
  if (!err) {
    details.value = res.data
    taskDetail.value = details.value.arrangeOrderNormalVoList[0]
  }
  const [errr, ress] = await to(
    ArrangeAPI.qrOrderNormal({
      baseCode: props.flowProduceNo as string
    })
  )
  if (!errr) {
    qrcode.value = ress.data.url
  }
  loading.value = false
}

init()
</script>
<style lang="scss">
.source {
  .el-table__cell {
    padding: 0 !important;
    color: black !important;
  }
  .el-table .el-table__header-wrapper th,
  .el-table .el-table__fixed-header-wrapper th {
    height: auto !important;
    color: black !important;
  }
}
</style>
