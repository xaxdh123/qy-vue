<template>
  <div
    :class="
      Token
        ? 'w-full mx-auto'
        : 'app-container home py-4 h-full w-[80vw] mx-auto flex justify-center items-center'
    "
  >
    <div class="w-full">
      <div class="mb-2" v-compute>
        <el-form size="small">
          <div class="flex flex-wrap items-start">
            <formItems class="!mb-2"></formItems>
            <el-button type="primary" class="w-15" @click="getList">
              查询
            </el-button>
          </div>
        </el-form>
        <div class="flex justify-end mt-2">
          <el-button v-if="Token" @click="setExpansion(true)">展开</el-button>
          <el-button v-if="Token" @click="setExpansion(false)">折叠</el-button>
          <el-button
            v-if="Token"
            plain
            :loading="bjLoading"
            type="primary"
            @click="baojia"
          >
            批量报价
          </el-button>
          <el-button plain type="primary" @click="batchProcess">
            批量处理
          </el-button>
          <el-button plain type="primary" @click="scanProcess">
            扫码处理
          </el-button>
          <el-button plain type="primary" @click="batchDownload">
            批量下载
          </el-button>
          <el-button
            v-if="Token"
            type="primary"
            @click="
              router.push({
                name: 'WfboardAppend'
              })
            "
          >
            新建
          </el-button>
          <el-button v-loading="dcLoading" type="primary" @click="daochu">
            导出
          </el-button>
        </div>
      </div>

      <wrapper>
        <qy-table
          ref="tableRef"
          v-compute.target
          v-loading="loading"
          :data="list"
          border
          height="100%"
          tooltip-effect="dark"
          row-key="outgoRecordId"
          @selection-change="selectionChange"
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
        @pagination="getList"
      />
    </div>
    <update-cost
      :open="updateCostDialog"
      :order-prod="orderProd"
      @success="
        () => {
          updateCostDialog = false
          getList()
        }
      "
      @close="
        () => {
          updateCostDialog = false
        }
      "
    />

    <typeset
      v-if="typesetDialog"
      :open="!!typesetDialog"
      :order-prod="orderProd"
      @close="
        () => {
          typesetDialog = false
        }
      "
      @success="
        () => {
          typesetDialog = false
          getList()
        }
      "
    />
  </div>
</template>

<script setup name="WfRecord" lang="jsx">
import { useRouter } from 'vue-router'
import { BoardAPI, OutgoRecordAPI } from '@api/index'
import addAttribute from '@/components/addUrgent'
import { MMDD, timeFormat } from '@qiyin/utils'
import to from 'await-to-js'
import {
  dayjs,
  ElMessage,
  ElMessageBox,
  ElDialog,
  ElForm,
  ElAutocomplete,
  ElSelect,
  ElOption,
  ElButton,
  ElTable,
  ElEmpty
} from 'element-plus'
import { Search } from '@element-plus/icons-vue'
import {
  useCol,
  useHeight,
  useAfterSubmit,
  useFormItem,
  useCreateInstance
} from '@qiyin/hooks'
import { computed, ref, withModifiers } from 'vue'
import { request } from '@qiyin/utils'

import { getToken, setToken } from '@qiyin/frame/utils/auth'

import updateCost from '@/views/label/diansanOrders/updateCost'
import typeset from '@/views/label/diansanOrders/typeset'
import Exrel from '@/plugins/download'
import qyDialog from '@qiyin/components/qyDialog'
import editApp from './component/index'
import { amountFormatter, YYYYMMDD } from '@qiyin/utils'
import { download } from '@/utils/request'
import { saveAs } from 'file-saver'
import clsx from 'clsx'

const tableRef = ref()
const Token = ref(getToken() ? true : false)
useAfterSubmit(getList)

const createInstance = useCreateInstance()
const userAll = ref([])

const orderProd = ref()
const selection = ref([])
const updateCostDialog = ref(false)
const typesetDialog = ref(false)

