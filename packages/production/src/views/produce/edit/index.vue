<template>
  <div class="px-40">
    <div v-if="!loading">
      <div>
        <h2
          class="pl-2 border-l-4 border-solid border-blue-500 border-t-0 border-r-0 border-b-0"
        >
          大单编辑
        </h2>
        <div>
          <el-form>
            <el-descriptions class="margin-top" border :column="3">
              <el-descriptions-item label="生产大单No">{{
                taskDetail.flowProduceNo
              }}</el-descriptions-item>
              <el-descriptions-item label="三方订单号">{{
                taskDetail.systemOrderNo
              }}</el-descriptions-item>
              <el-descriptions-item label="当前状态">{{
                taskDetail.orderExtra.statusName
              }}</el-descriptions-item>
              <el-descriptions-item label="最新进度">{{
                taskDetail.orderExtra.flowLastestProgressInfo
              }}</el-descriptions-item>
              <el-descriptions-item label="最新更新时间">{{
                YYYYMMDD(taskDetail.orderExtra.flowLastestProgressTime)
              }}</el-descriptions-item>
              <el-descriptions-item label="已排/部件总数"
                >{{ setNullValue(taskDetail.orderExtra?.arrangedWidgetCount) }}
                /
                {{
                  setNullValue(taskDetail.orderExtra?.totalWidgetNum)
                }}</el-descriptions-item
              >
              <el-descriptions-item label="完成/部件总数"
                >{{ setNullValue(taskDetail.orderExtra.completeWidgetCount) }} /
                {{
                  setNullValue(taskDetail.orderExtra.totalWidgetNum)
                }}</el-descriptions-item
              >
              <el-descriptions-item label="完成/任务总数"
                >{{ setNullValue(taskDetail.orderExtra?.completeProcessCount) }}
                /
                {{
                  setNullValue(taskDetail.orderExtra?.totalProcessNum)
                }}</el-descriptions-item
              >
              <el-descriptions-item label="来源">{{
                taskDetail.flowProduceFrom
              }}</el-descriptions-item>
              <el-descriptions-item label="店铺">
                <el-input v-model="taskDetail.flowStoreName"></el-input>
              </el-descriptions-item>
              <el-descriptions-item label="客户旺旺">
                <el-input v-model="taskDetail.flowTbName"></el-input>
              </el-descriptions-item>
              <el-descriptions-item label="跟单人员">
                <el-input v-model="taskDetail.thirdUserNick"></el-input>
              </el-descriptions-item>
              <el-descriptions-item label="标志">
                <el-select
                  class="w-full"
                  v-model="taskDetail.orderExtra.markList"
                >
                  <el-option
                    v-for="opt in configs"
                    :label="opt.globalValue"
                    :value="opt.globalKey"
                  ></el-option>
                </el-select>
              </el-descriptions-item>
              <el-descriptions-item label="客服备注">
                <el-input
                  v-model="taskDetail.productMain.flowProductRemark"
                ></el-input>
              </el-descriptions-item>
              <el-descriptions-item label="收件人">
                <el-input v-model="taskDetail.flowRecvName"></el-input>
              </el-descriptions-item>
              <el-descriptions-item label="收件人电话">
                <el-input v-model="taskDetail.flowRecvPhone"></el-input
              ></el-descriptions-item>
              <el-descriptions-item label="地址">
                <el-input v-model="taskDetail.flowRecvAddress"></el-input
              ></el-descriptions-item>
              <el-descriptions-item label="详细地址">
                <el-input v-model="taskDetail.flowRecvArea"></el-input>
              </el-descriptions-item>
              <el-descriptions-item label="定稿时间">
                <el-date-picker
                  v-model="taskDetail.orderDesignedTime"
                  type="datetime"
                  class="w-full"
                />
              </el-descriptions-item>
              <el-descriptions-item label="计划完成时间">
                <el-date-picker
                  v-model="taskDetail.orderPlanCompleteTime"
                  type="datetime"
                  class="w-full"
                />
              </el-descriptions-item>
              <el-descriptions-item label="二维码">
                <el-popover placement="right" :width="230" trigger="hover">
                  <qrcode-vue :value="qrcode" :size="200" level="L" />
                  <template #reference>
                    <qrcode-vue :value="qrcode" :size="50" level="L" />
                  </template>
                </el-popover>
              </el-descriptions-item>
            </el-descriptions>
          </el-form>
        </div>
      </div>
    </div>
    <div v-else>
      <el-skeleton animated :rows="16" />
    </div>
  </div>
</template>
<script setup lang="tsx" name="EditProduceOrder">
import { ProduceAPI } from '@api/index'
import to from 'await-to-js'
import { useRoute } from 'vue-router'
import { useFormItem, useCol } from '@qiyin/hooks'
import { ref } from 'vue'
import { useConfig, useBottomBar } from '@/hooks'
import { isEmpty, YYYYMMDD } from '@qiyin/utils'
import type {
  ProduceFlowOrderDto,
  ProduceFlowOrderVo
} from '@api/data-contracts'
import OrderDetail from '../../produce/list/orderDetail.vue'
import dayjs from 'dayjs'
import QrcodeVue from 'qrcode.vue'
import { ElButton } from 'element-plus'

