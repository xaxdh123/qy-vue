<template>
  <div>
    <div v-if="loading">
      <el-skeleton :rows="10"></el-skeleton>
    </div>
    <div v-else-if="list.length">
      <div v-for="m in list" class="mb-4">
        <div class="mb-1 font-bold text-base">
          {{ m.normalArrangeName }} - {{ m.normalArrangeNo }}
        </div>
        <el-table
          border
          :data="
            m.arrangeOrderSourceList.filter((source) => !source.isHalfProduct)
          "
        >
          <MaterialCols />
        </el-table>
      </div>
    </div>
    <div v-else>
      <el-empty></el-empty>
    </div>
  </div>
</template>
<script setup lang="jsx">
import { useCol, useCreateInstance, useFormItem } from '@qiyin/hooks'
import QyDialog from '@qiyin/components/qyDialog'
import { ArrangeAPI, ProduceAPI } from '@/api/__generated__'
import to from 'await-to-js'
import CutPaperForm from '@/components/CutPaperForm'

const props = defineProps({
  flowProduceNo: {
    type: String,
    default: ''
  }
})

const arrangeOrders = ref([])
const loading = ref(false)
const createInstance = useCreateInstance()
const { cols: MaterialCols } = useCol([
  {
    label: '材质类型',
    prop: 'isHalfProduct',
    formatter(row, col, val) {
      return val ? '半成品' : '原材料'
    }
  },
  {
    label: '产品id',
    prop: 'widgetId',
    width: 100
  },
  {
    label: '大单号',
    prop: 'belongFlowNo',
    width: 160
  },
  {
    label: '外发',
    prop: 'waifa',
    width: 60,
    type: 'edit-checkbox',
    controlProps: {
      disabled: true
    }
  },
  {
    label: '材料名称',
    prop: 'sourceName',
    showOverflowTooltip: true,
    width: 200
  },
  {
    label: '开数',
    prop: 'pagerCutCount',
    showOverflowTooltip: true,
    width: 90
  },
  {
    label: '上机长(mm)',
    prop: 'sourceLength',
    width: 95
  },
  {
    label: '上机宽(mm)',
    prop: 'sourceWidth',
    width: 95
  },
  {
    label: '买纸长(mm)',
    prop: 'pagerLength',
    width: 95
  },
  {
    label: '买纸宽(mm)',
    prop: 'pagerWidth',
    width: 95
  },
  {
    label: '需求数量',
    prop: 'sourceNeedCount'
  },
  {
    label: '材料编码',
    prop: 'sourceCode',
    showOverflowTooltip: true,
    width: 150
  },

  {
    label: '备注',
    prop: 'sourceRemark',
    width: 200,
    formatter(r, c, v) {
      return r.isHalfProduct ? '-' : v ? v : '请手动填写'
    }
  },
  {
    label: '备注图片',
    prop: 'image',
    type: 'image',
    width: 90
  },

  {
    label: '补料数量',
    prop: 'sourceRealCount'
  },
  {
    label: '库存',
    prop: 'repoInfo.huowei',
    width: 200,
    formatter(r, c, v) {
      return r.isHalfProduct ? '-' : v ? v : '请手动填写'
    },
    controlProps({ row }) {
      return {
        disabled: !!row.isHalfProduct
      }
    }
  },
  {
    label: '地址',
    prop: 'repoInfo.dizhi',
    width: 200,
    formatter(r, c, v) {
      return r.isHalfProduct ? '-' : v ? v : '请手动填写'
    },
    controlProps({ row }) {
      return {
        disabled: !!row.isHalfProduct
      }
    }
  },
  {
    label: '剩余数量',
    prop: 'sourceCount',
    width: 200,
    formatter(r, c, v) {
      return r.isHalfProduct ? '-' : v ? v : '请手动填写'
    },
    controlProps({ row }) {
      return {
        disabled: !!row.isHalfProduct
      }
    }
  },
  {
    label: '供应商',
    prop: 'repoInfo.gongyingshang',
    width: 200,
    formatter(r, c, v) {
      return r.isHalfProduct ? '-' : v ? v : '请手动填写'
    },
    controlProps({ row }) {
      return {
        disabled: !!row.isHalfProduct
      }
    }
  },
  {
    label: '状态',
    prop: 'curStatus',
    fixed: 'right',
    width: 100,
    render(h, { row }) {
      return ['采购中', '缺货中', '已采购', '已生产','库存充足',][row.curStatus - 1]
    }
  },
  {
    label: '操作',
    fixed: 'right',
    visible: false,
    width: 100,
    type: 'menu-horizontal',
    menus: [
      {
        label: '已有库存',
        function({ row }) {
          const { modelForm, formItems, getFormProps } = useFormItem(
            [
              {
                label: '材料名称',
                key: 'sourceName',
                props: {
                  disabled: true
                },
                value: row.sourceName
              },
              {
                label: '材料规格(长)',
                key: 'sourceLength',
                props: {
                  disabled: true
                },
                value: row.sourceLength
              },
              {
                label: '材料规格(宽)',
                key: 'sourceWidth',
                props: {
                  disabled: true
                },
                value: row.sourceWidth
              },
              {
                label: '需求数量',
                key: 'sourceNeedCount',
                props: {
                  disabled: true
                },
                value: row.sourceNeedCount
              },
              {
                label: '状态',
                key: 'curStatus',
                type: 'radio',
                value: row.curStatus,
                rules: {
                  required: true,
                  message: '请选择状态',
                  trigger: 'change'
                },
                options: [
                  {
                    label: '库存充足',
                    value: 5
                  },
                  {
                    label: '缺货中',
                    value: 2
                  }
                ]
              },

              {
                label: '库存数量',
                key: 'sourceRealCount',
                value: row.sourceRealCount
              },
              {
                label: '库存信息',
                key: 'sourceRepoInfo',
                value: row.sourceRepoInfo
              },
              {
                label: '仓库备注',
                key: 'sourceRemark',
                value: row.sourceRemark,
                props: {
                  type: 'textarea',
                  rows: 4
                }
              }
            ],
            {
              form: {
                sourceId: row.sourceId
              }
            }
          )
          const iformRef = ref()
          const confirmLoading = ref(false)
          const { destroy } = createInstance(
            <QyDialog
              width="700px"
              model-value={true}
              confirmProps={computed(() => {
                return {
                  loading: confirmLoading.value
                }
              })}
              onCancel={() => destroy()}
              onConfirm={async () => {
                const valid = await iformRef.value.validate()
                if (!valid) return
                confirmLoading.value = true
                const [err, res] = await to(
                  ArrangeAPI.updateSourceBatch([
                    {
                      ...modelForm
                    }
                  ])
                )
                if (!err) {
                  destroy()
                  Object.assign(row, modelForm)
                }
                confirmLoading.value = false
              }}
            >
              <ElForm
                ref={(el) => (iformRef.value = el)}
                {...getFormProps()}
                label-width={120}
              >
                <div class="grid grid-cols-1">
                  <formItems />
                </div>
              </ElForm>
            </QyDialog>
          )
        }
      }
    ]
  }
])

const list = computed(() =>
  arrangeOrders.value.filter((i) =>
    i.arrangeOrderSourceList.some((j) => !j.isHalfProduct)
  )
)

init()
async function init() {
  loading.value = true
  const [err, res] = await to(
    ProduceAPI.getDetails({
      flowProduceNo: props.flowProduceNo
    })
  )
  if (!err) {
    arrangeOrders.value = res.data.arrangeOrderNormalVoList
  }
  loading.value = false
}
</script>
