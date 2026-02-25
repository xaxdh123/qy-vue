<template>
  <div>
    <div v-compute class="flex justify-between">
      <el-form size="small" v-bind="getFormProps()" ref="formRef">
        <div class="flex flex-wrap space-x-4">
          <formItem prop="erpSystemOrderNo" @keydown.enter="handleQuery" />
          <formItem prop="createTime" @keydown.enter="handleQuery" />
          <formItem prop="statusList" @keydown.enter="handleQuery" />
          <el-button type="primary" class="w-15 ml-2" @click="handleQuery">
            查询
          </el-button>
        </div>
      </el-form>
      <div class="text-primary">
        <router-link :to="{ name: 'FinancialAccount' }">
          <span class="text-base">收款账户管理</span>
          <el-icon size="12px">
            <ArrowRightBold />
          </el-icon>
        </router-link>
      </div>
    </div>
    <!-- <div v-compute class="flex justify-end mb-2">
      <div>
        <el-button plain>导出 </el-button>
      </div>
    </div> -->
    <wrapper>
      <qy-table
        ref="tableRef"
        v-compute.target
        v-loading="loading"
        :data="list"
        border
        height="100%"
        tooltip-effect="dark"
        row-key="patId"
        @selection-change="handleSelect"
        :span-method="
          (row) => {
            return spanMethod(row, ['erpSystemOrderNo'], list)
          }
        "
      >
        <cols />
      </qy-table>
    </wrapper>
    <Pagination
      v-show="total > 0"
      v-model:page="query.page"
      v-model:limit="query.pageSize"
      v-compute
      :total="total"
      @pagination="handleQuery"
    />
  </div>
</template>

<script setup lang="jsx" name="FinancialAudit">
import CopyImgUpload from '@qiyin/components/CopyImgUpload'
import { curStatus, curStatus2 } from './config.js'
import qyDialog from '@qiyin/components/qyDialog'
import { useCol, useFormItem, useHeight } from '@qiyin/hooks'
import Pagination from '@qiyin/components/Pagination'
import { ElMessageBox, ElMessage } from 'element-plus'
import { timeFormat, amountFormatter, spanMethod, YYYYMMDD } from '@qiyin/utils'
import { ref, reactive, nextTick } from 'vue'
import { FlowAPI } from '@api/index'
import { uniq } from 'lodash-es'
import { useAfterSubmit, useCreateInstance } from '@/hooks'
import to from 'await-to-js'
import { useRouter } from 'vue-router'

useAfterSubmit(handleQuery)
const list = ref([])
const total = ref(0)
const tableRef = ref(null)
const loading = ref(false)
const btnLoading = ref(false)
const openPhoto = ref(false)
const curStatusItem = ref()
const detailData = ref([])
const router = useRouter()

const editRef = ref(null)
const query = reactive({
  page: 1,
  pageSize: 20
})
const selection = ref([])

const { wrapper, vCompute } = useHeight()

