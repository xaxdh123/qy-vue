<template>
  <div>
    <div v-compute class="flex">
      <div v-if="props.productionSelect.length" class="mb-2">
        已关联过的订单:<el-tag type="primary" class="mb-1 ml-2" v-for="item in props.productionSelect" :key="item">{{
          item.flowProduceNo }}
        </el-tag>
      </div>
      <qy-query-form label-position="top" size="small" v-model="queryForm" :model :options="{
        syncQuery: true,
        compact: true,
        id: 'BoxOrdersListQueryForm'
      }" :query-loading="loading" @query="handleQuery" item-draggable>
      </qy-query-form>
    </div>
    <div v-compute class="flex flex-wrap justify-between mb-2">
      <div class="flex">
        <div class="flex">
          <el-button class="flex" :loading="loading" @click="rebeteMatch">
            <div class="mr-1">查看回退数据</div>
            <div>({{ rebate }})</div>
          </el-button>
        </div>
        <div class="flex">
          <el-button class="ml-1 flex" :loading="loading" @click="getLossList([-2])">
            <div class="mr-1">亏本打样(主管审核)</div>
            <div>({{ loss }})</div>
          </el-button>
        </div>
        <div class="flex">
          <el-button class="ml-1 flex" :loading="loading" @click="getLossList([-3])">
            <div class="mr-1">确认稿件(客服审核)</div>
            <div>({{ loss2 }})</div>
          </el-button>
        </div>
        <div class="flex">
          <el-button class="ml-1 flex" :loading="loading" @click="getLossList([-4])">
            <div class="mr-1">设计驳回订单</div>
            <div>({{ loss3 }})</div>
          </el-button>
        </div>
      </div>

      <div>
        <!-- <el-button
          @click="confirmManuscript(null)"
          type="primary"
          plain
          v-hasPermi="['erp:orders:confirmManuscript']"
          >批量确认稿件
        </el-button> -->
        <el-button :loading="submitLoading" @click="submitProduce" type="primary" plain
          v-hasPermi="['erp:orders:product']">{{ mode === 'submit' ? '确认提交生产' : '提交生产' }}
        </el-button>
        <el-button :loading="submitLoading" @click="handleResetMode" v-hasPermi="['erp:orders:product']" plain
          v-if="mode !== 'default'">取消提交生产
        </el-button>
        <el-button :loading="perviewLoading" @click="perview" plain v-hasPermi="['erp:orders:append']">预览
        </el-button>
        <el-button :loading="submitLoading" @click="appendOrder" plain v-hasPermi="['erp:orders:append']">新建大单
        </el-button>
        <el-button :loading="exportExcelLoading" @click="excelExportTimeNode" plain
          v-hasPermi="['erp:orders:exportExcel']">导出时间节点
        </el-button>
        <el-button @click="exportProfitList" plain v-hasPermi="['erp:orders:append']">导出员工订单利润表
        </el-button>
        <el-button :loading="exportOfflineLoading" @click="excelExportOffline" plain
          v-hasPermi="['erp:orders:exportOffline']">导出线下单
        </el-button>
      </div>
    </div>
    <wrapper>
      <qy-table ref="tableRef" v-compute.target v-loading="loading" :data="list" :highlight-current-row="props.isSelect"
        :row-style="tableRowClassName" border height="100%" tooltip-effect="dark" row-key="produceFlowId" :span-method="(row) => {
            return spanMethod(row, ['systemOrderNoInfo'], list)
          }
          " @row-click="rowClick">
        <cols />
      </qy-table>
    </wrapper>
    <Pagination v-show="total > 0" v-model:page="query.page" v-model:limit="query.pageSize" v-compute :total="total"
      @pagination="handleQuery" />
    <div class="relative" v-if="orderCommentsFlowId" v-compute>
      <span @click="closeOrderComment"
        class="rounded inline-flex transition-all items-center justify-center p-2 shadow hover:shadow-md text-black cursor-pointer hover:text-primary bg-white absolute right-1 top-1 z-10">
        <ElIcon size="20" class="">
          <Close></Close>
        </ElIcon>
      </span>
      <div class="h-[300px] overflow-y-scroll">
        <OrderComments :flow-id="orderCommentsFlowId" />
      </div>
    </div>
    <qy-dialog :layout="false" v-if="dialogOpenComment" :model-value="dialogOpenComment" @cancel="
      () => {
        commentID = 0
        dialogOpenComment = false
      }
    " width="1200px" title="添加评论">
      <set-comment :id="commentID" @add="
        () => {
          commentID = 0
          dialogOpenComment = false
        }
      " />
    </qy-dialog>
    <submit-dialog v-if="markDialog" :open="markDialog" :orders="selections" @success="
      () => {
        handleResetMode()
        markDialog = false
      }
    " @close="markDialog = false" />
    <OrderConfirmDialog :open="showDialog" :order="getForm.order" :form="getForm.form" :forms="getForm.forms"
      :large-num="getForm.largeNum" @cancel="closeDialog" @confirm="handleConfirm" :design="getForm.design"
      :image="getForm.image" :designList="getForm.designList" :orderDetail="getForm.orderDetail"
      :defaultForm="getForm.defaultForm" :ref="(el) => {
          OrderConfirmDialogRef = el
        }
        " />

    <excelPreview :open="showExcel" :excelData="excelData" @close="showExcel = false" />
  </div>
</template>

