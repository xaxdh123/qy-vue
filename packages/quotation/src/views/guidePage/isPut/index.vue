<template>
  <div class="w-full h-full">
    <el-form
      ref="ruleFormRef"
      status-icon
      label-width="auto"
      class="h-full flex justify-center items-center -ml-[50px] mt-[280px]"
      v-if="activeStep == 6"
    >
      <el-form-item label="是否包含插拼" prop="isExpansionMode">
        <el-radio-group
          v-model="isIncludeSplicing"
          @change="changeIsExpansionMode"
        >
          <el-radio :value="1">是</el-radio>
          <el-radio :value="0">否</el-radio>
        </el-radio-group>
      </el-form-item>
    </el-form>

    <div
      v-if="activeStep == 7"
      class="grid gap-4 grid-cols-12 mt-[30px] pb-[20px]"
      v-loading="loading"
    >
      <div class="col-span-2"></div>
      <div class="grid col-span-8">
        <PutForm :putForm="form" ref="tableFormRef" />
        <PutList :data="tableData" class="mt-[2vh]" ref="tableDataRef" />
        <PutList
          v-if="widgetListData.length > 0"
          class="-mt-[1px]"
          :data="widgetListData"
          ref="widgetListDataRef"
        />
      </div>
      <div class="col-span-2"></div>
    </div>
  </div>
</template>

<script setup name="IsPut">
import { reactive, ref, watch, nextTick, onActivated } from 'vue'
import PutForm from './form/index.vue'
import PutList from './list/index.vue'
import { ProductAPI, PutTogetherFormulaAPI } from '@/api/__generated__'
import guidePageStore from '@/store/modules/guidePage'
import to from 'await-to-js'

const isIncludeSplicing = ref(null)

const tableData = ref([])
const widgetListData = ref([])
const store = guidePageStore()
const loading = ref(false)

const form = reactive({})
const tableFormRef = ref()
const tableDataRef = ref()
const widgetListDataRef = ref()

const {
  getInterpolationDetails,
  getProductTemplateTree,
  savePutFormula,
  getProductList
} = ProductAPI

const {
  upPutTogetherFormulaVo,
  getPutTogetherFormulaVov2,
  savePutTogetherFormulaVo
} = PutTogetherFormulaAPI

const props = defineProps({
  step: {
    type: Number,
    default: 0
  }
})

const emitStep = defineEmits(['subStep'])
const activeStep = ref(0)

watch(
  () => props.step,
  (newValue) => {
    console.log('监听到了 ', newValue)
    activeStep.value = newValue
    if (newValue === 6) {
      isIncludeSplicing.value = null
    } else if (newValue === 7) {
      isIncludeSplicing.value = 1
    }
  },
  { immediate: true }
)

watch(
  () => isIncludeSplicing.value,
  (newValue) => {
    console.log('isIncludeSplicing.value', newValue)
    isIncludeSplicing.value = newValue
    if (newValue === 1) {
      activeStep.value = 7
      emitStep('subStep', activeStep.value)
    } else if (newValue === 0) {
      activeStep.value = 6
      emitStep('subStep', activeStep.value)
    }
  },
  { immediate: true }
)

const changeIsExpansionMode = () => {
  if (isIncludeSplicing.value === 0 && hasPutTogether.value) {
    ElMessageBox({
      title: '保存并继续',
      message: '该产品已绑定插拼,确认要将原来的插拼取消绑定吗？',
      type: 'warning',
      dangerouslyUseHTMLString: true,
      showCancelButton: true,
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      beforeClose: async (action, instance, done) => {
        if (action === 'confirm') {
          // 取消绑定产品的插拼
          const obj = {}
          obj[store.productCode] = []
          const [err, res] = await to(savePutFormula(obj))
          if (!err) {
            ElMessage.success('取消绑定成功')
          }
          getTableData()
          done()
        } else {
          isIncludeSplicing.value = null
          done()
        }
      }
    }).catch(() => {
      console.log('操作已取消')
    })
  }
}

onMounted(() => {})

onActivated(() => {
  getTableData()
  isIncludeSplicing.value = null
  activeStep.value = 6
})

const hasPutTogether = ref(false)

