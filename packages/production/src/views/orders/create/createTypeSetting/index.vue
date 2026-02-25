<template>
  <div class="mt-4">
    <div v-if="initLoading" class="px-40">
      <el-skeleton :rows="17"></el-skeleton>
    </div>
    <div v-else>
      <div class="w-10/12 group mx-auto relative">
        <div>
          <h1>大版信息</h1>
          <el-form label-width="120" ref="formRef" v-bind="getFormProps()">
            <div class="grid grid-cols-2 gap-x-10 items-start">
              <form-item prop="typesetNo" />
              <div v-if="typpesettingType === 'json'">
                <el-button text type="primary" @click="generateOrder"
                  >生成大版号</el-button
                >
              </div>
              <form-item prop="materialId" />
              <form-item prop="machineType" />
              <form-item prop="length" />
              <form-item prop="width" />
              <form-item prop="waste" />
              <form-item prop="total" />
              <form-item prop="supply" />
              <form-item prop="remark" />
              <form-item prop="warehouseInfo" />
            </div>
            <div>
              <div>
                <div class="flex justify-between">
                  <h2>包含文件信息</h2>
                </div>
                <div>
                  <el-table
                    ref="designsTableRef"
                    border
                    height="200px"
                    :data="designs"
                  >
                    <designCols />
                  </el-table>
                </div>
              </div>
              <div>
                <div>
                  <div class="flex justify-between">
                    <h2>原大版部件</h2>
                  </div>
                  <div>
                    <el-table
                      ref="widgetsTableRef"
                      :data="oldWidgetList"
                      border
                      height="200px"
                    >
                      <oldWidgetListCols />
                    </el-table>
                  </div>
                </div>
                <div>
                  <div class="flex justify-between">
                    <h2>单版放置数量</h2>
                  </div>
                  <div>
                    <el-table ref="widgetsTableRef" :data="widgets" border>
                      <cols />
                    </el-table>
                  </div>
                  <div class="pt-4 px-2 mt-2 flex justify-end bg-red-100">
                    <form-item prop="count"></form-item>
                    <form-item prop="planCount"></form-item>
                  </div>
                </div>
              </div>
            </div>
          </el-form>
        </div>
      </div>
      <div class="text-center mt-4">
        <el-button
          @click="submit"
          class="w-4/12"
          type="primary"
          :loading="loading"
          >创建</el-button
        >
      </div>
    </div>
  </div>
</template>
<script setup lang="tsx">
import { useCol, useFormItem } from '@qiyin/hooks'
import { useConfig } from '@/hooks'
import { KEY_TYPE_ENUM } from '@qiyin/enum'
import { ElForm, ElTable, ElMessage, ElButton, ElTooltip } from 'element-plus'
import { TypesettingNewAPI, RequestAPI } from '@api/index'
import { computed, ref, watch } from 'vue'
import { useRequest } from 'vue-request'
import to from 'await-to-js'
import type {
  ProduceFlowOrderVo,
  ProduceFlowProductProdVo,
  ProduceArrangeTypesettingNewFile,
  ProduceFlowProductAttrsVo
} from '@api/data-contracts'

type PropTypes = {
  typesettingProps: {
    orders: ProduceFlowOrderVo[]
    widgets: ProduceFlowProductProdVo[]
    typesettingConfig: Record<string, any>
  }
}

const props = withDefaults(defineProps<PropTypes>(), {
  typesettingProps: () => ({
    orders: [],
    widgets: [],
    typesettingConfig: null
  })
})

const selectDesignDialog = ref(false)
const designs = ref<ProduceArrangeTypesettingNewFile[]>([])
const widgets = ref([])
const oldWidgetList = ref([])
const widgetsTableRef = ref<InstanceType<typeof ElTable> | null>(null)
const designsTableRef = ref<InstanceType<typeof ElTable> | null>(null)
const formRef = ref<InstanceType<typeof ElForm> | null>(null)
const initLoading = ref(true)
const isLocal = ref()

const emit = defineEmits(['select-widgets', 'set-typesetting', 'next'])

