<template>
  <div class="home">
    <div class="flex flex-wrap justify-between gap-6">
      <div class="w-full">
        <div class="main-process">
          <div class="main-header">
            <div class="flex items-center gap-4">
              <h3 class="dashboard-title">主流程</h3>
              <el-button
                text
                type="primary"
                size="small"
                @click="workshopVideo"
                class="video-btn"
              >
                <el-icon class="mr-1"><QuestionFilled /></el-icon>
                操作视频
              </el-button>
            </div>
            <el-button
              type="primary"
              size="large"
              class="workshop-btn"
              @click="workshopTask"
            >
              查看车间任务
            </el-button>
          </div>

          <div class="process-content" v-if="!boardCountLoading">
            <el-table
              :data="processTableData"
              border
              class="process-table"
              :fit="true"
              :max-height="800"
            >
              <!-- 类型列 -->
              <el-table-column
                label="类型"
                prop="typeName"
                width="120"
                fixed="left"
                align="center"
              >
                <template #default="{ row }">
                  <span class="font-bold text-blue-500">{{
                    row.typeName
                  }}</span>
                </template>
              </el-table-column>

              <!-- 各流程步骤列 -->
              <el-table-column
                v-for="processName in processTableColumns"
                :key="processName"
                :label="processName"
                align="center"
                width="120"
              >
                <template #default="{ row }">
                  <div
                    v-if="row[processName]"
                    class="process-cell"
                    @click="() => handleMapping(row[processName])"
                  >
                    <div class="process-count-cell">
                      <CountUp :end-value="row[processName].count" />
                    </div>
                    <div class="process-actions">
                      <button
                        v-if="row[processName].key.includes('dahuo-caigou')"
                        @click.stop="createSimpleView(true)"
                        class="action-btn"
                      >
                        简略视图
                      </button>
                      <button
                        v-if="row[processName].key.includes('dahuo-shengchan')"
                        @click.stop="createSimpleView(false)"
                        class="action-btn"
                      >
                        切纸视图
                      </button>
                    </div>
                  </div>
                  <span v-else class="text-gray-300">-</span>
                </template>
              </el-table-column>
            </el-table>
          </div>
          <div v-else>
            <el-skeleton animated>
              <template #template>
                <div
                  v-for="i in 5"
                  class="grid grid-cols-6 justify-around mb-1"
                >
                  <el-skeleton-item
                    v-for="j in 6"
                    variant="div"
                    style="width: 220px; height: 120px"
                  />
                </div>
              </template>
            </el-skeleton>
          </div>
        </div>
        <div class="production-dashboard">
          <div class="dashboard-header">
            <div class="dashboard-title">
              生产看板
              <el-tooltip content="实时更新生产数据" placement="top">
                <span class="update-time">{{ now }}</span>
              </el-tooltip>
            </div>
            <el-button
              class="refresh-btn"
              type="success"
              plain
              @click="get_prod_data"
            >
              <el-icon class="mr-1"><Refresh /></el-icon>
              刷新数据
            </el-button>
          </div>

          <div class="dashboard-content">
            <el-table
              :data="
                Object.entries(prodData || {}).map(([key, value]) => ({
                  key,
                  ...value
                }))
              "
              border
              class="production-table"
              :fit="true"
            >
              <!-- 开数列 -->
              <el-table-column
                label="开数"
                prop="key"
                width="80"
                fixed="left"
                align="center"
              >
                <template #default="{ row }">
                  <span class="font-bold text-gray-700">{{ row.key }}</span>
                </template>
              </el-table-column>

              <!-- 印刷列 -->
              <el-table-column label="印刷" align="center" width="200">
                <el-table-column label="已完成" align="center" width="100">
                  <template #default="{ row }">
                    <div
                      class="status-cell completed"
                      @click="showDialog(row['印刷-1'])"
                    >
                      {{ row['印刷-1']?.length || '-' }}
                    </div>
                  </template>
                </el-table-column>
                <el-table-column label="未完成" align="center" width="100">
                  <template #default="{ row }">
                    <div
                      class="status-cell pending"
                      @click="showDialog(row['印刷-0'])"
                    >
                      {{ row['印刷-0']?.length || '-' }}
                    </div>
                  </template>
                </el-table-column>
              </el-table-column>

              <!-- 模切列 -->
              <el-table-column label="模切" align="center" width="200">
                <el-table-column label="已完成" align="center" width="100">
                  <template #default="{ row }">
                    <div
                      class="status-cell completed"
                      @click="showDialog(row['模切-1'])"
                    >
                      {{ row['模切-1']?.length || '-' }}
                    </div>
                  </template>
                </el-table-column>
                <el-table-column label="未完成" align="center" width="100">
                  <template #default="{ row }">
                    <div
                      class="status-cell pending"
                      @click="showDialog(row['模切-0'])"
                    >
                      {{ row['模切-0']?.length || '-' }}
                    </div>
                  </template>
                </el-table-column>
              </el-table-column>

              <!-- 烫金列 -->
              <el-table-column label="烫金" align="center" width="200">
                <el-table-column label="已完成" align="center" width="100">
                  <template #default="{ row }">
                    <div
                      class="status-cell completed"
                      @click="showDialog(row['烫金-1'])"
                    >
                      {{ row['烫金-1']?.length || '-' }}
                    </div>
                  </template>
                </el-table-column>
                <el-table-column label="未完成" align="center" width="100">
                  <template #default="{ row }">
                    <div
                      class="status-cell pending"
                      @click="showDialog(row['烫金-0'])"
                    >
                      {{ row['烫金-0']?.length || '-' }}
                    </div>
                  </template>
                </el-table-column>
              </el-table-column>

              <!-- 覆膜列 -->
              <el-table-column label="覆膜" align="center" width="200">
                <el-table-column label="已完成" align="center" width="100">
                  <template #default="{ row }">
                    <div
                      class="status-cell completed"
                      @click="showDialog(row['覆膜-1'])"
                    >
                      {{ row['覆膜-1']?.length || '-' }}
                    </div>
                  </template>
                </el-table-column>
                <el-table-column label="未完成" align="center" width="100">
                  <template #default="{ row }">
                    <div
                      class="status-cell pending"
                      @click="showDialog(row['覆膜-0'])"
                    >
                      {{ row['覆膜-0']?.length || '-' }}
                    </div>
                  </template>
                </el-table-column>
              </el-table-column>

              <!-- 切纸列 -->
              <el-table-column label="切纸" align="center" width="200">
                <el-table-column label="已完成" align="center" width="100">
                  <template #default="{ row }">
                    <div
                      class="status-cell completed"
                      @click="showDialog(row['切纸-1'])"
                    >
                      {{ row['切纸-1']?.length || '-' }}
                    </div>
                  </template>
                </el-table-column>
                <el-table-column label="未完成" align="center" width="100">
                  <template #default="{ row }">
                    <div
                      class="status-cell pending"
                      @click="showDialog(row['切纸-0'])"
                    >
                      {{ row['切纸-0']?.length || '-' }}
                    </div>
                  </template>
                </el-table-column>
              </el-table-column>

              <!-- 糊盒列 -->
              <el-table-column label="糊盒" align="center" width="200">
                <el-table-column label="已完成" align="center" width="100">
                  <template #default="{ row }">
                    <div
                      class="status-cell completed"
                      @click="showDialog(row['糊盒-1'])"
                    >
                      {{ row['糊盒-1']?.length || '-' }}
                    </div>
                  </template>
                </el-table-column>
                <el-table-column label="未完成" align="center" width="100">
                  <template #default="{ row }">
                    <div
                      class="status-cell pending"
                      @click="showDialog(row['糊盒-0'])"
                    >
                      {{ row['糊盒-0']?.length || '-' }}
                    </div>
                  </template>
                </el-table-column>
              </el-table-column>

              <!-- 外发列 -->
              <el-table-column label="外发" align="center" width="200">
                <el-table-column label="已完成" align="center" width="100">
                  <template #default="{ row }">
                    <div
                      class="status-cell completed"
                      @click="showDialog(row['外发-1'])"
                    >
                      {{ row['外发-1']?.length || '-' }}
                    </div>
                  </template>
                </el-table-column>
                <el-table-column label="未完成" align="center" width="100">
                  <template #default="{ row }">
                    <div
                      class="status-cell pending"
                      @click="showDialog(row['外发-0'])"
                    >
                      {{ row['外发-0']?.length || '-' }}
                    </div>
                  </template>
                </el-table-column>
              </el-table-column>
            </el-table>
          </div>
        </div>
      </div>
    </div>


    <el-dialog
      v-model="list"
      title="大版列表"
      width="72%"
      append-to-body
      @close="hideDialog"
    >
      <div v-for="(value, key) in list" :id="key">
        {{ key + 1 + ': \t' + value }}
      </div>
    </el-dialog>
  </div>
