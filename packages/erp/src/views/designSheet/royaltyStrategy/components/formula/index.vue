<template>
  <div class="mt-5">
    <div class="mb-2 items-center">
      <div v-if="!isDetail" class="text-right">
        <el-button size="small" type="primary" @click="handleOpen">
          新增
        </el-button>

        <el-button size="small" type="danger" @click="deleteList">
          批量删除
        </el-button>
      </div>
    </div>
    <qy-table
      ref="tableRef"
      :data="tableData"
      row-key="region"
      border
      size="small"
      style="width: 100%"
    >
      <el-table-column type="selection" width="35" />
      <el-table-column
        prop="product.product.finishedProductName"
        label="产品"
        width="350"
      >
        <template #default="{ row, $index }"
          ><div class="flex flex-wrap">
            <div
              class="h-[60px] mr-3 mb-2"
              v-for="(item, index) in row.cateProduct"
            >
              <el-tooltip
                class="box-item"
                effect="light"
                trigger="click"
                placement="bottom"
              >
                <el-badge
                  :value="`${item.products.length}/${item.productList.length}`"
                  class="item"
                  :offset="[-10, 0]"
                  style="margin-top: 10px"
                >
                  <el-tag
                    :closable="!onlyready"
                    class="mr-3 mb-1 cursor-pointer"
                    @close="delCate($index, index)"
                  >
                    {{ item.cateName }}
                  </el-tag>
                </el-badge>
                <template #content>
                  <el-scrollbar max-height="400px">
                    <div class="max-w-[1000px] grid grid-cols-4 gap-2">
                      <el-checkbox
                        v-for="product in item.productList"
                        :label="product.finishedProductName"
                        @change="
                          (val) => {
                            changeProduct(val, index, product, $index)
                          }
                        "
                        :checked="
                          item.products.find(
                            (i) =>
                              i.finishedProductCode ==
                              product.finishedProductCode
                          )
                        "
                      ></el-checkbox>
                    </div>
                  </el-scrollbar>
                </template>
              </el-tooltip>
            </div>
          </div>
        </template>
      </el-table-column>
      <el-table-column prop="formula" label="公式">
        <template v-slot="{ row, $index }">
          <div class="space-x-1">
            <el-popover
              v-for="(formula, index) in row.formula"
              :width="270"
              :disabled="isDetail"
              class="mr-1"
              placement="top-start"
              trigger="click"
            >
              <template #default>
                <div>
                  <el-button
                    type="primary"
                    size="small"
                    @click="addRange(row, index)"
                    >新增区间</el-button
                  >
                  <el-button
                    type="primary"
                    size="small"
                    @click="updateRange(row, index)"
                    >修改区间</el-button
                  >
                  <el-button
                    type="danger"
                    size="small"
                    @click="deleteRange(row, index)"
                    >删除区间</el-button
                  >
                </div>
              </template>
              <template #reference>
                <el-tag class="mr-1 mb-0.5 cursor-pointer">
                  <!-- [{{ formula.startNum }}, {{ formula.endNum }}] =
                  {{ formula.startAmount }} + {{ formula.quoteEachPiece }} x
                  数量(个) -->
                  [{{ formula.startNum }}, {{ formula.endNum }}] =
                  {{ formula.startAmount }} + (数量 *{{
                    formula.quoteEachPiece
                  }}
                  - {{ formula.commonD }} * (数量 - 1) * 数量 / 2)
                </el-tag>
              </template>
            </el-popover>
          </div>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="100" v-if="!isDetail">
        <template v-slot="{ row }">
          <el-button type="danger" link size="small" @click="handleDelete(row)">
            删除
          </el-button>
          <el-button
            type="primary"
            link
            size="small"
            @click="handleCopy(row)"
            v-if="!row.default"
          >
            复制
          </el-button>
        </template>
      </el-table-column>
    </qy-table>
    <add
      @close="dialogOpen = false"
      :cateList="cateList"
      :productList="productList"
      :open="dialogOpen"
      :add-params="addParams"
      :data="tableData"
      @submit="handleSubmit"
    />
  </div>
</template>

