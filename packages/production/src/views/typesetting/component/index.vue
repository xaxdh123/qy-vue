<template>
  <div class="px-20 md:px-0">
    <div class="mt-4">
      <el-form label-width="100" ref="formRef" v-bind="getFormProps()">
        <div class="grid grid-cols-2 sm:grid-cols-1 items-start gap-x-10">
          <!-- <form-item prop="typesetNo" /> -->
          <form-item prop="typesetId" />
          <form-item prop="materialId" />
          <form-item prop="craft" />
          <form-item prop="machineType" />
          <form-item prop="length" />
          <form-item prop="width" />
          <form-item prop="count" />
          <form-item prop="waste" />
          <form-item prop="total" />
          <form-item prop="supply" />
          <form-item prop="remark" />
          <form-item prop="warehouseInfo" />
          <form-item prop="timg" />
        </div>
        <div>
          <div>
            <div class="flex justify-between">
              <span>单版放置数量</span>
              <div v-if="props.type === 'edit'">
                <el-button type="primary" @click="handleAddWidgets"
                  >新增</el-button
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
            </div>
            <div class="mt-4">
              <el-table ref="designsTableRef" border :data="designs">
                <designCols />
              </el-table>
            </div>
          </div>
        </div>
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
<script setup lang="jsx">
import {
  useBottomBar,
  useCol,
  useCreateInstance,
  useFormItem,
  useReload
} from '@qiyin/hooks'
import { useConfig } from '@/hooks'
import { ElForm, ElTable, ElMessage, ElButton, ElTooltip } from 'element-plus'
import { TypesettingNewAPI, RequestAPI } from '@api/index'
import { ref, watch } from 'vue'
import { useRequest } from 'vue-request'
import { useRoute } from 'vue-router'
import to from 'await-to-js'
import useFileStore from '@/store/modules/file'
import MaterialRemark, { parseRemarkText } from '@qiyin/components/remarkImage'
import SelectWidget from '@/views/index/selectOrder'

const props = defineProps({
  type: {
    type: String,
    default: 'detail'
  }
})
const loading = ref(false)
const route = useRoute()
const selectDesignDialog = ref(false)
const designs = ref([])
const widgets = ref([])
const widgetsTableRef = ref(null)
const designsTableRef = ref(null)
const formRef = ref(null)

const createInstance = useCreateInstance()

useBottomBar(
  () => {
    return props.type === 'edit' ? (
      <div>
        <ElButton
          loading={loading.value}
          type="primary"
          onClick={() => submit()}
        >
          保存
        </ElButton>
      </div>
    ) : null
  },
  { id: 'TypesettingAppend' }
)

const emit = defineEmits(['select-widgets', 'set-typesetting', 'next'])

