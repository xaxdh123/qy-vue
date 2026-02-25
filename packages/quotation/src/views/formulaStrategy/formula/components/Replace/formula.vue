<template>
  <el-dialog
    v-model="props.open"
    :title="title"
    @closed="emit('close')"
    draggable
    close-on-press-escape
    :append-to-body="true"
    top="50px"
    z-index="2000"
    @opened="init"
  >
    <div v-loading="loading">
      <div style="height: 40px; padding-left: 44px">
        <span>选中的公式：</span
        ><el-tag v-if="selection">{{
          selection?.formulaTogetherVO?.tempFormulaTogetherVO?.formulaName ||
          selection?.formulaName
        }}</el-tag>
      </div>
      <div style="padding-left: 44px">
        <el-select
          v-model="widgetCode"
          @change="changeFormulaList"
          style="width: 240px"
        >
          <el-option
            v-for="item in widgetList"
            :key="item.finishedProductCode"
            :label="item.finishedProductName"
            :value="item.finishedProductCode"
          />
        </el-select>

        <el-select
          v-model="formulaCode"
          filterable
          placeholder="请输入公式名称"
          @change="search"
          style="margin-left: 30px; width: 240px"
        >
          <el-option
            v-for="item in widgetFormulaList"
            :key="item.formulaCode"
            :label="item.formulaName"
            :value="item.formulaCode"
          />
        </el-select>
      </div>
      <div style="height: 500px; overflow: auto">
        <ProductFormula
          v-if="detail"
          ref="product"
          :defaultData="detail"
          :show="true"
          :isStrategyTree="true"
          @select="select"
        ></ProductFormula>
      </div>
      <el-row justify="center">
        <el-button
          type="primary"
          style="width: 175px; margin-top: 30px"
          @click="getFormula"
          >确定</el-button
        >
      </el-row>
    </div>
  </el-dialog>