const { modelForm, formItems, formItem, reset, getFormProps } = useFormItem([
  {
    label: '订单号',
    key: 'erpSystemOrderNo',
    type: 'string',
    clearable: true
  },
  {
    label: '三方订单号',
    key: 'erpSystemOrderNo',
    type: 'string',
    clearable: true
  },
  {
    type: 'select',
    label: '状态',
    key: 'statusList',      // curStatus
    options: computed(() => {
      return curStatus2?.map((i) => ({
        label: i.text,
        value: i.id
      }))
    }),
    props: {
      multiple: true,
      clearable: true,
      placeholder: '请选择状态'
    }
  },
  {
    label: '创建时间',
    key: 'createTime',
    type: 'date',
    props: {
      type: 'datetimerange'
    }
  }
], { syncQuery: true})
const { cols } = useCol(
  [
    {
      type: 'index',
      width: 50
    },
    {
      label: '订单号',
      width: 180,
      prop: 'erpSystemOrderNo',
      copy: true
    },
    {
      label: '报价单号',
      width: 160,
      prop: 'erpSystemOrderNo',
      render: (h, { row }) => {
        return (
          <>
            {uniq(
              row?.financeFlowList?.map((item) => {
                return (
                  <div class="flex items-center">
                    {item.erpFlowQuoteCode}
                  </div>
                )
              })
            )}
          </>
        )
      }
    },
    {
      label: '订单总额(元)',
      width: 140,
      prop: 'erpOrderTotalFee',
      formatter: (r, c, v) => amountFormatter(v / 100)
    },
    {
      label: '实付金额(元)',
      width: 120,
      prop: 'erpOrderTotalPay',
      formatter: (r, c, v) => amountFormatter(v / 100)
    },
    {
      label: '其它费用(元)',
      width: 120,
      prop: 'erpOrderOtherFee',
      formatter: (r, c, v) => amountFormatter(v / 100)
    },
    {
      label: '加急金额(元)',
      width: 120,
      prop: 'erpOrderRushFee',
      formatter: (r, c, v) => amountFormatter(v / 100)
    },
    {
      label: '其它理由',
      width: 200,
      prop: 'erpSystemOtherReason'
    },
    {
      label: '支付凭证',
      width: 200,
      type: 'image',
      image: {
        formatter(data) {
          // console.log(11, data[0]?.split(','))
          return data[0]?.split(',')
        },
        size: 64,
        compressor: {
          w: 64,
          h: 64
        },
        placeholder: true
      },
      prop: 'erpOrderPayImg'
    },
    {
      label: '税费',
      width: 100,
      prop: 'erpOrderPayTax',
      formatter: (r, c, v) => amountFormatter(v / 100)
    },
    {
      label: '收款账户',
      width: 100,
      prop: 'financeAccount.accountName'
    },
    {
      label: '状态',
      width: 100,
      prop: 'curStatus',
      render: (h, { row }) => {
        return (
          <elTag
            type={
              curStatus[
                curStatus.findIndex((item) => item.id === row.curStatus)
              ].type
            }
          >
            {
              curStatus[
                curStatus.findIndex((item) => item.id === row.curStatus)
              ].text
            }
          </elTag>
        )
      }
    },
    {
      label: '订单信息',
      prop: 'financeFlowList',
      width: 400,
      copy: true,
      render: (h, { row }) => {
        return (
          <>
            {uniq(
              row?.financeFlowList?.map((item) => {
                return (
                  <div class="flex items-center">
                    旺旺：{item.financeFlow?.flowTbName ?? '-'} &nbsp; 店铺：
                    {item.financeFlow?.flowStoreName ?? '-'} &nbsp; 材质：
                    {item.financeFlow?.productSimpleInfo ?? '-'} &nbsp; 工艺：
                    {item.financeFlow?.productSimpleCraft ?? '-'} &nbsp; 尺寸：
                    {item.financeFlow?.productSimpleMaterial ?? '-'}
                  </div>
                )
              })
            )}
          </>
        )
      }
    },
    {
      label: '创建时间',
      formatter: timeFormat,
      prop: 'createTime',
      width: 160
    },
    {
      label: '',
      type: 'menu',
      width: 50,
      fixed: 'right',
      renderHeader(h) {
        return (
          <el-icon>
            <MoreFilled />
          </el-icon>
        )
      },
      menus: [
        {
          label: '审核',
          async function({ row }) {
            toAudit(row)
          }
        },
        {
          label: '修改状态',
          async function({ row }) {
            changeStatus(row)
          }
        }
      ]
    }
  ],
  {
    showOverflowTooltip: true
  }
)
const patImgRef = ref(null)
const createInstance = useCreateInstance()

function handleSelect(rows) {
  console.log({ rows })
}
function toAudit(row) {
  router.push({
    name: 'AuditDetail',
    query: {
      recordId: row.recordId
    }
  })
}
function changeStatus(row) {
  curStatusItem.value = row.curStatus
  const { destroy } = createInstance(
    <qyDialog
      width={600}
      modelValue={true}
      show-fullscreen={false}
      title="修改状态"
      confirmProps={computed(() => ({
        loading: btnLoading.value
      }))}
      onCancel={() => destroy()}
      onConfirm={async () => {
        btnLoading.value = true
        await handleChange(row, destroy)
      }}
    >
      <el-form>
        <el-form-item label="收款状态">
          <ElSelect v-model={curStatusItem.value}>
            {curStatus?.map((item) => {
              return (
                <ElOption
                  key={item.id}
                  label={item.text}
                  value={item.id}
                ></ElOption>
              )
            })}
          </ElSelect>
        </el-form-item>
        <el-form-item label="收款凭证">
          <CopyImgUpload 
          size="80px"
          multiple={false}
          modelValue={row.erpOrderPayImg}
          ref={(el) => {patImgRef.value = el}} />
          </el-form-item>
      </el-form>
    </qyDialog>
  )
}
async function handleChange({ recordId }, callBack) {
  const form = {
    curStatus: curStatusItem.value,
    erpOrderPayImg: patImgRef.value.fullPathList.join(','),
    recordId
  }
  const [err, res] = await to(FlowAPI.updateFinanceStatus(form))
  if (!err) {
    ElMessage.success('修改成功')
    callBack()
    handleQuery()
  }
  btnLoading.value = false
}
async function handleQuery(pagination) {
  loading.value = true
  query.page = pagination?.page || query.page
  const [err, res] = await to(
    FlowAPI.getFinanceOrderPage({
      ...query,
      ...modelForm,
      createStartTime: modelForm.createTime?.length
        ? YYYYMMDD(modelForm.createTime[0])
        : '',
      createEndTime: modelForm.createTime?.length
        ? YYYYMMDD(modelForm.createTime[1])
        : '',
      createTime: ''
    })
  )
  if (res) {
    list.value = res?.data?.records || []
    total.value = res?.data?.total || 0
  }
  loading.value = false
}
function init() {
  handleQuery()
}
init()
</script>
<style scoped></style>
