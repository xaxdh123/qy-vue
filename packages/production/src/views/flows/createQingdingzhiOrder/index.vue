<template>
  <el-skeleton :rows="15" v-if="loading" />
  <div v-else-if="!loadErr">
    <el-alert type="error" v-if="createError.typeset">
      {{ createError.typeset }}
    </el-alert>
    <div class="flex mt-2">
      <Form class="w-4/12" :material ref="formRef" @set-size="setSize" />
      <WidgetTable class="w-8/12 ml-4" :widgets />
    </div>
    <el-divider />
    <el-alert type="error" v-if="createError.arrange">
      {{ createError.arrange }}
    </el-alert>
    <div class="flex mt-2">
      <div class="w-4/12">
        <ArrangeForm
          ref="arrangeFormRef"
          :order-view
          :widgets
          @set-data="(form) => (arrangeFormData = form)"
        />
      </div>
      <div class="w-8/12 ml-4">
        <Tasks
          ref="taskOrderRef"
          :widgets
          :order-view
          :source-need-count="arrangeFormData.normalArrangePlanOutputCount"
          :machine-type="arrangeFormData.machineType"
          :process-type="arrangeFormData.type"
          @set-waste="handleSetWaste"
        />
        <MaterialTable :materials />
      </div>
    </div>
  </div>
  <div v-else>
    <el-result icon="error" title="错误" :sub-title="loadErr"> </el-result>
  </div>
</template>
<script setup lang="jsx">
import {
  ArrangeAPI,
  MainAPI,
  ProduceAPI,
  TypesettingNewAPI
} from '@/api/__generated__'
import to from 'await-to-js'
import WidgetTable from './table'
import Form from './form'
import ArrangeForm from './arrangeForm'
import Tasks from './tasks'
import { useBottomBar } from '@qiyin/hooks'
import { ElButton, ElMessage, ElMessageBox } from 'element-plus'
import { KEY_TYPE_ENUM } from '@qiyin/enum'
import { YYYYMMDD } from '@qiyin/utils'
import useFileStore from '@/store/modules/file'
import { sum, uniq, uniqBy } from 'lodash-es'
import { useConfig } from '@/hooks'
import { parseRemarkText } from '@qiyin/components/remarkImage'
import MaterialTable from './materials'

const fileStore = useFileStore()
const route = useRoute()
const widgets = ref([])
const material = ref()
const materials = ref([])
const formRef = ref()
const taskOrderRef = ref()
const orderView = ref()
const arrangeFormRef = ref({})
const arrangeFormData = ref({})
const loading = ref(false)
const submitLoading = ref(false)
const createError = ref({})
const loadErr = ref()

const { mapping, getConfig } = useConfig(2, false)
useBottomBar(
  (h) => {
    return (
      <ElButton
        type="primary"
        loading={submitLoading.value}
        onClick={() => {
          handleSubmit()
        }}
      >
        提交
      </ElButton>
    )
  },
  {
    id: 'createQingdingzhiOrder'
  }
)
let oldSize
async function validateSubmission(widgets, file, form, rectcos) {
  const valid = await to(formRef.value.validate())
  if (valid[0]) {
    throw new Error('表单验证失败')
  }

  if (!widgets.length) {
    throw new Error('请选择部件')
  }

  if (!rectcos) {
    if (!file) {
      throw new Error('请上传文件')
    }

    if (oldSize && oldSize === file.size) {
      await ElMessageBox.confirm('检测到文件大小相同，是否继续提交？', '提醒', {
        confirmButtonText: '继续',
        cancelButtonText: '取消',
        type: 'warning'
      })
    }
    oldSize = file.size
  }
}

function handleSetWaste(crafts) {
  const wastes = crafts.map((i) => +i.orderExtra.taskOrderPlanWaste)
  arrangeFormData.value.waste = sum(wastes)

  arrangeFormData.value.normalArrangePlanInputCount =
    crafts?.[0]?.orderExtra?.taskOrderPlanInputCount ??
    arrangeFormData.value.normalArrangePlanOutputCount

  materials.value.forEach((material) => {
    const targetCraft = crafts.find((i) =>
      i.craftInfo?.flowProductId?.includes(material.widgetId)
    )
    material.sourceNeedCount = targetCraft
      ? targetCraft.orderExtra.taskOrderPlanInputCount
      : arrangeFormData.value.normalArrangePlanInputCount
  })
}