const { mapping, getConfig } = useConfig(2)
const machineConfig = useConfig(10)
const { run, loading, error } = useRequest(TypesettingNewAPI.saveTypesetting)
const { cols } = useCol([
  {
    type: 'selection'
  },
  {
    label: '名称',
    prop: 'typesettingWidgetName'
  },
  {
    label: '数量',
    prop: 'planCount'
  },
  {
    label: '大单No',
    prop: 'produceFlowNo'
  },
  {
    label: '尺寸',
    prop: 'widgetSizeInfo',
    formatter(r, c, v) {
      // @ts-ignore
      return r.erpAttrsList
        .filter(
          (attr) =>
            ![KEY_TYPE_ENUM.FROM_CRAFT, KEY_TYPE_ENUM.FROM_MK].includes(
              attr.flowProductAttrTypeFrom as KEY_TYPE_ENUM
            )
        )
        .map((attr) => {
          return `${attr.flowProductAttrName}:${getAttrValue(attr)}`
        })
        .join(',')
    }
  },
  {
    prop: 'widgetCountEachTypesetting',
    type: 'edit-input',
    renderHeader(h) {
      return (
        <span>
          每版放置数量<span class="text-red-500">(根据实际数量填写)</span>
        </span>
      )
    },
    onInput() {
      getPlanCount()
    }
  }
])
const { cols: oldWidgetListCols } = useCol([
  {
    label: '名称',
    prop: 'typesettingWidgetName'
  },
  {
    label: '单版数量',
    prop: 'widgetCountEachTypesetting'
  },
  {
    label: '大单No',
    prop: 'flowTypesettingNo'
  },
  {
    label: '尺寸',
    prop: 'widgetSizeInfo'
  }
])
const { cols: designCols } = useCol(
  [
    {
      type: 'selection'
    },
    {
      label: '文件名称',
      prop: 'fileName'
    },
    {
      label: '文件原始路径',
      prop: 'fileSrcPath'
    },
    {
      label: '文件路径',
      prop: 'filePath'
    },
    {
      prop: 'filePdfPath',
      width: 190,
      renderHeader(h) {
        return (
          <span>
            预览<span class="text-red-500">【跳转后三分钟有效】</span>
          </span>
        )
      },
      render(h, { row }) {
        return (
          <el-button
            text
            type="primary"
            onClick={() => setPDFPreview(row.filePdfPath)}
          >
            预览
          </el-button>
        )
      }
    },
    {
      label: '文件内容关键词',
      prop: 'fileContentKeyword'
    },
    {
      label: '文件颜色',
      prop: 'fileColor',
      render(h, { row }) {
        return (
          <div class="flex">
            {row.fileColor.split(',').map((color) => {
              return (
                <ElTooltip content={color} placement="top">
                  <div
                    style={`background-color: ${color}`}
                    class="w-3 h-3 mr-1"
                  ></div>
                </ElTooltip>
              )
            })}
          </div>
        )
      },
      showOverflowTooltip: false
    },
    {
      label: '文件尺寸',
      prop: 'fileSize',
      formatter(r, c, v) {
        return (v / 1024 / 1024).toFixed(2) + 'MB'
      }
    },
    {
      label: '长',
      prop: 'fileLength',
      width: 75
    },
    {
      label: '宽',
      prop: 'fileWidth',
      width: 75
    },
    {
      label: '设计文件',
      prop: 'designInfo'
    },
    {
      label: '文件图片',
      prop: 'thumbBase64',
      type: 'image'
    }
  ],
  {
    showOverflowTooltip: true
  }
)
const { modelForm, formItem, getFormProps, formItems, reset } = useFormItem([
  {
    label: '大版号',
    key: 'typesetNo',
    type: 'string',
    props: {
      placeholder: '留空则系统自动生成',
      readonly: isLocal.value
    }
  },
  {
    label: '原材料',
    key: 'materialId',
    type: 'string',
    props: {
      readonly: isLocal.value
    }
  },
  {
    label: '纸张类型',
    key: 'machineType',
    type: 'select',
    options: {
      ref: machineConfig.configs,
      label: 'globalValue',
      value: 'globalKey'
    },
    props: {
      disabled: isLocal.value
    }
  },
  {
    label: '尺寸[长]',
    key: 'length',
    type: 'string',
    props: {
      readonly: isLocal.value
    }
  },
  {
    label: '尺寸[宽]',
    key: 'width',
    type: 'string',
    props: {
      readonly: isLocal.value
    }
  },
  {
    label: '订单数量',
    key: 'count',
    type: 'string',
    props: {
      readonly: isLocal.value
    }
  },
  {
    label: '预估耗损',
    key: 'waste',
    type: 'string',
    props: {
      readonly: isLocal.value
    }
  },
  {
    label: '大版数量',
    key: 'total',
    type: 'string',
    props: {
      readonly: isLocal.value
    }
  },
  {
    label: '刀版商',
    key: 'supply',
    type: 'string',
    props: {
      readonly: isLocal.value
    }
  },
  {
    label: '备注',
    key: 'remark',
    type: 'string',
    props: {
      type: 'textarea',
      rows: 5,
      readonly: isLocal.value
    }
  },
  {
    label: '刀版仓储信息',
    key: 'warehouseInfo',
    type: 'string',
    props: {
      type: 'textarea',
      rows: 5,
      readonly: isLocal.value
    }
  },
  {
    label: '生产数量',
    key: 'planCount',
    type: 'string',
    props: {
      readonly: isLocal.value
    }
  }
])

