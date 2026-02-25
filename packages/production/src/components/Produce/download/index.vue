<template>
  <Button></Button>
</template>
<script setup lang="jsx">
import { ElMessage, ElTable } from 'element-plus'
import { useCol, useCreateInstance } from '@qiyin/hooks'
import qyDialog from '@qiyin/components/qyDialog'
import { MainAPI, ProduceAPI,ArrangeAPI } from '@/api/__generated__'
import to from 'await-to-js'
import { groupBy, isNil } from 'lodash-es'
import useFileStore from '@/store/modules/file'

const props = defineProps(['getData', 'callback'])
const createInstance = useCreateInstance()

const loading = ref(false)
const fileStore = useFileStore()
const Button = () => {
  return (
    <ElButton loading={loading.value} onClick={handleClick}>
      下载大版
    </ElButton>
  )
}

async function handleClick() {
  loading.value = true
  const data = await Promise.all(
    props.getData().map((order) => {
      return new Promise(async (resolve, reject) => {
        const [err, res] = await to(getDetail(order.flowProduceNo))
        if (err) resolve(null)

        resolve({
          ...order,
          ...res
        })
      })
    })
  )
  const i = formatData(data)
  download(i)
  loading.value = false
}

async function getDetail(id) {
  const ret = {}
  const [err, res] = await to(
    ProduceAPI.getProduceFlowDetails({
      flowOrderNo: id
    })
  )
  if (err) throw new Error()
  const [err2, res2] = await to(
    ArrangeAPI.getArrangeOrderNormalByOrderNo({
      flowOrderNo: id
    })
  )
  if (err2) throw new Error()
 

  ret._detail = res.data[0]
  ret._typesetting = res2.data.map(i => i.typesettingNewList).flat(1)
  const [attrErr, attrRes] = await to(
    ProduceAPI.getProductAttrDetails({flowOrderNo: id})
  )
  if (attrErr) throw new Error()
  ret._attr = attrRes.data
  return ret
}

function formatData(data) {
  const ret = []

  data.forEach((order, orderIndex) => {
    for (const widget of order._attr) {
      const ts =
        order._typesetting?.filter((t) =>
          t.typesettingWidgetList.some(
            (w) => w.typesettingWidgetId === widget.flowProductId
          )
        ) ?? []
      widget.ts = ts
    }
  })

  const files = data
    .map((flowOrder) => {
      const prod = flowOrder._attr.filter((prod) => prod.ts.length)
      if (!prod.length) {
        return [
          [
            {
              file: {},
              prod,
              flowOrder,
              typeset: {}
            }
          ]
        ]
      } else {
        return prod.map((prod) =>
          prod.ts.map((typeset) =>
            typeset.typesettingNewFileList.map((file) => {
              return {
                file,
                prod,
                flowOrder,
                typeset
              }
            })
          )
        )
      }
    })
    .flat(Infinity)

  files.forEach((file, index) => {
    const sys = files.filter(
      (i) => i.flowOrder.systemOrderNo === file.flowOrder.systemOrderNo
    )
    const flow = files.filter(
      (i) =>
        i.flowOrder.systemOrderNo === file.flowOrder.systemOrderNo &&
        i.flowOrder.flowProduceNo === file.flowOrder.flowProduceNo
    )
    const widget = files.filter(
      (i) =>
        i.flowOrder.systemOrderNo === file.flowOrder.systemOrderNo &&
        i.flowOrder.flowProduceNo === file.flowOrder.flowProduceNo &&
        i.prod.flowProductId === file.prod.flowProductId
    )
    const typeset = files.filter(
      (i) =>
        i.flowOrder.systemOrderNo === file.flowOrder.systemOrderNo &&
        i.flowOrder.flowProduceNo === file.flowOrder.flowProduceNo &&
        i.prod.flowProductId === file.prod.flowProductId &&
        i.typeset.typesetNo === file.typeset.typesetNo
    )

    const findCondition = (i) => {
      if (
        !isNil(file.prod.flowProductId) &&
        !isNil(file.file.fileId) &&
        !isNil(file.typeset.typesetId)
      )
        return (
          i.prod.flowProductId === file.prod.flowProductId &&
          i.file.fileId === file.file.fileId &&
          i.typeset.typesetId === file.typeset.typesetId
        )

      return i.flowOrder.flowProduceNo === file.flowOrder.flowProduceNo
    }

    const item = {
      ...file,
      sysOrderSpan: sys.findIndex(findCondition) === 0 ? sys.length : 0,
      flowOrderSpan: flow.findIndex(findCondition) === 0 ? flow.length : 0,
      widgetSpan: widget.findIndex(findCondition) === 0 ? widget.length : 0,
      typesetSpan: typeset.findIndex(findCondition) === 0 ? typeset.length : 0
    }
    ret.push(item)
  })
  console.log({ files, ret })
  return ret
}