<script setup lang="jsx" name="Orders">
import { useCol, useFormItem, useHeight, useOperateMode } from '@qiyin/hooks'
import { CopyDocument, Search } from '@element-plus/icons-vue'
import { FlowAPI, RequestAPI, GlobalAPI, ShopAPI } from '@api/index'
import { computed, toRef } from 'vue'
import { useRequest } from 'vue-request'
import {
  ElMessageBox,
  ElMessage,
  ElButton,
  dayjs,
  ElInput,
  ElSelect,
  ElOption,
  ElAutocomplete,
  ElAlert,
  ElDatePicker,
  ElIcon
} from 'element-plus'
import setComment from './setComment'
import Pagination from '@qiyin/components/Pagination'
import to from 'await-to-js'
import { RouterLink } from 'vue-router'
import { useRouter, useRoute } from 'vue-router'
import { ROUTE_NAME_ENUM } from '@/utils/qiyin/enum'
import { FLAG_TYPES, DINGDAN_STATUS } from '@/utils/d3/enum'
import submitDialog from './submit.vue'
import downloadPlugin from '@/plugins/download'
import {
  isEmpty,
  timeFormat,
  spanMethod,
  getSystem,
  pakoParse,
  isWechatEnv
} from '@qiyin/utils'
import { YYYYMMDD } from '@qiyin/utils'
import { useCreateInstance } from '@qiyin/hooks'
import ProdTable from '@/components/prodPreview'
import qyDialog from '@qiyin/components/qyDialog'
import useUserStore from '@/store/modules/user'
import excelPreview from '@qiyin/components/excelPreview'
import SelectStaff from '@qiyin/components/SelectStaff'
import { amountFormatter } from '@qiyin/utils'
import uploadImage from '@qiyin/components/imageUpload/index.vue'
import { PermissionApiAPI } from '@qiyin/api/__generated__/index'
import { editPay as editPayNew } from '@/views/createOrder/editAmount.jsx'
import { useConfig, useOrderCommentsBar } from '@/hooks'
import { useClipboard } from '@vueuse/core'
import SelectStaffByRole from '@qiyin/components/SelectStaffByRole/index.vue'
import OrderConfirmDialog from '../../createOrder/orderConfirmation/index.vue'
import { isNil, noop } from 'lodash-es'
import { defineFormModel } from '@qiyin/components/qyQueryForm'
import OrderComments from '@/components/OrderComments'
const { text, copy, copied, isSupported } = useClipboard()
const props = defineProps({
  isSelect: {
    type: Boolean,
    default: false
  },
  productionSelect: {
    type: Array,
    default: []
  }
})
const showExcel = ref(false)
const excelData = ref()
const showDialog = ref(false)
const OrderConfirmDialogRef = ref(null)
const dialogOpenComment = ref(false)
const exportOfflineLoading = ref(false)
const order = ref()
const prod = ref()
const typeList = ref([])
const typeListSelects = ref([])
const shopUserList = ref([])
const createInstance = useCreateInstance()
const selectionOptions = ref([])
const userStore = useUserStore()
const list = ref([])
const total = ref(0)
const commentID = ref(0)
const tableRef = ref(null)
const submitLoading = ref(false)
const perviewLoading = ref(false)
const exportExcelLoading = ref(false)
const markDialog = ref(false)
const selections = ref([])
const statusListFlag = ref(false)
const userAll = ref([])
const catesList = ref([])
const router = useRouter()
const route = useRoute()
const shopList = ref([])
const designTypeList = ref([
  { name: '确认金额', id: '-2' },
  { name: '未财审', id: '-1' },
  { name: '确认稿件', id: '-3' },
  { name: '设计驳回', id: '-4' },
  { name: '未完成', id: '0' },
  { name: '已提交', id: '1' },
  { name: '生产回退', id: '2' },
  { name: '冻结', id: '3' },
  { name: '排单完成', id: '4' },
  { name: '生产中', id: '5' },
  { name: '生产完成', id: '6' }
])
const rebate = ref()
const queryForm = ref({})
const loss = ref(0)
const loss2 = ref(0)
const loss3 = ref(0)
const CreateUser = ref([])
const orderCommentsFlowId = ref()
const { mode, setMode, resetMode } = useOperateMode(['submit', 'delete'])
const { getConfig: g1, configs: flagsFixed } = useConfig(4)
const { getConfig: g2, configs: flagsType } = useConfig(29)
// useOrderCommentsBar(orderCommentsFlowId, 'BoxOrderComments')
const model = defineFormModel(
  computed(() => {
    return [
      {
        label: '生产大单号',
        key: 'flowProduceNo',
        type: 'string'
      },
      {
        label: '标志',
        key: 'mark',
        type: 'select',
        props: {
          clearable: true,
          onChange: handleQuery
        },
        options: flagsFixed.value.map((i) => ({
          label: i.globalValue,
          value: i.globalKey
        }))
      },
      {
        label: '类型',
        key: 'flowMarkList',
        type: 'select',
        props: {
          clearable: true,
          placeholder: '新单/返单/售后单...',
          onChange: handleQuery
        },
        options: flagsType.value.map((i) => ({
          label: i.globalValue,
          value: i.globalKey
        }))
      },
      { label: '订单编号', key: 'systemOrderNoInfo', type: 'string' },
      {
        label: '店铺名称',
        key: 'flowStoreName',
        type: 'select',
        props: {
          clearable: true,
          placeholder: '请选择店铺',
          onChange: handleQuery,
          filterable: true
        },
        options: shopList.value.map((i) => ({
          label: i.shopName,
          value: i.shopName
        }))
      },
      { label: '点三跟单员', key: 'thirdUserNick', type: 'string' },
      { label: '物流单号', key: 'flowLogisticsNo', type: 'string' },
      { label: '客户旺旺', key: 'flowTbName', type: 'string' },
      { label: '报价单号', key: 'quoteOrderCode', type: 'string' },
      {
        label: '大单状态',
        key: 'statusList',
        type: 'select',
        // options: Object.entries(DINGDAN_STATUS).map((status) => ({
        //   label: status[1],
        //   value: status[1] === '未完成' ? 0 :status[1] === '已完成'? 1 : 2
        // }))
        options: computed(() => {
          return designTypeList.value.map((i) => ({
            label: i.name,
            value: i.id
          }))
        }),
        props: {
          multiple: true,
          clearable: true,
          disabled: statusListFlag.value
        }
      },
      {
        label: '创建时间',
        key: 'createTime',
        type: 'date',
        props: {
          type: 'datetimerange'
        }
      },
      {
        label: '创建人',
        key: 'flowCreateUser',
        value: [],
        render(h, { modelForm, Component }) {
          return (
            <SelectStaffByRole
              userList={shopUserList.value}
              v-model={modelForm.flowCreateUser}
            ></SelectStaffByRole>
          )
        }
      },
      {
        label: '分类',
        key: 'cateList',
        type: 'select',
        options: computed(() => {
          return catesList.value.map((i) => ({
            label: i.cateName,
            value: i.cateProductCode
          }))
        }),
        props: {
          multiple: true,
          clearable: true,
          filterable: true
        }
      }
    ]
  })
)
const { run, loading, data } = useRequest(FlowAPI.getProduceFlowList)
const query = reactive({
  ...toRefs(queryForm.value),
  page: 1,
  pageSize: 20
})