</template>
<script setup lang="jsx" name="Index">
import { useRouter } from 'vue-router'
import to from 'await-to-js'
import qyDialog from '@qiyin/components/qyDialog'
import ExistData from './selectOrder'
import { useCreateInstance } from '@qiyin/hooks'
import {
  dayjs,
  ElButton,
  ElIcon,
  ElMessage,
  ElTable
} from 'element-plus'
import {
  ArrangeAPI,
  ProduceAPI,
  RequestAPI,
  TypesettingNewAPI
} from '@/api/__generated__'
import ZhibanButton from '@/components/Produce/zhiban'
import CaigouButton from '@/components/Produce/caigou'
import ProduceButton from '@/components/Produce/produce'
import CreateOrderButton from '@/components/Produce/createOrder'
import UpdateProgressButton from '@/components/Produce/updateProgress'
import PreviewPrintButton from '@/components/Produce/previewPrint'
import DownloadButton from '@/components/Produce/download'
import GongdanPreviewPrintButton from '@/components/Produce/gongdanPreviewPrint'
import PreviewRemark from '@/components/Produce/PreviewRemark'
import WorkshopTask from '@/components/WorkshopTask'
import { Right } from '@element-plus/icons-vue'
import CutPaper from './cutPaper.vue'
import SimpleView from './selectOrder/simpleView'
import { ref, onMounted, computed, reactive, onBeforeUnmount } from 'vue'
import CountUp from '@qiyin/components/CountUp'