async function download(data) {
  if (!data.length) return ElMessage.warning('请选择数据')
  const { cols: completeCols } = useCol([
    {
      label: '三方订单号',
      prop: 'flowOrder.systemOrderNo',
      copy: true,
      width: 200
    },
    {
      label: '大单号',
      prop: 'flowOrder.flowProduceNo'
    },
    {
      label: '部件名',
      prop: 'prod.flowProductName'
    },
    {
      label: '大版号',
      prop: 'typeset.typesetNo'
    },
    {
      label: '文件名',
      prop: 'file.fileName',
      width: 650
    },
    {
      label: '操作',
      type: 'menu-horizontal',
      menus: [
        {
          label: '预览',
          async function({ row }, { setLoading, msg }) {
              if(!row.file?.filePath) return msg('无文件信息', { type: 'warning' })
            const { destroy } = createInstance(
              <qyDialog
                title="预览文件"
                onCancel={() => destroy()}
                onOpened={async () => {
                  const [Region, Bucket] =
                    row.file.filePath.split('/')
                  const url = await fileStore.readFile({
                    Region,
                    Bucket,
                    Key: row.file.fileSrcPath
                  })
                  const pdfElement = document.createElement('iframe')
                  pdfElement.setAttribute('src', url)
                  pdfElement.classList.add('w-full', 'h-[88vh]')
                  document.querySelector('#pdf-viewer').appendChild(pdfElement)
                }}
                modelValue={true}
                layout={false}
                width="95vw"
              >
                <div id="pdf-viewer"></div>
              </qyDialog>
            )
          }
        },
        {
          label: '下载',
          async function({ row }, { setLoading, msg }) {
            if (!row.file.fileSrcPath)
              return msg('无文件信息', { type: 'warning' })
            setLoading(true)
            const [Region, Bucket] =
              row.file.filePath.split('/')
            const url = await fileStore.readFile(
              {
                Region,
                Bucket,
                Key: row.file.fileSrcPath
              },
              true
            )
            window.open(url)
            setLoading(false)
          }
        }
      ]
    }
  ])
  const { destroy: d } = createInstance(
    <qyDialog
      modelValue={true}
      onConfirm={() => handleConfirm(data, d)}
      onCancel={() => {
        d()
        props.callback()
        }}
      title="下载大版"
      width="1550px"
    >
      <ElTable spanMethod={spanMethod} data={data} border>
        <completeCols />
      </ElTable>
    </qyDialog>
  )

  function spanMethod({ row, column, rowIndex, columnIndex }) {
    const mappings = {
      'flowOrder.systemOrderNo': 'sysOrderSpan',
      'flowOrder.flowProduceNo': 'flowOrderSpan',
      'prod.flowProductName': 'widgetSpan',
      'typeset.typesetNo': 'typesetSpan'
    }
    if (mappings[column.property] in row) {
      if (row[mappings[column.property]] > 0) {
        return {
          rowspan: row[mappings[column.property]],
          colspan: 1
        }
      } else {
        return {
          rowspan: 0,
          colspan: 0
        }
      }
    }
  }

  async function handleConfirm(data) {
    let err, res
    ;[err, res] = await to(
      ProduceAPI.completePurchase(data.map((order) => order.flowOrder.flowProduceNo))
    )
    if (!err) {
      ElMessage.success('批量采购完成')
      d()
      props.callback?.()
    }
  }
}
</script>
f
