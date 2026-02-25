<template>
  <div class="app-container">
    <div class="title">
      <router-link
        to="/priceParameter/priceParameter/productParameterList"
        style="display: flex; flex-wrap: nowrap"
        class="hover:text-blue-500 transition-colors ml-2"
      >
        <el-icon :size="24">
          <Back />
        </el-icon>
        <h2>
          {{
            route.name == 'DetailProductStrategy'
              ? '产品参数详情'
              : '编辑产品参数'
          }}
        </h2></router-link
      >
    </div>
    <div class="centent" v-loading="loading">
      <ProductFormula
        v-if="tableData.length"
        ref="product"
        :isEdit="onlyready"
        :defaultData="tableData[0]"
        permission="quotation:product:"
        @change="getProductData"
      ></ProductFormula>
    </div>

    <!-- <div style="margin-top: 180px">
      <Log v-if="route.query.code" :code="route.query.code"></Log>
    </div> -->
  </div>
</template>
<script setup>
import { ref, onActivated, computed } from 'vue'
import { ProductAPI } from '@/api/__generated__/index.ts'
import Log from '@/components/Log'
import { useRoute } from 'vue-router'
import ProductFormula from '@/components/ProductFormula/index.vue'
import { useBottomBar, usePinyin } from '@qiyin/hooks'
import router from '@/router'
import { ElButton, ElMessage } from 'element-plus'

const route = useRoute()
const { getProductTemplateTree, saveProductTemplateTree } = ProductAPI
const product = ref(null)
const tableData = ref([])
const submitLoading = ref(false)
const prodErrorList = ref([])
const onlyready = computed(() => {
  return route.name == 'DetailProductStrategy'
})

const loading = ref(false)

