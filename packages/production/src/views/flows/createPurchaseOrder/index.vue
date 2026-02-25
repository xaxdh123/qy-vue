<template>
  <div v-loading="loading">
    <div class="flex sm:flex-wrap sm:space-x-0 space-x-5">
      <div class="w-6/12 sm:w-full">
        <h2>采购单创建</h2>
        <el-form label-width="80" ref="formRef" v-bind="getFormProps()">
          <div>
            <form-items />
          </div>
        </el-form>
      </div>
      <div class="w-6/12 sm:w-full">
        <h3>大版信息</h3>
        <el-table max-height="450" ref="tsTable" border :data="result.typesettingVoList">
          <tsCols />
        </el-table>
      </div>
    </div>

    <div class="mt-4">
      <div class="flex justify-between items-center">
        <div>
          <h3>原材料</h3>
        </div>
        <div>
          <el-checkbox v-model="isMerge">合并</el-checkbox>

          <el-button
            class="ml-2"
            type="primary"
            @click="
              () => {
                直接采购()
              }
            "
            >直接采购</el-button
          >
        </div>
      </div>
      <CutPaper
        ref="cutPaperRef"
        :data="result.source"
        :loading="cutPaperLoading"
        @confirm="handleCutPaperConfirm"
      />
      <div class="flex justify-between items-center">
        <h3>待采购</h3>
        <el-button
          type="danger"
          @click="
            () => {
              const selection = mateTableRef.getSelectionRows()
              waitPurchase = waitPurchase.filter((i) => !selection.includes(i))
            }
          "
          >删除</el-button
        >
      </div>
      <el-table
        ref="mateTableRef"
        row-key="sourceId"
        :data="waitPurchase"
        border
      >
        <cols />
      </el-table>
    </div>
    <div class="mt-4">
      <div class="flex justify-between items-center">
        <div>
          <h3>其他采购</h3>
        </div>
        <div>
          <el-button type="primary" @click="otherPurchase.push({})"
            >添加</el-button
          >
        </div>
      </div>
      <el-table
        ref="otherMateTableRef"
        :data="otherPurchase"
        @selection-change="handleSelectionChange"
        border
      >
        <otherCols />
      </el-table>
    </div>
    <qy-dialog
      destroy-on-close
      title="添加外发商"
      v-model="appendMerchantDialog"
      @cancel="() => (appendMerchantDialog = false)"
      :layout="false"
    >
      <append
        @close="appendMerchantDialog = false"
        @success="handleAppendSuccess"
      />
    </qy-dialog>
  </div>
</template>
<script setup lang="jsx" name="CreatePurchaseOrder">
import {
  ArrangeAPI,
  OutgoAPI,
  RequestAPI,
  SourceAPI,
  TypesettingNewAPI
} from '@/api/__generated__'
import {
  useBottomBar,
  useCol,
  useCreateInstance,
  useFormItem,
  useReload
} from '@qiyin/hooks'
import to from 'await-to-js'
import { useRoute } from 'vue-router'
import TypesettingsTable from '@/components/TypesettingsTable'
import { timeFormat, YYYYMMDD } from '@qiyin/utils'
import SelectStaff from '@/components/SelectStaff/input'
import { useConfig } from '@/hooks'
import { computed, nextTick } from 'vue'
import afterSubmit from '@/hooks/afterSubmit'
import { ElButton, ElForm, ElMessage } from 'element-plus'
import SelectWidget from '@/views/index/selectOrder'
import colors from 'tailwindcss/colors'
import useFileStore from '@/store/modules/file'
import QyDialog from '@qiyin/components/qyDialog'
import { clone, groupBy, isNil, uniqBy } from 'lodash-es'
import append from '@/views/outgoMerchant/merchant/append/index.vue'
import useUserStore from '@/store/modules/user'
import CutPaper from '@/views/index/cutPaper'
import CutPaperForm from '@/components/CutPaperForm'
import InputDetail from './inputDetail'

const createInstance = useCreateInstance()
const useSubmit = afterSubmit()
const fileStore = useFileStore()
const userStore = useUserStore()

