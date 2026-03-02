<template>
  <qy-dialog
    :model-value="true"
    @confirm="() => handleConfirm()"
    @cancel="emit('close')"
    title="完成大单"
    :confirmProps="{
      title: '确认完成',
      loading: loading
    }"
    width="90vw"
  >
    <el-table :data="props.data" border>
      <completeCols />
    </el-table>
    <div class="mt-4">
      <el-skeleton v-if="loadingAttr" :rows="5"></el-skeleton>
      <el-table v-else :data="widgets" border class="mt-4">
        <widgetCols />
      </el-table>
    </div>
  </qy-dialog>
</template>
<script setup lang="jsx">
import { MainAPI, ProduceAPI, TypesettingNewAPI } from '@/api/__generated__'
import { useCol, useCreateInstance, useFormItem } from '@qiyin/hooks'
import to from 'await-to-js'
import { ElForm, ElMessage, ElTable } from 'element-plus'
import UploadImage from '@qiyin/components/imageUpload/index.vue'
import qyDialog from '@qiyin/components/qyDialog'
import { groupBy, uniqBy } from 'lodash-es'
import { KEY_TYPE_ENUM } from '@qiyin/components/productPreview'
import { copy } from '@qiyin/utils'
import usePopperMessage from '@qiyin/hooks/usePopperMessage'

const props = defineProps(['data'])

const createInstance = useCreateInstance()
const emit = defineEmits(['close', 'done'])
const loading = ref(false)
const loadingAttr = ref(false)
const widgets = ref([])
const msg = usePopperMessage()
const { cols: completeCols } = useCol(
  [
    {
      label: '三方订单号',
      prop: 'systemOrderNo',
      width: 200,
      copy: true
    },
    {
      label: '大单号',
      prop: 'flowProduceNo',
      width: 150,
      showOverflowTooltip: true,
      copy: true
    },
    {
      label: '文件名',
      prop: 'designList',
      width: 400,
      showOverflowTooltip: true,
      copy: true,
      render(h, { row }) {
        return (
          <div>
            {uniqBy(row.designList, (j) => j.designFsPath)
              .map((i) => {
                const split = i.designFsPath.split('\\')
                return split[split.length - 1].split('.').slice(0, -1)
              })
              .join(',')}
          </div>
        )
      }
    },
    {
      label: '设计图',
      width: 80,
      type: 'image',
      image: {
        formatter(data) {
          return data.map((i) => i.designImage)
        },
        size: 64,
        compressor: {
          w: 64,
          h: 64
        }
      },
      prop: 'designList'
    },
    {
      label: '货品名称[详情]',
      prop: 'productMain.flowProductName',
      render(h, { row }) {
        return (
          <ElButton
            link
            type="primary"
            onClick={() => handleProductDetail(row)}
          >
            {row.productMain.flowProductName}
          </ElButton>
        )
      }
    },
    {
      label: '大版号(点击复制)',
      prop: 'orderExtra.typesettingNo',
      type: 'edit-input',
      width: 260,
      render(h, { row }) {
        return (
          <div>
            {row.orderExtra.typesettingNo
              ?.split(',')
              .filter(Boolean)
              .map((typesetNo) => {
                return (
                  <ElTag
                    title="点击复制"
                    closable
                    onClose={() => {
                      row.orderExtra.typesettingNo =
                        row.orderExtra.typesettingNo
                          .split(',')
                          .filter((i) => i !== typesetNo)
                          .join(',')
                    }}
                    onClick={(e) => {
                      copy(typesetNo)
                      msg(e.target, '复制成功')
                    }}
                    class="!mr-0.5 cursor-pointer !mb-0.5 !whitespace-break-spaces !h-auto"
                  >
                    {typesetNo}
                  </ElTag>
                )
              }) ?? ''}
          </div>
        )
      }
    },
    {
      label: '操作',
      type: 'menu-horizontal',
      menus: [
        {
          label: '抓取',
          function: async ({ row }, { setLoading, msg }) => {
            if (!row.designList?.length) {
              return msg('必须有设计单才能获取大版号', { type: 'error' })
            }
            setLoading(true)
            const [err, res] = await to(
              TypesettingNewAPI.getTypesettingByDesign({
                designCode: row.designList[0].designCode
              })
            )
            if (!err) {
              row.orderExtra.typesettingNo ??= ''
              row.orderExtra.typesettingNo += row.orderExtra.typesettingNo
                ? ',' + res.data
                : res.data
              setLoading(false)
              msg('获取大版号成功')
            } else {
              setLoading(false)
            }
          }
        },
        {
          label: '添加',
          function({ row }) {
            addTypeset(row)
          }
        }
      ]
    }
  ],
  { id: 'erpCompleteCols' }
)

const { cols } = useCol([
  {
    label: ''
  }
])

