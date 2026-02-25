<template>
  <div>
    <h1 class="ml-16 text-4xl m-4">大版信息</h1>
    <div>
      <el-form label-width="120" ref="formRef" v-bind="getFormProps()">
        <div class="grid grid-cols-2 gap-x-10">
          <form-item prop="typesetNo" />
          <div class="">
            <el-button text type="primary" @click="generateOrder"
              >生成大版号</el-button
            >
          </div>
          <form-item prop="materialId" />
          <form-item prop="machineType" />
          <form-item prop="length" />
          <form-item prop="width" />
          <form-item prop="count" />
          <form-item prop="waste" />
          <form-item prop="total" />
          <form-item prop="supply" />
          <form-item prop="remark" />
          <form-item prop="warehouseInfo" />
        </div>
        <div>
          <div>
            <div class="flex justify-between">
              <span>单版放置数量</span>
              <div>
                <el-button type="primary" @click="emit('select-widgets')"
                  >选择大单部件</el-button
                >
                <el-button type="danger" @click="deleteWidgets"
                  >批量删除</el-button
                >
              </div>
            </div>
            <div class="mt-4">
              <el-table ref="widgetsTableRef" :data="widgets" border>
                <cols />
              </el-table>
            </div>
          </div>
          <div class="mt-4">
            <div class="flex justify-between">
              <span>包含文件信息</span>
              <!-- <div>
                <el-button type="primary" @click="selectDesignDialog = true"
                  >选择设计图</el-button
                >
                <el-button type="danger" @click="deleteDesigns"
                  >批量删除</el-button
                >
              </div> -->
            </div>
            <div class="mt-4">
              <el-table ref="designsTableRef" border :data="designs">
                <designCols />
              </el-table>
            </div>
          </div>
        </div>
      </el-form>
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
    <select-design
      :open="selectDesignDialog"
      :flow-produce-no="props.orders.map((order) => order.flowProduceNo)"
      @add="handleSelectDesign"
      @close="selectDesignDialog = false"
    />
  </div>
</template>
<script setup lang="tsx">
import { useCol, useFormItem } from '@qiyin/hooks'
import { useConfig } from '@/hooks'
import {
  ElUpload,
  ElIcon,
  ElForm,
  ElTable,
  ElMessage,
  ElButton
} from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import { QiyinAPI } from '@/api/system'
import { TypesettingNewAPI, RequestAPI } from '@api/index'
import { ref, computed, watch } from 'vue'
import SelectDesign from '@/components/qiyin/selectDesign/index.vue'
import { CODE_ENUM, KEY_TYPE_ENUM } from '@qiyin/enum'

import { useRequest } from 'vue-request'
import to from 'await-to-js'
import type { ElementType } from '@qiyin/types'
import type {
  ProduceFlowOrderVo,
  ProduceFlowProductProdVo,
  ProduceFlowOrderDesign,
  ProduceArrangeTypesettingWidget
} from '@api/data-contracts'

type PropTypes = {
  orders: ProduceFlowOrderVo[]
  widgets: ProduceFlowProductProdVo[]
  typesettingConfig: Record<string, any>
}

const props = withDefaults(defineProps<PropTypes>(), {
  orders: () => [],
  widgets: () => [],
  typesettingConfig: () => ({})
})
const { mapping, getConfig } = useConfig(2)
await getConfig()
const selectDesignDialog = ref(false)
const designs = ref<ProduceFlowOrderDesign[]>([])
const widgets = ref<ProduceArrangeTypesettingWidget[]>(
  getWidgetsWithCKG(props.widgets)
)
const widgetsTableRef = ref<InstanceType<typeof ElTable> | null>(null)
const designsTableRef = ref<InstanceType<typeof ElTable> | null>(null)
const formRef = ref<InstanceType<typeof ElForm> | null>(null)

const emit = defineEmits(['select-widgets'])



