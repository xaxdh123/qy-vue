<template>
  <div class="app-container home p-0 typeset-dashboard h-full">
    <div class="h-full">
      <div class="h-full'">
        <div v-compute>
          <qy-query-form
            label-position="top"
            size="small"
            v-model="queryForm"
            :model
            :options="{
              syncQuery: true,
              compact: true,
              id: 'DesignSheetListQueryForm'
            }"
            :query-loading="isLoading"
            @query="search"
            item-draggable
          >
            <div class="flex m-qf-sm ml-2">
              <el-button
                type="danger"
                size="small"
                :loading="isLoading"
                @click="urgent"
              >
                {{ `查看加急工单(${urgentTotal2})` }}
              </el-button>
            </div>
          </qy-query-form>
          <!-- <div>
              <el-button type="primary" @click="sync" :loading="syncLoading" class=""
                >拉取</el-button
              >
              <el-button
                type="warning"
                @click="batchsync"
                :loading="batchSyncLoading"
                class="ml-2"
                >批量同步</el-button
              >
            </div> -->

          <div class="flex justify-end mb-1">
            
            <el-button
              class=""
              type="primary"
              plain
              :loading="isLoading"
              @click="
                () => {
                  isrefund(null, () => openDialog(1))
                }
              "
              :disabled="disabledList.distributionSheet"
              v-hasPermi="['erp:designSheet:distributionSheet']"
            >
              分配工单
            </el-button>
            <el-button
              type="primary"
              class="ml-4"
              :loading="isLoading"
              @click="mergeDesign"
              :disabled="!selection.length"
              plain
              v-hasPermi="['erp:designSheet:mergeDesign']"
            >
              合并设计单
            </el-button>
            <el-button
              class=""
              type="primary"
              plain
              :loading="isLoading"
              @click="
                () => {
                  isrefund(null, () => openDialog(2))
                }
              "
              :disabled="disabledList.startDesign"
              v-hasPermi="['erp:designSheet:startDesigning']"
            >
              开始设计 </el-button
            ><el-button
              class=""
              type="primary"
              plain
              :loading="isLoading"
              @click="
                () => {
                  isrefund(null, () => openDialog(3))
                }
              "
              :disabled="disabledList.confirmFirstDraft"
              v-hasPermi="['erp:designSheet:confirmFirstDraft']"
            >
              确认初稿 </el-button
            ><el-button
              class=""
              type="primary"
              plain
              :loading="isLoading"
              @click="
                () => {
                  isrefund(null, () => openDialog(4))
                }
              "
              v-hasPermi="['erp:designSheet:confirmFinalDraft']"
              :disabled="disabledList.confirmFinalDraft"
            >
              确认定稿 </el-button
            ><el-button
              class=""
              type="primary"
              plain
              :loading="isLoading"
              @click="isrefund(null, copyFileNames)"
              :disabled="selection.length === 0"
              v-hasPermi="['erp:designSheet:copy']"
            >
              复制文件名 </el-button
            ><el-button
              class=""
              type="primary"
              plain
              :loading="isLoading"
              @click="
                () => {
                  isrefund(null, () => openDialog(5))
                }
              "
              v-hasPermi="['erp:designSheet:reallocation']"
              :disabled="
                selection.filter((i) => i.designStatus != '已定稿').length === 0
              "
            >
              重新分配
            </el-button>
            <el-button
              class=""
              type="primary"
              plain
              :loading="isLoading"
              @click="
                () => {
                  isrefund(null, () => rollbackDesign())
                }
              "
              :disabled="selection.length === 0"
              v-hasPermi="['erp:designSheet:rollbackDesign']"
            >
              回滚工单
            </el-button>

            <el-button
              class=""
              type="primary"
              plain
              :loading="isLoading"
              @click="autoAssign"
              v-hasPermi="['erp:designSheet:autoAssign']"
            >
              一键分配
            </el-button>
          </div>
        </div>
        <div @clcik.stop>
          <wrapper>
            <qy-table
              ref="tableRef"
              v-compute.target
              v-loading="isLoading"
              :data="list"
              border
              height="100% "
              tooltip-effect="dark"
              row-key="produceFlowId"
              @selection-change="selectionChange"
              @row-click="getText"
              :span-method="
                (row) => {
                  return spanMethod(row, ['thirdOrderNo'], list)
                }
              "
            >
              <cols />
            </qy-table>
          </wrapper>
        </div>
        <Pagination
          v-show="total > 0"
          v-model:page="query.page"
          v-model:limit="query.pageSize"
          v-compute
          :total="total"
          @pagination="getList"
        />
        <div class="relative" v-if="orderCommentsFlowId" v-compute>
          <span
            @click="closeOrderComment"
            class="rounded inline-flex transition-all items-center justify-center p-2 shadow hover:shadow-md text-black cursor-pointer hover:text-primary bg-white absolute right-1 top-1 z-10"
          >
            <ElIcon size="20" class="">
              <Close></Close>
            </ElIcon>
          </span>
          <div class="h-[300px] overflow-y-scroll">
            <OrderComments :flow-id="orderCommentsFlowId" />
          </div>
        </div>
      </div>
    </div>

    <qy-dialog
      title="开始设计"
      :model-value="dialogOpen2"
      destroy-on-close
      draggable
      @confirm="save"
      @cancel="dialogOpen2 = false"
      width="500px"
      align-center
      append-to-body
    >
      <div>
        <div class="text-base flex items-center">
          <span class="text-red-600 text-[18px] mr-1">*</span>文件格式
        </div>


        <el-radio-group v-model="radio">
          <el-radio value="AI">AI</el-radio>
          <el-radio value="CDR">CDR</el-radio>
        </el-radio-group>
      </div>
    </qy-dialog>
    <SelectUser
      v-if="dialogOpen"
      :open="dialogOpen"
      @close="dialogOpen = false"
      @save="saveUser"
    ></SelectUser>
    <UpDesign
      v-if="dialogOpen3"
      :open="dialogOpen3"
      :data="editData"
      @close="dialogOpen3 = false"
      @save="saveDesign"
    ></UpDesign>
    <UpLoad
      v-if="dialogOpen4"
      :open="dialogOpen4"
      :data="editData"
      @close="dialogOpen4 = false"
      @add="
        () => {
          dialogOpen4 = false
          getList()
        }
      "
    ></UpLoad>
  </div>
</template>