const { mapping, configs, getConfig } = useConfig(10)
const fileStore = useFileStore()
const { cols } = useCol([
  {
    label: 'id',
    prop: 'typesettingWidgetId'
  },
  {
    label: '名称',
    prop: 'typesettingWidgetName',
    type: props.type === 'edit' ? 'edit-input' : null
  },
  {
    label: '大单No',
    prop: 'flowProduceNo',
    type: props.type === 'edit' ? 'edit-input' : null
  },
  {
    label: '尺寸',
    prop: 'widgetSizeInfo',
    type: props.type === 'edit' ? 'edit-input' : null
  },
  {
    prop: 'widgetCountEachTypesetting',
    type: props.type === 'edit' ? 'edit-input' : null,
    renderHeader(h) {
      return (
        <span>
          每版放置数量<span class="text-red-500">(根据实际数量填写)</span>
        </span>
      )
    }
  },
  {
    label: '操作',
    type: 'menu-horizontal',
    width: 75,
    menus: [
      {
        label: '删除',
        type: 'danger',
        function({ row }) {
          widgets.value = widgets.value.filter((i) => i !== row)
        }
      }
    ]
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
      label: '文件内容关键词',
      prop: 'fileContentKeyword'
    },
    {
      label: '文件颜色',
      prop: 'fileColor',
      render(h, { row }) {
        return (
          <div class="flex">
            {row.fileColor
              ? row.fileColor.split(',').map((color) => {
                  return (
                    <ElTooltip content={color} placement="top">
                      <div
                        style={`background-color: ${color}`}
                        class="w-3 h-3 mr-1"
                      ></div>
                    </ElTooltip>
                  )
                })
              : '-'}
          </div>
        )
      },
      showOverflowTooltip: false
    },
    {
      label: '文件大小',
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
    },
    {
      type: 'menu-horizontal',
      prop: 'filePdfPath',
      renderHeader(h) {
        return <span>下载</span>
      },
      menus: [
        {
          label: '下载',
          function: async ({ row }, { setLoading }) => {
            setLoading(true)
            const [Region, Bucket] = row.filePath.split('/')
            const [err, url] = await to(
              fileStore.readFile({
                Region,
                Bucket,
                Key: row.fileSrcPath
              })
            )
            if (!err) {
              window.open(url)
            }
            setLoading(false)
          }
        }
      ]
    }
  ],
  {
    showOverflowTooltip: true
  }
)
const { modelForm, formItem, getFormProps, formItems, reset } = useFormItem(
  computed(() => {
    return [
      {
        label: 'id',
        key: 'typesetId',
        props: {
          disabled: true
        },
        type: 'string'
      },
      {
        label: '工艺',
        key: 'craft',
        type: 'select',
        props: {
          multiple: true,
          disabled: props.type === 'detail'
        },
        options: [
          '印刷',
          '烫金',
          '凹凸',
          '刀',
          '菲林',
          '压纹',
          '电雕',
          '其他'
        ].map((i) => {
          return {
            label: i + '版',
            value: i + '版'
          }
        }),
        rules: {
          required: true,
          message: '请选择工艺',
          trigger: 'change'
        }
      },
      {
        label: '纸张类型',
        key: 'machineType',
        type: 'select',
        props: {
          disabled: props.type === 'detail'
        },
        options: computed(() => {
          return configs.value.map((i) => {
            return {
              label: i.globalValue,
              value: i.globalKey
            }
          })
        })
      },
      {
        label: '大版号',
        key: 'typesetNo',
        type: 'string',
        props: {
          placeholder: '留空则系统自动生成',
          disabled: props.type === 'detail'
        }
      },
      {
        label: '原材料',
        key: 'materialId',
        type: 'string',
        props: {
          disabled: props.type === 'detail'
        }
      },
      {
        label: '尺寸[长]',
        key: 'length',
        type: 'string',
        props: {
          disabled: props.type === 'detail'
        }
      },
      {
        label: '尺寸[宽]',
        key: 'width',
        type: 'string',
        props: {
          disabled: props.type === 'detail'
        }
      },
      {
        label: '订单数量',
        key: 'count',
        type: 'string',
        props: {
          disabled: props.type === 'detail'
        }
      },
      {
        label: '预估耗损',
        key: 'waste',
        type: 'string',
        props: {
          disabled: props.type === 'detail'
        }
      },
      {
        label: '生产数量',
        key: 'total',
        type: 'string',
        props: {
          disabled: props.type === 'detail'
        }
      },
      {
        label: '刀版商',
        key: 'supply',
        type: 'string',
        props: {
          disabled: props.type === 'detail'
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
          disabled: props.type === 'detail'
        }
      },
      {
        label: '刀版仓储信息',
        key: 'warehouseInfo',
        type: 'string',
        props: {
          type: 'textarea',
          rows: 5,
          disabled: props.type === 'detail'
        }
      },
      {
        label: '图片',
        key: 'timg',
        render(h, { modelForm }) {
          return (
            <div>
              {props.type === 'edit' && (
                <div class="flex">
                  <MaterialRemark
                    class="ml-2"
                    rows={1}
                    size="small"
                    onChange={(data) =>
                      (modelForm.timg = parseRemarkText(data).imageUrl)
                    }
                    defaultImage={modelForm.timg}
                  />
                </div>
              )}
              {props.type === 'edit' ? null : modelForm.timg ? (
                <div>
                  <el-image
                    class="w-64 h-64 object-contain cursor-pointer"
                    src={modelForm.timg}
                    preview-src-list={[modelForm.timg]}
                    fit="contain"
                    preview-teleported
                  />
                </div>
              ) : (
                <span>暂无图片</span>
              )}
            </div>
          )
        }
      }
    ]
  })
)

async function setPDFPreview(path) {
  const [err, res] = await to(RequestAPI.fileRelease({ url: path }))
  if (err) return
  window.open(res.data, '_blank')
}

function getWidgetsWithCKG(widgets) {
  const ret = []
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

function handleAddWidgets() {
  const { destroy } = createInstance(
    <SelectWidget
      onAdd={(rows) => {
        console.log(rows)
        widgets.value.push(
          ...rows.map((row) => ({
            flowProduceNo: row.productMain.produceFlowNo,
            flowTypesettingNo: modelForm.typesetNo,
            typesettingWidgetId: row.productMain.flowProductId,
            typesettingWidgetName: row.productMain.flowProductName,
            widgetCountEachTypesetting: 1,
            widgetSizeInfo: ''
          }))
        )
        destroy()
      }}
    />
  )
}

async function init() {
  getConfig()
  const [err, res] = await to(
    TypesettingNewAPI.getTypesettingDetailsV2({
      code: route.query.typesetNo
    })
  )
  if (err || !res.data) return

  for (const key in modelForm) {
    modelForm[key] = res.data[key]
  }
  modelForm.craft = res.data.craft?.split(',') ?? []
  designs.value = res.data.typesettingNewFileList
  widgets.value = res.data.typesettingWidgetList
}

init()

async function submit() {
  const valid = await formRef.value?.validate()
  if (!valid) return
  loading.value = true
  const [err, res] = await to(
    TypesettingNewAPI.updateTypesetting({
      ...modelForm,
      craft: modelForm.craft.join(','),
      typesettingWidgetList: widgets.value
    })
  )

  if (!err) {
    ElMessage.success(res.msg)
  }
  loading.value = false
}

useReload('typesetNo', init)
</script>