const { cols: widgetCols } = useCol([
  { label: 'id', prop: 'flowProductId' },
  {
    label: '大单号',
    prop: 'flowProduceNo'
  },
  {
    label: '部件名',
    prop: 'flowProductName'
  },
  {
    label: '材质',
    prop: 'erpAttrsList',
    render(h, { row }) {
      return (
        <div>
          {row.erpAttrsList
            .filter((i) => i.flowProductAttrTypeFrom === KEY_TYPE_ENUM.FROM_MK)
            .map(
              (i) =>
                JSON.parse(i.flowProductSelectedAttrValue)[0].material_sku_name
            )
            .join(',')}
        </div>
      )
    }
  },
  {
    label: '版号(空格分隔)',
    type: 'edit-input',
    prop: 'typesetting'
  }
])

async function addTypeset(row) {
  const formRef = ref()
  const { formItems, modelForm, getFormProps } = useFormItem([
    {
      label: '大单号',
      key: 'flowProduceNo',
      value: row.flowProduceNo,
      props: {
        disabled: true
      }
    },
    {
      label: '大版号',
      key: 'design_code',
      rules: [
        {
          required: true,
          message: '请填写大版号'
        }
      ]
    },
    {
      label: '图片',
      key: 'design_image',
      render(h, { modelForm }) {
        return (
          <UploadImage
            onSuccessUpload={([img]) => {
              if (img) {
                modelForm.design_image = img.url
              }
            }}
          />
        )
      },
      rules: [
        {
          required: true,
          message: '请上传图片'
        }
      ]
    }
  ])
  const { destroy } = createInstance(
    <qyDialog
      title="添加大版"
      width="500px"
      modelValue={true}
      onCancel={() => destroy()}
      onConfirm={() => handleAddTypeset(destroy)}
    >
      <ElForm
        {...getFormProps()}
        labelWidth={100}
        ref={(el) => (formRef.value = el)}
      >
        <formItems />
      </ElForm>
    </qyDialog>
  )

  async function handleAddTypeset(d) {
    const valid = await formRef.value.validate()
    if (!valid) return

    const [err, res] = await to(
      ProduceAPI.saveDesignInterim({
        designCode: modelForm.design_code,
        flowProduceNo: modelForm.flowProduceNo,
        designImage: modelForm.design_image
      })
    )

    if (!err) {
      row.orderExtra.typesettingNo ??= ''
      row.orderExtra.typesettingNo += row.orderExtra.typesettingNo
        ? ',' + modelForm.design_code
        : modelForm.design_code
      d()
    }
  }
}

async function handleConfirm() {
  loading.value = true
  let err, res
  res = await Promise.all(
    props.data.map((i) => {
      return new Promise(async (resolve, reject) => {
        const [err, res] = await to(
          ProduceAPI.addTypesettingNo({
            produceFlowNo: i.flowProduceNo,
            typesettingNo: i.orderExtra.typesettingNo
          })
        )
        if (!err) {
          resolve(res.data)
        } else {
          reject(err)
        }
      })
    })
  )
  ;[err, res] = await to(
    ProduceAPI.completeArrange(props.data.map((order) => order.flowProduceNo))
  )
  if (!err) {
  }
  const group = widgets.value
    .map((widget) =>
      widget.typesetting
        .split(' ')
        .filter(Boolean)
        .map((typesetNo) => {
          return {
            ...widget,
            typesetNo
          }
        })
    )
    .flat(1)
  const grouped = groupBy(group, (i) => i.typesetNo)
  ;[err, res] = await to(
    TypesettingNewAPI.saveTypesettingBatch(
      Object.entries(grouped).map(([typesetNo, widgets]) => {
        return {
          typesetNo,
          typesettingWidgetList: widgets.map((widget) => {
            return {
              flowProduceNo: widget.flowProduceNo,
              typesettingWidgetId: widget.flowProductId,
              widgetCountEachTypesetting: 1,
              typesettingWidgetName: widget.flowProductName
            }
          })
        }
      })
    )
  )
  if (!err) {
    ElMessage.success('部件更新完成')
    emit('done')
  }
  loading.value = false
}
getProductAttr()
async function getProductAttr() {
  loadingAttr.value = true
  const [err, res] = await to(
    MainAPI.getProductAttr(props.data.map((i) => i.productMain.flowProductId))
  )
  if (!err) {
    const widgetsMK = (widgets.value = res.data.filter((i) =>
      i.erpAttrsList.some(
        (j) => j.flowProductAttrTypeFrom === KEY_TYPE_ENUM.FROM_MK
      )
    ))

    widgets.value = widgetsMK.map((i) => ({
      ...i,
      typesetting:
        widgetsMK.length === 1
          ? props.data.map((i) =>
              i?.orderExtra?.typesettingNo?.replaceAll(',', ' ')
            ).join(' ')
          : ''
    }))
  }
  loadingAttr.value = false
}
</script>