const { wrapper, vCompute, setHeights } = useHeight()
const { cols, updateCol } = useCol(
  [
    {
      type: 'setup'
    },

    {
      type: 'selection',
      width: 50
    },
    {
      label: 'id',
      prop: 'produceFlowId',
      width: 100,
      render(h, { row }) {
        return (
          <div>
            <span
              plain
              type="primary"
              onClick={() => {
                redirect({
                  name: ROUTE_NAME_ENUM.PRODUCE_ORDER_DETAIL,
                  query: { produceFlowId: row.produceFlowId }
                })
              }}
              class="text-blue-600 underline cursor-pointer"
            >
              {row.produceFlowId}
            </span>
          </div>
        )
      }
    },
    {
      label: '订单编号',
      prop: 'systemOrderNoInfo',
      render(h, { row }) {
        return (
          <div>
            <span
              plain
              type="primary"
              onClick={() => {
                redirect({
                  name: ROUTE_NAME_ENUM.DSPRODUCE_ORDER_DETAIL,
                  query: { systemOrderNo: row.systemOrderNoInfo }
                })
              }}
              class="text-blue-600 underline cursor-pointer"
            >
              {row.systemOrderNoInfo}
            </span>
          </div>
        )
      }
    },
    {
      label: '补差单号',
      width: 160,
      prop: 'supplementOrderNo',
      render(h, { row }) {
        return (
          <div>
            {Array.isArray(
              row.supplementOrderNo ? row.supplementOrderNo.split?.(',') : []
            ) ? (
              row.supplementOrderNo.split(',').map((item) => (
                <div plain type="primary" class="text-blue-600 mr-1">
                  {item}
                </div>
              ))
            ) : (
              <span
                plain
                type="primary"
                class="text-blue-600 underline cursor-pointer"
              >
                {row.supplementOrderNo}
              </span>
            )}
          </div>
        )
      }
    },
    {
      label: '生产大单号',
      width: 160,
      prop: 'flowProduceNo',
      render(h, { row }) {
        return (
          <div>
            <span
              plain
              type="primary"
              onClick={() => {
                redirect({
                  name: ROUTE_NAME_ENUM.PRODUCE_ORDER_DETAIL,
                  query: { produceFlowId: row.produceFlowId }
                })
              }}
              class="text-blue-600 underline cursor-pointer"
            >
              {row.flowProduceNo}
            </span>
          </div>
        )
      }
    },
    {
      label: '报价单号',
      prop: 'quoteOrderCode',
      width: 160
    },
    {
      label: '大版号',
      prop: 'typesetNo',
      width: 150
    },
    {
      label: '状态',
      prop: 'curStatus',
      width: 90,
      render(h, { row }) {
        return (
          designTypeList.value.find((val) => val.id == row.curStatus)?.name ??
          ''
        )
      }
    },
    {
      label: '设计师',
      prop: 'designerName',
      width: 160
    },
    {
      label: '缩略图',
      type: 'image',
      width: 160,
      prop: 'designImage',

      image: {
        size: 64,
        compressor: {
          w: 64,
          h: 64
        }
      }
    },

    {
      label: '订单金额',
      prop: 'payment',
      width: 160,
      formatter: (r, c, v) => amountFormatter(v / 100)
    },
    {
      label: '快递单号',
      prop: 'flowLogisticsNo',
      width: 160
    },
    {
      label: '工单文件',
      prop: 'fileData',
      width: 90,
      render(h, { row }) {
        return (
          <ElButton
            size="small"
            link
            type="primary"
            onClick={() => {
              console.log(row.produceFlowId, 222)
              orderCommentsFlowId.value = row.produceFlowId
              nextTick(() => {
                setHeights()
              })
            }}
          >
            查看
          </ElButton>
        )
      }
    },
    {
      label: '群聊',
      prop: 'groupId',
      type: 'menu-horizontal',
      width: 120,
      menus: ({ row }) => {
        if (row.groupId) {
          return [
            {
              label: '查看群聊',
              function() { }
            }
          ]
        }
        if (isWechatEnv()) {
          return [
            {
              label: '绑定群聊',
              async function() { }
            }
          ]
        } else {
          return [
            {
              label: '请用企微操作',
              disabled: true,
              type: 'warning',
              function: noop
            }
          ]
        }
      }
    },
    {
      label: '最新进度',
      width: 240,
      prop: 'flowLastestProgressInfo',
      renderHeader() {
        return (
          <div>
            最新进度<span class="text-red-500 pl-2">[点击查看详情]</span>
          </div>
        )
      },
      render(h, { row }) {
        return (
          <div
            class="text-blue-500 font-bold text-xs cursor-pointer "
            onClick={() => {
              searchDetail(row.systemOrderNoInfo, 'systemOrderNo')
            }}
          >
            {row.flowLastestProgressInfo ?? '进度未更新'}
          </div>
        )
      }
    },
    {
      label: '更新时间',
      width: 160,
      prop: 'flowLastestProgressTime',
      formatter: timeFormat
    },
    {
      label: '标志',
      prop: 'flowMarkListName',
      width: 320
    },
    {
      label: '预估发货时间',
      formatter: timeFormat,
      width: 120,
      prop: 'orderPlanCompleteTime'
    },
    { label: '货品名称', width: 120, prop: 'flowProductName' },
    { label: '货品编号', width: 120, prop: 'flowProductCode' },
    { label: '订单数量', width: 80, prop: 'productRealNum' },
    { label: '货品备注', width: 300, prop: 'flowProductRemark' },
    {
      label: '发货备注',
      width: 200,
      prop: 'shippingRemark'
    },
    {
      label: '创建人',
      width: 80,
      type: 'profile',
      prop: 'flowCreateUserName',
      type: 'profile',
      profiles: ({ row }) => [
        {
          label: row.flowCreateUserName,
          value: row.flowCreateUser
        }
      ]
    },
    {
      label: '创建时间',
      width: 300,
      prop: 'createTime',
      render(h, { row }) {
        return dayjs(new Date(row.createTime)).format('MM-DD HH:mm:ss')
      }
    },
    { label: '客户旺旺', width: 120, prop: 'flowTbName' },
    { label: '店铺名称', width: 120, prop: 'flowStoreName' },
    { label: '点三跟单员', width: 120, prop: 'thirdUserNick' },
    { label: '实际跟单员', width: 120, prop: 'userId' },
    { label: '收货省市区', width: 120, prop: 'flowRecvAddress' },
    {
      label: '收货详细地址',
      width: 440,
      prop: 'flowRecvArea',
      renderHeader() {
        return (
          <div>
            收货详细地址<span class="text-red-500 pl-2">[点击查看详情]</span>
          </div>
        )
      },
      render(h, { row }) {
        return (
          <div
            class="text-blue-500 font-bold text-xs cursor-pointer "
            onClick={() => {
              searchAddressDetail(row)
            }}
          >
            {row.flowRecvArea}
          </div>
        )
      }
    },
    { label: '收件人姓名', width: 120, prop: 'flowRecvName' },
    { label: '收件人电话', width: 120, prop: 'flowRecvPhone' },
    { label: '物流信息', width: 120, prop: 'flowLogisticsInfo' },
    { label: '物流单号', width: 120, prop: 'flowLogisticsNo' },
    { label: '样品信息', prop: 'flowSampleInfo' },
    {
      label: '订单设计时间',
      prop: 'orderDesignedTime',
      render(h, { row }) {
        return dayjs(new Date(row.orderDesignedTime)).format('MM-DD HH:mm:ss')
      }
    },
    { label: '货品分类', prop: 'flowProductCate' },
    { label: '货品基础信息', prop: 'productSimpleInfo' },
    { label: '货品材质信息', prop: 'productSimpleMaterial' },
    { label: '货品工艺信息', prop: 'productSimpleCraft' },
    {
      label: '关联生产订单',
      prop: 'repeatedFlowOrderNo',
      renderHeader() {
        return (
          <div>
            关联生产订单<span class="text-red-500 pl-2">[点击查看详情]</span>
          </div>
        )
      },
      render(h, { row }) {
        return (
          <div
            class="text-blue-500 font-bold text-xs cursor-pointer "
            onClick={() => {
              searchDetail(row.repeatedFlowOrderNo, 'flowProduceNo')
            }}
          >
            {row.repeatedFlowOrderNo}
          </div>
        )
      }
    },
    {
      label: '操作',
      fixed: 'right',
      type: 'menu',
      menus: [
        {
          label: '修改/确认',

          permission: ['erp:orders:Edit'],
          function({ row, col }) {
            // edit(row, col.$index)
            redirect({
              name: ROUTE_NAME_ENUM.PRODUCE_ORDER_EDIT,
              query: { produceFlowId: row.produceFlowId, redirect: 'Orders' }
            })
          }
        },
        {
          label: '修改金额',
          permission: ['erp:orders:changeMoney'],
          function({ row, col }) {
            editPay(row)
          }
        },
        // {
        //   label: '主管确认',
        //   hide: (row) => row.curStatus != -2,
        //   permission: ['erp:orders:confirmCost'],
        //   function({ row, col }) {
        //     confirmCost(row)
        //   }
        // },
        {
          label: '订单打样',
          async function({ row }, { setLoading }) {
            if (row.flowMarkList.split(',').includes('MARK-MAIN-DY')) {
              return ElMessage.error('打样单不能打样')
            }
            createInstance((destroy) => {
              const num = ref(1)
              return (
                <qyDialog
                  title="打样提示"
                  width="500px"
                  modelValue={true}
                  onConfirm={async () => {
                    if (!num.value) return
                    setLoading(true)
                    const [err, res] = await to(
                      FlowAPI.copyDyFlow({
                        produceFlowId: row.produceFlowId,
                        productRealNum: num.value
                      })
                    )
                    if (!err) {
                      ElMessage.success('创建打样单成功')
                      init()
                    }
                    setLoading(false)
                    destroy()
                  }}
                  onCancel={destroy}
                >
                  <div class="flex items-center gap-x-2">
                    <div class="text-nowrap">请输入打样货品数量:</div>
                    <ElInput v-model={num.value}></ElInput>
                  </div>
                </qyDialog>
              )
            })
          }
        },
        {
          label: '时间节点',
          permission: ['erp:orders:comment'],
          async function({ row, col }, { setLoading }) {
            setLoading(true)
            const [err, res] = await to(
              FlowAPI.getFlowTimeNode({
                flowNo: row.flowProduceNo
              })
            )
            setLoading(false)
            if (err) {
              return
            }
            const isEmpty = Object.values(res.data).every(isNil)
            createInstance((destroy) => {
              return (
                <qyDialog title="时间节点" layout={false} onCancel={destroy}>
                  {isEmpty ? (
                    <ElEmpty></ElEmpty>
                  ) : (
                    <div>
                      <ElDescriptions border column={2}>
                        <ElDescriptionsItem label="生产单号">
                          {res.data.flowNo}
                        </ElDescriptionsItem>
                        <ElDescriptionsItem label="系统单号">
                          {res.data.orderNo}
                        </ElDescriptionsItem>
                        <ElDescriptionsItem label="客服下单时间">
                          {YYYYMMDD(res.data.customerOrderTime)}
                        </ElDescriptionsItem>
                        <ElDescriptionsItem label="设计师">
                          {res.data.designerName}
                        </ElDescriptionsItem>
                        <ElDescriptionsItem label="设计师开始设计时间">
                          {YYYYMMDD(res.data.designerStartTime)}
                        </ElDescriptionsItem>
                        <ElDescriptionsItem label="提交定稿时间">
                          {YYYYMMDD(res.data.submitTime)}
                        </ElDescriptionsItem>
                        <ElDescriptionsItem label="财审时间">
                          {YYYYMMDD(res.data.financeTime)}
                        </ElDescriptionsItem>
                        <ElDescriptionsItem label="审核工单时间">
                          {YYYYMMDD(res.data.auditTime)}
                        </ElDescriptionsItem>
                        <ElDescriptionsItem label="工单完成时间">
                          {YYYYMMDD(res.data.workOrderTime)}
                        </ElDescriptionsItem>
                      </ElDescriptions>
                    </div>
                  )}
                </qyDialog>
              )
            })
          }
        },
        // {
        //   label: '确认稿件',
        //   hide: (row) => row.curStatus != -3,
        //   permission: ['erp:orders:confirmManuscript'],
        //   function({ row, col }) {
        //     confirmManuscript(row)
        //   }
        // },
        // {
        //   label: '确认修改',
        //   hide: (row) => row.curStatus != -4,
        //   permission: ['erp:orders:confirmDesign'],
        //   function({ row, col }) {
        //     redirect({
        //       name: ROUTE_NAME_ENUM.PRODUCE_ORDER_EDIT,
        //       query: {
        //         produceFlowId: row.produceFlowId,
        //         redirect: 'Orders',
        //         confirmDesign: 1
        //       }
        //     })
        //   }
        // },
        {
          label: '删除订单',
          type: 'danger',
          permission: ['erp:orders:delete'],
          function({ row, col }) {
            handleDelete(row)
          }
        }
      ]
    }
  ],
  {
    width: 200,
    showOverflowTooltip: true,
    id: 'BoxProduceTable'
  }
)
const emit = defineEmits(['row-emit'])