const router = useRouter()
const boardCountLoading = ref(false)
const cutPaperParams = reactive({
  cutPaperRef: null,
  loading: false,
  updateCutPaperLoading: false
})

const prodData = ref()
const now = dayjs().format('MM月DD日')
const list = ref(null)
const createInstance = useCreateInstance()

const btns = ref([])

const groupedBtns = computed(() => {
  const groups = {}
  btns.value.forEach((btn) => {
    if (!groups[btn.name]) {
      groups[btn.name] = []
    }
    groups[btn.name].push(btn)
  })
  return groups
})

// 表格数据：行是类型，列是流程步骤
const processTableData = computed(() => {
  const processNames = ['制版', '放料', '采购', '排产', '生产', '外发', '补单']
  const typeOrder = [
    {
      key: 'batch',
      label: '卡盒大货',
      filter: (item) =>
        item.is_dy === 0 && item.is_lh !== 1 && item.is_bgj !== 1
    },
    {
      key: 'lh',
      label: '礼盒大货',
      filter: (item) => item.is_lh === 1 && item.is_dy === 0
    },
    {
      key: 'sample',
      label: '盒子打样',
      filter: (item) => item.is_dy === 1 && item.is_bgj !== 1
    },
    {
      key: 'bgj-dahuo',
      label: '不干胶大货',
      filter: (item) => item.is_bgj === 1 && item.is_dy === 0
    },

    {
      key: 'bgj-sample',
      label: '不干胶打样',
      filter: (item) => item.is_dy === 3
    },
    {
      key: 'qdz',
      label: '盒子轻定制',
      filter: (item) => item.is_dy === 2 && item.is_bgj !== 1
    },
    {
      key: 'bgj-qdz',
      label: '不干胶轻定制',
      filter: (item) => item.is_dy === 4
    }
  ]

  return typeOrder.map((type) => {
    const row = { typeName: type.label, typeKey: type.key }

    processNames.forEach((processName) => {
      const processItems = groupedBtns.value[processName] || []
      const item = processItems.find((i) => type.filter(i))
      row[processName] = item || null
    })

    return row
  })
})