watch(
  () => props.typesettingProps.widgets,
  () => {
    widgets.value = getWidgetsWithCKG(props.typesettingProps.widgets)
  }
)

watch(
  () => props.typesettingProps.typesettingConfig,
  async () => {
    initLoading.value = true
    reset()
    designs.value = []
    await getConfig()
    await machineConfig.getConfig()
    let err, res
    if (props.typesettingProps.typesettingConfig.type === '1') {
      ;[err, res] = await to(
        TypesettingNewAPI.getTypesettingDetailsV2({
          code: props.typesettingProps.typesettingConfig.no
        })
      )
      if (err) {
        emit('select-widgets')
        return ElMessage.warning('获取大版信息出错')
      }
    } else if (props.typesettingProps.typesettingConfig.type === '2') {
      ;[err, res] = await to(
        RequestAPI.getTypesetByUuid({
          uuid: props.typesettingProps.typesettingConfig.uuid
        })
      )

      if (err) return ElMessage.warning('获取大版信息出错')
    }

    if (res.data) {
      for (const key in modelForm) {
        modelForm[key] = res.data[key]
      }
      designs.value = res.data.typesettingNewFileList
      isLocal.value = res.data.type === 'local'
      oldWidgetList.value = res.data.typesettingWidgetList
      modelForm.machineType =
        res.data.machineType === 'null'
          ? machineConfig.configs.value[0].globalKey
          : res.data.machineType
    }

    widgets.value = getWidgetsWithCKG(props.typesettingProps.widgets)
    getPlanCount()
    initLoading.value = false
  },
  { immediate: true }
)

async function setPDFPreview(path: string) {
  const [err, res] = await to(RequestAPI.fileRelease({ url: path }))
  if (err) return
  window.open(res.data, '_blank')
}

function getWidgetsWithCKG(widgets: ProduceFlowProductProdVo[]) {
  const ret = [] as Record<string, any>[]
  widgets.forEach((widget) => {
    const widgetSizeInfo = widget.erpAttrsList
      .filter((attr) => attr.flowProductAttrTypeFrom === 'GC-INTEGER')
      .map(
        (attr) =>
          `${attr.flowProductAttrName}：${
            JSON.parse(attr.flowProductSelectedAttrValue)[0]
          }${mapping[attr.flowProductAttrUnit]}`
      )
      .join('; ')
    const tmp = {
      planCount: widget.planCount,
      widgetCountEachTypesetting: 1,
      typesettingWidgetName: widget.flowProductName,
      flowProduceNo: widget.produceFlowNo,
      typesettingWidgetId: widget.flowProductId,
      widgetSizeInfo,
      erpAttrsList: widget.erpAttrsList,
      produceFlowNo: widget.produceFlowNo
    }
    ret.push(tmp)
  })
  return ret
}

async function submit() {
  const valid = await formRef.value?.validate()
  if (!valid) return
  const res = await run({
    ...modelForm,
    typesettingWidgetList: widgets.value,
    typesettingNewFileList: designs.value
  })

  if (!error.value) {
    ElMessage.success(res!.msg)
    emit('set-typesetting', { ...modelForm, designs: designs.value })
    emit('next')
  }
}

async function generateOrder() {
  const [err, res] = await to(TypesettingNewAPI.creatTypesettingNo())
  if (!err) {
    modelForm.typesetNo = res.data
  }
}

function getPlanCount() {
  modelForm.planCount = Math.max(
    ...widgets.value.map((i) =>
      Math.ceil(i.planCount / i.widgetCountEachTypesetting)
    )
  )
}
</script>