<script setup name="DesignSheetList" lang="jsx">
import { useRouter, useRoute } from 'vue-router'
import { DesignAPI, FlowAPI, EnumAPI, CommentsAPI } from '@api/index'
import to from 'await-to-js'
import {
  dayjs,
  ElMessage,
  ElMessageBox,
  ElDialog,
  ElButton,
  ElNotification,
  ElIcon,
  ElSelect,
  ElOption
} from 'element-plus'
import {
  useCol,
  useHeight,
  useAfterSubmit,
  useCreateInstance,
  useBottomBar,
  useSyncQueryParams
} from '@qiyin/hooks'
import { timeFormat, copy, getWechatClient } from '@qiyin/utils'
import { computed, getCurrentInstance, nextTick, watch } from 'vue'
import { defineFormModel } from '@qiyin/components/qyQueryForm'
// import Deal from './component/addDeal.vue'
import Deal from '@/components/upLoadFile'
import SelectUser from '@/components/SelectDesigner'
import qyDialog from '@qiyin/components/qyDialog'
import { spanMethod } from '@qiyin/utils'
import SelectStaffByRole from '@qiyin/components/SelectStaffByRole/index.vue'
import useUserStore from '@/store/modules/user'
import qwebchannel from '@/utils/qwebchannel'
import UpDesign from './components/upDesign.vue'
import UpLoad from './components/upLoad.vue'
import ShowTextContent from './components/showTextContent.vue'
import { useConfig, useOrderCommentsBar } from '@/hooks'
import * as ww from '@wecom/jssdk'
import { uniq } from 'lodash-es'
import LogItem from './components/Log/index.vue'
import downloadPlugin from '@/plugins/download'
import OrderComments from '@/components/OrderComments'
import { Close } from '@element-plus/icons-vue'

useAfterSubmit(getList)

// QWebChannel 相关变量
const pyBridge = ref(null)
const webChannel = ref(null)

const isLoading = ref(false)
const total = ref(0)
const list = ref()
const router = useRouter()
const route = useRoute()
const syncLoading = ref(false)
const batchSyncLoading = ref(false)
const tableRef = ref(null)
const userStore = useUserStore()
const storeList = ref([])
const isQt = ref(false)
const rowData = ref(null)
const typeFlag = ref(false)
const flowId = ref()
const storeFlag = ref(false)
const urgentTotal = ref(0)
const urgentTotal2 = ref(0)
const dateRange = ref([])
const flagsFixedList = ref([])
const orderCommentsFlowId = ref()
const disabledList = reactive({
  startDesign: true,
  confirmFirstDraft: true,
  confirmFinalDraft: true,
  distributionSheet: true
})

const { setHeights, wrapper, vCompute } = useHeight({
  defaultHeight: route.query.no_layout ? '20px' : '170px'
})

const lists = ref([
  { label: '已完成', value: 1 },
  {
    label: '未完成',
    value: 0
  }
])
const option = ref([
  { label: '确认金额', value: '-2' },
  { label: '未财审', value: '-1' },
  { label: '确认稿件', value: '-3' },
  { label: '设计驳回', value: '-4' },
  { label: '未完成', value: '0' },
  { label: '已提交', value: '1' },
  { label: '生产回退', value: '2' },
  { label: '冻结', value: '3' },
  { label: '排单完成', value: '4' },
  { label: '生产中', value: '5' },
  { label: '生产完成', value: '6' }
])

const wechatClient = getWechatClient(ww)
const selection = ref([])
const dialogOpen = ref(false)
const dialogOpen2 = ref(false)
const dialogOpen3 = ref(false)
const dialogOpen4 = ref(false)
const radio = ref('AI')
const type = ref()
const orderDetail = ref()
const checkedList = ref([])
const typeList = ref([])
const typeList2 = ref([])
const editData = ref()
const designerNameFlag = ref(false)

const createInstance = useCreateInstance()
const flowMarkList = {
  'MARK-FAST': 'danger',
  'MARK-T': 'success',
  'MARK-SAMPLE': 'info',
  'MARK-CHANGE': 'warning'
}
const queryForm = ref({})
const model = defineFormModel(
  computed(() => {
    return [
      {
        label: '创建日期',
        key: 'dateRange',
        type: 'date',
        props: {
          type: 'datetimerange',
          // valueFormat: 'YYYY-MM-DD HH:mm:ss',
          // format: 'YYYY-MM-DD HH:mm:ss',
          rangeSeparator: '-',
          disabledDate: (date) => {
            const now = dayjs()
            // 禁止选择当前日期往前推6个月之前的日期
            return dayjs(date).isBefore(now.subtract(6, 'month').startOf('day'))
          }
        },
        value: [
          dayjs().subtract(3, 'month').format('YYYY-MM-DD 00:00:00'),
          dayjs().format('YYYY-MM-DD 23:59:59')
        ]
      },
      { label: '设计工单号', key: 'code', type: 'string' },
      { label: '订单编号', key: 'systemOrderNo', type: 'string' },
      { label: '生产单号', key: 'flowOrderNo', type: 'string' },
      {
        label: '来源店铺',
        key: 'storeList',
        type: 'select',
        props: {
          placeholder: '请选择店铺',
          style: { width: '240px' },
          collapseTags: true,
          filterable: true,
          multiple: true,
          clearable: true
        },
        options: computed(() =>
          storeList.value.map((i) => ({
            label: i.shopName,
            value: i.id
          }))
        )
      },
      {
        label: '设计师',
        key: 'designerName',
        type: 'string',
        props: computed(() => ({
          disabled: designerNameFlag.value
        }))
      },
      {
        label: '工单状态',
        key: 'designStatus',
        type: 'select',
        props: {
          placeholder: '请选择工单状态',
          clearable: true,
          collapseTags: true,
          filterable: true,
          multiple: true
        },
        options: computed(() =>
          typeList.value.map((i) => ({
            label: i.description,
            value: i.code
          }))
        )
      },
      {
        label: '稿件类型',
        key: 'designFileType',
        type: 'select',
        props: {
          placeholder: '请选择稿件类型',
          clearable: true
        },
        options: computed(() =>
          typeList2.value.map((i) => ({
            label: i.description,
            value: i.code
          }))
        )
      },
      {
        label: '其他标志',
        key: 'markList',
        type: 'select',
        props: {
          placeholder: '请选择其他标志',
          clearable: true,
          collapseTags: true,
          filterable: true,
          multiple: true
        },
        options: computed(() =>
          flagsFixedList.value.map((i) => ({
            label: i.globalValue,
            value: i.globalKey
          }))
        )
      },
      { label: '客户网名', key: 'flowTbName', type: 'string' },
      {
        label: '设计文件名',
        key: 'designFileName',
        type: 'string',
        props: {
          placeholder: '仅[店铺/ID/工单/订单/规格]'
        }
      },
      {
        label: '设计单来源',
        key: 'designFrom',
        type: 'select',
        props: {
          placeholder: '请选择设计单来源',
          clearable: true
        },
        options: [
          { label: '点三', value: 'diansan' },
          { label: '起印', value: 'qiyin' }
        ]
      }
    ]
  })
)
const query = reactive({
  dateRange: [
    dayjs()
      .subtract(3, 'month')
      .format('YYYY-MM-DD' + ' 00:00:00'),
    dayjs().format('YYYY-MM-DD' + ' 23:59:59')
  ],
  systemOrderNo: '',
  posName: '',
  auditOpName: '',
  opThirdNick: '',
  code: '',
  flag: '',
  picUrl: '',
  manuscriptType: '',
  sputitles: '',
  orderCode: '',
  filepath: '',
  title: '',
  buyerNick: '',
  supplierName: '',
  status: '',
  workerName: '',
  workerThirdNick: '',
  createTime: '',
  lockReasonName: '',
  remark: '',
  orderRemark: '',
  fileData: '',
  updateTime: '',
  page: 1,
  pageSize: 20,
  createStartTime: '',
  createEndTime: '',
  productCodes: [],
  flowProduceNo: '',
  flowStoreName: '',
  designStatus: [],
  designFileType: '',
  storeList: [],
  designerName: '',
  markList: [],
  flowOrderNo: '',
  flowTbName: '',
  designFileName: '',
  designFrom: ''
})