const { getConfig, configs } = useConfig(27)
const route = useRoute()
const router = useRouter()
const result = ref({})
const loading = ref(false)
const submitLoading = ref(false)
const mateTableRef = ref()
const otherMateTableRef = ref()
const mateSelctions = ref([])
const formRef = ref()
const otherPurchase = ref([])
const outgoMerchant = ref([])
const appendMerchantDialog = ref(false)
const cutPaperRef = ref()
const cutPaperLoading = ref(false)
const waitPurchase = ref([])
const isMerge = ref(false)

useBottomBar(
  (h) => {
    return (
      <div>
        <ElButton
          type="primary"
          loading={submitLoading.value}
          onClick={() => submit()}
        >
          提交
        </ElButton>
        <ElButton onClick={() => setSelectWidget()}>选择大单</ElButton>
        <ElButton
          onClick={() => {
            router.push({ name: 'Index' })
          }}
        >
          回到首页
        </ElButton>
      </div>
    )
  },
  { id: 'CreatePurchaseOrder' }
)

// watch(
//   () => route.query.orders,
//   () => {
//     init()
//   }
// )
useReload('orders', () => init())
useReload('sources', () => init())
const handleSelectionChange = (val) => {
  mateSelctions.value = val
}

function setSelectWidget() {
  const { destroy } = createInstance(
    <SelectWidget
      onAdd={(rows) => {
        router.push({
          name: 'CreatePurchaseOrder',
          query: {
            orders: rows.map((i) => i.flowProduceNo).join(',')
          }
        })
        destroy()
      }}
    />
  )
}

const orders = computed(() => route.query.orders?.split(',') ?? [])
const sources = computed(() => route.query.sources?.split(',') ?? [])
onMounted(() => {
  if (!orders.value.length && !sources.value.length) setSelectWidget()
})

async function init() {
  getConfig()
  creatPurchaseNo()
  getoutgoMerchant()
  if (!orders.value.length && !sources.value.length) return
  loading.value = true
  if (orders.value.length) {
    const [err, res] = await to(
      TypesettingNewAPI.getTypesetAndSourceByFlow(orders.value)
    )
    if (!err) {
      result.value = res.data
      result.value.source = Object.entries(result.value.source)
        .map((i) => {
          const data = i[1].filter((j) => !j.waifa && j.curStatus)
          return data.map((source, index) => {
            const [, image, remark] = remarkFormatter(i.sourceRemark)
            return {
              ...source,
              image,
              waifa: i.sourceType === 'TT-WF',
              sourceSpec:
                (i.pagerLength ?? '?') + ' x ' + (i.pagerWidth ?? '?'),
              sourceRealCount: i.pagerCount,
              normalArrangeNo: i.prodVo?.produceFlowNo,
              typeset: i[0],
              rowspan: index === 0 ? data.length : 0,
              colspan: index === 0 ? 1 : 0
            }
          })
        })
        .flat(1)
        .sort((a, b) => a.typeset - b.typeset)

      const t = []
      for (const typesetting of res.data.typesettingVoList) {
        const [Region, Bucket] =
          typesetting.typesettingNewFileList?.[0]?.filePath.split('/') ?? []
        const filePath = typesetting.typesettingNewFileList.length
          ? await fileStore.readFile({
              Region,
              Bucket,
              Key: typesetting.typesettingNewFileList[0].fileSrcPath
            })
          : null
        t.push({
          ...typesetting,
          filePath
        })

        const tsWidgetIds = typesetting.typesettingWidgetList.map(
          (i) => i.typesettingWidgetId
        )
        // const widgets = groupBy(
        //   result.value.sourceList.filter((i) => {
        //     return tsWidgetIds.includes(i.widgetId)
        //   }),
        //   (i) => i.sourceSpec + i.sourceCode
        // )

        // Object.values(widgets).forEach((group) => {
        //   if (group.length < 2) return
        //   mergeMaterials(group, typesetting.typesetNo)
        // })
      }

      result.value.typesettingVoList = t
    }
  } else if (sources.value.length) {
    const [err, res] = await to(
      SourceAPI.getSourceListByIds({
        sourceIds: sources.value
      })
    )
    if (!err) {
      result.value = res.data
      result.value.source = Object.entries(result.value)
        .map((i) => {
          const data = i[1].filter((j) => !j.waifa && j.curStatus)
          return data.map((source, index) => {
            const [, image, remark] = remarkFormatter(i.sourceRemark)
            return {
              ...source,
              image,
              waifa: i.sourceType === 'TT-WF',
              sourceSpec:
                (i.pagerLength ?? '?') + ' x ' + (i.pagerWidth ?? '?'),
              sourceRealCount: i.pagerCount,
              normalArrangeNo: i.prodVo?.produceFlowNo,
              typeset: i[0],
              rowspan: index === 0 ? data.length : 0,
              colspan: index === 0 ? 1 : 0
            }
          })
        })
        .flat(1)
        .sort((a, b) => a.typeset - b.typeset)
    }
  }

  loading.value = false
}

