<template>
  <!-- 编辑时的高级编辑 -->
  <qy-dialog
    :model-value="props.open"
    width="950px"
    title="高级编辑"
    @opened="initSheet"
    @confirm="importData"
    @cancel="emit('close')"
  >
    <div id="sheet-root" ref="sheetRef"></div>
  </qy-dialog>
</template>

<script setup>
import { getFirstLetter } from '@/utils'
import { ElMessage } from 'element-plus'
import { computed } from 'vue'
import Spreadsheet from 'x-data-spreadsheet'
import qyDialog from '@qiyin/components/qyDialog/index.vue'

const props = defineProps({
  open: {
    type: Boolean,
    default: false
  },
  sheetTableData: {
    type: Array,
    default: () => []
  },
  attrs: {
    type: Array,
    default: null
  }
})

const sheet = ref(null)
const emit = defineEmits(['handleExportData', 'close'])
const sheetRef = ref()

function initSheet() {
  const headers =
    props.attrs === null
      ? [
          {
            label: '名称',
            key: 'materialSkuName'
          },
          {
            label: '排序',
            key: 'sortNo'
          }
        ]
      : [
          { label: '编码', key: 'originMaterialSkuCode' },
          {
            label: '名称',
            key: 'materialSkuName'
          },
          ...props.attrs.map((attr) => ({
            label: attr.label,
            key: attr.value
          })),
          {
            label: '可替换材料',
            key: 'standByList'
          },
          {
            label: '排序',
            key: 'sortNo'
          }
        ]
  const headerCells = headers.reduce(
    (acc, cur, index) => ({
      ...acc,
      [index]: {
        text: cur.label,
        style: 0,
        editable: false,
        key: cur.key
      }
    }),
    {}
  )

  const dataCells = props.sheetTableData.map((item) => {
    const row = {}
    headers.forEach((i, index) => {
      const attrIndex = (props.attrs ?? []).findIndex((j) => j.value === i.key)
      if (attrIndex <= -1) {
        if (i.key === 'standByList') {
          row[index] = {
            text: item.standbySku
              .map((spu) =>
                spu.selectSkus.map((sku) => sku.originMaterialSkuCode).join(',')
              )
              .join(',')
          }
          return
        }

        row[index] = {
          text: item[i.key] !== void 0 ? `${item[i.key]}` : ''
        }

        return
      }

      row[index] = {
        text:
          item.productOriginMaterialSkuAttrValues.find(
            (sku) => sku.attributeCode === i.key
          )?.attrValueDevelop ?? '?'
      }
    })
    return row
  })
  sheet.value = new Spreadsheet('#sheet-root', {
    showContextmenu: false, // false
    showToolbar: false,
    view: {
      height: () => 600,
      width: () => 900
    },
    row: {
      len: 500,
      height: 25
    },
    col: {
      // 自动展示存在有个多少表单的表头
      len: headers.length,
      width: 100
    }
  })

  sheet.value.loadData({
    cols: {
      0: { width: 140 },
      1: { width: 140 },
      2: { width: 140 },
      3: { width: 140 },
      4: { width: 300 },
      5: { width: 140 },
      6: { width: 140 }
    },
    rows: [
      {
        cells: {
          ...headerCells
        }
      },
      ...dataCells.map((row) => ({
        cells: {
          ...row
        }
      }))
    ],
    styles: [
      {
        font: { bold: true }
      },
      {
        font: { bold: true }
      },
      {
        font: { bold: true }
      },
      {
        font: { bold: true }
      }
    ]
  })
  sheet.value.sheet.freeze(0, 0)
}

function importData() {
  const allTable = Object.values(sheet.value.getData()[0].rows)
  // 根据exl里面的行高，设置一个去掉表头后长度的数组对象
  // eslint-disable-next-line prefer-const
  let skuList = Array.from({ length: allTable.length - 2 }, (v, i) => {
    return {}
  })

  // 设置一个表头   key:labelname
  const headers = {}

  // 拿到表头的key值和label
  for (const objKEy in allTable[0].cells) {
    headers[allTable[0].cells[objKEy].key] = allTable[0].cells[objKEy].text
  }

  const headerKeys = []
  for (const key in headers) {
    headerKeys.push(key)
  }

  for (let i = 0; i < skuList.length; i++) {
    for (let o = 0; o < headerKeys.length; o++) {
      for (const numkey in allTable[i + 1].cells) {
        // eslint-disable-next-line prefer-const
        let tempObj = allTable[i + 1].cells
        if (Number(numkey) === o) {
          skuList[i][headerKeys[o]] = tempObj[numkey].text
        }
      }
    }
  }

  emit('handleExportData', skuList, headers)
  // 传递数据后 销毁当前高级编辑
  destroySheet()
  // 传递数据后 销毁这个表
  emit('close')
}
// onBeforeUnmount(() => {
//   destroySheet()
// })
function destroySheet() {
  sheetRef?.value?.firstElementChild.remove()
}
</script>
