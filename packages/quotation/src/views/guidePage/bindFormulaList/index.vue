<template>
  <div class="flex flex-col h-full" v-loading="loading">
    <div class="w-[80%] mx-auto my-[35px] overflow-y-auto scroll-container">
      <div class="w-full h-full flex flex-col justify-center items-center">
        <div class="flex w-full justify-end mb-4">
          <el-button
            type="primary"
            @click="copyFormula"
            v-if="activeStep == 4 || activeStep == 0"
          >
            {{ activeStep == 0 ? '复制展开方式' : '复制策略' }}
          </el-button>
        </div>
        <!-- <div class="w-full">
          <ProductList
            :data="tableData"
            :another-data="widgetList"
            :now-step="activeStep"
            ref="tableDataRef"
          />
        </div>
        <ProductList
          class="mt-[-1px]"
          :data="widgetList"
          :another-data="tableData"
          v-if="widgetList.length"
          :depth="1"
          :now-step="activeStep"
          ref="widgetListRef"
        /> -->
        <div class="w-full h-full mt-5">
          <tableView
            :treeProd="tableData"
            :now-step="activeStep"
            :expanList="expanList"
            :formulaList="formulaList"
            :strategy="strategyList"
            @changeProduct="changeProduct"
          ></tableView>
        </div>
      </div>
    </div>
  </div>
  <CopyExpansion
    v-if="dialogFlag"
    :open="dialogFlag"
    :widgetList="tableData[0]"
    @close="dialogFlag = false"
    @save="saveProduct"
  ></CopyExpansion>
  <SaveStrategy
    v-if="dialogFlag2"
    :open="dialogFlag2"
    :widgetList="tableData[0]"
    @close="dialogFlag2 = false"
    @save="saveProduct2"
  ></SaveStrategy>
</template>

<script setup>
import { onActivated, onDeactivated, ref, watch } from 'vue'
import guidePageStore from '@/store/modules/guidePage'
import to from 'await-to-js'
import ProductList from './list/index.vue'
import tableView from './list/tableView.vue'

import CopyExpansion from '@/components/ProductFormula/CopyExpansion.vue'
import SaveStrategy from '@/components/ProductFormula/strategy.vue'

import { ProductAPI } from '@/api/__generated__'
import { copy } from '@qiyin/utils'
import { formatParams } from '@qiyin/components/productPreview/utils'
import { nestedWidgets } from '@qiyin/utils'
import { cloneDeep } from 'lodash-es'
const {
  saveSaleFinishProductExpansionRel,
  saveProductWeightFormula,
  saveProductVolumeFormula,
  saveProductAreaFormula,
  getProductTemplateTree,
  saveProductTemplateTree
} = ProductAPI

const activeStep = ref(0)
const tableData = ref([])
const widgetList = ref([])
const viewData = ref([])
const store = guidePageStore()

const tableDataRef = ref(null)
const widgetListRef = ref(null)
const loading = ref(false)
const expanList = ref()
const formulaList = ref()
const strategyList = ref()
const dialogFlag = ref(false)
const dialogFlag2 = ref(false)

const props = defineProps({
  step: {
    type: Number,
    default: 0
  }
})

watch(
  () => props.step,
  (newVal) => {
    activeStep.value = newVal - 1
    console.log(activeStep.value)
  },
  {
    immediate: true
  }
)

const copyFormula = () => {
  if (activeStep.value == 0) {
    dialogFlag.value = true
  } else {
    dialogFlag2.value = true
  }
}