const getProductData = async () => {
  loading.value = true
  const res = await getProductTemplateTree({ code: route.query.code })
  tableData.value[0] = res.data
  loading.value = false
}
getProductData()
const save = async () => {
  prodErrorList.value = []
  let obj = deepClone(product.value.tableData[0])
  removeElementsByKey([obj], 'id')
  let flag = true
  const body = {
    finishedProductCode: obj.finishedProductCode,
    finishedProductName: obj.finishedProductName,
    expansionRel: obj.expansionList.length ? true : false,
    widgetRelList: [],
    strategyCode: '',
    strategyName: '',
    strategyResultType: '',
    valueRelList: []
  }

  // 收集需要更新的公式接口请求
  const formulaRequests = []

  // 处理主产品的面积、重量、体积公式
  if (obj.areaFormulaRelVO) {
    const areaBody = {
      finishedProductCode: obj.finishedProductCode,
      formulaCode: obj.areaFormulaRelVO.areaFormulaCode,
      attrSuperCode: obj.attrSuperCode,
      mainProductCode: obj.attrSuperCode ?? obj.finishedProductCode
    }
    formulaRequests.push(ProductAPI.saveProductAreaFormula(areaBody))
  }

  if (obj.weightFormulaRelVO) {
    const weightBody = {
      finishedProductCode: obj.finishedProductCode,
      formulaCode: obj.weightFormulaRelVO.weightFormulaCode,
      attrSuperCode: obj.attrSuperCode,
      mainProductCode: obj.attrSuperCode ?? obj.finishedProductCode
    }
    formulaRequests.push(ProductAPI.saveProductWeightFormula(weightBody))
  }

  if (obj.volumeFormulaRelVO) {
    const volumeBody = {
      finishedProductCode: obj.finishedProductCode,
      formulaCode: obj.volumeFormulaRelVO.volumeFormulaCode,
      attrSuperCode: obj.attrSuperCode,
      mainProductCode: obj.attrSuperCode ?? obj.finishedProductCode
    }
    formulaRequests.push(ProductAPI.saveProductVolumeFormula(volumeBody))
  }

  if (obj.strategyVO) {
    body.strategyCode = obj.strategyVO.strategyCode
    body.strategyName = obj.strategyVO.strategyName
    body.strategyResultType = obj.strategyVO.strategyResultType
    if (obj.material) {
      obj.material.map((item2) => {
        let obj4 = {
          mateOrCraftCode: item2.originMaterialSpuCode,
          mateOrCraftName: item2.materialSpuName,
          valueKeyType: 'GC_SFROM_MK'
        }
        if (item2.formulaTogetherVO) {
          obj4.formulaCode = item2.formulaTogetherVO.formulaCode
        } else {
          flag = false
          let obj10 = {
            prodName: obj.finishedProductName,
            mateOrCraftName: item2.materialSpuName
          }
          prodErrorList.value.push(obj10)
        }
        body.valueRelList.push(obj4)
      })
    }
    if (obj.craft) {
      obj.craft?.map((item2) => {
        let obj4 = {
          mateOrCraftCode: item2.effectCraftCode,
          mateOrCraftName: item2.effectCraftName,
          valueKeyType: 'GC_SFROM_CRAFT'
        }
        if (item2.formulaTogetherVO) {
          obj4.formulaCode = item2.formulaTogetherVO.formulaCode
        } else {
          flag = false
          let obj10 = {
            prodName: obj.finishedProductName,
            mateOrCraftName: item2.effectCraftName
          }
          prodErrorList.value.push(obj10)
        }
        body.valueRelList.push(obj4)
      })
    }
  }
  let arr = []
  obj.widgetList.map((item) => {
    let obj2 = {
      finishedProductCode: item.finishedProductCode,
      finishedProductName: item.finishedProductName,
      expansionRel: item.expansionList.length ? true : false,
      strategyCode: '',
      strategyName: '',
      strategyResultType: '',
      valueRelList: [],
      attrSuperCode: item.attrSuperCode
    }

    // 处理子部件的面积、重量、体积公式
    if (item.areaFormulaRelVO) {
      const areaBody = {
        finishedProductCode: item.finishedProductCode,
        formulaCode: item.areaFormulaRelVO.areaFormulaCode,
        attrSuperCode: item.attrSuperCode,
        mainProductCode: item.attrSuperCode ?? item.finishedProductCode
      }
      formulaRequests.push(ProductAPI.saveProductAreaFormula(areaBody))
    }

    if (item.weightFormulaRelVO) {
      const weightBody = {
        finishedProductCode: item.finishedProductCode,
        formulaCode: item.weightFormulaRelVO.weightFormulaCode,
        attrSuperCode: item.attrSuperCode,
        mainProductCode: item.attrSuperCode ?? item.finishedProductCode
      }
      formulaRequests.push(ProductAPI.saveProductWeightFormula(weightBody))
    }

    if (item.volumeFormulaRelVO) {
      const volumeBody = {
        finishedProductCode: item.finishedProductCode,
        formulaCode: item.volumeFormulaRelVO.volumeFormulaCode,
        attrSuperCode: item.attrSuperCode,
        mainProductCode: item.attrSuperCode ?? item.finishedProductCode
      }
      formulaRequests.push(ProductAPI.saveProductVolumeFormula(volumeBody))
    }

    if (item.strategyVO) {
      obj2.strategyCode = item.strategyVO.strategyCode
      obj2.strategyName = item.strategyVO.strategyName
      obj2.strategyResultType = item.strategyVO.strategyResultType

      if (item.material) {
        item.material.map((item2) => {
          let obj4 = {
            mateOrCraftCode: item2.originMaterialSpuCode,
            mateOrCraftName: item2.materialSpuName,
            valueKeyType: 'GC_SFROM_MK'
          }
          if (item2.formulaTogetherVO) {
            obj4.formulaCode = item2.formulaTogetherVO.formulaCode
          } else {
            flag = false
            let obj10 = {
              prodName: item.finishedProductName,
              mateOrCraftName: item2.materialSpuName
            }
            prodErrorList.value.push(obj10)
          }
          obj2.valueRelList.push(obj4)
        })
      }
      if (item.craft) {
        item.craft?.map((item2) => {
          let obj4 = {
            mateOrCraftCode: item2.effectCraftCode,
            mateOrCraftName: item2.effectCraftName,
            valueKeyType: 'GC_SFROM_CRAFT'
          }
          if (item2.formulaTogetherVO) {
            obj4.formulaCode = item2.formulaTogetherVO.formulaCode
          } else {
            flag = false
            let obj10 = {
              prodName: item.finishedProductName,
              mateOrCraftName: item2.effectCraftName
            }
            prodErrorList.value.push(obj10)
          }
          obj2.valueRelList.push(obj4)
        })
      }
    }
    body.widgetRelList.push(obj2)
  })

  // console.log(222222, body, formulaRequests)
  // return

  // 先并行执行所有公式接口请求
  if (formulaRequests.length > 0) {
    try {
      await Promise.allSettled(formulaRequests)
    } catch (err) {
      console.error('公式接口请求失败:', err)
      ElMessage.error('公式保存失败')
      submitLoading.value = false
      return
    }
  }

  if (flag) {
    submitLoading.value = true
    try {
      const data = await saveProductTemplateTree(body)
      isSubmit.value = true
      ElMessage({
        message: '提交产品策略成功',
        type: 'success'
      })
      router.push({ path: 'productParameterList' })
      submitLoading.value = false
    } catch (err) {
      submitLoading.value = false
    }
  } else {
    let str = ''
    prodErrorList.value.map((item) => {
      str += `${item.prodName}:${item.mateOrCraftName}`
    })
    str += '的公式为空'
    ElMessage.error(str)
    submitLoading.value = false
  }
}
function removeElementsByKey(arr, key) {
  // 遍历数组
  for (let i = 0; i < arr.length; i++) {
    const item = arr[i]

    // 检查当前元素是否为对象
    if (typeof item === 'object' && item !== null) {
      // 检查当前元素是否具有 key 属性
      if (item.hasOwnProperty(key)) {
        // 删除当前元素的 key 属性
        delete item[key]
      }

      // 递归处理当前元素的子元素（如果有）
      for (const prop in item) {
        if (Array.isArray(item[prop])) {
          removeElementsByKey(item[prop], key)
        } else if (typeof item[prop] === 'object' && item[prop] !== null) {
          removeElementsByKey([item[prop]], key)
        }
      }
    }
  }
}
const chegnobj = (obj, flag) => {
  if (obj.craftAttrList) {
    obj.craftAttrList.map((item) => {
      item.craftVoList = []
    })
    obj.craft.map((item) => {
      if (item.formulaTogetherVO == null) {
        flag = false
      }
      obj.craftAttrList.map((item2) => {
        if (item.parent == item2.attrCode) {
          item2.craftVoList.push(item)
        }
      })
    })
  }
  if (obj.materialAttrList) {
    obj.materialAttrList.map((item) => {
      item.spuVoList = []
    })

    obj.material.map((item) => {
      if (item.formulaTogetherVO == null) {
        flag = false
      }
      obj.materialAttrList.map((item2) => {
        if (item.parent == item2.attrCode) {
          item2.spuVoList.push(item)
        }
      })
    })
  }

  delete obj.material
  delete obj.craft

  if (obj.widgetList && obj.widgetList.length) {
    obj.widgetList.map((item) => {
      chegnobj(item)
    })
  }
  return flag
}
function deepClone(obj) {
  // 首先检查如果 obj 是 null 或不是对象，则直接返回它本身
  if (obj === null || typeof obj !== 'object') {
    return obj
  }

  // 根据 obj 的类型创建一个新的空对象或数组
  const clone = Array.isArray(obj) ? [] : {}

  // 遍历原始对象的所有属性
  for (const key in obj) {
    if (Object.hasOwnProperty.call(obj, key)) {
      // 递归调用 deepClone 来复制属性值
      clone[key] = deepClone(obj[key])
    }
  }

  return clone
}