useSyncQueryParams(query)
// useOrderCommentsBar(orderCommentsFlowId, 'designSheetOrderComments')

const { cols } = useCol(
  [
    {
      type: 'setup',
      fixed: 'left'
    },
    {
      type: 'selection',
      fixed: 'left'
    },
    {
      label: '订单编号',
      prop: 'thirdOrderNo',
      width: 160,
      copy: true,
      showOverflowTooltip: false,
      render(h, { row }) {
        return (
          <ElCheckbox
            modelValue={row.__checked}
            onChange={(val) => handleCheck(val, row)}
          >
            <span>
              <div>{row.thirdOrderNo}</div>
            </span>
          </ElCheckbox>
        )
      }
    },

    {
      label: '设计工单编号',
      copy: true,
      prop: 'designCode',
      showOverflowTooltip: false,
      width: 160
    },
    {
      label: '生产大单号',
      copy: true,
      prop: 'flowProduceNo',
      width: 160,
      render(h, { row }) {
        return (
          <div onClick={(e) => e.stopPropagation()}>
            {row?.flowProduceNoList?.map((item) => (
              <div
                onClick={() => {
                  getOrderDeatil(item)
                }}
                class="text-blue-500 cursor-pointer underline"
              >
                {item}
              </div>
            ))}
          </div>
        )
      }
    },
    {
      label: '店铺名称',
      prop: 'flowStoreName',
      width: 160
    },
    {
      label: '业务员',
      prop: 'salesman',

      copy: true
    },

    {
      label: '设计师',
      prop: 'designerName'
    },
    {
      label: '工单状态',
      prop: 'designStatus',
      render(h, { row }) {
        return (
          <div style={`color: ${typeList.value.find(item => item.description === row.designStatus)?.color}`}>{row.designStatus}</div>
        )
      }
    },
    {
      label: '文件名',
      prop: 'designFileName',
      copy: true,
      width: 380
    },
    {
      label: '工单文件',
      prop: 'fileData',
      render(h, { row }) {
        return (
          <ElButton
            size="small"
            link
            type="primary"
            onClick={() => {
              getText(row)
            }}
          >
            查看
          </ElButton>
        )
      }
    },
    {
      label: '缩略图',
      prop: 'designImage',
      type: 'image',
      align: 'center',
      image: {
        trigger: 'click'
      }
    },
    {
      label: '本地文件地址',
      prop: 'designOriginPath',
      width: 380,

      render(h, { row }) {
        if (isQt.value) {
          return (
            <div
              class="text-blue-500 cursor-pointer underline"
              onClick={(e) => {
                e.stopPropagation()
                clickFile(row)
              }}
            >
              {row.designOriginPath}
            </div>
          )
        } else {
          return <div>{row.designOriginPath}</div>
        }
      }
    },
    {
      label: '定稿路径',
      render(h, { row }) {
        return (
          <div class="flex justify-center">
            <ElButton
              size="small"
              link
              type="primary"
              onClick={async (e) => {
                e.stopPropagation()
                const res = await DesignAPI.getFsPath({
                  designCode: row.flowDesignId
                })
                if (res.code == 200) {
                  if (isQt.value) {
                    window.pyBridge.on_web_button_clicked(
                      JSON.stringify({
                        event: 'jumpToDesignFile',
                        data: res.data
                      })
                    )
                  } else {
                    copy(res.data)
                    ElMessage.success(res.data + ' 复制成功')
                  }
                }
              }}
            >
              {isQt.value ? '跳转' : '查看'}
            </ElButton>
          </div>
        )
      }
    },
    {
      label: '定稿文件地址',
      prop: 'designFsPath',
      width: 380,
      copy: true,

      render(h, { row }) {
        return (
          <div
            class="text-blue-500 cursor-pointer underline"
            onClick={(e) => {
              e.stopPropagation()
              getFile(row)
            }}
          >
            {row.designFsPath}
          </div>
        )
      }
    },
    {
      label: '稿件类型',
      prop: 'designFileType'
    },

    {
      label: '订单状态',
      prop: 'flowStatus',
      render(h, { row }) {
        return <div>{changeStatus(row)}</div>
      }
    },
    {
      label: '标志',
      prop: 'flowMarkList',
      width: '200px',
      render(h, { row }) {
        if (!row.flowMarkList) return null
        return (
          <div class="flex flex-wrap gap-1">
            {row.flowMarkList?.split(',').map((item, index) => (
              <el-tag
                type={flowMarkList[item] || 'primary'}
                size="small"
                class="mb-1"
                key={item}
              >
                {row.flowMarkListName?.split(',')[index] || item}
              </el-tag>
            ))}
          </div>
        )
      }
    },
    // {
    //   label: '订单信息',
    //   prop: 'flowProductRemark',
    //   render(h, { row }) {
    //     return (
    //       <ElButton
    //         size="small"
    //         link
    //         type="primary"
    //         onClick={() => {
    //           getOrderDeatil(row)
    //         }}
    //       >
    //         查看
    //       </ElButton>
    //     )
    //   }
    // },
    {
      label: '客户网名',
      copy: true,
      prop: 'flowTbName'
    },
    {
      label: '字体名字',
      prop: 'fontName'
    },
    {
      label: '订单备注',
      width: 160,
      prop: 'flowProductRemark'
      // render(h, { row }) {
      //   return (
      //     <div
      //       class="whitespace-pre-line overflow-hidden text-ellipsis"

      //       title={row.flowProductRemark}
      //     >
      //       {row.flowProductRemark}
      //     </div>
      //   )
      // }
    },

    {
      label: '备注',
      width: 160,

      prop: 'remark'
    },
    {
      label: '创建人',
      prop: 'flowCreateUserName'
    },
    {
      label: '创建时间',
      width: 160,
      formatter: timeFormat,
      prop: 'createTime'
    },
    {
      label: '开始设计时间',
      width: 160,
      formatter: timeFormat,
      prop: 'designStartTime'
    },
    {
      label: '确认初稿时间',
      width: 160,
      formatter: timeFormat,
      prop: 'designCompletedTime'
    },
    {
      label: '确认定稿时间',
      width: 160,
      formatter: timeFormat,
      prop: 'designFinalTime'
    },

    {
      label: '操作',
      fixed: 'right',
      type: 'menu',
      menus({ row }) {
        const arr = []
        // 动态添加“开始设计”
        if (row.designStatus === '待设计' || row.designStatus === '失败') {
          arr.push({
            label: '开始设计',
            permission: ['erp:designSheet:startDesigning'],
            function() {
              isrefund(row, () => startDesign(row))
            }
          })
        }
        // 动态添加“确认初稿”
        if (row.designStatus === '设计中' || row.designStatus === '失败') {
          arr.push({
            label: '确认初稿',
            permission: ['erp:designSheet:confirmFirstDraft'],
            function() {
              isrefund(row, () => confirmFirstDraft(row))
            }
          })
        }
        // 动态添加“确认定稿”
        if (row.designStatus === '已初稿' || row.designStatus === '失败') {
          arr.push({
            label: '确认定稿',
            permission: ['erp:designSheet:confirmFinalDraft'],
            function() {
              isrefund(row, () => confirmFinalDraft(row))
            }
          })
        }
        // 动态添加“修改工单”

        arr.push({
          label: '修改工单',
          permission: ['erp:designSheet:updateOrder'],
          function() {
            isrefund(row, () => {
              dialogOpen3.value = true
              editData.value = row
            })
          }
        })

        // 动态添加“上传文件”
        if (row.designStatus === '已初稿' || row.designStatus === '失败') {
          arr.push({
            label: '上传文件',
            permission: ['erp:designSheet:uploadFile'],

            async function() {
              isrefund(row, () => {
                dialogOpen4.value = true
                editData.value = row
              })
            }
          })
        }
        arr.push({
          label: '设置字体名字',
          permission: ['erp:designSheet:setFontName'],
          async function() {
            isrefund(row, () => {
              const str = ref(row.fontName)
              const { destroy } = createInstance(
                <qyDialog
                  width={'600px'}
                  modelValue={true}
                  allowCreate={true}
                  show-fullscreen={false}
                  title="设置字体名字"
                  onCancel={() => destroy()}
                  onConfirm={async () => {
                    updateFontName(row.flowDesignId, str.value)
                    destroy()
                  }}
                >
                  <ElForm>
                    <ElFormItem label="字体名字" label-width="80">
                      <ElInput
                        v-model={str.value}
                        placeholder="请输入字体名字"
                      />
                    </ElFormItem>
                  </ElForm>
                </qyDialog>
              )
            })
          }
        })
        arr.push({
          label: '取消工单',
          permission: ['erp:designSheet:cancelOrder'],
          async function() {
            isrefund(row, async () => {
              const res = await DesignAPI.cancelDesign({
                flowDesignId: row.flowDesignId
              })
              if (res.code === 200) {
                getList()
                ElMessage.success('取消工单成功')
              }
            })
          }
        })
        arr.push({
          label: '查看日志',
          permission: ['erp:designSheet:viewLog'],
          async function() {
            const { destroy } = createInstance(
              <qyDialog
                modelValue={true}
                allowCreate={true}
                show-fullscreen={false}
                title="查看日志"
                onCancel={() => destroy()}
                layout={false}
              >
                <LogItem
                  code={row.flowDesignId}
                  getBinLogApi={DesignAPI.getDesignRecords}
                />
              </qyDialog>
            )
          }
        })
        // if (row.designStatus === '锁单') {
        //   arr.push({
        //     label: '解锁工单',
        //     permission: ['erp:designSheet:unlock'],
        //     async function() {
        //       const res = await DesignAPI.unlock({
        //         designId: row.flowDesignId
        //       })
        //       if (res.code === 200) {
        //         getList()
        //         ElMessage.success('解锁工单成功')
        //       }
        //     }
        //   })
        // }
        // 此处可根据实际需求继续动态 push 功能
        return arr
      }
    }
  ],
  {
    formatter(row, col, value) {
      return value === 'null' ? '' : value
    },
    showOverflowTooltip: true,
    id: 'designSheetList'
  }
)