function tableRowClassName({ row }) {
  if (
    props.productionSelect.length &&
    props.productionSelect.findIndex(
      (val) => val.flowProduceNo === row.flowProduceNo
    ) > -1
  ) {
    return {
      background: '#fef2f2'
    }
  } else {
    return {
      background: ''
    }
  }
  // if (!props.tableProps?.selectable) return ''

  // return props.tableProps.selectable(row) ? '' : '!bg-red-50'
}
function confirmCost(params) {
  ElMessageBox({
    title: '确认成本',
    message: '是否已确认此订单金额信息无误',
    type: 'warning',
    showCancelButton: true,
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    beforeClose: async (action, instance, done) => {
      if (action === 'confirm') {
        instance.confirmButtonLoading = true
        instance.confirmButtonText = '确认中...'
        const [err, res] = await to(
          FlowAPI.approvedFlow({
            flowProduceNo: params.flowProduceNo
          })
        )
        instance.confirmButtonLoading = false
        if (!err) {
          ElMessage.success('确认成功')
          handleQuery()
          done()
        }
      } else {
        done()
      }
    }
  })
}
function closeDialog() {
  showDialog.value = false
}
function rowClick(row) {
  if (props.isSelect) {
    emit('row-emit', row)
  }
}
async function handleConfirm() {
  closeDialog()
  await handleQuery()
}
async function perview() {
  if (!tableRef.value?.getSelectionRows().length)
    return ElMessage.warning('请选择数据')
  perviewLoading.value = true
  const selections = tableRef.value?.getSelectionRows().map((val) => {
    return new Promise((resolve, rej) => {
      return FlowAPI.getProduceDetails({
        id: val.produceFlowId
      }).then((res) =>
        resolve({
          data: JSON.parse(JSON.parse(pakoParse(res.data)).product),
          name: JSON.parse(pakoParse(res.data)).flowProductName,
          flowProductRemark: JSON.parse(pakoParse(res.data)).flowProductRemark
        })
      )
    })
  })
  const res = await Promise.all(selections)
  if (res.length) {
    perviewLoading.value = false
    const { destroy } = createInstance(
      <qyDialog
        width="80vw"
        modelValue={true}
        show-fullscreen={true}
        title="产品信息预览"
        onCancel={() => destroy()}
      >
        {res.map((form) => {
          return (
            <div
              div
              class="p-4 rounded-t-none bg-[#f4f7ff] shadow rounded-lg mb-8"
            >
              {' '}
              <ProdTable
                treeProd={[form.data]}
                name={form.name}
                flowProductRemark={form.flowProductRemark}
              />
            </div>
          )
        })}
      </qyDialog>
    )
  }
}
async function searchAddressDetail(data) {
  const result = ref('')
  const text = ref('')
  const staff = ref([])
  const dialogOpen = ref(false)
  const noticeLoading = ref(false)
  const url = computed(
    () =>
      `${getSystem('production')}order/orderAddress?nolayout=1&flowProduceNo=${data.flowProduceNo
      }&text=${encodeURIComponent(text.value)}`
  )
  const copyContent = computed(
    () =>
      `大单号:${data.flowProduceNo} 订单号:${data.systemOrderNoInfo}\n货品名称:${data.flowProductName}\n<a href='${url.value}' target='_blank'>点击前往修改地址</a>`
  )
  const { destroy } = createInstance(
    <qyDialog
      width="50vw"
      modelValue={true}
      show-fullscreen
      title="生产详情"
      layout={[]}
      onCancel={() => destroy()}
    >
      <div class="w-full">
        <div class="mt-2 text-xl">地址信息</div>
        <div class=" content-wrapper p-4">
          <div class={'grid grid-cols-2 justify-between'}>
            <div class={'mb-2'}> 姓名:{data.flowRecvName}</div>
            <div>电话:{data.flowRecvPhone}</div>
            <div>省市区:{data.flowRecvAddress}</div>
            <div>
              详细地址:
              <span class={'w-full'}>{data.flowRecvArea}</span>{' '}
            </div>
          </div>
        </div>
        <div class="mt-2 text-xl">智能识别</div>
        <div class="flex flex-col justify-center items-center">
          <div class={'w-full'}>
            <ElInput
              placeholder="要替换的地址内容"
              type="textarea"
              class={'w-full'}
              rows={5}
              modelValue={text.value}
              onUpdate:modelValue={(data) => {
                text.value = data
              }}
            ></ElInput>
          </div>
        </div>

        <div class="mt-2 text-xl">生产链接：</div>
        <div class="flex">
          <p class="text-xs truncate">{url.value}</p>
          <ElButton
            class="ml-2"
            link
            type="primary"
            onClick={() => {
              copy(url.value)
              ElMessage.success('复制成功')
            }}
          >
            复制
          </ElButton>
        </div>

        <div class="flex justify-between content-wrapper p-4 break-all border border-solid border-gray-200">
          <div class={'w-90% '}>
            <div
              v-html={copyContent.value}
              class={'font-bold text-lg text-center'}
            ></div>
          </div>
          <ElIcon
            class="cursor-pointer hover:text-blue-600"
            onClick={() => {
              copy(copyContent.value)
              result.value = 'success 复制成功 前往企业微信发送给发货员'
            }}
          >
            <CopyDocument />
          </ElIcon>
        </div>
        <div class={'w-full text-center flex flex-col items-center mt-2'}>
          {result.value && (
            <ElAlert
              class="mt-12"
              title={result.value.split(' ')[1]}
              type={result.value.split(' ')[0]}
              description={result.value.split(' ')[2]}
              show-icon
            ></ElAlert>
          )}
        </div>
        <div>
          <div class="mt-2 text-xl">提醒人员</div>
          <div class="mt-2">
            <div class="flex">
              <ElInput
                class="w-[60%]"
                model-value={staff.value.map((i) => i.userName).join(',')}
              ></ElInput>
              <ElButton onClick={() => (dialogOpen.value = true)}>
                选择人员
              </ElButton>
              <ElButton
                disabled={!staff.value.length}
                type="primary"
                loading={noticeLoading.value}
                onClick={async () => {
                  noticeLoading.value = true
                  const [err, res] = await to(
                    RequestAPI.addNotice({
                      noticeTitle: '修改地址',
                      noticeType: '1',
                      noticeContent: copyContent.value,
                      remindUser: staff.value.map((i) => i.userId).join(',')
                    })
                  )
                  if (!err) {
                    ElMessage.success('发送成功')
                  }
                  noticeLoading.value = false
                }}
              >
                发送
              </ElButton>
            </div>
            <SelectStaff
              open={dialogOpen.value}
              onClose={() => (dialogOpen.value = false)}
              default-codes={staff.value}
              onAdd={(data) => {
                staff.value = data
                dialogOpen.value = false
              }}
            />
          </div>
        </div>
      </div>
    </qyDialog>
  )
}