<script setup>
import add from './add'
import { deepClone } from '@/utils'
import { cloneDeep, groupBy } from 'lodash-es'
import { useRoute } from 'vue-router'
import { deserializeInfinity } from '@qiyin/utils'
import { arrayToTree, addPropertyToTree } from '@/utils/dataProcess'
import { RequestAPI } from '@api/index'
const props = defineProps({
  detail: {
    type: Object,
    default: null
  },
  data: {
    type: Array,
    default: null
  }
})

// const { isEdit, isDetail, detail } = inject("pageState");

const isEdit = ref(false)
const isDetail = computed(() => route.name === 'DetailRoyaltyStrategy')
const detail = ref(false)
const route = useRoute()
const dialogOpen = ref(false)
const dialogOpen2 = ref(false)
const cateList = ref([])
const productList = ref([])
const tableData = ref(
  route.query.name === 'EditRoyaltyStrategy'
    ? formatDefaultStrategy(props.detail.quoteList)
    : []
)
const tableRef = ref(null)
const emit = defineEmits(['change'])

const addParams = ref(setAddParams())

function setAddParams(params = {}) {
  return {
    new: false,
    newRange: false,
    update: false,
    row: null,
    index: 0,
    ...params
  }
}

function getRegions(list) {
  const regions = []
  function trans(item, path = []) {
    const currentPath = [...path, item]
    if (!item.checked.length) return regions.push(currentPath)
    for (const i of item.checked) {
      trans(i, currentPath)
    }
  }
  trans(list)
  return regions
}

function formatDefaultStrategy(quote) {
  let ret = []
  const grouped = groupBy(quote, (i) =>
    i.product?.map((j) => j.finishedProductCode).join(',')
  )

  let arr = Object.keys(grouped)

  ret = arr.map((item) => {
    let obj = {
      copy: false,
      product: grouped[item][0].product,
      formula: []
    }
    grouped[item].forEach((item2) => {
      obj.formula.push(item2)
    })
    return obj
  })
  ret.map((item) => {
    if (!item.product) {
      item.product = []
    }
    item?.product?.map((item2) => {
      item2.product = {
        finishedProductCode: item2.finishedProductCode,
        finishedProductName: item2.finishedProductName
      }
    })
    item.formula.map((item2) => {
      item2.startAmount = (item2.startAmount / 100).toFixed(2)
      item2.quoteEachPiece = (item2.quoteEachPiece / 100).toFixed(2)
      item2.commonD = (item2.commonD / 1000).toFixed(2)
      if (item2.endNum === 2147483647) {
        item2.endNum = '∞'
      }
    })
  })

  // for (const [k, v] of Object.entries(grouped)) {
  //   ret.push({
  //     product: deserializeRegion(v[0].deliveryAreaRel),
  //     copy: false,
  //     default: k === "000000",
  //     formula: v.map((i) => ({
  //       startNum: i.startNum,
  //       endNum: deserializeInfinity(i.endNum),
  //       fromQuoteStartNum: i.fromQuoteStartNum,
  //       insertLeft: !!i.insertLeft,
  //       startAmount: (i.startAmount / 100).toFixed(2),
  //       quoteEachPiece: (i.quoteEachPiece / 100).toFixed(2),
  //     })),
  //   });
  // }
  return ret
}

function emitData() {
  emit('change', tableData.value)
}

if (
  route.name === 'EditRoyaltyStrategy' ||
  route.name === 'DetailRoyaltyStrategy'
) {
  watch(
    () => props.detail,
    () => {
      tableData.value = formatDefaultStrategy(props.detail.quoteList)

      emitData()
    }
  )
}
watch(
  () => props.data,
  () => {
    if (props.data) {
      tableData.value = props.data
    }
  }
)
function handleOpen() {
  addParams.value = setAddParams({ new: true })
  dialogOpen.value = true
}

function deleteList() {
  const selectedRows = tableRef.value.getSelectionRows()
  tableData.value = tableData.value.filter(
    (item) => !selectedRows.includes(item)
  )
  emitData()
}

function addRange(row, index) {
  addParams.value = setAddParams({
    row,
    index,
    newRange: true
  })
  dialogOpen.value = true
}

