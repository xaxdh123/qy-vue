<template>
  <qy-dialog
    :model-value="props.open"
    width="950px"
    title="高级编辑"
    destroy-on-close
    draggable
    @opened="initSheet"
    @cancel="emit('close')"
    @confirm="importData"
  >
    <div
      id="sheet-root"
      ref="sheetRef"
    />
  </qy-dialog>
</template>

<script setup>
import Spreadsheet from 'x-data-spreadsheet'
import { ElMessage } from 'element-plus'

const props = defineProps({
  open: {
    type: Boolean,
    default: false
  },
  tem: {
    type: Boolean,
    default: false
  },
  sheetTableData: {
    type: Array,
    default: () => []
  }
})
const sheet = ref(null)
const emit = defineEmits(['handleExportData', 'close'])
const sheetRef = ref()
function initSheet () {
  // mock  Demo测试数据
  // const test = [{
  //   cells: {
  //     0: { text: '1' },
  //     1: { text: '2' },
  //     2: { text: '3' }

  //   }

  // },
  // {
  //   cells: {
  //     0: { text: '4' },
  //     1: { text: '5' },
  //     2: { text: '6' }

  //   }
  // }]
  // eslint-disable-next-line prefer-const
  let arr = Array.from({ length: props.sheetTableData.length }, (v, i) => { return { cells: {} } })

  // eslint-disable-next-line prefer-const
  let arrkey = []
  for (const key in props.sheetTableData[0]) {
    arrkey.push(key)
  }
  // 根据外面表单的数据，重构成类似test的数据结构
  arr = props.sheetTableData.map(item => {
    return {
      cells: {
        0: { text: item.Display || item.label },
        1: { text: item.Develop || item.value },
        2: { text: item.sortNo }
      }
    }
  })

  sheet.value = new Spreadsheet('#sheet-root', {
    view: {
      height: () => 600,
      width: () => 900
    },
    row: {
      len: 500,
      height: 25
    },
    col: {
      len: 7,
      width: 100
    }
  })
  sheet.value.loadData({
    cols: {
      0: { width: 140 },
      1: { width: 140 },
      2: { width: 140 }
    },
    rows: [{
      cells: {
        0: { text: '显示值', style: 0, editable: false, key: 'Display' },
        1: { text: '出参值', style: 1, editable: false, key: 'Develop' },
        2: { text: '排序', style: 2, editable: false, key: 'sort' }

      }
    }, ...arr
    ],
    styles: [{
      font: { bold: true }
    }, {
      font: { bold: true }
    }, {
      font: { bold: true }
    }]
  })
  sheet.value.sheet.freeze(0, 0)
}
onBeforeUnmount(() => {
  destroySheet()
})
function destroySheet () {
  sheetRef?.value?.firstElementChild.remove()
}
function importData () {
  const data = Object.values(sheet.value.getData()[0].rows).slice(1, -1)
  const cells = Object.values(sheet.value.getData())

  const allTable = Object.values(sheet.value.getData()[0].rows)
  // 根据exl里面的行高，设置一个去掉表头后长度的数组对象
  // eslint-disable-next-line prefer-const
  let arr = Array.from({ length: allTable.length - 2 }, (v, i) => { return {} })

  // 设置一个表头   key:labelname
  const obj = {}

  // 拿到表头的key值和label
  for (const objKEy in allTable[0].cells) {
    obj[allTable[0].cells[objKEy].key] = allTable[0].cells[objKEy].text
  }

  const keyarr = []
  for (const key in obj) {
    keyarr.push(key)
  }

  for (let i = 0; i < arr.length; i++) {
    for (let o = 0; o < keyarr.length; o++) {
      for (const numkey in allTable[i + 1].cells) {
        // eslint-disable-next-line prefer-const
        let tempObj = allTable[i + 1].cells
        if (Number(numkey) === o) {
          arr[i][keyarr[o]] = tempObj[numkey].text
        }
      }
    }
  }

  // const ret = []
  // try {
  //   if (props.tem) {
  //     for (const item of data) {
  //       ret.push({
  //         attrLimitDisplayValue: item.cells['0'].text,
  //         attrLimitDevelopValue: item.cells['1'].text,
  //         sortNo: item.cells['2'].text
  //       })
  //     }
  //   } else {
  //     for (const item of data) {
  //       ret.push({
  //         label: item.cells['0'].text,
  //         value: item.cells['1'].text,
  //         sortNo: item.cells['2'].text
  //       })
  //     }
  //   }
  // } catch (error) {
  //   ElMessage.error('补全表格信息')
  //   return false
  // }
  emit('handleExportData', arr, obj)
  // 传递数据后 销毁这个表
  destroySheet()
  emit('close')
}

</script>