// 表格列配置（流程步骤）
const processTableColumns = computed(() => {
  return ['制版', '放料', '采购', '排产', '生产', '外发', '补单']
})

function handleMapping({ key, is_dy }) {
  const commonBtns = ({ tableRef, query, slot }) => (
    <>
      <PreviewRemark
        getData={() => {
          return tableRef.getSelectionRows()
        }}
        callback={() => {
          tableRef.clearSelection()
          query()
        }}
      />
      <GongdanPreviewPrintButton
        getData={() => {
          return tableRef.getSelectionRows()
        }}
        callback={() => {
          tableRef.clearSelection()
          query()
        }}
      />

      <PreviewPrintButton
        getData={() => {
          return tableRef.getSelectionRows()
        }}
        callback={() => {
          tableRef.clearSelection()
          query()
        }}
      />
      <DownloadButton
        getData={() => {
          return tableRef.getSelectionRows()
        }}
        callback={() => {
          tableRef.clearSelection()
          query()
        }}
      />
      {slot}
    </>
  )
  const mappings = {
    'dahuo-zhiban': {
      onAdd: (rows, destroy) => {
        router.push({
          name: 'AddTypesetting',
          query: {
            orders: rows.map((i) => i.productMain.flowProductId).join(',')
          }
        })
        destroy()
      },
      btn: ({ tableRef, query }) => {
        return <div>{commonBtns({ tableRef, query })}</div>
      },
      layout({ layouts, tableRef }, destroy) {
        return (
          <div class="ml-3">
            <layouts.CancelButton />
            <layouts.ConfirmButton />
            <ElButton
              type="primary"
              onClick={() => {
                const orders = tableRef
                  .getSelectionRows()
                  .map((i) => i.flowProduceNo)
                if (!orders.length) return ElMessage.error('请先选择订单')
                router.push({
                  name: 'CreateQingdingzhiOrder',
                  query: {
                    orders: orders.join(',')
                  }
                })
                destroy()
              }}
            >
              制版并开单
            </ElButton>
          </div>
        )
      }
    },
    'dayang-zhiban': {
      onAdd: (rows, destroy) => {
        router.push({
          name: 'AddTypesetting',
          query: {
            orders: rows.map((i) => i.productMain.flowProductId).join(',')
          }
        })
        destroy()
      },
      btn: ({ tableRef, query }) => {
        return (
          <div>
            {commonBtns({ tableRef, query })}
            <ZhibanButton
              getData={() => {
                return tableRef.getSelectionRows()
              }}
              callback={() => {
                tableRef.clearSelection()
                query()
              }}
            />
          </div>
        )
      }
    },
    'dahuo-fangliao': {
      onAdd: (rows, destroy) => {
        router.push({
          name: 'AddArrangeOrder',
          query: {
            orders: rows.map((i) => i.flowProduceNo).join(',')
          }
        })
        destroy()
      },
      btn: ({ tableRef, query }) => {
        return <div>{commonBtns({ tableRef, query })}</div>
      }
    },
    'dayang-fangliao': {
      onAdd: (rows, destroy) => {
        router.push({
          name: 'AddArrangeOrder',
          query: {
            orders: rows.map((i) => i.flowProduceNo).join(',')
          }
        })
        destroy()
      },
      btn: ({ tableRef, query }) => {
        return (
          <div>
            {commonBtns({
              tableRef,
              query,
              slot: (
                <CreateOrderButton
                  getData={() => {
                    return tableRef.getSelectionRows()
                  }}
                  callback={() => {
                    tableRef.clearSelection()
                    query()
                  }}
                />
              )
            })}
          </div>
        )
      }
    },
    'dahuo-caigou': {
      attrs: {
        confirmProps: {
          title: '创建采购'
        }
      },
      layout: ({ layouts, tableRef, query }) => {
        return [
          ...Object.values(layouts),
          <ElButton
            loading={cutPaperParams.loading}
            type="primary"
            onClick={async () => {
              const selections = tableRef.getSelectionRows()
              if (!selections.length) return ElMessage.warning('请先选中数据')
              cutPaperParams.loading = true
              const [err, res] = await to(
                TypesettingNewAPI.getTypesetAndSourceByFlow(
                  selections.map((i) => i.flowProduceNo)
                )
              )
              if (!err) {
                createInstance((destroy) => {
                  return (
                    <qyDialog
                      confirmProps={computed(() => ({
                        loading: cutPaperParams.updateCutPaperLoading
                      }))}
                      width="80vw"
                      title="直接切纸"
                      model-value={true}
                      onConfirm={async () => {
                        cutPaperParams.updateCutPaperLoading = true
                        const rows = cutPaperParams.cutPaperRef
                          .getSelection()
                          .map((i) => ({
                            ...i,
                            sourceType: i.waifa ? 'TT-WF' : i.sourceType,
                            curStatus: 5
                          }))
                        const [err, res] = await to(
                          ArrangeAPI.updateSourceBatch(rows)
                        )
                        if (!err) {
                          ElMessage.success('提交成功')
                          destroy()
                          query()
                        }
                        cutPaperParams.updateCutPaperLoading = false
                      }}
                      onCancel={() => destroy()}
                    >
                      <CutPaper
                        ref={(el) => (cutPaperParams.cutPaperRef = el)}
                        data={Object.entries(res.data.source)
                          .map((i) => {
                            return i[1].map((source, index) => {
                              return {
                                ...source,
                                typeset: i[0],
                                rowspan: index === 0 ? i[1].length : 0,
                                colspan: index === 0 ? 1 : 0
                              }
                            })
                          })
                          .flat(1)}
                      />
                    </qyDialog>
                  )
                })
              }
              cutPaperParams.loading = false
            }}
          >
            直接切纸
          </ElButton>
        ]
      },
      onAdd: (rows, destroy) => {
        router.push({
          name: 'CreatePurchaseOrder',
          query: {
            orders: rows.map((i) => i.flowProduceNo).join(',')
          }
        })
        destroy()
      },
      btn: ({ tableRef, query }, destroy) => {
        return (
          <div>
            {commonBtns({ tableRef, query })}
            <ElButton
              type="warning"
              onClick={(rows) => {
                router.push({
                  name: 'PurchaseOrderList',
                  query: {
                    curStatus: '0,1'
                  }
                })
                destroy()
              }}
            >
              未完成采购单
              <ElIcon class="ml-1">
                <Right />
              </ElIcon>
            </ElButton>
          </div>
        )
      }
    },
    'dayang-caigou': {
      onAdd: (rows, destroy) => {
        router.push({
          name: 'CreatePurchaseOrder',
          query: {
            orders: rows.map((i) => i.flowProduceNo).join(',')
          }
        })
        destroy()
      },
      btn: ({ tableRef, query }) => {
        return (
          <div>
            {commonBtns({ tableRef, query })}
            <CaigouButton
              getData={() => {
                return tableRef.getSelectionRows()
              }}
              callback={() => {
                tableRef.clearSelection()
                query()
              }}
            />
          </div>
        )
      }
    },
    'dahuo-ludan': {
      onAdd: (rows, destroy) => {
        router.push({
          name: 'CreateInputOrder',
          query: {
            order: rows.map((i) => i.flowProduceNo).join(',')
          }
        })
        destroy()
      },
      btn: ({ tableRef, query }) => {
        return <div>{commonBtns({ tableRef, query })}</div>
      }
    },
    'dayang-ludan': {
      onAdd: (rows, destroy) => {
        router.push({
          name: 'CreateInputOrder',
          query: {
            order: rows.map((i) => i.flowProduceNo).join(',')
          }
        })
        destroy()
      },
      btn: ({ tableRef, query }) => {
        return <div>{commonBtns({ tableRef, query })}</div>
      }
    },
    'dahuo-shengchan': {
      onAdd: (rows, destroy) => {
        router.push({
          name: 'TaskOrderList',
          query: {
            flowProduceNo: rows.map((i) => i.flowProduceNo).join(',')
          }
        })
        destroy()
      },
      btn: ({ tableRef, query }) => {
        return <div>{commonBtns({ tableRef, query })}</div>
      }
    },
    'dayang-shengchan': {
      onAdd: (rows, destroy) => destroy(),
      btn: ({ tableRef, query }) => {
        return (
          <div>
            {commonBtns({ tableRef, query })}
            <UpdateProgressButton
              getData={() => {
                return tableRef.getSelectionRows()
              }}
              callback={() => {
                query()
              }}
            />
            <ProduceButton
              getData={() => {
                return tableRef.getSelectionRows()
              }}
              callback={() => {
                tableRef.clearSelection()
                query()
              }}
            />
          </div>
        )
      }
    },
    'dahuo-waifa': {
      onAdd: (rows, destroy) => destroy(),
      btn: ({ tableRef, query }) => {
        return <div>{commonBtns({ tableRef, query })}</div>
      }
    },
    'dayang-waifa': {
      onAdd: (rows, destroy) => destroy(),
      btn: ({ tableRef, query }) => {
        return <div>{commonBtns({ tableRef, query })}</div>
      }
    },
    get 'qdz-zhiban'() {
      return {
        ...this['dayang-zhiban'],
        layout({ layouts, tableRef }, destroy) {
          return (
            <div class="ml-3">
              <layouts.CancelButton />
              <layouts.ConfirmButton />
              <ElButton
                type="primary"
                onClick={() => {
                  const orders = tableRef
                    .getSelectionRows()
                    .map((i) => i.flowProduceNo)
                  if (!orders.length) return ElMessage.error('请先选择订单')
                  console.log(tableRef.getSelectionRows())
                  router.push({
                    name: 'CreateQingdingzhiOrder',
                    query: {
                      orders: orders.join(',')
                    }
                  })
                  destroy()
                }}
              >
                制版并开单
              </ElButton>
            </div>
          )
        }
      }
    },
    get 'qdz-fangliao'() {
      return this['dayang-fangliao']
    },
    get 'qdz-caigou'() {
      return this['dayang-caigou']
    },
    get 'qdz-ludan'() {
      return this['dayang-ludan']
    },
    get 'qdz-shengchan'() {
      return this['dayang-shengchan']
    },
    get 'qdz-waifa'() {
      return this['dayang-waifa']
    }
  }

  const mappingKey = key.startsWith('lh-') ? key.replace('lh-', '') : key
  createInstance((destroy) => (
    <ExistData
      {...(mappings[mappingKey]?.attrs ?? {})}
      open
      type={key}
      onCancel={() => destroy()}
      onNavigate={() => destroy()}
      onAdd={async (rows) => {
        if (key.includes('waifa')) {
          router.push({
            name: 'CreateOutgoOrder',
            query: {
              indexOrder: rows.map((i) => i.flowProduceNo).join(',')
            }
          })

          destroy()
        } else {
          mappings[mappingKey]?.onAdd?.(rows, destroy)
        }
      }}
    >
      {{
        btn: (ctx) => {
          return mappings[mappingKey]?.btn(ctx, destroy) ?? null
        },
        footer: (ctx) => {
          return (
            mappings[mappingKey]?.layout?.(ctx, destroy) ??
            Object.values(ctx.layouts)
          )
        }
      }}
    </ExistData>
  ))
}