function updateRange(row, index) {
  if (route.name === 'DetailRoyaltyStrategy') return
  addParams.value = setAddParams({
    row,
    index,
    update: true
  })
  dialogOpen.value = true
}

function getRegionChildrenLength(region, fn, length = 0) {
  for (const r of region) {
    const list = fn(r)
    if (!list?.length) length += 1
    else length = getRegionChildrenLength(list, fn, length)
  }
  return length
}

function deserializeRegion(list) {
  function dfs(item) {
    if (!item.children) {
      const index = list.findIndex((i) => i.deliveryAddressId === item.value)
      if (index <= -1) return
      return setParentCheck(item.parent, item)
    }
    for (const i of item.children) {
      i.checked = []
      i.indeterminate = false
      i.parent = item
      dfs(i)
    }
    return item
  }

  function setParentCheck(parent, item) {
    const index = parent.checked.findIndex((i) => i.value === item.value)
    if (index > -1) return
    parent.checked.push(item)
    parent.indeterminate = parent.checked.length !== parent.children.length
    parent.parent && setParentCheck(parent.parent, parent)
  }
  return dfs({
    checked: [],
    indeterminate: false
  })
}

function deleteRange(row, index) {
  row.formula.splice(index, 1)
}

function handleDelete(row) {
  tableData.value = tableData.value.filter((item) => item !== row)
  emitData()
}

function handleSubmit(form) {
 

  if (addParams.value.new) {
    tableData.value.push({
      product: form.product,
      cateProduct: form.cateProduct,
      copy: false,
      formula: [
        {
          startNum: form.range[0],
          endNum: form.range[1],
          fromQuoteStartNum: form.fromQuoteStartNum,
          insertLeft: form.left,
          startAmount: form.start,
          quoteEachPiece: form.per,
          commonD: form.commonD
        }
      ]
    })
    dialogOpen.value = false
    return
  }

  if (addParams.value.newRange) {
    const formula = addParams.value.row.formula[addParams.value.index]
    
    // 处理无穷大值
    const resolveNum = (val) => val === "∞" ? Infinity : +val
    const formatRange = (val) => val === Infinity ? "∞" : val

    // 检查起始值是否为无穷大
  

    if (form.left) {
      
      const newStartNum = resolveNum(form.range[1]) + 1
      if(newStartNum === Infinity) {
        ElMessage.error("无穷大不能作为起始值")
        return
      }
      formula.startNum = newStartNum === Infinity ? "∞" : newStartNum
    } else {
      const newEndNum = resolveNum(form.range[0]) - 1
      formula.endNum = newEndNum === Infinity ? "∞" : newEndNum
    }

    addParams.value.row.formula.splice(
      addParams.value.index + (form.left ? 0 : 1),
      0,
      {
        startNum: form.range[0] === Infinity ? "∞" : form.range[0],
        endNum: form.range[1] === Infinity ? "∞" : form.range[1],
        fromQuoteStartNum: form.fromQuoteStartNum,
        insertLeft: form.left,
        startAmount: form.start,
        quoteEachPiece: form.per,
        commonD: form.commonD
      }
    )
    addParams.value.row.product = cloneDeep(addParams.value.row.product)
    addParams.value.row.cateProduct = cloneDeep(addParams.value.row.cateProduct)
  }

  if (addParams.value.update) {
    const formula = addParams.value.row.formula[addParams.value.index]

    formula.startNum = form.range[0]
    formula.endNum = form.range[1]
    formula.fromQuoteStartNum = form.fromQuoteStartNum
    formula.insertLeft = form.left
    formula.startAmount = form.start
    formula.quoteEachPiece = form.per
    formula.commonD = form.commonD
    addParams.value.row.product = form.product
    addParams.value.row.cateProduct = form.cateProduct
  }
  dialogOpen.value = false
}

