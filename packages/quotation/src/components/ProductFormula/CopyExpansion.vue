<template>
  <qy-dialog
    title="复制展开方式"
    :model-value="props.open"
    destroy-on-close
    draggable
    @opened="init"
    @confirm="submit"
    @cancel="emit('close')"
    width="1200px"
    align-center
    append-to-body
  >
    <div v-loading="loading">
      <div class="flex justify-between">
        <div class="w-[48%]">
          <el-button type="primary" @click="dialogOpen = true">{{
            product.length ? product[0].finishedProductName : '选择产品'
          }}</el-button>
        </div>
        <div class="w-[48%] font-bold">
          {{ tableData[0]?.finishedProductName }}
        </div>
      </div>
      <div class="flex justify-between mt-5">
        <el-table
          :data="tableData2"
          style="width: 48%"
          height="500px"
          border
          @select="handleSelectionChange"
          @select-all="selectAll"
          ref="multipleTableRef"
        >
          <el-table-column
            type="selection"
            :selectable="selectable"
            width="55"
          />
          <el-table-column
            property="finishedProductCode"
            label="编码"
            width="120"
          />

          <el-table-column
            property="finishedProductName"
            label="名称"
            width="120"
          />

          <el-table-column label="展开方式">
            <template #default="{ row }">
              <div>
                <el-checkbox
                  v-for="item in row.expansionList"
                  v-model="item.flag"
                  :label="item.expansionName"
                  @change="changeList(row)"
                />
              </div>
            </template>
          </el-table-column>
        </el-table>

        <el-table :data="tableData" style="width: 48%" height="500px" border>
          <el-table-column
            property="finishedProductCode"
            label="编码"
            width="120"
          />

          <el-table-column
            property="finishedProductName"
            label="名称"
            width="120"
          />
          <el-table-column label="展开方式">
            <template #default="{ row }">
              <div>
                <div>
                  <el-checkbox
                    v-for="item in row.expansionList"
                    v-model="item.flag"
                    :label="item.expansionName"
                  />
                </div>
                <el-select
                  v-model="row.expansionCodeList"
                  filterable
                  multiple
                  placeholder="请选择展开方式"
                  style="width: 240px"
                >
                  <el-option
                    v-for="item in expansionList"
                    :key="item.expansionCode"
                    :label="item.expansionName"
                    :value="item.expansionCode"
                  />
                </el-select>
              </div>
              <div></div>
            </template>
          </el-table-column>
        </el-table>
      </div>
      <Product
        v-if="dialogOpen"
        :defaultCodes="product.map((i) => i.finishedProductCode)"
        :open="dialogOpen"
        @save="saveProduct"
        @close="dialogOpen = false"
      ></Product>
    </div>
  </qy-dialog>
</template>
<script setup>
import qyDialog from '@qiyin/components/qyDialog'
import Product from '@/components/selectRadioProduct'
import { ProductAPI } from '@/api/__generated__/index.ts'
const props = defineProps({
  open: {
    type: Boolean,
    default: false
  },
  widgetList: {
    type: Array,
    default: []
  }
})
const emit = defineEmits(['close', 'save'])
const tableData = ref([])
const tableData2 = ref([])
const selection = ref([])
const product = ref([])
const loading = ref(false)
const expansionList = ref([])
const multipleTableRef = ref(null)
const dialogOpen = ref(false)
const init = () => {
  // 直接拍平
  tableData.value = flattenWidgetList(props.widgetList)

  // 给每个节点加上默认值
  tableData.value.forEach((item) => {
    item.expansionList = item.expansionList || []
    item.expansionList.forEach((i) => {
      i.flag = true
    })
    // 初始化 expansionCodeList
    item.expansionCodeList = item.expansionList.map((i) => i.expansionCode)
  })

  console.log('tableData', tableData.value)
}
const handleSelectionChange = (val, row) => {
  console.log(val)
  let arr = []
  val.map((item) => {
    item.expansionList.map((i) => {
      i.flag = true
    })
    arr.push(...item.expansionList)
  })
  selection.value = val

  arr = uniqueByCode(arr, 'expansionCode')
  expansionList.value = arr
  tableData.value.map((item) => {
    tableData2.value.map((item2) => {
      item.expansionList.map((item) => {})
      if (item.finishedProductName === item2.finishedProductName) {
        item.expansionCodeList = item2.expansionList.map((i) => i.expansionCode)
      }
    })
  })

  tableData.value.map((item) => {
    if (item.expansionCodeList?.length) {
      item.expansionCodeList = item.expansionCodeList.filter((item1) =>
        expansionList.value.some((item2) => item2.expansionCode === item1)
      )
    }
  })

  let arr2 = val.filter(
    (i) => i.finishedProductCode === row.finishedProductCode
  )
  if (arr2.length === 0) {
    row.expansionList.map((i) => {
      i.flag = false
    })
  }
}
const saveProduct = async (val) => {
  product.value = val
  dialogOpen.value = false
  multipleTableRef.value.clearSelection()
  expansionList.value = []
  tableData.value.map((item) => {
    item.expansionCodeList = []
  })
  if (val.length) {
    loading.value = true

    const res = await ProductAPI.getProductTemplateTree({
      code: val[0].finishedProductCode
    })

    tableData2.value = flattenWidgetList(res.data)

    loading.value = false
  } else {
    tableData2.value = []
  }
}
/**
 * 递归拍平数据
 * @param node 当前节点
 * @returns 拍平后的数组
 */