init()
const colorMapping = {}

const { cols: tsCols } = useCol(
  [
    {
      label: '大版版号',
      prop: 'typesetNo',
      width: 180
    },
    {
      label: '图片',
      prop: 'timg',
      type: 'image',
      width: 70,
      image: {
        size: 40,
        compressor: {
          w: 40,
          h: 40
        }
      }
    },
    {
      label: '文件名',
      prop: 'fileName',
      render(h, { row }) {
        return row.typesettingNewFileList?.length
          ? row.typesettingNewFileList[0].fileName
          : null
      }
    },
    {
      label: '文件路径',
      prop: 'filePath',
      width: 100,
      render(h, { row }) {
        return (
          <a class="text-blue-400" href={row.filePath}>
            下载
          </a>
        )
      }
    }
  ],
  {
    formatter(row, col, value) {
      return value === 'null' ? '' : value
    },
    showOverflowTooltip: true
  }
)

const colsContent = [
  {
    type: 'selection'
  },
  {
    label: '材料名称',
    prop: 'sourceName',
    width: 110
  },
  {
    label: '规格',
    prop: 'sourceSpec',
    width: 80
  },
  {
    label: '数量',
    prop: 'sourceRealCount',
    width: 60
  },
  {
    label: '单价(张)',
    prop: 'sourceInputEachFee',
    width: 80
  },
  {
    label: '预估费用',
    prop: 'planAmount'
  },
  {
    label: '预估到货时间',
    prop: 'planTime',
    width: 150,
    formatter: timeFormat
  },
  {
    label: '大版号',
    prop: 'normalArrangeNo'
  },

  {
    label: '部件名称',
    prop: 'prodVo.flowProductName'
  },
  {
    label: '材料编码',
    prop: 'sourceCode',
    width: 150,
    render(h, { row }) {
      const colorsList = Object.values(colors).filter(
        (i) => typeof i === 'object'
      )
      const color =
        colorMapping[row.sourceCode] ??
        colorsList[Math.floor(Math.random() * colorsList.length)]['400']
      colorMapping[row.sourceCode] = color
      return (
        row.sourceCode && (
          <span
            class="text-white px-2 py-0.5 rounded"
            style={`background: ${color}`}
          >
            {row.sourceCode}
          </span>
        )
      )
    }
  },
  {
    label: '运费',
    prop: 'expressFee'
  },
  {
    label: '税点',
    prop: 'ratePoint'
  },
  {
    label: '材料备注',
    prop: 'sourceRemark'
  },
  {
    label: '备注图片',
    prop: 'image',
    type: 'image',
    width: 90
  }
]

const { cols } = useCol(
  colsContent.concat({
    label: '操作',
    type: 'menu-horizontal',
    fixed: 'right',
    width: 60,
    menus: [
      {
        label: '填写',
        function({ row }) {
          createInstance((destroy) => {
            return (
              <InputDetail
                row={row}
                onConfirm={(modelForm) => {
                  for (let p in modelForm) {
                    row[p] = modelForm[p]
                  }
                }}
              />
            )
          })
        }
      }
    ]
  }),
  { id: 'PurchaseSourceTable', width: 150 }
)

const { cols: otherCols } = useCol(
  colsContent.concat({
    label: '操作',
    type: 'menu-horizontal',
    fixed: 'right',
    width: 120,
    menus: [
      {
        label: '填写',
        function({ row }) {
          createInstance((destroy) => {
            return (
              <InputDetail
                row={row}
                onConfirm={(modelForm) => {
                  for (let p in modelForm) {
                    row[p] = modelForm[p]
                  }
                }}
              />
            )
          })
        }
      },
      {
        label: '删除',
        type: 'danger',
        function({ row }) {
          otherPurchase.value = otherPurchase.value.filter((i) => i !== row)
        }
      }
    ]
  }),
  { id: 'PurchaseSourceTable', width: 150 }
)

