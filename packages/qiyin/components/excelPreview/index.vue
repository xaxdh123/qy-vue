<template>
  <qy-dialog :model-value="props.open" width="1500" title="预览excel" destroy-on-close draggable z-index='5000'
    @confirm="emit('close')" @opened="initSheet" @cancel="emit('close')">
    <!-- <el-button
        type="primary"
        style="margin-bottom: 5px;"
        @click="importData"
      >
        确认导入
      </el-button> -->
    <div>
      <div v-for="(item, index) in errMsg" :key="index" class="text-red-500">
        {{ item.errMsg }}
      </div>
      <div id="sheet-root" ref="sheetRef" />
    </div>
  </qy-dialog>
</template>

<script setup>
import to from 'await-to-js';
import Spreadsheet from 'x-data-spreadsheet'
import { ElMessage } from 'element-plus'
import { ErpAfterSalesStatisticsAPI } from '@api/index'
import { cloneDeep } from 'lodash-es'
import { ref, computed } from 'vue'
import qyDialog from '@qiyin/components/qyDialog'
const props = defineProps({
  open: {
    type: Boolean,
    default: false
  },
  excelData: {
    type: Object,
    default: () => { }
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
const errMsg = ref([])
const emit = defineEmits(['handleExportData', 'close'])
const sheetRef = ref()
function initSheet() {
  errMsg.value = []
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
        //   0: { text: item.storeName },
      }
    }
  })
  let array = cloneDeep(props.excelData)
  let newArr = array.map((item) => {
    return {
      cells: item.map(itemSub => {
        return { text: itemSub }
      })
    }
  })

  sheet.value = new Spreadsheet('#sheet-root', {
    showToolbar: false,
    showContextmenu: true,
    view: {
      height: () => 600,
      width: () => 1400
    },
    row: {
      len: 30,
      height: 25
    },
    col: {
      len: 13,
      width: 100
    }
  })

  sheet.value.loadData({
    cols: {
      0: { width: 100 }
    },
    rows: newArr,
    styles: [{
      font: { bold: true }
    }]
  })
  sheet.value.sheet.freeze(0, 0)
}
onBeforeUnmount(() => {
  destroySheet()
})
function destroySheet() {
  sheetRef?.value?.firstElementChild.remove()
}
function importData() {
  console.log('213', sheet.value.getData())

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
  // emit('handleExportData', arr, obj)
  // 传递数据后 销毁这个表
  // destroySheet()
  // emit('close')
  handleExportData(arr)

}
async function handleExportData(arr) {
  const res = await Promise.all([
    ...(arr.map(async (item) => {
      return {
        result: await to(ErpAfterSalesStatisticsAPI.add({
          ...item,
        })),
        item
      }
    }))
  ])
  errMsg.value = []
  for (let i = res.length - 1; i >= 0; i--) {
    if (!res[i].result[0]) {
      console.log(i)
      sheet.value.datas[0].rows.delete(i + 1, i + 1);
    } else {
      errMsg.value.push({
        errMsg: `店铺：${res[i].item.storeName}，客户：${res[i].item.customerName}，错误：${res[i].result[0].message};`,
      })
    }
  }
  sheet.value.reRender()
  if (errMsg.value.length == 0) {
    ElMessage.success('导入成功')
    destroySheet()
    emit('close')
  }
}
</script>