const total = ref(0)
const list = ref()
const router = useRouter()
const loading = ref(false)
const bjLoading = ref(false)
const dcLoading = ref(false)
const { wrapper, vCompute } = useHeight({
  defaultHeight: Token ? '138px' : '170px'
})

const query = reactive({
  page: 1,
  pageSize: 20
})
const opts = [
  { label: '待下载', value: 0 },
  { label: '已下载', value: 1 },
  { label: '已确认', value: 2 }
]
const { modelForm, formItems, formItem, reset } = useFormItem(
  computed(() => {
    return [
      {
        label: '外发商名称',
        key: 'outgoMerchant',
        type: 'select',
        render(h, { modelForm }) {
          return (
            <ElSelect
              modelValue={modelForm.outgoMerchant}
              filterable
              clearable
              disabled={!Token.value}
              onUpdate:modelValue={(data) => {
                modelForm.outgoMerchant = data
              }}
              onFetch-suggestions={querySearch}
              onSelect={handleSelect}
            >
              {userAll.value.map((val) => (
                <ElOption label={val.label} value={val.value}></ElOption>
              ))}
            </ElSelect>
          )
        }
      },
      {
        label: '文件名称',
        key: 'uploadFileName',
        type: 'string',
        props: {
          clearable: true
        }
      },
      {
        label: '创建时间',
        key: 'create',
        type: 'date',
        props: {
          type: 'datetimerange',
          defaultTime: [
            new Date(2000, 1, 1, 0, 0, 0),
            new Date(2000, 1, 1, 23, 59, 59)
          ]
        }
      },
      {
        label: '状态',
        key: 'curStatus',
        type: 'select',
        value: 0,
        options: opts,
        props: {
          clearable: true
        }
      }
    ]
  }),
  { syncQuery: true, compact: true, id: 'WFRecordList' }
)

const goodColsList = [
  {
    label: '货品id',
    prop: 'systemOrderLineId',
    width: 80
  },
  {
    label: '商品图片',
    prop: 'thirdLineProdImg',
    type: 'image',
    width: 100,
    render(h, { row }) {
      return <ElImage class="w-[80px]" src={row.thirdLineProdImg} />
    }
  },
  {
    label: '商品编码',
    prop: 'thirdLineProdCode'
  },
  {
    label: '商品名称',
    prop: 'thirdLineProdName'
  },
  {
    label: '商品属性',
    prop: 'thirdLineProdProp',
    width: 350,
    render(h, { row }) {
      if (!row?.thirdLineProdProp) {
        return <div>无</div>
      }
      const prop = JSON.parse(row.thirdLineProdProp)
      return (
        <div class="grid grid-cols-2">
          {prop.cusProps
            ? Object.entries(prop.cusProps).map(([propName, propValue]) => {
                return (
                  <div class="flex">
                    <div class="font-bold mr-2 whitespace-nowrap">
                      {propName}:
                    </div>
                    <div class="text-red-500">
                      {Array.isArray(propValue)
                        ? propValue.join(',')
                        : propValue}
                    </div>
                  </div>
                )
              })
            : null}
        </div>
      )
    }
  },
  {
    label: 'SPU',
    prop: 'thirdLineProdSpuName'
  },
  {
    label: '数量',
    prop: 'thirdLineProdNum',
    width: 90
  },
  {
    label: '实际支付',
    prop: 'thirdLineProdPayed',
    formatter: (r, c, v) => amountFormatter(v / 100),
    width: 100,
    render(h, { row }) {
      return <span>{amountFormatter(row.thirdLineProdPayed / 100)}</span>
    }
  },
  {
    label: '实际成本',
    prop: 'actualCostAmount',
    formatter: (r, c, v) => amountFormatter(v / 100),
    width: 100,
    render(h, { row }) {
      return <span>{amountFormatter(row.actualCostAmount / 100)}</span>
    }
  },
  {
    label: '预估支付',
    prop: 'customPayedAmount',
    formatter: (r, c, v) => amountFormatter(v / 100),
    width: 100,
    render(h, { row }) {
      return <span>{amountFormatter(row.customPayedAmount / 100)}</span>
    }
  },

  {
    label: '预估成本',
    prop: 'customCostAmount',
    formatter: (r, c, v) => amountFormatter(v / 100),
    width: 100,
    render(h, { row }) {
      return <span>{amountFormatter(row.customCostAmount / 100)}</span>
    }
  },
  {
    label: '操作',
    fixed: 'right',
    width: 200,
    render(h, { row }) {
      return (
        <div>
          <el-button
            type="primary"
            link
            onClick={() => {
              orderProd.value = row
              typesetDialog.value = true
            }}
          >
            工厂成本
          </el-button>
          <el-button
            type="primary"
            link
            onClick={() => {
              orderProd.value = row
              updateCostDialog.value = true
            }}
          >
            报价成本
          </el-button>
        </div>
      )
    }
  }
]