const details = ref<ProduceFlowOrderDto>({})
const taskDetail = ref<ProduceFlowOrderVo>(null)
const loading = ref(true)
const submitLoading = ref(false)
const route = useRoute()
const qrcode = ref()

const { mapping, configs, getConfig } = useConfig(12)

useBottomBar((h) => {
  return (
    <ElButton
      type="primary"
      loading={submitLoading.value}
      onClick={() => submit()}
    >
      提交
    </ElButton>
  )
}, { id: 'EditProduceOrder'})

const { cols: typesettingCols } = useCol([
  {
    label: '大版No',
    prop: 'typesetNo',
    width: 180
  },
  {
    label: '大版保存路径',
    prop: 'warehouseInfo',
    width: 180
  },
  {
    label: '纸张类型',
    prop: 'machineType'
  },
  {
    label: '长',
    prop: 'length'
  },
  {
    label: '宽',
    prop: 'width'
  },
  {
    label: '真实数量',
    prop: 'count'
  },
  {
    label: '总计',
    prop: 'total'
  },
  {
    label: '供应商',
    prop: 'supply'
  }
])

const setNullValue = (val: any) => (isEmpty(val) ? '-' : val)
const { cols: taskOrderCols } = useCol(
  [
    {
      label: '任务单号',
      prop: 'taskOrderNo',
      width: 180,
      render(h, { row }) {
        return (
          <div>
            <router-link
              to={{
                name: 'TaskOrderDetail',
                query: { order: row.taskOrderNo }
              }}
              class="text-blue-600 underline cursor-pointer"
            >
              {row.taskOrderNo}
            </router-link>
          </div>
        )
      }
    },
    {
      label: '工序编码',
      prop: 'processCode',
      width: 180
    },
    {
      label: '工序名称',
      prop: 'processName'
    },
    {
      label: '机器编码',
      prop: 'machineCode'
    },
    {
      label: '机器名称',
      prop: 'machineName'
    },
    {
      label: '工厂编码',
      prop: 'workshopCode'
    },
    {
      label: '工厂名称',
      prop: 'workshopName'
    },
    {
      label: '任务状态',
      prop: 'orderExtra.statusName'
    },
    {
      label: '任务完成数量',
      prop: 'orderExtra.taskOrderCompleteCount'
    },
    {
      label: '任务总数',
      prop: 'orderExtra.taskOrderTotalCount'
    },
    {
      label: '任务真实耗损',
      prop: 'orderExtra.taskOrderActualWaste'
    },
    {
      label: '任务计划耗损',
      prop: 'orderExtra.taskOrderPlanWaste'
    },
    {
      label: '任务真实数量',
      prop: 'orderExtra.taskOrderActualAmount'
    }
  ],
  {
    showOverflowTooltip: true
  }
)

const { cols: arrangeOrderCols } = useCol(
  [
    {
      label: '排单号',
      prop: 'normalArrangeNo',
      width: 180,
      render(h, { row }) {
        return (
          <div>
            <router-link
              to={{
                name: 'ArrangeOrderDetail',
                query: { normalArrangeNo: row.normalArrangeNo }
              }}
              class="text-blue-600 underline cursor-pointer"
            >
              {row.normalArrangeNo}
            </router-link>
          </div>
        )
      }
    },
    {
      label: '大版号',
      prop: 'typesettingNo',
      width: 180
    },
    {
      label: '排单名',
      prop: 'normalArrangeName'
    },
    {
      label: '加工类型',
      prop: 'normalArrangeType'
    },
    {
      label: '货品数量',
      prop: 'normalArrangeCount'
    },
    {
      label: '耗损数量',
      prop: 'normalArrangeWaste'
    },
    {
      label: '备注',
      prop: 'normalArrangeRemark'
    },
    {
      label: '材质SKU编码',
      prop: 'materialSkuCode'
    },
    {
      label: '材质SKU名称',
      prop: 'materialSkuName'
    }
  ],
  {
    showOverflowTooltip: true
  }
)

async function submit() {
  submitLoading.value = true
  const [err, res] = await to(
    ProduceAPI.updateFlowOrder({
      flowStoreName: taskDetail.value.flowStoreName,
      flowTbName: taskDetail.value.flowTbName,
      thirdUserNick: taskDetail.value.thirdUserNick,
      flowStoreName: taskDetail.value.flowStoreName,
      flowStoreName: taskDetail.value.flowStoreName,
      flowStoreName: taskDetail.value.flowStoreName,
      flowStoreName: taskDetail.value.flowStoreName,
      flowStoreName: taskDetail.value.flowStoreName,
      flowStoreName: taskDetail.value.flowStoreName,
      flowStoreName: taskDetail.value.flowStoreName,
      flowStoreName: taskDetail.value.flowStoreName
    })
  )
  submitLoading.value = false
}

async function init() {
  loading.value = true
  await getConfig()
  console.log(mapping)
  const [err, res] = await to(
    ProduceAPI.getProduceFlowDetails({
      flowOrderNo: route.query.flowProduceNo as string
    })
  )
  if (!err) {
    details.value = res.data
    taskDetail.value = details.value[0]
  }
  const [errr, ress] = await to(
    ProduceAPI.qrCodeProduceFlow({
      baseCode: route.query.flowProduceNo as string
    })
  )
  if (!errr) {
    qrcode.value = ress.data.url
  }
  loading.value = false
}

init()
</script>