</template>
<script setup>
import ProductFormula from '@/components/ProductFormula/index.vue'
import AbstractStrategyTreeAPI from '@/api/__generated__/AbstractStrategyTree'
import { defineEmits, defineProps, ref } from 'vue'
import { ElMessage } from 'element-plus'
const props = defineProps({
  code: {
    type: String,
    default: ''
  },
  open: {
    type: Boolean,
    default: false
  },
  replace: {
    type: Object,
    default: null
  }
})
const title = ref('')
const emit = defineEmits()
const detail = ref()
const selection = ref()
const formulaList = ref([])
const formulaCode = ref('')
const loading = ref(true)
const widgetList = ref([])
const widgetCode = ref('')
const product = ref('')
const widgetFormulaList = ref([])
const init = async () => {
  const res = await AbstractStrategyTreeAPI.getStrategyTree({
    code: props.code
  })
  title.value = res.data.strategyTreeName
  detail.value = res.data.saleFinishedProductDetailsVo
  widgetList.value = JSON.parse(JSON.stringify(detail.value.widgetList))
  product.value = {
    finishedProductCode: detail.value.finishedProductCode,
    finishedProductName: detail.value.finishedProductName
  }
  widgetCode.value = detail.value.finishedProductCode
  widgetList.value.unshift(product.value)
  changeData(detail.value)
  loading.value = false
  formulaList.value = extractObjectsWithFormulaCode(detail.value)
  if (props.replace && props.replace.treeCode == props.code) {
    widgetCode.value = props.replace.productWidgetCode
    widgetFormulaList.value = formulaList.value.filter(
      (i) => i.productWidgetCode == props.replace.productWidgetCode
    )
    widgetFormulaList.value = removeDuplicatesByCode(widgetFormulaList.value)
    let arr2 = widgetFormulaList.value.filter(
      (i) => i.formulaCode == props.replace.formulaCode
    )
    if (arr2.length) {
      selection.value = arr2[0]
      formulaCode.value = props.replace.formulaCode
    }
  } else {
    widgetFormulaList.value = formulaList.value.filter(
      (i) => i.productWidgetCode == product.value.finishedProductCode
    )
    widgetFormulaList.value = removeDuplicatesByCode(widgetFormulaList.value)
  }
}
const select = (val) => {
  selection.value = val
}
const getFormula = () => {
  if (selection.value) {
    const body = {
      treeCode: props.code,
      strategyCode: selection.value.strategyCode,
      formulaCode: selection.value.formulaCode,
      productWidgetCode: selection.value.productWidgetCode
    }

    emit('save', body)
  } else {
    ElMessage.error('请选择公式')
  }
}
function extractObjectsWithFormulaCode(obj) {
  const extractedObjects = []

  function processObject(obj) {
    for (const key in obj) {
      if (obj.hasOwnProperty(key)) {
        // 如果属性是 formulaCode，则将对象添加到提取数组中
        if (key === 'formulaCode') {
          extractedObjects.push(obj)
        }

        // 如果属性是数组，遍历数组中的每个元素
        if (Array.isArray(obj[key])) {
          obj[key].forEach((item) => {
            // 对数组中的每个元素递归调用处理
            processObject(item)
          })
        } else if (typeof obj[key] === 'object') {
          // 如果属性是对象，递归调用处理
          processObject(obj[key])
        }
      }
    }
  }

  processObject(obj)
  return extractedObjects
}
const search = () => {
  let arr = widgetFormulaList.value.filter(
    (i) => i.formulaCode == formulaCode.value
  )
  selection.value = arr[0]
}
const changeData = (val) => {
  if (val.strategyVO) {
    if (val.materialAttrList) {
      val.materialAttrList.map((item) => {
        item.spuVoList.map((item2) => {
          if (item2.formulaTogetherVO) {
            item2.formulaTogetherVO.productWidgetCode = val.finishedProductCode

            item2.formulaTogetherVO.strategyCode = val.strategyVO.strategyCode
            item2.formulaTogetherVO.formulaCombinationVOList.map((item3) => {
              item3.productWidgetCode = val.finishedProductCode

              item3.strategyCode = val.strategyVO.strategyCode
            })
            if (item2.formulaTogetherVO.tempFormulaTogetherVO) {
              item2.formulaTogetherVO.tempFormulaTogetherVO.productWidgetCode =
                val.finishedProductCode

              item2.formulaTogetherVO.tempFormulaTogetherVO.strategyCode =
                val.strategyVO.strategyCode
              item2.formulaTogetherVO.tempFormulaTogetherVO.formulaCombinationVOList.map(
                (item3) => {
                  item3.productWidgetCode = val.finishedProductCode

                  item3.strategyCode = val.strategyVO.strategyCode
                }
              )
            }
          }
        })
      })
    }
    if (val.craftAttrList) {
      val.craftAttrList.map((item) => {
        item.craftVoList.map((item2) => {
          if (item2.formulaTogetherVO) {
            item2.formulaTogetherVO.productWidgetCode = val.finishedProductCode

            item2.formulaTogetherVO.strategyCode = val.strategyVO.strategyCode
            item2.formulaTogetherVO.formulaCombinationVOList.map((item3) => {
              item3.productWidgetCode = val.finishedProductCode

              item3.strategyCode = val.strategyVO.strategyCode
            })
            if (item2.formulaTogetherVO.tempFormulaTogetherVO) {
              item2.formulaTogetherVO.tempFormulaTogetherVO.productWidgetCode =
                val.finishedProductCode
              item2.formulaTogetherVO.tempFormulaTogetherVO.strategyCode =
                val.strategyVO.strategyCode
              item2.formulaTogetherVO.tempFormulaTogetherVO.formulaCombinationVOList.map(
                (item3) => {
                  item3.productWidgetCode = val.finishedProductCode
                  item3.strategyCode = val.strategyVO.strategyCode
                }
              )
            }
          }
        })
      })
    }
  }
  if (val.widgetList) {
    val.widgetList.map((item) => {
      changeData(item)
    })
  }
}
const changeFormulaList = (val) => {
  widgetFormulaList.value = formulaList.value.filter(
    (i) => i.productWidgetCode == val
  )
  widgetFormulaList.value = removeDuplicatesByCode(widgetFormulaList.value)
}
function removeDuplicatesByCode(array) {
  const uniqueCodes = {}
  return array.filter((item) => {
    if (item.formulaCode && !uniqueCodes[item.formulaCode]) {
      uniqueCodes[item.formulaCode] = true
      return true
    }
    return false
  })
}
</script>