async function workshopTask() {
  createInstance((destroy) => {
    return <WorkshopTask onClose={() => destroy()} model-value={true} />
  })
}

async function workshopVideo() {
  const titleList = ref([
    {
      label: '1.概览',
      value:
        'https://private.qiyinbz.com:31415/permission-api/profile/upload/video/1.mp4'
    },
    {
      label: '2.制版',
      value:
        'https://private.qiyinbz.com:31415/permission-api/profile/upload/video/2.mp4'
    },
    {
      label: '3.放料',
      value:
        'https://private.qiyinbz.com:31415/permission-api/profile/upload/video/3.mp4'
    },
    {
      label: '4.采购',
      value:
        'https://private.qiyinbz.com:31415/permission-api/profile/upload/video/4.mp4'
    },
    {
      label: '5.排产',
      value:
        'https://private.qiyinbz.com:31415/permission-api/profile/upload/video/5.mp4'
    },
    {
      label: '6.报工',
      value:
        'https://private.qiyinbz.com:31415/permission-api/profile/upload/video/6.mp4'
    }
  ])

  const src = ref(
    'https://private.qiyinbz.com:31415/permission-api/profile/upload/video/1.mp4'
  )
  const title = ref('1.概览')
  const { destroy: d2 } = createInstance(
    <qyDialog
      width="70vw"
      title="操作视频"
      layout={false}
      onCancel={() => d2()}
    >
      <div>
        <div class={'flex mb-2 justify-center'}>
          {titleList.value.map((val) => {
            return (
              <elButton
                plain={title.value !== val.label}
                type="primary"
                onClick={() => {
                  src.value = val.value
                  title.value = val.label
                }}
              >
                {val.label}
              </elButton>
            )
          })}
        </div>
        <div class={'flex justify-center mb-2'}>
          <video class="w-[90%] h-full" controls loop muted key={src.value}>
            <source src={src.value} type="video/mp4" />
          </video>
        </div>

        <div class={'w-full text-center text-blue-600 text-lg'}>
          当前视频：{title.value}
        </div>
      </div>
    </qyDialog>
  )
}