function 合并采购弹窗(data, destroy) {
  const dialog = (
    <QyDialog
      title="合并采购"
      width="500px"
      modelValue={true}
      onCancel={() => destroy()}
      onConfirm={() => destroy()}
    >
      {{
        default: () => {
          return null
        },
        footer({ layoutsNode }) {
          return h('div', [
            h(
              ElButton,
              {
                onClick: () => {
                  maizhi()
                  destroy()
                }
              },
              '去填写买纸信息'
            ),
            h(
              ElButton,
              {
                onClick: () => {
                  maizhi2()
                  destroy()
                }
              },
              '使用上机规格'
            )
          ])
        }
      }}
    </QyDialog>
  )

  function maizhi() {
    const row = Object.values(groupBy(data, 'typeset'))[0]
    const { destroy: destroy1 } = createInstance(() => {
      return (
        <CutPaperForm
          row={row[0]}
          onConfirm={(form) => {
            row.forEach((i) => {
              i.repoInfo = {}
              Object.assign(i.repoInfo, form)
              i.sourceCount = form.sourceCount
              i.pagerCount = form.pagerCount
              i.pagerCutCount = form.pagerCutCount
              i.pagerLength = form.pagerLength
              i.pagerWidth = form.pagerWidth
            })
            handleCutPaperConfirm(row)
            destroy1()
          }}
        />
      )
    })
  }
  function maizhi2() {
    const row = Object.values(groupBy(data, 'typeset')).flat()
    row.forEach((i) => {
      i.repoInfo = {}
      i.sourceCount = i.sourceNeedCount
      i.pagerCount = i.sourceNeedCount
      i.pagerCutCount = 1
      i.pagerLength = i.sourceLength
      i.pagerWidth = i.sourceWidth
      i.sourceSpec = `${i.pagerLength} x ${i.pagerWidth}`
    })
    handleCutPaperConfirm(row)
    const mergedMaterial = mergeMaterials(row)
    if (mergedMaterial) {
      waitPurchase.value.push(mergedMaterial)
    }
  }

  return dialog
}

function handleAppendSuccess() {
  appendMerchantDialog.value = false
  ElMessage.success('添加成功')
  getoutgoMerchant()
}

function 合并采购() {
  const selections = uniqBy(
    cutPaperRef.value.getSelection().map((i) => i.typeset)
  ).map((i) =>
    mergeMaterials(result.value.source.filter((j) => j.typeset === i))
  )
}

function 直接采购() {
  const selections = uniqBy(
    cutPaperRef.value.getSelection().map((i) => i.typeset)
  ).map((i) =>
    mergeMaterials(result.value.source.filter((j) => j.typeset === i))
  )
  let data = cutPaperRef.value.getSelection().filter((val) => !val.pagerCount)
  if (isMerge.value) {
    if (data.length) {
      return ElMessage.warning('买纸信息不能为空')
    } else {
      const merged = mergeMaterials(selections)

      if (!merged) return
      waitPurchase.value.push(mergeMaterials(selections))
    }
  } else {
    if (data.length) {
      createInstance((destroy) => 合并采购弹窗(data, destroy))
    }
    if (!selections.filter(Boolean).length) return
    waitPurchase.value.push(...selections)
  }
}

async function getoutgoMerchant() {
  const [err, res] = await to(
    OutgoAPI.getMerchantMainList({
      merchantType: 1
    })
  )
  if (!err) {
    outgoMerchant.value = res.data
  }
}