const { cols } = useCol(
  computed(() => {
    let ls = [
      {
        type: 'setup',
        fixed: 'left'
      },
      {
        type: 'selection',
        fixed: 'left'
      },
      {
        label: 'id',
        prop: 'outgoRecordId',
        width: 80
      },
      {
        label: '外发商名称',
        prop: 'outgoMerchant',
        width: 200
      },
      {
        label: '下载文件名',
        prop: 'downloadFilename',
        copy: true,
        render(h, { row }) {
          return (
            <span
              class={clsx(
                row.downloadFilename.includes('加急')
                  ? 'text-red-500'
                  : 'text-gray-700'
              )}
            >
              {row.downloadFilename}
            </span>
          )
        }
      },
      {
        label: '文件大小',
        prop: 'uploadFileSize',
        formatter(r, c, v) {
          if (!v) return ''
          const cur = v / 1024 / 1024
          if (cur > 1) return cur.toFixed(2) + 'MB'

          return (v / 1024).toFixed(2) + 'KB'
        },
        width: 100
      },
      {
        label: '文件地址',
        prop: 'uploadFileUrl',
        render(h, { row }) {
          if (row.uploadFileUrl && row.uploadFileSize >= 1000) {
            return (
              <ElButton
                link
                type="primary"
                class={row.downloadError ? 'text-red-500' : ''}
                loading={row.downloading}
                onClick={() => {
                  downloadFile(row)
                }}
              >
                下载
              </ElButton>
            )
          } else {
            return ''
          }
        },
        width: 100
      },
      {
        label: '供应商报价',
        prop: 'uploadOrderAmount',
        formatter: (r, c, v) => amountFormatter(v / 100),
        width: 120
      },
      {
        label: '创建时间',
        prop: 'createTime',
        width: 100,
        formatter: timeFormat,
        width: '160'
      },
      {
        label: '修改时间',
        prop: 'updateTime',
        width: 100,
        formatter: timeFormat,
        width: '160'
      }
    ]
    if (Token.value) {
      ls.push(
        {
          type: 'expand',
          fixed: 'left',
          render(h, { row }) {
            return (
              <div class="pl-2">
                <table class="table-auto w-[84vw] border-collapse border-slate-300 bg-slate-500 text-sm">
                  <thead class="bg-slate-50 border border-solid border-slate-200">
                    <tr>
                      {goodColsList.map((col) => {
                        return (
                          <th
                            class={`${
                              col.width ? `w-[${col.width}px]` : ''
                            } border-slate-300 border bg-slate-100 border-solid font-semibold p-4 text-slate-900 text-left`}
                          >
                            {col.label}
                          </th>
                        )
                      })}
                    </tr>
                  </thead>
                  <tbody>
                    {row.orderVo?.orderProds?.map((i) => {
                      return (
                        <tr>
                          {goodColsList.map((item) => {
                            return (
                              <td class="border border-solid border-slate-300 p-4 text-slate-500">
                                {item.render ? (
                                  item.render(h, { row: i })
                                ) : (
                                  <span>{i[item.prop]}</span>
                                )}
                              </td>
                            )
                          })}
                        </tr>
                      )
                    })}
                    {!row.orderVo?.orderProds?.length && (
                      <tr>
                        <td
                          colspan={goodColsList.length}
                          class={'border border-solid border-slate-300 '}
                        >
                          <div class="w-full text-center pt-10 h-[100px] bg-white leading-[100px] text-gray-400 text-sm font-bold">
                            暂无数据
                          </div>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )
          }
        },
        {
          label: '本地报价',
          prop: 'diansanOrderAmount',
          // formatter: (r, c, v) => amountFormatter(v / 100),
          render(h, { row }) {
            return row?.diansanOrderAmount
              ? amountFormatter(row?.diansanOrderAmount / 100)
              : ''
          },
          width: 120
        },
        {
          label: '收款金额',
          prop: 'orderVo.totalPay',
          render(h, { row }) {
            return row?.orderVo?.totalPay
              ? amountFormatter(row?.orderVo?.totalPay / 100)
              : ''
          },
          width: 120
        },
        {
          label: '创建人',
          prop: 'createUserName',
          width: 100
        },
        {
          label: '原始文件名',
          prop: 'uploadFileName',
          width: 200
        },
        {
          label: '设计师',
          prop: 'orderVo.designNames',
          width: 100
        },
        {
          label: '类型',
          prop: 'orderVo.classify',
          width: 100
        },
        {
          label: '店铺',
          prop: 'orderVo.storeName',
          width: 100
        },
        {
          label: '印刷次数',
          prop: 'pieces',
          width: 100
        },
        {
          label: '状态',
          prop: 'curStatus',
          render(h, { row }) {
            return opts.find((i) => i.value === row.curStatus)?.label ?? ''
          },
          width: 80
        },
        {
          type: 'menu',
          label: '操作',
          fixed: 'right',
          menus: [
            {
              label: '编辑',
              function({ row, col }) {
                edit(row, col.$index)
              }
            },
            {
              label: '删除',
              permission: ['erp:whiteDashboard:delete'],
              function({ row, col }) {
                deleteData(row)
              }
            }
          ]
        }
      )
      ls.forEach((val) => {
        if (val.prop === 'downloadFilename') {
          val.width = 200
        }
      })
    } else {
      ls = ls.filter((i) => i.type !== 'setup')
    }
    return ls
  }),
  { showOverflowTooltip: true, id: 'WFRecordList' }
)

function setExpansion(status) {
  list.value.forEach((row) => {
    tableRef.value.toggleRowExpansion(row, status)
  })
}

function selectionChange(data) {
  selection.value = data
}
async function baojia() {
  bjLoading.value = true
  const ids = list.value.reduce((acc, cur) => {
    const lines = cur.orderVo?.orderProds.map((j) => j.systemOrderLineId)
    if (lines?.length) {
      return { ...acc, [cur.outgoRecordId]: lines }
    } else return acc
  }, {})
  if (!Object.keys(ids).length) {
    bjLoading.value = false
    return ElMessage.warning('记录没有订单')
  }
  const [err, res] = await to(OutgoRecordAPI.quoteAmount(ids))
  if (!err) {
    ElMessage.success(res.data + '条数据报价成功')
    getList()
  }
  bjLoading.value = false
}

function batchProcess() {
  const { cols } = useCol([
    {
      label: '文件名',
      prop: 'downloadFilename'
    },
    {
      label: '供应商报价',
      prop: 'uploadOrderAmount'
    },
    {
      label: '本地报价',
      prop: 'diansanOrderAmount'
    }
  ])
  const rows = tableRef.value.getSelectionRows()
  const dialogTableRef = ref()
  const dialogLoading = ref(false)
  createInstance((destroy) => {
    return (
      <qyDialog
        title="批量处理"
        confirmProps={computed(() => ({
          loading: dialogLoading.value
        }))}
        onCancel={() => destroy}
        onConfirm={async () => {
          if (!rows.length) {
            return ElMessage.error('请选中数据')
          }
          dialogLoading.value = true

          const res = await Promise.all(
            rows.map((row) => {
              return new Promise(async (resolve) => {
                const res = await OutgoRecordAPI.updateOutgoRecord({
                  ...row,
                  curStatus: 2
                })
                resolve(res)
              })
            })
          )
          ElMessage.success('批量处理成功')
          getList()
          destroy()
        }}
      >
        <ElTable
          ref={(el) => (dialogTableRef.value = el)}
          data={rows}
          border
          class="w-full"
        >
          <cols />
        </ElTable>
      </qyDialog>
    )
  })
}

async function batchDownload() {
  const rows = tableRef.value.getSelectionRows()
  if (!rows.length) {
    return ElMessage.error('请选中数据')
  }

  ElMessageBox.confirm('确定要下载选中的文件吗?', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    // 遍历选中的行,依次下载文件
    for (const row of rows) {
      if (!row.uploadFileUrl) continue

      row.downloading = true
      row.downloadError = false
      try {
        await new Promise((resolve, reject) => {
          Exrel.nameSave(
            row.uploadFileUrl,
            null,
            row.downloadFilename,
            'get',
            async () => {
              // 如果状态是待下载,下载后更新状态
              if (row.curStatus === 0) {
                await OutgoRecordAPI.updateOutgoRecord({
                  ...row,
                  curStatus: 1
                })
              }
              row.downloading = false // 成功时清除loading状态
              resolve()
            },
            (err) => {
              ElMessage.error(
                `${row.downloadFilename} 下载失败：${err.message}`
              )
              row.downloadError = true
              row.downloading = false // 失败时也要清除loading状态
              reject(err)
            }
          )
        })
      } catch (err) {
        console.error(err)
      }
    }

    ElMessage.success('批量下载完成')
    getList()
  })
}

function scanProcess() {
  const scanData = ref('')
  const empty = ref('')
  const loading = ref(false)
  const inputRef = ref()
  async function _getList() {
    if (!Token.value && !modelForm.outgoMerchant) {
      return
    }
    const res = await OutgoRecordAPI.getOutgoRecordList({
      uploadFileName: scanData.value,
      page: 1,
      pageSize: 100,
      isNew: 1
    })
    return res
  }
  createInstance((destroy) => {
    return (
      <qyDialog title="扫码处理" width="600" layout={false}>
        <div v-loading={loading.value}>
          <ElInput
            ref={(el) => (inputRef.value = el)}
            v-model={scanData.value}
            onKeydown={async (e) => {
              if (e.key !== 'Enter') return
              loading.value = true
              const [err, res] = await to(_getList())
              if (!err) {
                if (!res.data.records.length) {
                  empty.value = true
                } else {
                  const [err1, res1] = await to(
                    Promise.all(
                      res.data.records.map((row) => {
                        return new Promise(async (resolve) => {
                          const res2 = await OutgoRecordAPI.updateOutgoRecord({
                            outgoRecordId: row.outgoRecordId,
                            curStatus: 2
                          })
                          resolve(res2)
                        })
                      })
                    )
                  )
                  if (!err1) {
                    empty.value = scanData.value + ' 处理成功'
                  }
                  inputRef.value?.select()
                }
              }
              loading.value = false
            }}
            placeholder="请输入扫码内容"
          ></ElInput>
          {empty.value === true ? (
            <ElEmpty description="无数据"></ElEmpty>
          ) : (
            <div class="text-center mt-4 text-green-500">{empty.value}</div>
          )}
        </div>
      </qyDialog>
    )
  })
}

function daochu() {
  dcLoading.value = true
  Exrel.nameSave(
    'outgoRecord/recordExcel',
    {
      data: {
        ...query,
        ...modelForm,
        createStartTime: modelForm.create?.length
          ? YYYYMMDD(modelForm.create[0])
          : '',
        createEndTime: modelForm.create?.length
          ? YYYYMMDD(modelForm.create[1])
          : ''
      }
    },
    modelForm.uploadFileName?.length
      ? modelForm.uploadFileName.split('.')[0] + '.xlsx'
      : '记录单.xlsx',
    'post'
  )
  dcLoading.value = false
}

function edit(data) {
  const form = reactive({
    outgoRecordId: 0,
    outgoMerchant: '',
    createUser: 0,
    createTime: '',
    uploadFileName: '',
    uploadFileSize: 0,
    uploadFileUrl: '',
    uploadOrderAmount: 0,
    diansanOrderAmount: 0,
    downloadFilename: '',
    curStatus: 0
  })
  for (const key in form) {
    if (key === 'uploadOrderAmount') {
      form[key] = data[key] / 100
      continue
    }
    form[key] = data[key]
  }
  const btnLoading = ref(false)
  const editAppRef = ref(null)

  const { destroy } = createInstance(
    <qyDialog
      width="50vw"
      modelValue={true}
      show-fullscreen
      title="编辑外发"
      confirmProps={computed(() => ({
        loading: btnLoading.value
      }))}
      onCancel={() => destroy()}
      onConfirm={async () => {
        btnLoading.value = true
        editAppRef.value
          .submit()
          .then((res) => {
            if (res) {
              getList()
              destroy()
            }
          })
          .catch((err) => {
            console.log(err)
          })
        btnLoading.value = false
      }}
    >
      <div class="h-[50vh] w-full">
        <editApp showSubmit ref={editAppRef} data={form}></editApp>
      </div>
    </qyDialog>
  )
}
async function downloadFile(row) {
  ElMessageBox.confirm('确定处理并继续下载文件吗?', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    if (row.curStatus === 1) {
      row.downloading = true
      Exrel.nameSave(
        row.uploadFileUrl,
        null,
        row.downloadFilename,
        'get',
        () => {
          row.downloading = false
        },
        (err) => {
          ElMessage.error('下载失败：' + err.message)
          row.downloading = false
        }
      )
      return
    } else {
      row.downloading = true
      Exrel.nameSave(
        row.uploadFileUrl,
        null,
        row.downloadFilename,
        'get',
        async () => {
          row.downloading = false
          const res = await OutgoRecordAPI.updateOutgoRecord({
            ...row,
            curStatus: 1
          })
          getList()
        },
        (err) => {
          ElMessage.error('下载失败：' + err.message)
          row.downloading = false
        }
      )
    }
  })
}