function searchDetail(data, key) {
  const { destroy } = createInstance(
    <qyDialog
      width="80vw"
      modelValue={true}
      show-fullscreen
      title="生产详情"
      onCancel={() => destroy()}
    >
      <div class="h-[80vh] w-full">
        <iframe
          class="h-full w-full"
          src={`${getSystem(
            'production'
          )}order/orderList?${key}=${data}&no_layout=1&timeSort=1`}
          frameborder="0"
        ></iframe>
      </div>
    </qyDialog>
  )
}

async function exportProfitList() {
  const date = ref([
    dayjs().add(-1, 'M').startOf('M').format('YYYY-MM-DD'),
    dayjs().add(-1, 'M').endOf('M').format('YYYY-MM-DD')
  ])
  const status = ref([1, 4, 5, 6])
  const creaters = ref(queryForm.value.flowCreateUser)
  const flowStoreName = ref('')
  const loading = ref(false)
  createInstance((destroy) => {
    return (
      <qyDialog
        width="600px"
        title="导出员工订单利润表"
        confirm-props={computed(() => ({
          loading: loading.value
        }))}
        onCancel={() => destroy()}
        onConfirm={async () => {
          loading.value = true
          downloadPlugin.nameSave(
            '/flow/excelExport',
            {
              data: {
                flowStoreName: flowStoreName.value,
                statusList: status.value,
                createStartTime: date.value[0] + ' 00:00:00',
                createEndTime: date.value[1] + ' 23:59:59',
                cateList: typeListSelects.value,
                userIds: creaters.value.length ? creaters.value.join(',') : ''
              }
            },
            `员工利润表_${YYYYMMDD(date.value[0])}-${YYYYMMDD(
              date.value[1]
            )}.xlsx`,
            'POST',
            () => {
              loading.value = false
            },
            () => {
              loading.value = false
            }
          )
        }}
      >
        <div class="flex">
          <span class="mr-2 whitespace-nowrap">店铺名称</span>
          <ElInput v-model={flowStoreName.value}></ElInput>
        </div>
        <div class="mt-2">
          <span class="mr-2">导出日期</span>
          <ElDatePicker
            v-model={date.value}
            type="daterange"
            value-format="YYYY-MM-DD"
          ></ElDatePicker>
        </div>
        <div class="flex items-center mt-2">
          <span class="mr-2 whitespace-nowrap">订单状态</span>
          <ElSelect v-model={status.value} multiple>
            {designTypeList.value.map((opt) => {
              return <ElOption label={opt.name} value={+opt.id}></ElOption>
            })}
          </ElSelect>
        </div>
        <div class="flex items-center mt-2">
          <span class="mr-2 whitespace-nowrap">货品分类</span>
          <ElSelect v-model={typeListSelects.value} multiple>
            {typeList.value.map((opt) => {
              return (
                <ElOption
                  label={opt.cateName}
                  value={opt.cateProductCode}
                ></ElOption>
              )
            })}
          </ElSelect>
        </div>
        <div class="flex items-center mt-2">
          <span class="mr-2 whitespace-nowrap">创建人员</span>
          <SelectStaffByRole v-model={creaters.value}></SelectStaffByRole>
        </div>
        <div class="flex items-center mt-2">
          <el-button
            onClick={() =>
              previewHandle({
                flowStoreName: flowStoreName.value,
                statusList: status.value,
                createStartTime: date.value[0] + ' 00:00:00',
                createEndTime: date.value[1] + ' 23:59:59',
                cateList: typeListSelects.value,
                userIds: creaters.value.length ? creaters.value.join(',') : ''
              })
            }
          >
            预览
          </el-button>
        </div>
      </qyDialog>
    )
  })
}