async function get_prod_data() {
  try {
    const response = await RequestAPI.getProduceData()
    prodData.value = Object.keys(response.data)
      .sort()
      .reduce((acc, key) => {
        acc[key] = response.data[key]
        return acc
      }, {})
  } catch (error) {
    ElMessage.error('获取数据失败，请稍后重试')
  }
}

async function init() {
  get_prod_data()
  boardCountLoading.value = true
  const [err, res] = await to(ProduceAPI.getTypesetBoardCount2())
  btns.value = res.data.sort((a, b) => a.is_dy - b.is_dy)
  boardCountLoading.value = false
}

function createSimpleView(type) {
  createInstance((destroy) => {
    return <SimpleView open={true} type={type} onClose={() => destroy()} />
  })
}

let refreshTimer = null

onMounted(() => {
  init()
  startAutoRefresh()
})

onBeforeUnmount(() => {
  stopAutoRefresh()
})

function startAutoRefresh() {
  refreshTimer = setInterval(
    () => {
      get_prod_data()
    },
    5 * 60 * 1000
  ) // 每5分钟刷新一次
}

function stopAutoRefresh() {
  if (refreshTimer) {
    clearInterval(refreshTimer)
  }
}


function showDialog(value) {
  list.value = value
}

function hideDialog() {
  list.value = null
}
</script>