function flattenWidgetList(node) {
  const result = []

  // 先把自己推入
  result.push(node)

  // 如果有子 widgetList，就递归
  if (node.widgetList?.length) {
    for (const child of node.widgetList) {
      result.push(...flattenWidgetList(child))
    }
  }

  return result
}

const submit = () => {
  if (!tableData2.value.length) {
    tableData.value.map((item) => {
      item.expansionCodeList = []
    })
  }
  let arr = tableData.value

  emit('save', arr)
}
const uniqueByCode = (arr, code) => {
  return arr.reduce((acc, current) => {
    if (!acc.some((item) => item[code] === current[code])) {
      acc.push(current)
    }
    return acc
  }, [])
}
const changeList = (val) => {
  let arr = []
  tableData2.value.map((i) => {
    i.expansionList.map((item) => {
      if (item.flag) {
        arr.push(item.expansionCode)
      }
    })
  })

  expansionList.value = expansionList.value.filter((item1) =>
    arr.some((item2) => item2 === item1.expansionCode)
  )
  tableData.value.map((item) => {
    if (item.expansionCodeList?.length) {
      item.expansionCodeList = item.expansionCodeList.filter((item1) =>
        expansionList.value.some((item2) => item2.expansionCode === item1)
      )
    }
  })
  let array = val.expansionList.filter((i) => i.flag)
  if (array.length === 0) {
    multipleTableRef.value.toggleRowSelection(val, false)
  } else if (array.length === val.expansionList.length) {
    multipleTableRef.value.toggleRowSelection(val, true)
  }
  let array2 = []
  tableData2.value.map((item) => {
    item.expansionList.map((item2) => {
      if (item2.flag) {
        array2.push(item2)
      }
    })
  })
  expansionList.value = array2
  tableData.value.map((item) => {
    if (val.finishedProductName === item.finishedProductName) {
      item.expansionCodeList = []
      val.expansionList.map((i) => {
        console.log(i)
        if (i.flag) {
          item.expansionCodeList.push(i.expansionCode)
        }
      })
    }
  })
}
const selectAll = (val) => {
  if (val.length) {
    tableData2.value.map((item) => {
      item.expansionList.map((item2) => {
        item2.flag = true
      })
    })
    tableData.value.map((item) => {
      tableData2.value.map((item2) => {
        item.expansionList.map((item) => {})
        if (item.finishedProductName === item2.finishedProductName) {
          item.expansionCodeList = item2.expansionList.map(
            (i) => i.expansionCode
          )
        }
      })
    })
  } else {
    tableData2.value.map((item) => {
      item.expansionList.map((item2) => {
        item2.flag = false
      })
    })
    tableData.value.map((item) => {
      item.expansionCodeList = []
    })
  }
  let arr = []
  val.map((item) => {
    item.expansionList.map((i) => {
      i.flag = true
    })
    arr.push(...item.expansionList)
  })
  selection.value = val

  arr = uniqueByCode(arr, 'expansionCode')
  expansionList.value = arr
}
</script>