async function excelExportTimeNode() {
  const date = ref([
    dayjs().add(-1, 'M').startOf('M').format('YYYY-MM-DD'),
    dayjs().add(-1, 'M').endOf('M').format('YYYY-MM-DD')
  ])
  createInstance((destroy) => {
    return (
      <qyDialog
        width="600px"
        title="导出时间节点"
        confirm-props={computed(() => ({
          loading: exportExcelLoading.value
        }))}
        onCancel={() => destroy()}
        onConfirm={async () => {
          exportExcelLoading.value = true
          downloadPlugin.nameSave(
            '/flow/excelExportTimeNode',
            {
              data: {
                createStartTime: date.value[0] + ' 00:00:00',
                createEndTime: date.value[1] + ' 23:59:59'
              }
            },
            `时间节点_${date.value[0]}-${date.value[1]}.xlsx`,
            'POST',
            () => {
              exportExcelLoading.value = false
            },
            () => {
              exportExcelLoading.value = false
            }
          )
        }}
      >
        <div class="mt-2">
          <span class="mr-2">导出日期</span>
          <ElDatePicker
            v-model={date.value}
            type="daterange"
            value-format="YYYY-MM-DD"
          ></ElDatePicker>
        </div>
      </qyDialog>
    )
  })
}

async function excelExportOffline() {
  const date = ref([
    dayjs().add(-1, 'M').startOf('M').format('YYYY-MM-DD'),
    dayjs().add(-1, 'M').endOf('M').format('YYYY-MM-DD')
  ])
  createInstance((destroy) => {
    return (
      <qyDialog
        width="600px"
        title="导出线下单"
        confirm-props={computed(() => ({
          loading: exportOfflineLoading.value
        }))}
        onCancel={() => destroy()}
        onConfirm={async () => {
          exportOfflineLoading.value = true
          downloadPlugin.nameSave(
            '/flow/exportOffline',
            {
              data: {
                createStartTime: date.value[0] + ' 00:00:00',
                createEndTime: date.value[1] + ' 23:59:59'
              }
            },
            `线下单_${date.value[0]}-${date.value[1]}.xlsx`,
            'POST',
            () => {
              exportOfflineLoading.value = false
            },
            () => {
              exportOfflineLoading.value = false
            }
          )
        }}
      >
        <div class="mt-2">
          <span class="mr-2">导出日期</span>
          <ElDatePicker
            v-model={date.value}
            type="daterange"
            value-format="YYYY-MM-DD"
          ></ElDatePicker>
        </div>
      </qyDialog>
    )
  })
}
async function previewHandle(pramas) {
  let jsonData = await downloadPlugin.jsonData(
    '/flow/excelExport',
    {
      data: pramas
    },
    `员工利润表_${YYYYMMDD(pramas.createStartTime)}-${YYYYMMDD(
      pramas.createEndTime
    )}.xlsx`,
    'POST',
    () => { },
    () => { }
  )
  //ExcelPreview
  if (jsonData) {
    // console.log({ jsonData })
    excelData.value = jsonData
    showExcel.value = true
  }
}
function appendOrder() {
  router.push({
    name: 'Transform',
    query: {
      activeTab: 'one'
    }
  })
}
async function rebeteMatch() {
  for (const key in queryForm.value) {
    if (key !== 'cateList' && key !== 'flowCreateUser') {
      queryForm.value[key] = null
    }
  }
  queryForm.value.statusList = [2]
  handleQuery()
}
async function getLossList(status) {
  for (const key in queryForm.value) {
    if (key !== 'cateList' && key !== 'flowCreateUser') {
      queryForm.value[key] = ''
    }
  }
  queryForm.value.statusList = status
  handleQuery()
}