useBottomBar((h) => {
  return route.name === 'DetailProductStrategy'
    ? null
    : h('div', {}, [
        h(
          ElButton,
          {
            type: 'primary',
            loading: submitLoading.value,
            onClick() {
              save()
            }
          },
          { default: () => '提交' }
        )
      ])
})

const isSubmit = ref(false)
const isEditValue = ref()
isEditValue.value = route.query.code
onActivated(() => {
  if (isEditValue.value !== route.query.code) {
    getProductData()
    isEditValue.value = route.query.code
  } else {
    if (isSubmit.value) {
      isSubmit.value = false
      getProductData()
    }
  }
  // if (route.name !== 'DetailProductStrategy') {
  //   useBottomBar((h) => {
  //     return h('div', {}, [
  //       h(
  //         ElButton,
  //         {
  //           type: 'primary',
  //           loading: submitLoading.value,
  //           onClick() {
  //             save()
  //           }
  //         },
  //         { default: () => '提交' }
  //       )
  //     ])
  //   })
  // }
})
</script>
<style scoped lang="scss">
.tag {
  margin-right: 5px;
  margin-top: 5px;
}
.btn {
  margin-right: 5px;
  cursor: pointer;
  color: #2d6dff;
}
.button {
  width: 320px;
  margin-top: 100px;
}
.centent {
  width: 90%;
  min-height: 600px;
  margin: 0 auto;
}
h2 {
  display: inline-block;
  margin: 0;
}
.title {
  width: 90%;
  margin: 0 auto;
}
</style>
