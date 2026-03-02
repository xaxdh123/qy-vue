<template>
  <div>
    <div v-if="!loading">
      <router-link
        :to="{ name: 'OrderList' }"
        class="hover:text-blue-500 transition-colors"
      >
        <el-icon :size="24" style="margin: auto">
          <Back />
        </el-icon>
        <span class="text-3xl">大单详情</span>
      </router-link>
      <div class="mt-2">
        <div>
          <el-descriptions class="margin-top" border :column="3">
            <el-descriptions-item label="生产大单No"
              >{{ taskDetail.flowProduceNo }}
            </el-descriptions-item>
            <el-descriptions-item label="三方订单号"
              >{{ taskDetail.systemOrderNo }}
            </el-descriptions-item>
            <el-descriptions-item label="当前状态"
              >{{ taskDetail.orderExtra.statusName }}
            </el-descriptions-item>

            <el-descriptions-item label="大版号"
              >{{ taskDetail.orderExtra?.typesettingNo }}
            </el-descriptions-item>
            <el-descriptions-item label="创建人"
              >{{ taskDetail.flowCreateUserName }}
            </el-descriptions-item>
            <el-descriptions-item label="大单标志"
              >{{ taskDetail.orderExtra?.markName }}
            </el-descriptions-item>

            <el-descriptions-item label="最新进度"
              >{{ taskDetail.orderExtra.flowLastestProgressInfo }}
            </el-descriptions-item>
            <el-descriptions-item label="最新更新时间"
              >{{ YYYYMMDD(taskDetail.orderExtra.flowLastestProgressTime) }}
            </el-descriptions-item>
            <el-descriptions-item label="已排/部件总数"
              >{{ setNullValue(taskDetail.orderExtra?.arrangedWidgetCount) }} /
              {{ setNullValue(taskDetail.orderExtra?.totalWidgetNum) }}
            </el-descriptions-item>
            <el-descriptions-item label="完成/部件总数"
              >{{ setNullValue(taskDetail.orderExtra.completeWidgetCount) }} /
              {{ setNullValue(taskDetail.orderExtra.totalWidgetNum) }}
            </el-descriptions-item>
            <el-descriptions-item label="完成/任务总数"
              >{{ setNullValue(taskDetail.orderExtra?.completeProcessCount) }} /
              {{ setNullValue(taskDetail.orderExtra?.totalProcessNum) }}
            </el-descriptions-item>
            <el-descriptions-item label="来源"
              >{{ taskDetail.flowProduceFrom }}
            </el-descriptions-item>

            <el-descriptions-item label="店铺"
              >{{ taskDetail.flowStoreName }}
            </el-descriptions-item>
            <el-descriptions-item label="客户旺旺"
              >{{ taskDetail.flowTbName }}
            </el-descriptions-item>
            <el-descriptions-item label="跟单人员"
              >{{ taskDetail.thirdUserName }}
            </el-descriptions-item>

            <el-descriptions-item label="样品信息"
              >{{ taskDetail.flowSampleInfo }}
            </el-descriptions-item>
            <el-descriptions-item label="快递信息"
              >{{ taskDetail.isPostage }}
            </el-descriptions-item>
            <el-descriptions-item label="支付方式"
              >{{ taskDetail.payType }}
            </el-descriptions-item>

            <el-descriptions-item label="收件人"
              >{{ taskDetail.flowRecvName }}
            </el-descriptions-item>
            <el-descriptions-item label="收件人电话"
              >{{ taskDetail.flowRecvPhone }}
            </el-descriptions-item>
            <el-descriptions-item label="地址/详细地址" width="300">
              <div class="w-[300px] break-words">
                <div class="w-full break-words">
                  {{ taskDetail.flowRecvAddress }}
                </div>
                <div class="w-full break-words">
                  {{ taskDetail.flowRecvArea }}
                </div>
              </div>
            </el-descriptions-item>
            <!-- <el-descriptions-item label="详细地址"
              >{{ taskDetail.flowRecvArea }}
            </el-descriptions-item>
            <el-descriptions-item label="详细地址"
              >{{ taskDetail.flowRecvArea }}
            </el-descriptions-item>
            <el-descriptions-item label="详细地址"
              >{{ taskDetail.flowRecvArea }}
            </el-descriptions-item> -->
            <el-descriptions-item label="定稿时间"
              >{{ YYYYMMDD(taskDetail.orderDesignedTime) }}
            </el-descriptions-item>
            <el-descriptions-item label="计划完成时间"
              >{{ YYYYMMDD(taskDetail.orderPlanCompleteTime) }}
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
        </div>
      </div>
      <div>
        <h2
          class="pl-2 border-l-4 border-solid border-blue-500 border-t-0 border-r-0 border-b-0 flex justify-between"
        >
          货品详情
          <div class="flex justify-end mb-2">
            <el-button @click="setExpand(true)">展开</el-button>
            <el-button @click="setExpand(false)">折叠</el-button>
          </div>
        </h2>
        <div>
          <widgets ref="widgetRef" :widgets="products" />
        </div>
      </div>
      <div>
        <h2
          class="pl-2 border-l-4 border-solid border-blue-500 border-t-0 border-r-0 border-b-0"
        >
          最新进度图
        </h2>

        <schedule
          class="w-[80vw] h-[600px] mx-auto bg-gray-50"
          :scaleX="0.85"
          :scaleY="0.6"
          :chart-height="600"
          :chart-width="1500"
          :flow-produce-no="taskDetail.flowProduceNo"
          :get-api="ProduceAPI.getNodeList"
          code="flowProduceNo"
        />
      </div>
      <div>
        <h2
          class="pl-2 border-l-4 border-solid border-blue-500 border-t-0 border-r-0 border-b-0"
        >
          设计图详情
        </h2>
        <div>
          <el-table
            row-key="flowProduceNo"
            :data="taskDetail.designList"
            height="100%"
            border
          >
            <flowTypesettingNo />
          </el-table>
        </div>
      </div>
      <div>
        <div>
          <h2
            class="pl-2 border-l-4 border-solid border-blue-500 border-t-0 border-r-0 border-b-0"
          >
            排单详情
          </h2>
          <div
            v-for="i in details.arrangeOrderNormalVoList"
            class="p-4 border border-solid border-gray-400 rounded mb-2"
          >
            <span class="font-bold mb-2 text-lg"
              >排单号: {{ i.normalArrangeNo }}</span
            >
            <ArrangeOrderDetail :detail="i" />
          </div>
        </div>
      </div>
    </div>
    <div v-else>
      <el-skeleton animated :rows="16" />
    </div>
  </div>