<style lang="scss" scoped>

.production-dashboard {
  @apply bg-white rounded-lg p-6 mb-6;

  .dashboard-header {
    @apply flex justify-between items-center mb-6;

    .dashboard-title {
      @apply text-xl font-bold text-gray-800 flex items-center gap-3;

      .update-time {
        @apply text-sm font-normal text-gray-500 bg-gray-100 px-3 py-1 rounded-full;
      }
    }

    .refresh-btn {
      @apply flex items-center gap-1 transition-all duration-300;

      &:hover {
        @apply transform scale-105;
      }
    }
  }

  .dashboard-content {
    @apply overflow-x-auto w-full;

    .production-table {
      @apply w-full table-fixed;

      :deep(.el-table) {
        width: 100% !important;
      }

      :deep(.el-table__header) {
        width: 100% !important;
        th {
          @apply bg-gray-50 text-gray-700 font-semibold;
          height: 50px;
        }
      }

      :deep(.el-table__body) {
        width: 100% !important;
        td {
          @apply py-3;
        }
      }

      :deep(.el-table__header-wrapper) {
        .el-table__cell {
          &.is-leaf {
            min-width: 100px;
          }
        }
      }

      .status-cell {
        @apply cursor-pointer text-lg font-bold rounded-full px-4 py-1 transition-all duration-300 whitespace-nowrap;

        &.completed {
          @apply bg-green-50 text-green-600;

          &:hover {
            @apply bg-green-100;
          }
        }

        &.pending {
          @apply bg-red-50 text-red-600;

          &:hover {
            @apply bg-red-100;
          }
        }
      }
    }
  }
}