async function handleCutPaperConfirm(rows) {
  cutPaperLoading.value = true

  // 使用 nextTick 来确保 DOM 更新在当前操作完成后进行
  await nextTick(async () => {
    // 找到原始数据并更新
    rows.forEach((row) => {
      const originalRow = result.value.source.find(
        (item) => item.sourceId === row.sourceId
      )
      if (originalRow) {
        // 使用 Object.assign 一次性更新所有属性，减少重渲染次数
        Object.assign(originalRow, {
          sourceSpec:
            row.pagerLength && row.pagerWidth
              ? `${row.pagerLength} x ${row.pagerWidth}`
              : originalRow.sourceSpec,
          pagerLength: row.pagerLength,
          pagerWidth: row.pagerWidth,
          pagerCount: row.pagerCount,
          pagerCutCount: row.pagerCutCount,
          sourceCount: row.sourceCount,
          repoInfo: row.repoInfo
        })
      }
    })
  })

  const [err, res] = await to(ArrangeAPI.updateSourceBatch(rows))
  if (!err) {
    ElMessage.success('提交成功')
  }
  cutPaperLoading.value = false
}

function mergeMaterials(list) {
  const isSameTypeset = list.every((i) => i.typeset === list[0].typeset)
  const selections = list.map((i) => ({
    ...i,
    waifa: i.waifa,
    sourceSpec: (i.pagerLength ?? '?') + ' x ' + (i.pagerWidth ?? '?'),
    sourceRealCount: i.sourceRealCount ?? i.pagerCount,
    normalArrangeNo: i.typeset,
    shangjiguige: (i.sourceLength ?? '?') + ' x ' + (i.sourceWidth ?? '?')
  }))
  console.log(selections)
  if (selections.some((i) => !i.pagerLength && !i.pagerWidth)) {
    ElMessage.warning('纸张规格不能为空')
    return
  }
  if (selections.length === 1) return selections[0]
  if (selections.some((i) => i.sourceCode !== selections[0].sourceCode)) {
    ElMessage.warning('必选选择相同材料')
    return
  }

  if (
    selections.some(
      (i) =>
        i.pagerLength !== selections[0].pagerLength ||
        i.pagerWidth !== selections[0].pagerWidth
    )
  ) {
    ElMessage.warning('必选选择相同纸张规格')
    return
  }
  if (selections.length === 0) {
    ElMessage.warning('选择多条数据')
    return
  }
  let merged = selections[0]
  for (let i = 0; i < selections.length - 1; i++) {
    merged = merge(merged, selections[i + 1])
  }
  if (isSameTypeset) {
    merged.typesetNo = { max: selections.map((v) => v.sourceId) }
  } else {
    merged.typesetNo = { add: selections.map((v) => v.sourceId) }
  }
  const index = result.value.source.findIndex((i) => i === selections[0])
  result.value.source = result.value.source.filter(
    (i) => !selections.includes(i)
  )

  return merged

  function mergeCol(col1, col2) {
    return Array.from(new Set([col1, col2])).join(',')
  }

  function merge(item1, item2) {
    let sourceNeedCount, sourceRealCount
    if (isSameTypeset) {
      sourceNeedCount = Math.max(item1.sourceNeedCount, item2.sourceNeedCount)
      sourceRealCount = Math.max(item1.sourceRealCount, item2.sourceRealCount)
    } else {
      sourceNeedCount = item1.sourceNeedCount + item2.sourceNeedCount
      sourceRealCount = item1.sourceRealCount + item2.sourceRealCount
    }

    return {
      ...item1,
      prodVo: {
        flowProductName: [item1, item2]
          .map((i) => i.prodVo?.flowProductName ?? '')
          .join(',')
      },
      widgetId: mergeCol(item1.widgetId, item2.widgetId),
      sourceName: mergeCol(item1.sourceName, item2.sourceName),
      sourceId: mergeCol(item1.sourceId, item2.sourceId),
      sourceInputEachFee: item1.sourceInputEachFee,
      normalArrangeNo: mergeCol(item1.normalArrangeNo, item2.normalArrangeNo),
      sourceCode: item1.sourceCode,
      sourceNeedCount,
      sourceRealCount,
      pagerLength: item1.pagerLength,
      pagerWidth: item1.pagerWidth,
      sourceSpec:
        item1.sourceSpec || `${item1.pagerLength} x ${item1.pagerWidth}`,
      shangjiguige: item1.shangjiguige,
      sourceRemark: mergeCol(item1.sourceRemark, item2.sourceRemark),
      remark: '',
      planTime: item1.planTime,
      waifa: false,
      curStatus: 2,
      typesetNo: null
    }
  }
}

function remarkFormatter(v) {
  if (isNil(v)) return [null, null, '']
  const match = v.match(/(?:\[url\:(.*)?\])(.*)/)

  if (match) return match
  return [null, null, v]
}