async function getText(row) {
  orderCommentsFlowId.value = row.flowId

  nextTick(() => {
    setHeights()
  })
  // setTimeout(() => {
  //   setHeight(300)
  // })
}

function selectionChange(val) {
  selection.value = val
}
const search = () => {
  query.page = 1
  getList()
}
async function getList() {
  // if (
  //   !['admin', 'manageAll', 'aftersaler'].some((i) =>
  //     userStore.roles.includes(i)
  //   ) &&
  //   queryForm.value.storeList?.length == 0
  // ) {
  //   return
  // }
  if (storeFlag.value && queryForm.value.storeList?.length == 0) {
    return ElMessage.error('店铺不能为空')
  }
  isLoading.value = true
  let arr = selection.value
  let arr2 = checkedList.value
  const body = {
    ...query,
    ...queryForm.value,
    createStartTime: '',
    createEndTime: ''
  }
  if (queryForm.value.dateRange?.length) {
    body.createStartTime = queryForm.value.dateRange[0]
    body.createEndTime = queryForm.value.dateRange[1]
  } else {
    body.createStartTime = ''
    body.createEndTime = ''
  }
  const [err, res] = await to(DesignAPI.getDesignPage(body))
  if (!err) {
    // 合并flowDesignId相同的记录，仅保留第一条，将同组flowProduceNo全部收集到flowProduceNoList数组中
    const mergedMap = new Map()
    res.data.records.forEach((item) => {
      if (!mergedMap.has(item.designCode)) {
        // 新增flowProduceNoList数组，初始化
        mergedMap.set(item.designCode, {
          ...item,
          flowProduceNoList: item.flowProduceNo ? [item.flowProduceNo] : []
        })
      } else {
        // 已存在，收集flowProduceNo
        const mergedItem = mergedMap.get(item.designCode)
        if (
          item.flowProduceNo &&
          !mergedItem.flowProduceNoList.includes(item.flowProduceNo)
        ) {
          mergedItem.flowProduceNoList.push(item.flowProduceNo)
        }
      }
    })
    res.data.records = Array.from(mergedMap.values())
    res.data.records.forEach((item) => {
      item.flowProduceNo = item.flowProduceNoList.join(',')
    })
    list.value = res.data.records
    list.value.forEach((item) => {
      item.flowProductRemark = item.flowProductRemark
        ? item.flowProductRemark
            .replace(/客服备注：/g, '')
            .replace(/买家留言：/g, '')
            .replace(/本地备注：/g, '')
        : ''
    })
    list.value.forEach((i) => {
      i.__checked = false
    })
    checkedList.value = []
    total.value = res.data.total
    isLoading.value = false
    getUrgent()
    nextTick(() => {
      list.value.forEach((i) => {
        i.__checked = arr.some((item) => item.flowDesignId === i.flowDesignId)
        if (i.__checked) {
          tableRef.value.toggleRowSelection(i, true)
        }
      })
      checkedList.value = arr2
    })
  }
}
const confirmFirstDraft = async (row = null) => {
  if (row) {
    if (urgentTotal.value && !row.flowMarkList.includes('MARK-FAST')) {
      ElMessageBox.confirm('当前有加急单待处理，是否继续？', 'Warning', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(async () => {
          if (!isQt.value) {
            const res = await DesignAPI.confirmFirstDraft({
              flowDesignIdList: row
                ? [row.flowDesignId]
                : selection.value.map((i) => i.flowDesignId)
            })
            if (res.code === 200) {
              getList()
              ElMessage.success('确认初稿成功')
            }
          } else {
            if (row) {
              const fsPathResults = await DesignAPI.getFsPath({
                designCode: row.flowDesignId
              })
              row.finalDraftDath = fsPathResults.data
            } else {
              const fsPathResults = await Promise.all(
                selection.value.map((item) =>
                  DesignAPI.getFsPath({
                    designCode: item.flowDesignId
                  })
                )
              )
              selection.value.forEach((item, index) => {
                item.finalDraftDath = fsPathResults[index].data
              })
            }
            window.pyBridge.on_web_button_clicked(
              JSON.stringify({
                event: 'confirmFirstDraft',
                data: row ? [row] : selection.value
              })
            )
          }
        })
        .catch(() => {})
    } else {
      if (!isQt.value) {
        const res = await DesignAPI.confirmFirstDraft({
          flowDesignIdList: row
            ? [row.flowDesignId]
            : selection.value.map((i) => i.flowDesignId)
        })
        if (res.code === 200) {
          getList()
          ElMessage.success('确认初稿成功')
        }
      } else {
        if (row) {
          const fsPathResults = await DesignAPI.getFsPath({
            designCode: row.flowDesignId
          })
          row.finalDraftDath = fsPathResults.data
        } else {
          const fsPathResults = await Promise.all(
            selection.value.map((item) =>
              DesignAPI.getFsPath({
                designCode: item.flowDesignId
              })
            )
          )
          selection.value.forEach((item, index) => {
            item.finalDraftDath = fsPathResults[index].data
          })
        }
        window.pyBridge.on_web_button_clicked(
          JSON.stringify({
            event: 'confirmFirstDraft',
            data: row ? [row] : selection.value
          })
        )
      }
    }
  } else {
    let array = selection.value.filter((i) =>
      i.flowMarkList.includes('MARK-FAST')
    )
    if (urgentTotal.value && array.length == 0) {
      ElMessageBox.confirm('当前有加急单待处理，是否继续？', 'Warning', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(async () => {
          if (!isQt.value) {
            const res = await DesignAPI.confirmFirstDraft({
              flowDesignIdList: row
                ? [row.flowDesignId]
                : selection.value.map((i) => i.flowDesignId)
            })
            if (res.code === 200) {
              getList()
              ElMessage.success('确认初稿成功')
            }
          } else {
            if (row) {
              const fsPathResults = await DesignAPI.getFsPath({
                designCode: row.flowDesignId
              })
              row.finalDraftDath = fsPathResults.data
            } else {
              const fsPathResults = await Promise.all(
                selection.value.map((item) =>
                  DesignAPI.getFsPath({
                    designCode: item.flowDesignId
                  })
                )
              )
              selection.value.forEach((item, index) => {
                item.finalDraftDath = fsPathResults[index].data
              })
            }
            window.pyBridge.on_web_button_clicked(
              JSON.stringify({
                event: 'confirmFirstDraft',
                data: row ? [row] : selection.value
              })
            )
          }
        })
        .catch(() => {})
    } else {
      if (!isQt.value) {
        const res = await DesignAPI.confirmFirstDraft({
          flowDesignIdList: row
            ? [row.flowDesignId]
            : selection.value.map((i) => i.flowDesignId)
        })
        if (res.code === 200) {
          getList()
          ElMessage.success('确认初稿成功')
        }
      } else {
        if (row) {
          const fsPathResults = await DesignAPI.getFsPath({
            designCode: row.flowDesignId
          })
          row.finalDraftDath = fsPathResults.data
        } else {
          const fsPathResults = await Promise.all(
            selection.value.map((item) =>
              DesignAPI.getFsPath({
                designCode: item.flowDesignId
              })
            )
          )
          selection.value.forEach((item, index) => {
            item.finalDraftDath = fsPathResults[index].data
          })
        }
        window.pyBridge.on_web_button_clicked(
          JSON.stringify({
            event: 'confirmFirstDraft',
            data: row ? [row] : selection.value
          })
        )
      }
    }
  }
}
const confirmFinalDraft = async (row = null) => {
  if (row) {
    if (urgentTotal.value && !row.flowMarkList.includes('MARK-FAST')) {
      ElMessageBox.confirm('当前有加急单待处理，是否继续？', 'Warning', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(async () => {
          if (!isQt.value) {
            const res = await DesignAPI.confirmFinalDraft({
              flowDesignIdList: row
                ? [row.flowDesignId]
                : selection.value.map((i) => i.flowDesignId)
            })
            if (res.code === 200) {
              getList()
              ElMessage.success('确认定稿成功')
            }
          } else {
            if (row) {
              const fsPathResults = await DesignAPI.getFsPath({
                designCode: row.flowDesignId
              })
              row.finalDraftDath = fsPathResults.data
            } else {
              const fsPathResults = await Promise.all(
                selection.value.map((item) =>
                  DesignAPI.getFsPath({
                    designCode: item.flowDesignId
                  })
                )
              )
              selection.value.forEach((item, index) => {
                item.finalDraftDath = fsPathResults[index].data
              })
            }
            window.pyBridge.on_web_button_clicked(
              JSON.stringify({
                event: 'confirmFinalDraft',
                data: row ? [row] : selection.value
              })
            )
          }
        })
        .catch(() => {})
    } else {
      if (!isQt.value) {
        const res = await DesignAPI.confirmFinalDraft({
          flowDesignIdList: row
            ? [row.flowDesignId]
            : selection.value.map((i) => i.flowDesignId)
        })
        if (res.code === 200) {
          getList()
          ElMessage.success('确认定稿成功')
        }
      } else {
        if (row) {
          const fsPathResults = await DesignAPI.getFsPath({
            designCode: row.flowDesignId
          })
          row.finalDraftDath = fsPathResults.data
        } else {
          const fsPathResults = await Promise.all(
            selection.value.map((item) =>
              DesignAPI.getFsPath({
                designCode: item.flowDesignId
              })
            )
          )
          selection.value.forEach((item, index) => {
            item.finalDraftDath = fsPathResults[index].data
          })
        }
        window.pyBridge.on_web_button_clicked(
          JSON.stringify({
            event: 'confirmFinalDraft',
            data: row ? [row] : selection.value
          })
        )
      }
    }
  } else {
    let array = selection.value.filter((i) =>
      i.flowMarkList.includes('MARK-FAST')
    )
    if (urgentTotal.value && array.length == 0) {
      ElMessageBox.confirm('当前有加急单待处理，是否继续？', 'Warning', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(async () => {
          if (!isQt.value) {
            const res = await DesignAPI.confirmFinalDraft({
              flowDesignIdList: row
                ? [row.flowDesignId]
                : selection.value.map((i) => i.flowDesignId)
            })
            if (res.code === 200) {
              getList()
              ElMessage.success('确认定稿成功')
            }
          } else {
            if (row) {
              const fsPathResults = await DesignAPI.getFsPath({
                designCode: row.flowDesignId
              })
              row.finalDraftDath = fsPathResults.data
            } else {
              const fsPathResults = await Promise.all(
                selection.value.map((item) =>
                  DesignAPI.getFsPath({
                    designCode: item.flowDesignId
                  })
                )
              )
              selection.value.forEach((item, index) => {
                item.finalDraftDath = fsPathResults[index].data
              })
            }
            window.pyBridge.on_web_button_clicked(
              JSON.stringify({
                event: 'confirmFinalDraft',
                data: row ? [row] : selection.value
              })
            )
          }
        })
        .catch(() => {})
    } else {
      if (!isQt.value) {
        const res = await DesignAPI.confirmFinalDraft({
          flowDesignIdList: row
            ? [row.flowDesignId]
            : selection.value.map((i) => i.flowDesignId)
        })
        if (res.code === 200) {
          getList()
          ElMessage.success('确认定稿成功')
        }
      } else {
        if (row) {
          const fsPathResults = await DesignAPI.getFsPath({
            designCode: row.flowDesignId
          })
          row.finalDraftDath = fsPathResults.data
        } else {
          const fsPathResults = await Promise.all(
            selection.value.map((item) =>
              DesignAPI.getFsPath({
                designCode: item.flowDesignId
              })
            )
          )
          selection.value.forEach((item, index) => {
            item.finalDraftDath = fsPathResults[index].data
          })
        }
        window.pyBridge.on_web_button_clicked(
          JSON.stringify({
            event: 'confirmFinalDraft',
            data: row ? [row] : selection.value
          })
        )
      }
    }
  }
}
const startDesign = async (row = null) => {
  if (row) {
    if (urgentTotal.value && !row.flowMarkList.includes('MARK-FAST')) {
      ElMessageBox.confirm('当前有加急单待处理，是否继续？', '加急单', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(async () => {
          startDesignRow(row)
        })
        .catch(() => {})
    } else {
      startDesignRow(row)
    }
  } else {
    // 判断 selection.value 中是否存在 thirdOrderNo 不同的情况
    const firstThirdOrderNo = selection.value.length
      ? selection.value[0].thirdOrderNo
      : null
    const hasDifferentThirdOrderNo = selection.value.some(
      (item) => item.thirdOrderNo !== firstThirdOrderNo
    )
    if (hasDifferentThirdOrderNo) {
      ElMessageBox.confirm('当前选中项中有订单号不同的是否继续', '开始设计', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(async () => {
          startDesignArr()
        })
        .catch(() => {})
    } else {
      startDesignArr()
    }
  }
}
const startDesignRow = async (row) => {
  if (isQt.value) {
    if (row) {
      const fsPathResults = await DesignAPI.getFsPath({
        designCode: row.flowDesignId
      })
      row.finalDraftDath = fsPathResults.data
    }

    window.pyBridge.on_web_button_clicked(
      JSON.stringify({
        event: 'startDesign',
        data: [row]
      })
    )
  } else {
    dialogOpen2.value = true
    rowData.value = row
    typeFlag.value = true
  }
}
const startDesignArr = async () => {
  let array = selection.value.filter((i) =>
    i.flowMarkList.includes('MARK-FAST')
  )
  if (urgentTotal.value && array.length == 0) {
    ElMessageBox.confirm('当前有加急单待处理，是否继续？', '加急单', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
      .then(async () => {
        if (isQt.value) {
          const fsPathResults = await Promise.all(
            selection.value.map((item) =>
              DesignAPI.getFsPath({
                designCode: item.flowDesignId
              })
            )
          )
          selection.value.forEach((item, index) => {
            item.finalDraftDath = fsPathResults[index].data
          })

          window.pyBridge.on_web_button_clicked(
            JSON.stringify({
              event: 'startDesign',
              data: selection.value
            })
          )
        } else {
          dialogOpen2.value = true
        }
      })
      .catch(() => {})
  } else {
    if (isQt.value) {
      const fsPathResults = await Promise.all(
        selection.value.map((item) =>
          DesignAPI.getFsPath({
            designCode: item.flowDesignId
          })
        )
      )
      selection.value.forEach((item, index) => {
        item.finalDraftDath = fsPathResults[index].data
      })

      window.pyBridge.on_web_button_clicked(
        JSON.stringify({
          event: 'startDesign',
          data: selection.value
        })
      )
    } else {
      dialogOpen2.value = true
    }
  }
}
const openDialog = async (val) => {
  type.value = val
  typeFlag.value = false
  if (val === 1 || val === 5) {
    dialogOpen.value = true
  }

  if (type.value === 2) {
    // 批量请求并接收接口返回的数据

    startDesign()
  } else if (type.value === 3) {
    confirmFirstDraft()
  } else if (type.value === 4) {
    confirmFinalDraft()
  }
}
const copyFileNames = () => {
  let str = ''
  selection.value.map((item, index) => {
    if (item.designFileName) {
      str += item.designFileName
      if (index !== selection.value.length - 1) {
        str += '\n'
      }
    }
  })
  if (str === '') {
    return ElMessage.error('无文件名可复制')
  }

  copy(str)
  ElMessage.success('复制成功')
}
const saveUser = async (arr) => {
  if (arr.length === 0) return ElMessage.error('请选择设计师')
  dialogOpen.value = false

  if (type.value === 1) {
    const [err, res] = await to(
      DesignAPI.assignDesign({
        flowDesignIdList: typeFlag.value
          ? [rowData.value.flowDesignId]
          : selection.value.map((i) => i.flowDesignId),
        userIdList: arr[0].userName,
        designerId: arr[0].userId
      })
    )
    if (!err) {
      pullDesignerToGroups(selection.value, arr[0])
      getList()
      ElMessage.success('分配工单成功')
    }
  } else if (type.value === 5) {
    const [err, res] = await to(
      DesignAPI.reassignment({
        flowDesignIdList: typeFlag.value
          ? [rowData.value.flowDesignId]
          : selection.value.map((i) => i.flowDesignId),
        userIdList: arr[0].userName,
        designerId: arr[0].userId
      })
    )
    if (!err) {
      await pullDesignerToGroups(selection.value, arr[0])
      getList()
      ElMessage.success('重新分配成功')
    }
  }
}

async function pullDesignerToGroups(rows, designer) {
  const produceNo = uniq(rows.map((row) => row.flowProduceNo.split(',')).flat())

  const [err, res] = await to(
    Promise.all(
      produceNo.map((no) =>
        FlowAPI.getPzFlowList({
          flowProduceNo: no,
          page: 1,
          pageSize: 999
        })
      )
    )
  )

  if (!err) {
    const groupIds = res
      .map((item) => item.data.records[0]?.groupId)
      .filter(Boolean)

    const errs = []

    for (const id of groupIds) {
      const [err, res] = await to(
        wechatClient.updateEnterpriseChat(id, [designer.wxworkId])
      )
      if (err) {
        errs.push({ id, err })
      }
    }

    if (errs.length) {
      ElNotification.error({
        title: '加入群失败',
        message: errs.map((item) => `${item.id}:${item.err.message}`).join(','),
        duration: 0
      })
    }
  }
}

const save = async () => {
  const res = await DesignAPI.startDesign({
    flowDesignIdList: typeFlag.value
      ? [rowData.value.flowDesignId]
      : selection.value.map((i) => i.flowDesignId),
    fileType: '.' + radio.value
  })
  if (res.code === 200) {
    getList()
    ElMessage.success('开始设计成功')
    dialogOpen2.value = false
  }
}
const changeStatus = (val) => {
  let arr = option.value.filter((i) => i.value == val.flowStatus)
  if (arr.length) {
    return arr[0].label
  } else {
    return ''
  }
}
const changeStatus2 = (val) => {
  let arr = flagsFixedList.value.filter((i) => i.globalKey == val.trim())
  if (arr.length) {
    return arr[0].globalValue
  } else {
    return ''
  }
}
const getOrderDeatil = async (flowProduceNo) => {
  const res = await FlowAPI.getDetailsByNo({ no: flowProduceNo })
  router.push({
    path: '/box/boxOrderDetail',
    query: { produceFlowId: res.data.produceFlowId, design: 1 }
  })
  orderDetail.value = res.data
}
function handleCheck(value, row) {
  const order = list.value.filter((i) => i.thirdOrderNo === row.thirdOrderNo)
  for (const o of order) {
    tableRef.value.toggleRowSelection(o, value)
  }
  row.__checked = !row.__checked
  if (row.__checked) {
    checkedList.value.push(row)
  } else {
    checkedList.value = checkedList.value.filter(
      (i) => i.thirdOrderNo !== row.thirdOrderNo
    )
  }
}
const init = async () => {
  await userStore.getUserShops()

  storeList.value = userStore.shops

  if (
    !['admin', 'manageAll', 'aftersaler', 'designAll'].some((i) =>
      userStore.roles.includes(i)
    )
  ) {
    if (storeList.value?.length > 0) {
      queryForm.value.storeList = storeList.value.map((i) => i.id)
    }
    storeFlag.value = true
    if (!userStore.roles.includes('manager')) {
      if (userStore.roles.includes('designer')) {
        designerNameFlag.value = true
        queryForm.value.designerName = userStore.name
        queryForm.value.userIdList = [userStore.userId]
      }
    }
  }
  await g1()
  await g2()
  await g3()
  await g4()
  flagsFixedList.value = [
    ...flagsFixed.value,
    ...flagsFixed2.value,
    ...flagsFixed3.value,
    ...flagsFixed4.value
  ]

  getTypeList()
  getTypeList2()
  getList()
  // 设置 dataRange 为当前日期往前推3个月

  if (window.QObject) {
    isQt.value = true
  } else {
    isQt.value = false
  }

  if (isQt.value) {
    new QWebChannel(qt.webChannelTransport, function (channel) {
      // 获取Python端注册的名为 'pyBridge' 的对象
      window.pyBridge = channel.objects.pyBridge
      window.confirmFirstDraft = async (flowDesignIdList) => {
        const res = await DesignAPI.confirmFirstDraft({
          flowDesignIdList: flowDesignIdList
        })
        if (res.code === 200) {
          getList()
          ElMessage.success('确认初稿成功')
        }
      }
      window.confirmFinalDraft = async (flowDesignIdList) => {
        const res = await DesignAPI.confirmFinalDraft({
          flowDesignIdList: flowDesignIdList
        })
        if (res.code === 200) {
          getList()
          ElMessage.success('确认定稿成功')
        }
      }
      window.updateFsPath = async (flowDesignId, designFsPath) => {
        const res = await DesignAPI.updateFsPath({
          flowDesignId: flowDesignId,
          designFsPath: designFsPath
        })
        if (res.code === 200) {
          getList()
          ElMessage.success('更新文件路径成功')
        }
      }
      window.updateOrder = async (flowDesignId, designFileName, remark) => {
        const res = await DesignAPI.updateFileName({
          flowDesignId: flowDesignId,
          designFileName: designFileName,
          remark: remark
        })
        if (res.code == 200) {
          getList()
          ElMessage.success('修改成功')
        }
      }
      window.startDesign = async (flowDesignIdList, fileType) => {
        const res = await DesignAPI.startDesign({
          flowDesignIdList: flowDesignIdList,
          fileType: fileType
        })
        if (res.code === 200) {
          getList()
          ElMessage.success('开始设计成功')
        }
      }
      window.updateFontName = (flowDesignId, fontName) => {
        updateFontName(flowDesignId, fontName)
      }
      window.uploadfile = async (flowDesignId, sysOrderNo, file) => {
        const res = await DesignAPI.uploadDesignFile({
          flowDesignId: flowDesignId,
          sysOrderNo: sysOrderNo,
          file: file
        })
        if (res.code === 200) {
          getList()
          ElMessage.success('上传成功')
        }
      }
      // 找到按钮并添加点击事件监听器
    })
  }
}

const autoAssign = async () => {
  try {
    isLoading.value = true
    const res = await DesignAPI.autoAssign()
    if (res.code == 200) {
      getList()
      isLoading.value = false
      ElMessage.success('分配成功')
    }
  } catch (e) {
    isLoading.value = false
  }
}
const getTypeList = async () => {
  const res = await EnumAPI.getEnumValues({ name: 'DesignStatusEnum' })
  typeList.value = res
  // 给 typeList.value 每一项添加一个字体颜色
  // 这里通过简单根据状态码分配颜色作为示例，可根据实际业务需求调整对应颜色
  const statusColorMap = {
    0:'#67c23a',
    1: '#165DFF', 
    2: '#10b981', 
    3: '#5b21b6', 
    4: '#ef4444', 
    5: '#f59e42', 
    6: '#a3a3a3',
    7: '#f59e42',
    8: '#ef4444',

  }
  if (Array.isArray(typeList.value)) {
    typeList.value = typeList.value.map(item => ({
      ...item,
      color: statusColorMap[item.code] || '#333'
    }))
  }

}
const getTypeList2 = async () => {
  const res = await EnumAPI.getEnumValues({ name: 'ErpDesignLimitTypeEnums' })
  typeList2.value = res
}

const clickFile = (row) => {
  if (!isQt.value) return
  const data = JSON.stringify({
    event: 'openDesignFile',
    data: row.designOriginPath
  })
  window.pyBridge.on_web_button_clicked(data)
  // 本地处理
}
const saveDesign = async (val) => {
  const res = await DesignAPI.updateFileName({
    flowDesignId: val.flowDesignId,
    designFileName: val.designFileName,
    remark: val.remark,
    confirm: val.confirm
  })
  if (res.code == 200) {
    dialogOpen3.value = false
    getList()
    ElMessage.success('修改成功')
  }
}

function downloadFile(url) {
  if (!url) return

  const downloadUrl = url

  // 自动推断文件名
  const fileNameMatch =
    decodeURIComponent(downloadUrl).match(/([^/\\?#]+)(\?|#|$)/)
  const fileName = fileNameMatch ? fileNameMatch[1] : '文件下载.pdf'

  // 尝试用 fetch 保证兼容大部分情况下的下载及CORS
  fetch(downloadUrl, {
    mode: 'cors'
  })
    .then(async (response) => {
      if (!response.ok) throw new Error('网络异常')
      const blob = await response.blob()
      const blobUrl = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = blobUrl
      link.download = fileName
      document.body.appendChild(link)
      link.click()
      setTimeout(() => {
        document.body.removeChild(link)
        window.URL.revokeObjectURL(blobUrl)
      }, 180)
    })
    .catch(() => {
      // fallback: 直接尝试打开链接（可能部分浏览器不可用）
      const link = document.createElement('a')
      link.href = downloadUrl
      link.download = fileName
      link.target = '_blank'
      document.body.appendChild(link)
      link.click()
      setTimeout(() => document.body.removeChild(link), 180)
    })
}
const getFile = async (row) => {
  const body = {
    designId: row.flowDesignId
  }
  const res = await DesignAPI.getFinalizedFile(body)
  if (res.code == 200) {
    downloadFile(res.data)
  }
}
const rollbackDesign = async (row = null) => {
  const res = await DesignAPI.rollbackDesign(
    selection.value.map((i) => i.flowDesignId)
  )
  if (res.code == 200) {
    getList()
    ElMessage.success('回滚成功')
  }
}
watch(
  () => selection.value,
  () => {
    if (selection.value.length == 0) {
      Object.keys(disabledList).forEach(function (key) {
        disabledList[key] = true
      })
      return
    }

    let arr = selection.value.filter(
      (i) => i.designStatus === '待设计' || i.designStatus === '失败'
    )

    if (arr.length !== selection.value.length) {
      disabledList.startDesign = true
    } else {
      disabledList.startDesign = false
    }
    let arr2 = selection.value.filter(
      (i) => i.designStatus === '设计中' || i.designStatus === '失败'
    )
    if (arr2.length !== selection.value.length) {
      disabledList.confirmFirstDraft = true
    } else {
      disabledList.confirmFirstDraft = false
    }
    let arr3 = selection.value.filter(
      (i) => i.designStatus === '已初稿' || i.designStatus === '失败'
    )
    if (arr3.length !== selection.value.length) {
      disabledList.confirmFinalDraft = true
    } else {
      disabledList.confirmFinalDraft = false
    }
    let arr4 = selection.value.filter(
      (i) => i.designStatus === '待分配' || i.designStatus === '失败'
    )
    if (arr4.length !== selection.value.length) {
      disabledList.distributionSheet = true
    } else {
      disabledList.distributionSheet = false
    }
  }
)
const { getConfig: g1, configs: flagsFixed } = useConfig(4)
const { getConfig: g2, configs: flagsFixed2 } = useConfig(12)
const { getConfig: g3, configs: flagsFixed3 } = useConfig(29)
const { getConfig: g4, configs: flagsFixed4 } = useConfig(42)
init()

const urgent = () => {
  queryForm.value.markList = ['MARK-FAST']
  queryForm.value.designStatus = [0, 1, 2, 3, 6]

  search()
}
const getUrgent = async () => {
  let body = {
    storeList: [],
    userIdList: []
  }
  if (
    !['admin', 'manageAll', 'aftersaler', 'designAll'].some((i) =>
      userStore.roles.includes(i)
    )
  ) {
    if (storeList.value?.length > 0) {
      body.storeList = storeList.value.map((i) => i.id)
    }

    if (!userStore.roles.includes('manager')) {
      if (userStore.roles.includes('designer')) {
        body.userIdList = [userStore.userId]
      }
    }
  }
  const res = await DesignAPI.getFastCount(body)
  if (res.code == 200) {
    urgentTotal.value = res.data.designerCount
    urgentTotal2.value = res.data.totalCount
  }
}

const updateFontName = async (flowDesignId, fontName) => {
  const res = await DesignAPI.updateFontName({
    flowDesignId: flowDesignId,
    fontName: fontName
  })
  if (res.code === 200) {
    ElMessage.success('设置字体名字成功')
    getList()
  }
}

function isrefund(val = null, fun) {
  let hasRefund = false

  if (val) {
    if (val.flowMarkList?.includes('S-MARK_REFUND') || val.orderRefund) {
      hasRefund = true
    }
  } else {
    for (const item of selection.value) {
      if (item.flowMarkList?.includes('S-MARK_REFUND') || item.orderRefund) {
        hasRefund = true
      }
    }
  }

  if (hasRefund) {
    ElMessageBox.confirm('当前订单中存在退货单，是否继续？', '退货', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }).then(() => {
      fun()
    })
  } else {
    fun()
  }
}
const mergeDesign = async () => {
  let arr = selection.value.filter(
    (i) => i.thirdOrderNo !== selection.value[0].thirdOrderNo
  )
  if (arr.length) return ElMessage.error('请选择一个订单的生产大单')
  const btnLoading = ref(false)
  const designCode = ref('')
  const { destroy } = createInstance(
    <qyDialog
      width={'600px'}
      modelValue={true}
      allowCreate={true}
      show-fullscreen={false}
      confirmProps={computed(() => ({ loading: btnLoading.value }))}
      title="合并设计单"
      onCancel={() => destroy()}
      onConfirm={async () => {
        if (designCode.value == '') return ElMessage.error('请选择设计单号')
        btnLoading.value = true
        const [err, res] = await to(
          DesignAPI.combineFlowDesign({
            flowDesignIdList: [designCode.value],
            flowIdList: selection.value.map((i) => i.flowId)
          })
        )
        if (!err) {
          ElMessage.success('合并成功')
          getList()
        }
        btnLoading.value = false
        destroy()
      }}
    >
      <ElForm>
        <ElFormItem label="设计单号" label-width="80">
          <ElSelect v-model={designCode.value}>
            {selection.value.map((i) => {
              return (
                <ElOption
                  label={i.designCode}
                  value={i.flowDesignId}
                ></ElOption>
              )
            })}
          </ElSelect>
        </ElFormItem>
      </ElForm>
    </qyDialog>
  )
}
// 使用说明：调用 isrefund(row, rollbackDesign) 不加括号即可；如需传参可写 isrefund(row, () => rollbackDesign(param))
// getList();
const closeOrderComment = () => {
  orderCommentsFlowId.value = null
  nextTick(() => {
    setHeights()
  })
}
</script>

<style scoped lang="scss">
.home {
  .col-item {
    margin-bottom: 20px;
  }

  .text-big {
    font-family:
      Avenir,
      Helvetica Neue,
      Arial,
      Helvetica,
      sans-serif;
    font-size: 24px;
    font-weight: 900;
  }

  ul {
    padding: 0;
    margin: 0;
  }

  font-family: 'open sans', 'Helvetica Neue', Helvetica, Arial, sans-serif;
  font-size: 13px;
  color: #676a6c;
  overflow-x: hidden;

  ul {
    list-style-type: none;
  }

  h3 {
    font-size: 22px;
    color: #2c73eb;
  }

  p {
    margin-top: 10px;
  }
}
:deep(.el-table .el-table__cell) {
  padding: 0 !important;
}
</style>