.dashboard-title {
  @apply text-xl font-bold text-[#2c73eb] inline-block mb-0;

  .update-time {
    @apply text-sm font-normal text-gray-500 bg-gray-100 px-3 py-1 rounded-full ml-2;
  }
}

.main-process {
  @apply bg-white rounded-lg mb-6;

  .main-header {
    @apply flex justify-between items-center mb-6;

    .video-btn {
      @apply flex items-center text-blue-600 hover:text-blue-700 transition-colors duration-300;

      .el-icon {
        @apply text-lg;
      }
    }

    .workshop-btn {
      @apply min-w-[200px] text-base font-medium transition-all duration-300 rounded-none;

      &:hover {
        @apply transform scale-105;
      }
    }
  }

  .process-content {
    @apply overflow-x-auto w-full;

    .process-table {
      @apply w-full table-fixed;

      :deep(.el-table) {
        width: 100% !important;
      }

      :deep(.el-table__header) {
        width: 100% !important;
        th {
          @apply bg-gray-50 text-gray-700 font-semibold;
          height: 50px;
          padding: 8px 4px;
        }
      }

      :deep(.el-table__body) {
        width: 100% !important;
        td {
          @apply py-1 px-2;
          height: 60px;
        }
      }

      .process-cell {
        @apply cursor-pointer transition-all duration-300 flex flex-col justify-center items-center relative py-2;
        min-height: 60px;

        &:hover {
          @apply bg-blue-50;
        }

        .process-count-cell {
          @apply text-4xl font-bold text-blue-600/90  hover:text-blue-600 transition-all;
          line-height: 1.2;
          margin-bottom: 4px;
        }

        .process-actions {
          @apply absolute top-0 -right-2 flex gap-1;

          .action-btn {
            @apply px-1.5 py-0.5 text-[10px] bg-transparent text-blue-600 border border-blue-600 rounded transition-all;

            &:hover {
              @apply bg-blue-50 text-blue-700 border-blue-700;
            }
          }
        }
      }
    }
  }
}

</style>