async function init() {
  let err, res
  loading.value = true
  const { orders } = route.query
  ;[err, res] = await to(MainAPI.getProductAttrByFlow(orders.split(',')))
  if (!err) {
    widgets.value = res.data
      .filter((i) => {
        return i.erpAttrsList.some(
          (j) => j.flowProductAttrTypeFrom === KEY_TYPE_ENUM.FROM_MK
        )
      })
      .map((i) => ({
        ...i,
        widgetCountEachTypesetting: 1,
        total: 0
      }))

    material.value = uniqBy(
      widgets.value
        .map((widget) => {
          return widget?.erpAttrsList
            .filter(
              (attr) => attr.flowProductAttrTypeFrom === KEY_TYPE_ENUM.FROM_MK
            )
            .map((erpAttr) => JSON.parse(erpAttr.flowProductSelectedAttrValue))
        })
        .flat(2),
      (mate) => {
        return mate.origin_material_sku_code
      }
    )
    if (material.value.length > 1) {
      loadErr.value = '原材料只能有一个'
      loading.value = false
      return
    }
  }
  ;[err, res] = await to(
    ProduceAPI.orderNormalView({
      code: null,
      codes: widgets.value.map((i) => i.flowProductId)
    })
  )
  if (!err) {
    orderView.value = res.data
    materials.value =
      res.data?.arrangeOrderSourceList
        .sort((a, b) => a.isHalfProduct - b.isHalfProduct)
        .map((material, index) => {
          const { imageUrl, text } = parseRemarkText(material.sourceRemark)
          return {
            normalArrangeNo: '',
            widgetId: material.widgetId,
            belongFlowNo: material.belongFlowNo,
            sourceName: material.sourceName,
            sourceCode: material.sourceCode,
            sourceLength: material.sourceLength,
            sourceWidth: material.sourceWidth,
            isHalfProduct: material.isHalfProduct,
            sourceRepoInfo: '',
            repoInfo: {
              huowei: '',
              dizhi: '',
              gongyingshang: ''
            },
            sourceCount: 0,
            sourceNeedCount: arrangeFormData.value.normalArrangePlanInputCount,
            curStatus: 0,
            sourceRemark: text,
            image: imageUrl
          }
        }) ?? []
  }
  loading.value = false
}
init()

async function handleSubmit() {
  const formState = formRef.value.getState()
  const { modelForm: form, files, rectcos } = formState
  const file = files

  const formValid = await arrangeFormRef.value.validate()
  const valid = await taskOrderRef.value.validate()
  const typesetFormValid = await to(
    validateSubmission(widgets.value, file, form, rectcos)
  )
  if (!formValid) return
  if (!valid) {
    createError.value.arrange = '每个任务都必须选择工序'
    return
  }
  if (typesetFormValid[0]) {
    createError.value.typeset = typesetFormValid[0].message
    return
  }
  createError.value = {}
  let err, res, typeset
  submitLoading.value = true
  ;[err, typeset] = await to(createTypeset())
  if (!err) {
    ;[err, res] = await to(createTaskOrder(typeset))
    if (err) {
      createError.value.arrange = `创建排单失败: ${err.message}`
    }
  } else {
    createError.value.typeset = `创建大版失败: ${err.message}`
  }
  ElMessage.success('提交成功')
  submitLoading.value = false
}
async function createTypeset() {
  const formState = formRef.value.getState()
  const { modelForm: form, files, rectcos } = formState
  let err, res
  const file = files

  ;[err, res] = await to(
    TypesettingNewAPI.saveTypesettingBatch([
      {
        ...form,
        timg: form.timg
          ? form.timg.replace(/.*url:/, '').replace(/\]$/, '')
          : null,
        typesettingNewFileList: [],
        typesettingWidgetList: formatWidgetList(widgets.value)
      }
    ])
  )

  if (err) throw err

  // 处理文件上传
  if (!rectcos) {
    handleFileUpload(file, form)
  } else {
    await TypesettingNewAPI.saveTypesettingFile({
      typesetNo: form.typesetNo,
      typesettingNewFileList: [
        {
          fileSrcPath: 'rect.png',
          fileName: 'rect.png',
          fileSize: 1500,
          filePath: 'ap-nanjing/typeset-1324665643'
        }
      ]
    })
  }

  return form
}