</template>
<script setup lang="jsx" name="OrderDetail">
import { ProduceAPI, MainAPI } from '@api/index'
import to from 'await-to-js'
import { useRoute } from 'vue-router'
import { useFormItem, useCol, useCreateInstance, useReload } from '@qiyin/hooks'
import { ref, computed } from 'vue'
import { useConfig, useBottomBar } from '@/hooks'
import { isEmpty, YYYYMMDD, timeFormat } from '@qiyin/utils'
import OrderDetail from '../../produce/list/orderDetail.vue'
import dayjs from 'dayjs'
import QrcodeVue from 'qrcode.vue'
import widgets from '@/components/qiyin/dadan/widgets/widgets.vue'
import {
  ElForm,
  ElButton,
  ElTable,
  ElMessage,
  ElMessageBox,
  ElPopover,
  ElImage,
  ElIcon,
  ElUpload,
  ElInput
} from 'element-plus'
import {
  orderList as orderLists,
  taskOrderList,
  typesettingList
} from '@/utils/dataList.jsx'
import schedule from '@/components/flowChart/index.vue'
import ArrangeOrderDetail from '@/components/ArrangeOrderDetail'

const open = ref(false)
const lists = ref()
const createInstance = useCreateInstance()
const widgetRef = ref(null)
const details = ref({})
const taskDetail = ref(null)
const loading = ref(true)
const route = useRoute()
const qrcode = ref()
const products = ref([])
const { mapping, configs, getConfig } = useConfig(11)

const { cols: flowTypesettingNo } = useCol([
  {
    type: 'selection',
    reserveSelection: true
  },
  {
    label: '设计编码',
    prop: 'designCode',
    width: '200'
  },
  {
    label: '设计师',
    prop: 'designerName',
    width: '100'
  },
  {
    label: '缩略图',
    prop: 'designImage',
    type: 'image',
    width: '100',
    image: {
      size: 64,
      compressor: {
        w: 64,
        h: 64
      }
    }
  },
  {
    label: '路径',
    prop: 'designFsPath',
    showOverflowTooltip: true
  },
  {
    label: '设计时间',
    prop: 'designedTime',
    formatter: timeFormat
  },
  {
    label: '操作',
    width: '100',
    render(h, { row }) {
      return (
        <ElButton
          type="primary"
          size="small"
          onClick={() => {
            editFile(row)
          }}
        >
          修改图片
        </ElButton>
      )
    }
  }
])

const { cols: typesettingCols } = useCol(typesettingList)

const setNullValue = (val) => (isEmpty(val) ? '-' : val)
const { cols: taskOrderCols } = useCol(taskOrderList, {
  showOverflowTooltip: true
})
const { cols: arrangeOrderCols } = useCol(orderLists, {
  showOverflowTooltip: true
})

function editFile(data) {
  const lists = ref()

  const { destroy: d } = createInstance(
    <qyDialog
      model-value={true}
      onConfirm={() => handleConfirm(data, d)}
      onCancel={() => d()}
      title="修改图片"
      confirmProps={computed(() => {
        return {
          title: '确认提交',
          loading: loading.value
        }
      })}
      width="1250px"
    >
      <div class={'w-full flex'}>
        <div>上传文件</div>
        <uploadImage
          class="ml-2 !w-[128px] !h-[128px]"
          modelValue={lists.value}
          onSuccessUpload={(data) => {
            lists.value = data[0]?.url ? data[0]?.url : ''
          }}
        />
      </div>
    </qyDialog>
  )

  async function handleConfirm(data, d) {
    const [err, res] = await to(
      ProduceAPI.updateDesign({
        produceDesignId: data.produceDesignId,
        designImage: lists.value
      })
    )
    if (!err) {
      ElMessage.success('修改成功')
      init()
      d()
    }
  }
}

async function init() {
  loading.value = true
  await getConfig()
  const [err, res] = await to(
    ProduceAPI.getProduceFlowDetails({
      flowOrderNo: route.query.flowProduceNo
    })
  )
  if (!err) {
    details.value = res.data
    console.log(details.value,'details')
    taskDetail.value = details.value[0]
  }
  let data = {
    baseCode: details.value[0].flowProduceNo
  }
  const [errr, ress] = await to(ProduceAPI.qrCodeProduceFlow(data))
  if (!errr) {
    qrcode.value = ress.data.url
  }
  await getMain()

  loading.value = false
}

async function getMain() {
  const [err, res] = await to(
    MainAPI.getProductAttr([taskDetail.value.productMain.flowProductId])
  )
  if (err) {
    ElMessage.error('获取货品详情错误')
    return
  }
  products.value = res?.data
}

function setExpand(status) {
  widgetRef.value?.setExpand(status)
}

init()

useReload('flowProduceNo', () => {
  init()
})
</script>