const getTableData = async () => {
  loading.value = true
  Object.assign(form, {})
  hasPutTogether.value = false

  const [err, res] = await to(
    getInterpolationDetails({
      code: store.productCode
    })
  )

  console.log(res)

  if (!err) {
    const data = res.data

    tableData.value = [data]
    widgetListData.value = data.widgetList

    const [err1, res1] = await to(
      getProductList({
        page: 1,
        pageSize: 1,
        conditions: store.productCode,
        code: '',
        category: [],
        type: '',
        required: ''
      })
    )
    const putTogetherIDs = res1.data.records[0].putFormulaList

    if (putTogetherIDs.length) {
      // isIncludeSplicing.value = 1
      hasPutTogether.value = true

      const [err2, res2] = await to(
        getPutTogetherFormulaVov2({
          code: putTogetherIDs[0].putTogetherId
        })
      )

      tableData.value[0].expansionList.forEach((item) => {
        item.formulaVOList.forEach((item2) => {
          res2.data.formulaChooseRelList.forEach((item3) => {
            if (item2.expansionFormulaCode == item3.expansionFormulaCode) {
              item2.putTogetherSideCode = item3.putTogetherSideCode
            }
          })
        })
      })

      widgetListData.value.forEach((item) => {
        item.expansionList.forEach((item1) => {
          item1.formulaVOList.forEach((item2) => {
            res2.data.formulaChooseRelList.forEach((item3) => {
              if (item2.expansionFormulaCode == item3.expansionFormulaCode) {
                item2.putTogetherSideCode = item3.putTogetherSideCode
              }
            })
          })
        })
      })

      Object.assign(form, {
        ...data.putTogetherFormulaVO[0],
        formulaCode: res2.data.formulaCode,
        formulaName: res2.data.formulaName,
        spaceFormulaCode: res2.data.spaceFormulaCode,
        spaceFormulaName: res2.data.spaceFormulaName
      })
    } else {
      // isIncludeSplicing.value = 0
      Object.assign(form, {
        putTogetherType: null,
        formulaCode: '',
        formulaName: '',
        productCode: null,
        putTogetherDescription: '',
        putTogetherId: null,
        putTogetherName: res.data.finishedProductName + '插拼',
        spaceFormulaCode: '',
        spaceFormulaName: '',
        curStatus: 0,
        sortNo: 1
      })
    }
  }
  setTimeout(() => {
    loading.value = false
  }, 350)
}

const submit = async () => {
  let isSuccess = false
  try {
    loading.value = true
    if (tableFormRef.value.validate()) {
      loading.value = false
      return isSuccess
    }

    let formulaChooseRelList = []
    let hasError = false

    if (tableDataRef.value) {
      const arr = tableDataRef.value.getSelectedItems()
      let res = []
      if (arr.length) {
        tableData.value.forEach((item) => {
          item.expansionList.forEach((item1) => {
            arr.forEach((item2) => {
              if (item1.expansionCode == item2.expansionCode) {
                if (item2.putTogetherSideCode == null) hasError = true
                res.push({
                  ...item1,
                  expansionFormulaCode: item2.expansionFormulaCode,
                  finishedProductCode: store.productCode,
                  expansionFormulaWidgetVOList: [
                    {
                      ...item2
                    }
                  ]
                })
              }
            })
          })
        })
      }

      formulaChooseRelList = [...res]
    }

    if (widgetListDataRef.value) {
      const arr = widgetListDataRef.value.getSelectedItems()

      let res = []
      if (arr.length) {
        widgetListData.value.forEach((item) => {
          item.expansionList.forEach((item1) => {
            arr.forEach((item2) => {
              if (item1.expansionCode == item2.expansionCode) {
                if (item2.putTogetherSideCode == null) hasError = true
                res.push({
                  ...item1,
                  expansionFormulaCode: item2.expansionFormulaCode,
                  finishedProductCode: store.productCode,
                  expansionFormulaWidgetVOList: [
                    {
                      ...item2
                    }
                  ]
                })
              }
            })
          })
        })
      }

      formulaChooseRelList = formulaChooseRelList.length
        ? [...formulaChooseRelList, ...res]
        : [...res]
    }

    if (!formulaChooseRelList.length) {
      ElMessage.error('请选择展开公式')
      loading.value = false
      return isSuccess
    }

    if (hasError) {
      ElMessage.error('选中项中的插拼接口不能为空')
      loading.value = false
      return isSuccess
    }

    const body = {
      ...form,
      productCode: store.productCode,
      formulaChooseRelList: formulaChooseRelList
    }

    console.log('putForm', form)
    console.log('tableData', tableData.value)
    console.log('widgetListData', widgetListData.value)
    console.log('body', body)

    if (!hasPutTogether.value) {
      const [err, res] = await to(savePutTogetherFormulaVo(body))
      if (!err) {
        ElMessage.success('绑定插拼成功')
        isSuccess = true
      }
    } else {
      const [err, res] = await to(upPutTogetherFormulaVo(body))
      if (!err) {
        ElMessage.success('修改插拼成功')
        isSuccess = true
      }
    }

    await getTableData()
    return { isSuccess }
  } catch (error) {
    console.error('submit error:', error)
    return { isSuccess }
  } finally {
    loading.value = false
  }
}

defineExpose({ submit, isIncludeSplicing })
</script>

<style lang="scss">
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
