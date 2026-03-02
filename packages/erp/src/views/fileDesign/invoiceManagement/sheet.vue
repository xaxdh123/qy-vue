<template>
  <el-dialog
    :model-value="props.open"
    width="1600px"
    title="高级编辑"
    destroy-on-close
    draggable
    @opened="initSheet"
    @closed="close"
    align-center
    append-to-body
    z-index="2000"
  >
    <div v-loading="loading">
      <el-button type="primary" style="margin-bottom: 5px" @click="importData">
        确认导入
      </el-button>
      <div id="sheet-root" ref="sheetRef" style="width: 100%; height: 600px" />
    </div>
  </el-dialog>
</template>

<script setup>
import { getFirstLetter } from '@/utils'
import { ElMessage } from 'element-plus'
import { computed } from 'vue'
import Spreadsheet from 'x-data-spreadsheet'
import { InvoiceAPI } from '@api/index'

const props = defineProps({
  open: {
    type: Boolean,
    default: false
  },
  sheetTableData: {
    type: Array,
    default: () => []
  },
  tempArr: {
    type: Array,
    default: () => []
  },
  selectList: {
    type: Array,
    default: () => []
  },
  isMaterial: {
    type: Boolean,
    default: false
  },
  editData: {
    type: Array,
    default: []
  }
})
const sheet = ref(null)
const emit = defineEmits(['handleExportData', 'close'])
const sheetRef = ref()
const loading = ref(false)
let sheetTimer = null
const extendObj = computed(() => {
  return props.tempArr.map((item) => {
    return {
      label: item.label,
      value: item.attrCode
    }
  })
})
const labelList = reactive({
  shopName: '店铺名称',
  nickName: '昵称',
  orderNo: '订单编号',
  invoiceType: '发票类型',
  buyerName: '购买方名称',
  buyerTaxNo: '购买方纳税人识别号',
  buyerAddress: '购买方地址',
  buyerPhone: '购买方电话',
  buyerBankName: '购买方开户银行',
  buyerBankAccount: '购买方银行账号',
  remark: '备注',
  buyerEmail: '购买方邮箱',
  itemName: '品名',
  quantity: '数量',
  amount: '金额',
  taxDiskInfo: '开票税盘信息',
  invoiceDate: '开票日期',
  invoiceNo: '发票编号'
})
function initSheet() {
  let arrt = extendObj.value.filter((i) => i.value == 'name')

  // eslint-disable-next-line prefer-const
  let arr = Array.from({ length: props.sheetTableData.length }, (v, i) => {
    return { cells: {} }
  })
  // eslint-disable-next-line prefer-const
  let arrkey = []
  for (const key in props.sheetTableData[0]) {
    arrkey.push(key)
  }

  // 新的需要插入的obj
  const addExtendObj = {}

  Object.keys(labelList).map((oitem, index) => {
    addExtendObj[parseInt(index)] = {
      text: labelList[oitem],
      key: oitem,
      style: 1,
      editable: false
    }
  })

  // 对象里面一共有多个自定义字段
  const objLength = Object.keys(addExtendObj)

  // const demotest = {
  //   sortNo: 0,
  //   'BA-BBDD': '内折2公分',
  //   productOriginMaterialSkuAttrValues: [
  //     {
  //       attributeCode: 'BA-BBDD',
  //       attrValueDisplay: '内折2公分',
  //       attrValueDevelop: '2',
  //       sortNo: 1
  //     }],
  //   materialSkuName: '内折2公分',
  //   originMaterialSkuCode: '-2'
  // }
  // 自定义字段的数据额外处理
  let processedData = []
  let editDataArr = []
  props.editData.forEach((item) => {
    let data = {}
    Object.keys(labelList).map((oitem, index) => {
      data[parseInt(index)] = {
        text: item[oitem],
        key: oitem,
        style: 1,
        editable: true
      }
    })
    editDataArr.push({ cells: { ...data } })
  })
  if (editDataArr.length > 0) {
    processedData = editDataArr
  }

  // 判断存在自定义的表头的时候 需要用表头的KEY进行新增对象，如果不存在就用固定的0-3标记好对于的数据

  // let curindex = 0
  // processedData.map((val) => {
  //   for (const item in val.cells) {
  //     if (val.cells[item].text === '?') {
  //       curindex = 1
  //     }
  //   }
  // })
  // if (curindex) {
  //   emit('close')
  //   return ElMessage.warning('某些属性值不存在')
  // }
  sheet.value = new Spreadsheet('#sheet-root', {
    showContextmenu: false, // false
    showToolbar: false,
    view: {
      height: () => 600,
      width: () => 1500
    },
    row: {
      len: props.editData.length ? props.editData.length + 1 : 100,
      height: 35
    },
    col: {
      // 自动展示存在有个多少表单的表头
      len: parseInt(objLength.length),
      width: 100
    }
  })

  sheet.value.loadData({
    cols: {
      0: { width: 140 },
      1: { width: 140 },
      2: { width: 140 },
      3: { width: 140 },
      4: { width: 140 },
      5: { width: 140 },
      6: { width: 140 }
    },
    rows: [
      {
        cells: {
          ...addExtendObj
        }
      },
      ...processedData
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
  sheetTimer = setInterval(() => {
    handlePaste()
  }, 500)
  // sheetRef.value.addEventListener('paste', handlePaste)
  // onBeforenmount(() => {
  //   destroySheet()
  // })
}
// const init = () => {
//   // 使用luckysheet正确显示数据（包含初始化列、行、表头）
//   // 注意labelList应为{ key: label }形式
//   // 支持响应式
//   let celldata = []
//   Object.keys(labelList).forEach((key, index) => {
//     celldata.push({
//       r: '0',
//       c: index,
//       key: key,
//       v: {
//         m: key,
//         v: labelList[key],

//         tb: key
//       }
//     })
//   })
//   props.editData.forEach((item, index) => {
//     Object.keys(item).forEach((key, keyindex) => {
//       let cellValue = labelList[key] ? item[key] : ''
//       if (typeof cellValue === 'number' && isFinite(cellValue)) {
//         cellValue = String(cellValue)
//       }
//       if (key === 'id') return
//       celldata.push({
//         r: index + 1,
//         c: keyindex - 1,
//         v: {
//           m: key,
//           v: labelList[key] ? item[key] : '',
//           tb: key
//         }
//       })
//     })
//   })
//   luckysheet.value.create({
//     container: 'sheet-root',
//     title: 'sheet',
//     lang: 'zh',
//     enableAddRow: false,
//     showsheetbar: false,
//     enableAddBackTop: false,
//     showtoolbar: false,
//     showstatisticBar: false,
//     // 设置列宽
//     data: [
//       {
//         name: '数据表',
//         column: Object.keys(labelList).length - 1,
//         row: props.editData.length ? props.editData.length + 1 : 100,
//         status: 1,
//         order: 0,
//         defaultColWidth: 140,
//         defaultRowHeight: 35,
//         // celldata: 单元格数据，包含表头与内容
//         celldata: [...celldata]
//       }
//     ]
//   })
// }
// 监听键盘事件，捕获同时按下ctrl和v组合键的场景

async function handlePaste() {
  // 获取粘贴板中的纯文本数据
  const pastedData = await navigator.clipboard.readText()

  // 判断pastedData内容最后是不是\n
  let arr=pastedData.split('\n')

  
  const index = arr.findIndex((item, idx) => item.length < 100)
  if (index !== -1 && index != arr.length - 1) {
    console.log(index)
    // 删除每个字符串中的\r防止格式问题

    arr[index] = arr[index] +','+ arr[index + 1]
    arr.splice(index + 1, 1)
  }

  const copyData = arr.join('\n')
  const endsWithNewline = copyData.endsWith('\n')

  if (endsWithNewline) {
    return
  }

  // 修改剪切板内容示例：将所有字母转为大写
  const modifiedData = copyData + '\n'
  // 将修改后的内容重写到剪切板
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(modifiedData)
  } else if (window.clipboardData) {
    // 兼容旧浏览器
    window.clipboardData.setData('Text', modifiedData)
  } else {
    // 不支持clipboard api，不做处理
  }

  // 刷新sheet显示

  // sheet.value.data.copyToSystemClipboard(pastedData + '\n\n')

  // 可根据需求处理pastedData，例如解析为表格数据等
}
// const importData = async () => {
//   console.log(luckysheet.value.getAllSheets())
// }
async function importData() {
  const data = Object.values(sheet.value.getData()[0].rows).slice(1, -1)
  const cells = Object.values(sheet.value.getData())

  const allTable = Object.values(sheet.value.getData()[0].rows)
  // 根据exl里面的行高，设置一个去掉表头后长度的数组对象
  // eslint-disable-next-line prefer-const
  let arr = Array.from({ length: allTable.length - 2 }, (v, i) => {
    return {}
  })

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

  // 处理数据修改自定义字段的值以后，我们需要给他一个被定义  key名字为:productOriginMaterialSkuAttrValues的的数组对象

  // arr = arr.filter(
  //   (item) =>
  //     item.originMaterialSkuCode !== undefined &&
  //     !item.materialSkuName !== undefined &&
  //     item.originMaterialSkuCode &&
  //     item.materialSkuName
  // )
  if (props.editData.length && arr.length !== props.editData.length) {
    ElMessage.error('数据行数与编辑数据行数不一致')
    loading.value = false
    return
  }
  if (arr.length === 0) {
    ElMessage.error('请输入数据')
    loading.value = false
    return
  }
  let flag = true
  // 删除arr数组中所有内容为空对象的项

  arr.forEach((item) => {
    for (let key in obj) {
      if (!item[key]) {
        delete item[key]
      }
    }
  })
  arr = arr.filter((item) => Object.keys(item).length > 0)

  try {
    loading.value = true
    if (props.editData.length) {
      arr.forEach((item, index) => {
        item.id = props.editData[index].id
      })
      const res = await InvoiceAPI.updateData(arr)
      if (res.code === 200) {
        ElMessage.success('修改成功')
        clearInterval(sheetTimer)
        emit('handleExportData', arr, obj)
      }
    } else {
      const res = await InvoiceAPI.saveData({ dataList: arr })
      if (res.code === 200) {
        ElMessage.success('导入成功')
        clearInterval(sheetTimer)
        emit('handleExportData', arr, obj)
      }
    }
  } catch (e) {
  } finally {
    loading.value = false
  }

  // 传递数据后 销毁这个表
  //   emit('close')
}
const close = () => {
  clearInterval(sheetTimer)
  emit('close')

}
function destroySheet() {
  sheetRef?.value?.firstElementChild.remove()
}
</script>