async function creatPurchaseNo() {
  const [err, res] = await to(ArrangeAPI.creatPurchaseNo())
  if (!err) {
    modelForm.producePurchaseNo = res.data
  }
}

const { formItems, modelForm, getFormProps } = useFormItem(
  computed(() => {
    return [
      {
        label: '采购单号',
        key: 'producePurchaseNo',
        rules: {
          required: true,
          message: '请输入采购单号',
          trigger: 'blur'
        },
        render(h, { Component }) {
          return (
            <div class="relative w-full flex items-center">
              <Component />
              <ElButton
                text
                class="w-[120px]"
                type="primary"
                onClick={() => creatPurchaseNo()}
              >
                自动生成
              </ElButton>
            </div>
          )
        }
      },
      {
        label: '供应商',
        key: 'purchaseMerchantCode',
        type: 'select',
        options: outgoMerchant.value.map((i) => ({
          label: i.outgoMerchantName,
          value: i.outgoMerchantCode
        })),
        render(h, { modelForm, Component }) {
          return (
            <div class="flex w-full">
              <Component />
              <ElButton
                type="primary"
                text
                class="w-[120px]"
                onClick={() => (appendMerchantDialog.value = true)}
              >
                添加供应商
              </ElButton>
            </div>
          )
        },
        rules: [
          {
            required: true,
            message: '请选择外发工厂',
            trigger: 'change'
          }
        ]
      },
      {
        label: '采购人',
        key: 'purchaseUser',
        value: { userName: userStore.name, userId: userStore.userId },
        rules: {
          required: true,
          message: '请选择采购人',
          trigger: 'blur'
        },
        render(h) {
          return (
            <div class="relative w-full flex items-center">
              <SelectStaff
                v-model={modelForm.purchaseUser.userName}
                onAdd={(val) => {
                  modelForm.purchaseUser = val
                }}
              />
            </div>
          )
        }
      },
      {
        label: '备注',
        key: 'remark',
        props: {
          type: 'textarea',
          rows: 4
        }
      }
    ]
  })
)

async function submit() {
  if(waitPurchase.value.length === 0 && otherPurchase.value.length === 0){
    ElMessage.error('请选择原材料或添加其他采购')
    return
  }
  const mates = [...waitPurchase.value, ...otherPurchase.value]
  mates.forEach((mate) => {
    if (
      !mate.sourceRealCount ||
      !mate.sourceInputEachFee ||
      !mate.planAmount ||
      !mate.planTime
    ) {
      ElMessage.error('每个材料都必须要有数量、单价、预估费用和预估到货时间')
      throw new Error('Validation failed')
    }
  })

  let flag = false
  mates.forEach((i) => {
    if (flag) return
    const target = [
      'sourceName',
      'sourceSpec',
      'sourceRealCount',
      'sourceInputEachFee',
      'planAmount',
      'planTime'
    ].find((j) => !i[j])
    if (target) {
      flag = true
      return ElMessage.error(
        colsContent.find((j) => j.prop === target).label + '不能为空'
      )
    }
  })
  if (flag) return

  const valid = await formRef.value.validate()
  if (!valid) return
  submitLoading.value = true
  const [err, res] = await to(
    ArrangeAPI.saveProducePurchase({
      ...modelForm,
      purchaseUser: modelForm.purchaseUser?.userId,
      orderSubList: mates.map((source) => {
        return {
          expressFee: Math.round(source.expressFee * 100),
          ratePoint: source.ratePoint,
          flowNo: source.normalArrangeNo,
          // flowProductName: source.prodVo.flowProductName,
          arrangeSourceId: source.sourceId,
          sourceName: source.sourceName,
          sourceSpec: source.sourceSpec,
          sourceInputNum: source.sourceRealCount,
          planTime: source.planTime,
          planAmount: Math.round(source.planAmount * 100),
          sourceInputEachFee: Math.round(source.sourceInputEachFee * 100),
          typesetNo: JSON.stringify(source.typesetNo)
        }
      })
    })
  )
  if (!err) {
    useSubmit({ to: 'PurchaseOrderList' })
    ElMessage.success('创建采购成功')
  }
  submitLoading.value = false
}
</script>