function handleCopy(row) {
  const newRow = cloneDeep({ ...row, default: false }) // 复制行并设置为非默认
  tableData.value.push(newRow) // 将新行添加到表格数据中
  emitData() // 触发数据变化事件
}
const delCate = (i, index) => {
  tableData.value[i].cateProduct[index].products.forEach((item) => {
    tableData.value[i].product = form.product.filter(
      (i) => i.finishedProductCode !== item.finishedProductCode
    )
  })
  tableData.value[i].cateProduct.splice(index, 1)
}
const changeProduct = (val, i, product, index) => {
  if (val) {
    tableData.value[index].product.push(product)
    tableData.value[index].cateProduct[i].products.push(product)
  } else {
    tableData.value[index].product = tableData.value[index].product.filter(
      (i) => i.finishedProductCode != product.finishedProductCode
    )
    tableData.value[index].cateProduct[i].products = tableData.value[
      index
    ].cateProduct[i].products.filter(
      (i) => i.finishedProductCode != product.finishedProductCode
    )
  }
}
const getCate = async () => {
  const res = await RequestAPI.getProductCategory({})
  const tree = arrayToTree(res.data, 'cateProductCode')
  addPropertyToTree(tree, 'cateName', 'cateProductCode')
  cateList.value = tree
}
const getProductList = async () => {
  const res = await RequestAPI.getProductList({
    category: [],
    code: '',
    conditions: '',
    page: 1,
    pageSize: 9999,
    type: 'GC-FP-TY-FULL'
  })
  if (res.code === 200) {
    productList.value = res.data.records
  }
}
const init = async () => {
  if(productList.value.length === 0 || cateList.value.length === 0) {
    await getProductList()
    await getCate()
  }

  tableData.value.forEach((item) => {
    item.product = item.product.map((item2) => {
      return productList.value.find(
        (i) => i.finishedProductCode == item2.finishedProductCode
      )
    })
    item.cateProduct = changeCate(item.product)
  })
}
const findRootCate = (code) => {
  const find = (currentCode) => {
    // 深度优先搜索查找当前分类
    const findCate = (list, code) => {
      for (const cate of list) {
        if (cate.cateProductCode === code) {
          return cate
        }
        if (cate.children && cate.children.length > 0) {
          const found = findCate(cate.children, code)
          if (found) return found
        }
      }
      return null
    }

    // 查找当前分类
    const currentCate = findCate(cateList.value, currentCode)
    if (!currentCate) return null

    // 如果当前分类没有父分类，返回当前分类
    if (currentCate.parentCateCode === '') {
      return currentCate
    }

    // 递归查找父分类
    const parentCate = findCate(cateList.value, currentCate.parentCateCode)

    // 如果父分类存在，继续递归查找
    if (parentCate) {
      return find(parentCate.cateProductCode)
    }

    // 如果父分类不存在，返回当前分类
    return currentCate
  }
  return find(code)
}

const changeCate = (val) => {
  const categoryArr = val.reduce((acc, item) => {
    const cateCode = item.productCateCode

    const rootCateCode = findRootCate(cateCode)

    const existingIndex = acc.findIndex(
      (group) => group.cateCode === rootCateCode
    )
    if (existingIndex === -1) {
      acc.push({
        cateCode: rootCateCode,
        cateName: rootCateCode.cateName,
        products: [item]
      })
    } else {
      acc[existingIndex].products.push(item)
    }
    return acc
  }, [])
  categoryArr.forEach(async (item) => {
    if (!item.productList) {
      let arr = getChildrenCateCodes(item.cateCode.cateProductCode)
      let array = []

      productList.value.forEach((product) => {
        let index = arr.findIndex((i) => i == product.productCateCode)
        if (index != -1) {
          array.push(product)
        }
      })
      item.productList = array
    }
  })
  return categoryArr
}
const getChildrenCateCodes = (cateProductCode) => {
  const result = []
  const findChildren = (node) => {
    result.push(node.cateProductCode)
    node.children.forEach((child) => {
      findChildren(child)
    })
  }
  cateList.value.forEach((node) => {
    if (node.cateProductCode === cateProductCode) {
      findChildren(node)
    }
  })
  return result
}
// onActivated(() => {
//   console.log(productList.value, 666)
//   console.log(cateList.value, 666)
// })
watch(
  () => tableData.value,
  () => {
    init()
  },
  { immediate: true }
)



emitData()
</script>