async function getList() {
  if (!Token.value && !modelForm.outgoMerchant) {
    return
  }
  loading.value = true
  const res = await OutgoRecordAPI.getOutgoRecordList({
    isNew: 1,
    ...query,
    ...modelForm,
    createStartTime: modelForm.create?.length
      ? YYYYMMDD(modelForm.create[0])
      : '',
    createEndTime: modelForm.create?.length ? YYYYMMDD(modelForm.create[1]) : ''
  })
  list.value = res.data.records
  total.value = res.data.total
  loading.value = false
}

async function deleteData(data) {
  const res = await OutgoRecordAPI.delOutgoRecord({
    outgoRecordId: data.outgoRecordId
  })
  if (res.code === 200) {
    ElMessage.success('删除成功')
    getList()
  }
}
function querySearch(data, cb) {
  const results = data
    ? userAll.value.filter(createFilter(data))
    : userAll.value
  cb(results)
}

const createFilter = (queryString) => {
  return (userAll) => {
    return userAll.value.indexOf(queryString) === 0
  }
}

const handleSelect = (item) => {
  modelForm.outgoMerchant = item.value
  getList()
}

async function init() {
  const [err3, res3] = await to(OutgoRecordAPI.getOutgoMerchant())
  userAll.value = res3.data.map((val) => ({ value: val, label: val }))
}
getList()

init()
</script>