const { run, loading, error } = useRequest(TypesettingNewAPI.saveTypesetting)
const { cols } = useCol([
  {
    label: 'id',
    prop: 'typesettingWidgetId'
  },
  {
    label: '大单No',
    prop: 'flowTypesettingNo'
  },
  {
    label: '名称',
    prop: 'typesettingWidgetName'
  },
  {
    label: '尺寸',
    prop: 'widgetSizeInfo'
  },
  {
    label: '单版数量',
    prop: 'widgetCountEachTypesetting'
  }
])
const { cols: designCols } = useCol(
  [
    {
      type: 'selection'
    },
    {
      label: '设计单号',
      prop: 'produceDesignId'
    },
    {
      label: '所属大单',
      prop: 'flowProduceNo'
    },
    {
      label: '设计师',
      prop: 'designerName'
    },
    {
      label: '缩略图',
      prop: 'designImage',
      type: 'image'
    },
    {
      label: '路径',
      prop: 'designFsPath'
    },
    {
      label: '店铺',
      prop: 'shop'
    },
    {
      label: '款数',
      prop: 'kuanshu'
    },
    {
      label: '系统单号',
      prop: 'systemOrder'
    }
  ],
  {
    showOverflowTooltip: true
  }
)
const { modelForm, formItem, getFormProps, formItems } = useFormItem([
  {
    label: '大版号',
    key: 'typesetNo',
    type: 'string',
    props: {
      placeholder: '留空则系统自动生成'
    }
  },
  {
    label: '原材料',
    key: 'materialId',
    type: 'string'
  },
  {
    label: '纸张类型',
    key: 'machineType',
    type: 'string'
  },
  {
    label: '尺寸[长]',
    key: 'length',
    type: 'string'
  },
  {
    label: '尺寸[宽]',
    key: 'width',
    type: 'string'
  },
  {
    label: '订单数量',
    key: 'count',
    type: 'string'
  },
  {
    label: '预估耗损',
    key: 'waste',
    type: 'string'
  },
  {
    label: '生产数量',
    key: 'total',
    type: 'string'
  },
  {
    label: '刀版商',
    key: 'supply',
    type: 'string'
  },
  {
    label: '备注',
    key: 'remark',
    type: 'string',
    props: {
      type: 'textarea',
      rows: 5
    }
  },
  {
    label: '刀版仓储信息',
    key: 'warehouseInfo',
    type: 'string',
    props: {
      type: 'textarea',
      rows: 5
    }
  }
])

watch(
  () => props.widgets,
  () => {
    widgets.value = getWidgetsWithCKG(props.widgets)
  }
)

watch(
  () => props.typesettingConfig,
  async () => {
    const { typesettingConfig } = props
    if (typesettingConfig.type === 'string') {
      if (typesettingConfig.no) {
        const [err, res] = await to(
          TypesettingNewAPI.getTypesettingDetailsV2({
            code: typesettingConfig.no
          })
        )

        for (const key in modelForm) {
          modelForm[key] = res.data[key]
        }
      }
    } else {
      const [err, res] = await to(
        RequestAPI.getTypesetByUuid({
          uuid: typesettingConfig.uuid
        })
      )

      if (err || !res.data) return ElMessage.warning('获取大版信息出错')

      for (const key in modelForm) {
        modelForm[key] = res.data[key]
      }
    }
  }
)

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
      widgetCountEachTypesetting: 1,
      typesettingWidgetName: widget.flowProductName,
      flowProduceNo: widget.flowProduceNo,
      typesettingWidgetId: widget.flowProductId,
      widgetSizeInfo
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
    typesettingNewFileList: []
  })

  if (!error.value) {
    ElMessage.success(res!.msg)
  }
}

async function generateOrder() {
  const [err, res] = await to(TypesettingNewAPI.creatTypesettingNo())
  if (!err) {
    modelForm.typesetNo = res.data
  }
}

function handleSelectDesign(value: ProduceFlowOrderDesign[]) {
  selectDesignDialog.value = false
  designs.value = value
}

function deleteWidgets() {
  const selection = widgetsTableRef.value?.getSelectionRows()
  for (const i of selection) {
    widgetsTableRef.value?.toggleRowSelection(i, false)
    const index = widgets.value.findIndex(
      (widget) => widget.typesettingWidgetId === i.typesettingWidgetId
    )
    widgets.value.splice(index, 1)
  }
}

function deleteDesigns() {
  const selection = designsTableRef.value?.getSelectionRows()
  for (const i of selection) {
    designsTableRef.value?.toggleRowSelection(i, false)
    const index = designs.value.findIndex(
      (design) => design.produceDesignId === i.produceDesignId
    )
    designs.value.splice(index, 1)
  }
}
</script>