function getMark() {
  handleQuery()
}

async function handleQuery(pagination) {
  query.page = pagination?.page || query.page

  // for (let key in queryForm.value) {
  //   console.log(key, queryForm.value[key])
  //   if (key !== 'createTime' && key !== 'statusList' && key !== 'cateList') {
  //     queryForm.value[key] = queryForm.value[key].trim?.() ?? null
  //   }
  // }

  const res = await run({
    ...query,
    ...queryForm.value,
    // ...{
    //   cateList: modelForm.cateList
    // },
    // mark: prod.value,
    // flowMarkList: order.value,
    createStartTime: queryForm.value.createTime?.length
      ? YYYYMMDD(queryForm.value.createTime[0])
      : '',
    createEndTime: queryForm.value.createTime?.length
      ? YYYYMMDD(queryForm.value.createTime[1])
      : '',
    createTime: '',
    // userIds: flowCreateUser.value
    userIds: queryForm.value?.flowCreateUser
      ? queryForm.value?.flowCreateUser.join(',')
      : '',
    flowCreateUser: null
  })

  const [errRebate, resRebate] = await to(
    FlowAPI.getOverruleFlowCount({
      userIds: queryForm.value?.flowCreateUser
        ? queryForm.value?.flowCreateUser.join(',')
        : ''
    })
  )

  if (!errRebate) {
    rebate.value = resRebate.data
  }

  //  查看 亏本打印 数量
  const [err1, res1] = await to(
    FlowAPI.getUnauditedFlowCount({
      userIds: queryForm.value?.flowCreateUser
        ? queryForm.value?.flowCreateUser.join(',')
        : ''
    })
  )
  if (!err1) {
    loss.value = res1.data['-2'] || 0
    loss2.value = res1.data['-3'] || 0
    loss3.value = res1.data['-4'] || 0
  }
  list.value = res.data.records
  // list.value = orderBy(res.data.records,['systemOrderNoInfo'])
  total.value = res.data.total
}

async function submitProduce() {
  if (mode.value === 'default') {
    setMode('submit', async () => {
      // updateCol((colRef, forceUpdate) => {
      //   colRef.value = [{ type: 'selection' }, ...colRef.value]
      //   forceUpdate()
      // })
    })
    statusListFlag.value = true
    queryForm.value.statusList = [0]
    loading.value = true
    await handleQuery()
    loading.value = false
  } else {
    const rows = tableRef.value?.getSelectionRows()
    if (!rows.length) return ElMessage.warning('请选择大单')
    selections.value = rows
    let systemOrderNoList = []
    selections.value.forEach((item) => {
      if (item.flowMarkList.includes('S-MARK_REFUND')) {
        systemOrderNoList.push(item.systemOrderNoInfo)
      }
    })
    if (systemOrderNoList.length > 0) {
      systemOrderNoList = Array.from(new Set(systemOrderNoList))
      ElMessage.warning(systemOrderNoList.join(',') + '订单存在退货单')
    }
    markDialog.value = true
  }
}

function handleResetMode() {
  resetMode(async () => {
    updateCol((colRef, forceUpdate) => {
      // colRef.value = colRef.value.filter((i) => i.type !== 'selection')
      // forceUpdate()
    })
    queryForm.value.statusList = []
    statusListFlag.value = false
    loading.value = true
    await handleQuery()
    loading.value = false
  })
}

function redirect(params) {
  router.push(params)
}

async function copyPay(data) {
  const loading = ref(false)
  const { destroy } = createInstance(
    <qyDialog
      width="50vw"
      modelValue={true}
      title="是否对该订单信息翻单"
      onCancel={() => destroy()}
      onConfirm={() => {
        loading.value = true
        submit()
        loading.value = false
      }}
      confirmProps={computed(() => ({
        loading: loading.value
      }))}
    >
      <ElAlert
        type="warning"
        closable={false}
        class="w-full col-span-2"
        show-icon
      >
        <div>
          <div>货品名称：{data.flowProductName}</div>
          <div>货品数量：{data.productRealNum}</div>
          <div>生产单号：{data.flowProduceNo}</div>
        </div>
      </ElAlert>
    </qyDialog>
  )

  async function submit() {
    const [err, res] = await to(
      FlowAPI.repeatedFlow({ produceFlowId: data.produceFlowId })
    )
    if (!err) {
      ElMessage.success('翻单成功')
      handleQuery()
      destroy()
    }
  }
}
const getForm = ref({})
async function editPay(val) {
  const [err2, res2] = await to(
    FlowAPI.getFinanceOrderByNo({
      flowNo: val.flowProduceNo,
      time: new Date().getTime()
    })
  )
  /**
   * 进行 新 数据 查询 有 用新组件，
   * 没有 使用 老的 组件
   */
  if (!err2 && res2.data) {
    getForm.value = await OrderConfirmDialogRef.value.getIdForm(val)
    console.log('getForm', getForm)
    if (getForm.value) showDialog.value = true
    return
  }

  let editPayData = ref()

  let [err, res] = await to(
    FlowAPI.getProduceDetails({
      id: val.produceFlowId
    })
  )

  let list = JSON.parse(pakoParse(res.data))
  list.costCostAmount = list?.totalPay ? list?.totalPay / 100 : 0
  editPayData.value = amountFormatter(list?.totalPay / 100)
  // editPayNew([list], list?.totalPay, createInstance)

  const { cols: colEdit2 } = useCol(
    [
      {
        label: '生产大单号',
        prop: 'flowProduceNo'
      },
      {
        label: '货品名称',
        prop: 'flowProductName'
      },
      {
        label: '金额',
        prop: 'totalPay',
        width: 130,
        render(h, { row }) {
          return amountFormatter(editPayData.value)
        }
      },
      {
        label: '成本',
        prop: 'costCostAmount',
        type: 'edit-input',
        width: 130,
        formatter: (r, c, v) => amountFormatter(v)
      },
      {
        label: '附图',
        prop: 'amountImg',
        render(h, { row }) {
          return (
            <uploadImage
              class="ml-2 !w-[128px] !h-[128px]"
              modelValue={row?.amountImg}
              onSuccessUpload={(data) => {
                row.amountImg = data[0]?.url ? data[0]?.url : ''
              }}
            />
          )
        }
      }
    ],
    {
      id: 'erpOrdersPayModify'
    }
  )

  const loadingEdit = ref(false)
  const { destroy } = createInstance(
    <qyDialog
      width="1000px"
      modelValue={true}
      show-fullscreen={false}
      title="修改金额"
      onCancel={() => destroy()}
      onConfirm={() => {
        loadingEdit.value = true
        handleConfirm()
        loadingEdit.value = false
      }}
      confirmProps={computed(() => ({
        loading: loadingEdit.value
      }))}
    >
      <div>
        <div class={'p-2 text-lg font-normal '}>
          三方订单号:{list?.systemOrderNoInfo}
        </div>
        <div class={'flex w-full mb-2'}>
          <div class={'p-2 text-lg font-normal w-[150px]'}>修改总收款金额:</div>
          <div
            class={
              'text-gray px-2 w-[160px] h-[40px] leading-[40px]  bg-gray-100 border bottom-1'
            }
          >
            {list?.totalPay ? amountFormatter(list?.totalPay / 100) : null}
          </div>
          <el-input
            modelValue={editPayData.value}
            class="ml-2 w-[260px]"
            onUpdate:modelValue={(val) => {
              editPayData.value = val
            }}
          />
        </div>
        <qy-table data={[list]} border height="400">
          <colEdit2 />
        </qy-table>
      </div>
    </qyDialog>
  )

  async function handleConfirm() {
    if (!list?.totalPay && editPayData.value === '0.00') {
      loadingEdit.value = false
      return ElMessage.warning('总金额不能为空')
    }
    let tag = [list].some((val) => !val.amountImg || !val.costCostAmount)
    if (tag) {
      loadingEdit.value = false
      return ElMessage.warning('成本金额 | 附图不能为空')
    }
    const [err1, res1] = await to(
      FlowAPI.addCustomCostAmount(
        [list].map((val) => ({
          amountImg: val.amountImg,
          costCostAmount: val.costCostAmount * 100,
          flowProduceNo: val.flowProduceNo,
          flowProductName: val.flowProductName,
          totalPay: editPayData.value * 100
        }))
      )
    )
    if (!err1) {
      ElMessage.success('修改成功')
      destroy()
    }
  }
}

