<template>
  <el-row
    class="my-4"
    justify="end"
    style="width: 100%"
    v-if="!isStrategyTree && !show"
  >
    <div>
      <el-button @click="dialogFlag2 = true" :disabled="onlyready"
        >绑定策略
      </el-button>
      <el-button @click="dialogFlag = true" :disabled="onlyready"
        >复制展开方式
      </el-button>
      <el-button @click="expand(true)" :disabled="onlyready">展开</el-button>
      <el-button @click="expand(false)" :disabled="onlyready">折叠</el-button>
    </div>
  </el-row>

  <ProductUnit
    ref="productRef"
    :data="tableData"
    :is-strategy-tree="props.isStrategyTree"
    :onlyRead="onlyready"
    :treeCode="props.treeCode"
    :show="props.show"
  />

  <!-- 复制展开方式 -->
  <CopyExpansion
    v-if="dialogFlag"
    :open="dialogFlag"
    :widgetList="tableData[0]"
    @close="dialogFlag = false"
    @save="saveProduct"
  ></CopyExpansion>

  <!-- 绑定策略 -->
  <SaveStrategy
    v-if="dialogFlag2"
    :open="dialogFlag2"
    :widgetList="tableData[0]"
    @close="dialogFlag2 = false"
    @save="saveProduct2"
  ></SaveStrategy>
</template>
<script setup>
import {
  reactive,
  ref,
  computed,
  nextTick,
  onMounted,
  defineEmits,
  defineProps
} from 'vue'
import { ProductAPI } from '@/api/__generated__/index.ts'
import SelectRadioFormula from '@/components/SelectRadioFormula/index.vue'
import qySelectAdd from '@qiyin/components/qySelectAdd'
import { useRoute } from 'vue-router'
import CorrelationFormula from './CorrelationFormula.vue'
// import AssemblyUnit from './AssemblyUnit.vue'
// import AssemblyUnit2 from './AssemblyUnit2.vue'
import Expansion from './expansion/Add.vue'
import Strategy from '@/components/selectRadioStrategy'
import SelectVariable from '@/components/SelectVariable'
import router from '@/router'
import { useCol } from '@qiyin/hooks'
import InputParamGroup from './InputParamGroup.vue'
import { ElButton, ElMessage } from 'element-plus'
import CopyExpansion from './CopyExpansion.vue'
import SaveStrategy from './strategy.vue'
import to from 'await-to-js'
import ProductUnit from './component/ProductUnit.vue'
const props = defineProps({
  isStrategyTree: {
    type: Boolean,
    default: false
  },
  propductCode: {
    type: String,
    default: ''
  },
  isEdit: {
    type: Boolean,
    default: false
  },
  defaultData: {
    type: Object,
    default: {}
  },
  show: {
    type: Boolean,
    default: false
  },
  treeCode: {
    type: String,
    default: null
  },
  permission: {
    type: String,
    default: ''
  }
})
const emit = defineEmits()
const route = useRoute()
const {
  getProductTemplateTree,
  saveProductTemplateTree,
  saveSaleFinishProductExpansionRel
} = ProductAPI
const tableData = ref([])
const dialogFlag = ref(false)
const dialogFlag2 = ref(false)
const formula = ref()
// const formula2 = ref()
// const formulaFlag = ref(false)
const variableFlag = ref(false)
const onlyready = ref(props.isEdit)
const inputParamGroupFlag = ref(false)
const row = ref()
const productRef = ref()

defineExpose({
  tableData
})

function setUniqueId(obj) {
  const id = Date.now().toString(36) + Math.random().toString(36).substr(2, 5) // 生成唯一ID的函数，你可以根据需要实现它

  // 给当前对象设置唯一ID
  obj.id = id

  // 递归处理对象下的所有子对象
  for (const key in obj) {
    if (obj[key] !== null && typeof obj[key] === 'object') {
      setUniqueId(obj[key])
    } else if (Array.isArray(obj[key]) && obj[key].length > 0) {
      obj[key].forEach((item) => {
        if (item !== null && typeof item === 'object') {
          setUniqueId(item)
        }
      })
    }
  }
}