const handleSave = async () => {
  const body = {
    finishedProductCode: ' ',
    formulaCode: [],
    attrSuperCode: ''
  }
  const getAllItems = (items) => {
    return items.reduce((acc, item) => {
      acc.push(cloneDeep(item))
      if (item.widgetList && item.widgetList.length) {
        acc = acc.concat(getAllItems(item.widgetList))
      }
      return acc
    }, [])
  }

  let uniqueItems = getAllItems([...tableData.value])
  uniqueItems = uniqueItems.filter(
    (item, index, self) =>
      index ===
      self.findIndex(
        (t) =>
          t.attrSuperCode === item.attrSuperCode &&
          t.finishedProductCode === item.finishedProductCode
      )
  )
  try {
    let isSuccess = false
    switch (activeStep.value) {
      case 0:
        const expansionProcessList = uniqueItems.map(async (item) => {
          const arr = item.expansionList.map((epan) => {
            if (typeof epan === 'string') {
              // 处理字符串类型的epan
              return epan
            } else {
              return epan.expansionCode
            }
          })
          if (item.expancode) {
            item.expancode.forEach((i) => {
              arr.push(i)
            })
          }

          // 避免复用 body，确保每次创建新对象
          const body = {
            finishedProductCode: item.finishedProductCode,
            formulaCode: arr,
            attrSuperCode: item.attrSuperCode
          }

          return to(saveSaleFinishProductExpansionRel(body))
        })

        const expansionResults = await Promise.allSettled(expansionProcessList)
        console.log(expansionProcessList, expansionResults, 222)
        const expansionErrors = expansionResults.filter(
          (res) => res.status === 'rejected'
        )
        // 只有在所有请求都成功的情况下才执行 getData
        if (expansionErrors.length === 0) {
          await getData()
          isSuccess = true

          // ElMessage.success('绑定展开公式成功')
        } else {
          isSuccess = false
          ElMessage.error('绑定展开公式失败', expansionErrors)
        }
        break
      case 1:
        const weightProcessList = uniqueItems.map(async (item) => {
          const arr = item.weightFormulaRelVO
            ? item.weightFormulaRelVO.weightFormulaCode
            : null
          // 避免复用 body，确保每次创建新对象
          const body = {
            finishedProductCode: item.finishedProductCode,
            formulaCode: arr,
            attrSuperCode: item.attrSuperCode
          }

          return to(saveProductWeightFormula(body))
        })
        const weightResults = await Promise.allSettled(weightProcessList)

        const weightErrors = weightResults.filter(
          (res) => res.status === 'rejected'
        )

        // 只有在所有请求都成功的情况下才执行 getData
        if (weightErrors.length === 0) {
          await getData()
          isSuccess = true
          // ElMessage.success('绑定重量公式成功')
        } else {
          isSuccess = false
          ElMessage.error('绑定重量公式失败', weightErrors)
        }
        break
      case 2:
        const volumeProcessList = uniqueItems.map(async (item) => {
          const arr = item.volumeFormulaRelVO
            ? item.volumeFormulaRelVO.volumeFormulaCode
            : null
          // 避免复用 body，确保每次创建新对象
          const body = {
            finishedProductCode: item.finishedProductCode,
            formulaCode: arr,
            attrSuperCode: item.attrSuperCode
          }

          return to(saveProductVolumeFormula(body))
        })
        const volumeResults = await Promise.allSettled(volumeProcessList)

        const volumeErrors = volumeResults.filter(
          (res) => res.status === 'rejected'
        )

        // 只有在所有请求都成功的情况下才执行 getData
        if (volumeErrors.length === 0) {
          await getData()
          isSuccess = true
          // ElMessage.success('绑定体积公式成功')
        } else {
          isSuccess = false
          ElMessage.error('绑定体积公式失败', volumeErrors)
        }
        break
      case 3:
        const areaProcessList = uniqueItems.map(async (item) => {
          const arr = item.areaFormulaRelVO
            ? item.areaFormulaRelVO.areaFormulaCode
            : null
          // 避免复用 body，确保每次创建新对象
          const body = {
            finishedProductCode: item.finishedProductCode,
            formulaCode: arr,
            attrSuperCode: item.attrSuperCode
          }

          return to(saveProductAreaFormula(body))
        })
        const areaResults = await Promise.allSettled(areaProcessList)

        const areaErrors = areaResults.filter(
          (res) => res.status === 'rejected'
        )

        // 只有在所有请求都成功的情况下才执行 getData
        if (areaErrors.length === 0) {
          await getData()
          isSuccess = true
          // ElMessage.success('绑定面积公式成功')
        } else {
          isSuccess = false
          ElMessage.error('绑定面积公式失败', areaErrors)
        }
        break
      case 4:
        // const hasEmptyStrategy = [...tableData.value, ...widgetList.value].some(
        //   (item) => !item.strategyVO?.strategyCode
        // )

        // if (hasEmptyStrategy) {
        //   isSuccess = false
        //   ElMessage.warning('有产品或部件的策略为空，请先配置策略')
        //   break
        // }

        const body = {
          finishedProductCode: null,
          strategyCode: null,
          strategyName: null,
          expansionRel: false,
          finishedProductName: null,
          widgetRelList: []
        }
        // tableData.value.forEach((item) => {
        //   body.finishedProductCode = item.finishedProductCode
        //   body.strategyCode = item.strategyVO?.strategyCode ?? null
        //   body.strategyName = item.strategyVO?.strategyName ?? null
        //   body.finishedProductName = item.finishedProductName
        //   item.expansionList.length > 0
        //     ? (body.expansionRel = true)
        //     : (body.expansionRel = false)
        // })

        uniqueItems.forEach((item, index) => {
          if (index === 0) {
            body.finishedProductCode = item.finishedProductCode
            body.strategyCode = item.strategyVO?.strategyCode ?? null
            body.strategyName = item.strategyVO?.strategyName ?? null
            body.finishedProductName = item.finishedProductName
            item.expansionList.length > 0
              ? (body.expansionRel = true)
              : (body.expansionRel = false)
          } else {
            const obj1 = {
              finishedProductCode: item.finishedProductCode,
              strategyCode: item.strategyVO?.strategyCode ?? null,
              strategyName: item.strategyVO?.strategyName ?? null,
              attrSuperCode: item.attrSuperCode,
              expansionRel: item.expansionList.length > 0 ? true : false,
              strategyResultType: item.strategyVO?.strategyResultType ?? null
            }
            body.widgetRelList.push(obj1)
          }
        })

        // console.log('32113312', body)

        const [strategyErrors, strategyResults] = await to(
          saveProductTemplateTree(body)
        )

        // 只有在所有请求都成功的情况下才执行 getData
        if (!strategyErrors) {
          await getData()
          isSuccess = true
          // ElMessage.success('绑定策略成功')
        } else {
          isSuccess = false
          ElMessage.error('绑定策略失败', strategyErrors)
        }
        break
      default:
        break
    }
    console.log('执行了')
    return { isSuccess }
  } finally {
    // stepList.value[activeStep.value].isDone = true
    // store.setStepList(stepList.value)
  }
}