function handleDelete({ produceFlowId, systemOrderNoInfo, flowProduceNo }) {
  ElMessageBox({
    title: '删除订单',
    message: () => (
      <div>
        <div>确认要删除该订单吗？</div>
        <div class="text-red-500">订单编号: {systemOrderNoInfo}</div>
        <div class="text-red-500">生产单号: {flowProduceNo}</div>
      </div>
    ),
    type: 'warning',
    showCancelButton: true,
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    beforeClose: async (action, instance, done) => {
      if (action === 'confirm') {
        instance.confirmButtonLoading = true
        instance.confirmButtonText = '删除中...'
        const [err, res] = await to(FlowAPI.deleteProduceFlow([produceFlowId]))
        instance.confirmButtonLoading = false
        if (!err) {
          ElMessage.success('删除成功')
          handleQuery()
          done()
        }
      } else {
        done()
      }
    }
  })
}

function filterMethod(data) {
  const results = data
    ? userAll.value.filter(createFilter(data))
    : userAll.value
  selectionOptions.value = results
}

const createFilter = (queryString) => {
  return (userAll) => {
    return userAll.userName.indexOf(queryString) === 0
  }
}

async function init() {
  if (route.query?.created) {
    let start = new Date()
    let end = new Date()
    end.setDate(start.getDate() - 30)
    queryForm.value.createTime = [end, start]
  }
  const [err, res] = await to(RequestAPI.getProductCategory({}))
  catesList.value = res.data
  typeList.value = res.data
  await g1()
  await g2()
  await userStore.getUserShops()
  shopList.value = userStore.shops
  if (
    ['admin', 'manageAll', 'aftersaler', 'designAll'].some((i) =>
      userStore.roles.includes(i)
    )
  ){
    
  }else{
    if (shopList.value.length) {
    getShopUserList()
  }
  }
  
  handleQuery()
}
const getShopUserList = async () => {
  // 批量获取所有店铺用户，并展平成一个数组
  const [err, res] = await to(ShopAPI.getUserByShopId(shopList.value.map(item => item.id)))
  if (!err) {
    shopUserList.value = res.data
  }
}
const confirmManuscript = async (params = null) => {
  const rows = tableRef.value?.getSelectionRows()
  if (!params) {
    if (!rows.length) return ElMessage.warning('请选择大单')
    let flag = false
    rows.forEach((val) => {
      if (val.curStatus != '-3') {
        flag = true
      }
    })
    if (flag) return ElMessage.warning('请选择状态为确认稿件的大单')
  }

  ElMessageBox({
    title: '确认稿件',
    message: `是否已确认${params ? '该订单' : '所选订单'}稿件信息无误`,
    type: 'warning',
    showCancelButton: true,
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    beforeClose: async (action, instance, done) => {
      if (action === 'confirm') {
        instance.confirmButtonLoading = true
        instance.confirmButtonText = '确认中...'
        // 批量调用接口，依次确认每个订单
        let err = null,
          res = null
        if (params) {
          // 单个调用
          ;[err, res] = await to(
            FlowAPI.approvedFlowArchive({
              flowProduceNo: params.flowProduceNo
            })
          )
        } else {
          // 批量调用
          const flowProduceNos = rows.map((val) => val.flowProduceNo)
          const results = await Promise.all(
            flowProduceNos.map((no) =>
              to(FlowAPI.approvedFlowArchive({ flowProduceNo: no }))
            )
          )
          err = results.find(([e]) => e)?.[0] ?? null
          // 只要有一个失败就作为整体失败
        }

        instance.confirmButtonLoading = false
        if (!err) {
          ElMessage.success('确认成功')
          handleQuery()
          done()
        }
      } else {
        done()
      }
    }
  })
}
const closeOrderComment = () => {
  orderCommentsFlowId.value = null
  nextTick(() => {
    setHeights()
  })
}
init()
</script>
<style scoped>
.el-table .warning-row {
  --el-table-tr-bg-color: var(--el-color-error-light-9);
}

.el-table .success-row {
  --el-table-tr-bg-color: var(--el-color-success-light-9);
}

.content-wrapper {
  border: 1px solid #dfdfdf;
  width: 100%;
  border-radius: 4px;
  padding: 20px 10px;
}
</style>