const openVariable = (val) => {
  if (!onlyready.value) {
    formula.value = val
    variableFlag.value = true
  }
}
const chgeData = (obj) => {
  let arr = []
  let arr2 = []
  if (obj.materialAttrList) {
    obj.materialAttrList.forEach((item) => {
      if (item.spuVoList) {
        item.spuVoList.forEach((item2) => {
          item2.parent = item.attrCode
          arr.push(item2)
        })
      }
    })
    obj.material = arr
  }
  if (obj.craftAttrList) {
    obj.craftAttrList.forEach((item) => {
      if (item.craftVoList) {
        item.craftVoList.forEach((item2) => {
          item2.parent = item.attrCode
          arr2.push(item2)
        })
      }
    })
    obj.craft = arr2
    obj.craft.forEach((item) => {
      item.widgetList = []
      if (item.proprietaryCraftAttrRels) {
        item.proprietaryCraftAttrRels.forEach((item2) => {
          if (item2.productVoList) {
            item2.productVoList.forEach((item3) => {
              item.widgetList.push(item3)
            })
          }
        })
      }
    })
  }

  if (obj.areaFormulaRelVO) {
    obj.areaFormulaRelVO.formulaCode = obj.areaFormulaRelVO.areaFormulaCode
    obj.areaFormulaRelVO.formulaName = obj.areaFormulaRelVO.areaFormulaName
  }

  if (obj.weightFormulaRelVO) {
    obj.weightFormulaRelVO.formulaCode =
      obj.weightFormulaRelVO.weightFormulaCode
    obj.weightFormulaRelVO.formulaName =
      obj.weightFormulaRelVO.weightFormulaName
  }
  if (obj.volumeFormulaRelVO) {
    obj.volumeFormulaRelVO.formulaCode =
      obj.volumeFormulaRelVO.volumeFormulaCode
    obj.volumeFormulaRelVO.formulaName =
      obj.volumeFormulaRelVO.volumeFormulaName
  }

  if (obj.widgetList && obj.widgetList.length) {
    obj.widgetList.forEach((item) => {
      chgeData(item)
    })
  }
}

watch(
  () => props.defaultData,
  () => {
    if (props.defaultData.finishedProductCode) {
      tableData.value[0] = props.defaultData
      chgeData(tableData.value[0])
      setUniqueId(tableData.value[0])
      console.log('init', props.defaultData, tableData.value)
    }
  },
  { immediate: true }
)

const dbSelect = (val) => {
  if (props.show) {
    if (val.formulaCode == null && val.formulaTogetherVO == null) return
    let body = {
      ...val
    }
    if (val.formulaCode) {
      body.formulaCode = val.formulaCode
    } else {
      body.formulaCode = val.formulaTogetherVO.formulaCode
      body.formulaName = val.formulaTogetherVO.formulaName
    }
    if (val.isWidget) {
      tableData.value[0].widgetList.map((item) => {
        if (item.finishedProductCode == val.isWidget) {
          body.strategyCode = item.strategyVO.strategyCode
          body.productWidgetCode = val.isWidget
        }
      })
    } else {
      body.productWidgetCode = tableData.value[0].finishedProductCode
      body.strategyCode = tableData.value[0].strategyVO.strategyCode
    }
    emit('select', body)
  }
}

const saveProduct = async (val) => {
  dialogFlag.value = false
  if (val.length) {
    let arr = []
    val.map((item) => {
      let obj = {
        finishedProductCode: item.finishedProductCode,
        formulaCode: item.expansionCodeList,
        attrSuperCode: item.attrSuperCode,
        primeExpansion: item.expansionList.map((i) => i.expansionCode)
      }
      if (obj.formulaCode.length != 0) {
        arr.push(obj)
      }
    })
    const res = await ProductAPI.batchCopyExpansion(arr)
    if (res.code === 200) {
      emit('change')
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
      ElMessage.success('绑定成功')
      emit('change')
    }
  }
}

const expand = (flag) => {
  productRef.value.expand(flag)
}
</script>
<style scoped lang="scss">
.btn {
  margin-right: 5px;
  cursor: pointer;
  color: #2d6dff;
}
.no {
  cursor: not-allowed;
}
.button {
  width: 320px;
  margin-top: 100px;
}
.btnContainer {
  :deep(.el-button.is-link) {
    margin: 0px;
  }
}
.centent {
  width: 80%;
  min-height: 600px;
  margin: 0 auto;
}
h2 {
  display: inline-block;
  margin: 0;
}
.title {
  width: 75%;
  margin: 0 auto;
}
</style>