const saveProduct = async (val) => {
  dialogFlag.value = false
  console.log(val, 3131232131221)
  if (val.length) {
    let arr = []
    val.map((item) => {
      let obj = {
        finishedProductCode: item.finishedProductCode,
        formulaCode: item.expansionCodeList,
        attrSuperCode: item.attrSuperCode,
        primeExpansion: item.expansionList
          .filter((i) => i.flag)
          .map((i) => i.expansionCode)
      }
      arr.push(obj)
    })

    const res = await ProductAPI.batchCopyExpansion(arr)
    if (res.code === 200) {
      await getData()
      ElMessage.success('复制成功')
    }
  }
}
const saveProduct2 = async (val) => {
  dialogFlag2.value = false
  val[0].widgetRelList = []

  val.map((item, index) => {
    delete item.material
    delete item.craft
    if (index !== 0) {
      val[0].widgetRelList.push(item)
    }
  })

  if (val.length) {
    const res = await saveProductTemplateTree(val[0])
    if (res.code === 200) {
      await getData()
      ElMessage.success('绑定成功')
    }
  }
}

defineExpose({
  handleSave: handleSave
})

onActivated(async () => {
  await getData()
})

const setData = () => {
  tableData.value.craftList = (tableData.value.craftAttrList ?? []).flatMap(
    (li) => li.craftVoList ?? []
  )

  tableData.value.materialList = (
    tableData.value.materialAttrList ?? []
  ).flatMap((li) => li.spuVoList ?? [])

  tableData.value.expansionList = tableData.value.expansionList ?? []
  // tableData.value.strategyVO = tableData.value.strategyVO ?? null

  tableData.value = [tableData.value]

  if (widgetList.value.length) {
    widgetList.value.forEach((item) => {
      item.craftList = (item.craftAttrList ?? []).flatMap(
        (li) => li.craftVoList ?? []
      )

      item.materialList = (item.materialAttrList ?? []).flatMap(
        (li) => li.spuVoList ?? []
      )

      item.expansionList = item.expansionList ?? []
      // item.strategyVO = item.strategyVO ?? null
    })
  }

  function initWidgetList(list) {
    list.forEach((item) => {
      if (!item.id) item.id = 'id_' + Math.random().toString(36).substr(2, 9)
      if (!item.expansionList) item.expansionList = []
      if (item.widgetList?.length) initWidgetList(item.widgetList)
    })
    return list
  }

  tableData.value = initWidgetList(tableData.value)
  widgetList.value = initWidgetList(widgetList.value)

  console.log('data', tableData.value, widgetList.value)
}