async function handleFileUpload(file, form) {
  function formatValue(val, d = '-') {
    return val ? `${d}${val}` : ''
  }

  function getTypesetName() {
    const name = `${formatValue(form.typesetNo, '')}${formatValue(form.materialId)}${formatValue(form.length)}${formatValue(form.width, 'x')}${
      formatValue(uniq(widgets.value.map((i) => i.flowProductName))) + '合拼'
    }${formatValue(form.remark)}`

    return name
  }

  const fileKey = `${YYYYMMDD()}/${form.materialId}/${getTypesetName()}.${
    file.name.includes('.') ? file.name.split('.').slice(-1)[0] : ''
  }`

  await fileStore.uploadTypesettingFiles(
    file,
    `[${form.typesetNo}]${file.name}`,
    fileKey,
    async (params) => {
      const fileBody = {
        typesetNo: form.typesetNo,
        typesettingNewFileList: [
          {
            fileSrcPath: fileKey,
            fileName: getTypesetName(),
            fileSize: file.size,
            filePath: params.Region + '/' + params.Bucket
          }
        ]
      }
      const [err] = await to(TypesettingNewAPI.saveTypesettingFile(fileBody))
      if (!err) {
        return
      } else {
        throw err
      }
    }
  )
}

function setSize(size) {
  materials.value.forEach((material) => {
    material.sourceLength = size.length
    material.sourceWidth = size.width
  })
}

function formatWidgetList(widgets) {
  return widgets.map((widget) => {
    const widgetSizeInfo = widget.erpAttrsList
      .filter((attr) =>
        ['BA-C', 'BA-K', 'BA-G'].includes(attr.flowProductAttrCode)
      )
      .map(
        (attr) =>
          `${attr.flowProductAttrName}：${
            JSON.parse(attr.flowProductSelectedAttrValue)[0]
          }${mapping[attr.flowProductAttrUnit]}`
      )
      .join('; ')

    return {
      flowProduceNo: widget.flowProduceNo,
      typesettingWidgetId: widget.flowProductId,
      widgetCountEachTypesetting: widget.widgetCountEachTypesetting,
      widgetSizeInfo,
      typesettingWidgetName: widget.flowProductName
    }
  })
}

async function createTaskOrder(typeset) {
  const { typesetNo, remark } = typeset
  const { tasks, typeValue, CTP } = taskOrderRef.value.getState()
  const { modelForm: form } = arrangeFormRef.value.getState()

  const CTPTaskIndex = tasks.findIndex((i) => i.index === CTP?.index)

  const body = {
    typesettingNo: typesetNo,
    normalArrangeNo: form.orderNo,
    normalArrangeName: form.orderName,
    normalMachineType: form.machineType,
    normalArrangePlanInputCount: form.normalArrangePlanInputCount,
    normalArrangePlanOutputCount: form.normalArrangePlanOutputCount,
    normalArrangeRemark: form.remark,
    normalArrangeType: form.type,
    widgetIdList: widgets.value.map((widget) => widget.flowProductId),
    taskOrderList: tasks.map((task, index) => {
      return {
        processType: form.type,
        taskOrderNo: `${form.orderNo}-${index + 1}`,
        processCode: task.processInfo?.craftProcessCode,
        processName: task.processInfo?.craftProcessName,
        machineCode: task.machineInfo?.workshopMachineNo,
        machineName: task.machineInfo?.workshopMachineName,
        workshopCode: task.workshopInfo?.factoryWorkshopCode,
        workshopName: task.workshopInfo?.factoryWorkshopName,
        orderExtra: {
          ...task.orderExtra,
          sortNo: index,
          taskOutgoNo: task.merchantOrderInfo?.outgoOrderNo ?? ''
        },

        orderCraftAttrList:
          task.orderCraftAttrList?.map((craft) => ({
            taskOrderNo: form.orderNo,
            taskFlowProductId: craft.taskFlowProductId,
            taskFlowCraftId: craft.taskFlowCraftId
          })) ?? []
      }
    }),
    sourceList: materials.value.map((i) => ({
      ...i,
      sourceType: form.type,
      taskOrderNo: i.arrangeNo,
      sourceRemark:
        (remark ?? '') +
        ' ' +
        (i.image ? `[url:${i.image}]${i.sourceRemark}` : i.sourceRemark)
    })),
    taskNoWithCTP:
      CTPTaskIndex > -1 ? form.orderNo + '-' + (CTPTaskIndex + 1) : null
  }

  const [err, res] = await to(ArrangeAPI.saveOrderNormal(body))
  if (err) {
    throw err
  }
  return
}
</script>
