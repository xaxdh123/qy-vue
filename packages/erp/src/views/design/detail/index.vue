<template>
  <div>
    <router-link
      :to="{ name: 'TypeSettings' }"
      class="hover:text-blue-500 transition-colors px-40 "
    >
      <el-icon :size="24" style="margin: auto">
        <Back />
      </el-icon>
      <span class="text-3xl">大版号:{{ modelForm.typesetNo }}</span>
    </router-link>
    <div class="px-40 mt-4">
      <el-form label-width="120" ref="formRef" v-bind="getFormProps()">
        <div class="grid grid-cols-2 gap-x-10">
          <!-- <form-item prop="typesetNo" /> -->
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
        <!-- <div>
          <div>
            <div class="flex justify-between">
              <span>单版放置数量</span>
            </div>
            <div class="mt-4">
              <qy-table
                ref="widgetsTableRef"
                :data="widgets"
                border
              >
                <cols />
              </qy-table>
            </div>
          </div>
          <div class="mt-4">
            <div class="flex justify-between">
              <span>包含文件信息</span>
            </div>
            <div class="mt-4">
              <qy-table
                ref="designsTableRef"
                border
                :data="designs"
              >
                <designCols />
              </qy-table>
            </div>
          </div>
        </div> -->
      </el-form>
      <!-- <div class="text-center mt-4">
        <el-button
          @click="submit"
          class="w-4/12"
          type="primary"
          :loading="loading"
          >创建</el-button
        >
      </div> -->
    </div>
  </div>
</template>
<script setup lang="tsx">
import { useCol, useFormItem } from '@qiyin/hooks'
// import { useConfig } from '@/hooks'
import { ElForm, ElTable, ElMessage, ElButton, ElTooltip } from 'element-plus'
// import { TypesettingNewAPI, RequestAPI } from '@api/index'
import { ref, watch } from 'vue'
import { useRequest } from 'vue-request'
import { useRoute } from 'vue-router'
import to from 'await-to-js'
import type {
  ProduceFlowOrderVo,
  ProduceFlowProductProdVo,
  ProduceFlowOrderDesign,
  ProduceArrangeTypesettingWidget,
  ProduceArrangeTypesettingNewFile
} from '@api/data-contracts'

const route = useRoute()
const selectDesignDialog = ref(false)
const designs = ref<ProduceArrangeTypesettingNewFile[]>([])
const widgets = ref<ProduceArrangeTypesettingWidget[]>([])
const widgetsTableRef = ref<InstanceType<typeof ElTable> | null>(null)
const designsTableRef = ref<InstanceType<typeof ElTable> | null>(null)
const formRef = ref<InstanceType<typeof ElForm> | null>(null)

const emit = defineEmits(['select-widgets', 'set-typesetting', 'next'])

// const { mapping, getConfig } = useConfig(2)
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
    label: '大单No',
    prop: 'flowProduceNo'
  },
  {
    label: '尺寸',
    prop: 'widgetSizeInfo'
  },
  {
    prop: 'widgetCountEachTypesetting',
    renderHeader(h) {
      return (
        <span>
          每版放置数量<span class="text-red-500">(根据实际数量填写)</span>
        </span>
      )
    }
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
      disabled: true
    }
  },
  {
    label: '原材料',
    key: 'materialId',
    type: 'string',
    props: {
      disabled: true
    }
  },
  {
    label: '纸张类型',
    key: 'machineType',
    type: 'string',
    props: {
      disabled: true
    }
  },
  {
    label: '尺寸[长]',
    key: 'length',
    type: 'string',
    props: {
      disabled: true
    }
  },
  {
    label: '尺寸[宽]',
    key: 'width',
    type: 'string',
    props: {
      disabled: true
    }
  },
  {
    label: '订单数量',
    key: 'count',
    type: 'string',
    props: {
      disabled: true
    }
  },
  {
    label: '预估耗损',
    key: 'waste',
    type: 'string',
    props: {
      disabled: true
    }
  },
  {
    label: '生产数量',
    key: 'total',
    type: 'string',
    props: {
      disabled: true
    }
  },
  {
    label: '刀版商',
    key: 'supply',
    type: 'string',
    props: {
      disabled: true
    }
  },
  // {
  //   label: '创建时间',
  //   key: 'supply',
  //   type: 'string',
  //   props: {
  //     disabled: true
  //   }
  // },
  {
    label: '备注',
    key: 'remark',
    type: 'string',
    props: {
      type: 'textarea',
      rows: 5,
      disabled: true
    }
  },
  {
    label: '刀版仓储信息',
    key: 'warehouseInfo',
    type: 'string',
    props: {
      type: 'textarea',
      rows: 5,
      disabled: true
    }
  }
])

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

async function init() {
  const [err, res] = await to(
    TypesettingNewAPI.getTypesettingDetailsV2({
      code: route.query.typesetNo
    })
  )
  if (err || !res.data) return

  for (const key in modelForm) {
    modelForm[key] = res.data[key]
  }
  designs.value = res.data.typesettingNewFileList
  widgets.value = res.data.typesettingWidgetList
}

// init()

// async function submit() {
//   const valid = await formRef.value?.validate()
//   if (!valid) return
//   const res = await run({
//     ...modelForm,
//     typesettingWidgetList: widgets.value
//   })

//   if (!error.value) {
//     ElMessage.success(res!.msg)
//     emit('set-typesetting', { ...modelForm, designs: designs.value })
//     emit('next')
//   }
// }

// function deleteWidgets() {
//   const selection = widgetsTableRef.value?.getSelectionRows()
//   for (const i of selection) {
//     widgetsTableRef.value?.toggleRowSelection(i, false)
//     const index = widgets.value.findIndex(
//       (widget) => widget.typesettingWidgetId === i.typesettingWidgetId
//     )
//     widgets.value.splice(index, 1)
//   }
// }
</script>