const updateStepStatus = () => {
  // const data = tableData.value[0]
  // const setStep = (index, isDoneCondition) => {
  //   stepList.value[index].isDone = isDoneCondition
  // }
  // // console.log('#2121331312', data)
  // setStep(0, !!data.expansionList?.length)
  // setStep(1, !!data.weightFormulaRelVO?.weightFormulaCode)
  // setStep(2, !!data.volumeFormulaRelVO?.volumeFormulaCode)
  // setStep(3, !!data.areaFormulaRelVO?.areaFormulaCode)
  // if (!data.strategyVO?.strategyCode) {
  //   setStep(4, false)
  //   return
  // }
  // widgetList.value.forEach((item) => {
  //   if (!item.strategyVO?.strategyCode) {
  //     setStep(4, false)
  //     return
  //   }
  // })
}

const getData = async () => {
  loading.value = true

  const [err, res] = await to(
    ProductAPI.getProductTemplateTree({
      code: store.productCode
    })
  )
  if (!err) {
    const data = res.data

    tableData.value = data
    widgetList.value = data.widgetList
    setData()
    let arr = getExpandList()
    expanList.value = arr[0]
    formulaList.value = arr[1]
    strategyList.value = arr[2]

    loading.value = false
  }

  updateStepStatus()
}
const getExpandList = () => {
  let arr = []
  let arr2 = []
  let arr3 = []
  const expand = (data, array) => {
    data.forEach((item) => {
      if (item.expansionList.length) {
        array.push(...item.expansionList)
      }
      if (item.widgetList && item.widgetList.length) {
        expand(item.widgetList, array)
      }
    })
  }
  const formula = (data, array) => {
    data.forEach((item) => {
      if (item.volumeFormulaRelVO) {
        item.volumeFormulaRelVO.formulaCode =
          item.volumeFormulaRelVO.volumeFormulaCode
        item.volumeFormulaRelVO.formulaName =
          item.volumeFormulaRelVO.volumeFormulaName
        array.push(item.volumeFormulaRelVO)
      }
      if (item.areaFormulaRelVO) {
        item.areaFormulaRelVO.formulaCode =
          item.areaFormulaRelVO.areaFormulaCode
        item.areaFormulaRelVO.formulaName =
          item.areaFormulaRelVO.areaFormulaName
        array.push(item.areaFormulaRelVO)
      }
      if (item.weightFormulaRelVO) {
        item.weightFormulaRelVO.formulaCode =
          item.weightFormulaRelVO.weightFormulaCode
        item.weightFormulaRelVO.formulaName =
          item.weightFormulaRelVO.weightFormulaName
        array.push(item.weightFormulaRelVO)
      }
      if (item.widgetList && item.widgetList.length) {
        formula(item.widgetList, array)
      }
    })
  }
  const strategy = (data, array) => {
    data.forEach((item) => {
      if (item.strategyVO) {
        array.push(item.strategyVO)
      }
      if (item.widgetList && item.widgetList.length) {
        strategy(item.widgetList, array)
      }
    })
  }
  expand(tableData.value, arr)
  formula(tableData.value, arr2)
  strategy(tableData.value, arr3)
  return [arr, arr2, arr3]
}
const changeProduct = (val, product, type) => {
  const updateProductExpansion = (id, newExpansionList) => {
    const findAndUpdate = (data) => {
      for (const item of data) {
        if (item.id == id) {
          item[type] = newExpansionList
        }
        if (item.widgetList && item.widgetList.length) {
          findAndUpdate(item.widgetList)
        }
      }
    }
    findAndUpdate(tableData.value)
  }
  updateProductExpansion(product.id, val)
}
</script>

<style lang="scss" scoped>
:deep .el-step__title {
  font-size: 13px;
}

:deep(.el-step__icon.is-icon) {
  width: auto;
}
:deep(.is-success) {
  .el-step__line {
    background-color: var(--el-color-success);
  }
}

.scroll-container {
  &::-webkit-scrollbar {
    width: 6px;
    background-color: #f5f5f5;
    border-radius: 3px;
  }

  &::-webkit-scrollbar-thumb {
    background-color: #c1c1c1;
    border-radius: 3px;
    width: 6px;
  }
}
</style>
