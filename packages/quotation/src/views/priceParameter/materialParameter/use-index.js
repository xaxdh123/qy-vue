import {
  GlobalAPI,
  PriceVariableCategoryAPI,
  PriceFormCategoryAPI,
  PriceFormyAPI
} from '@/api/system'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  arrayToTree,
  addPropertyToTree,
  uniqueByCode
} from '@/utils/dataProcess'

import router from '@/router'
import MaterialAPI from '@/api/__generated__/Material'
import { useRoute } from 'vue-router'
import { getFirstLetter } from '@/utils'
import { customPinyin, pinyin } from 'pinyin-pro'
const { saveFormRel, getFormBySpuCode } = MaterialAPI
export function useIndex(state, props) {
  const listForm = reactive({
    page: 1,
    pageSize: 10,
    conditions: '',
    code: '',
    category: [],
    type: ''
  })
  const form = reactive({
    formCode: '',
    formName: '',
    formCateCode: '',
    formDescription: '',
    formResultType: 'GC_FORM_MATCH',
    formMatchCode: '',
    formModifyCode: '',
    curStatus: 0,
    sortNo: 1
  })
  const recurrence = ref([])
  const onlyreadys = ref(false)
  const route = useRoute()

  watch(
    () => form.formName,
    () => {
      if (!upFlag.value) {
        let code = pinyin(form.formName, {
          pattern: 'first',
          type: 'array'
        }).join('')
        form.formCode = pinyin(code, {
          toneType: 'none'
        })
          .replace(/\s/g, '')
          .toUpperCase()
      }
    }
  )

  const variables = reactive({
    tableData: [],
    total: 0
  })
  const upFlag = ref(false)
  const TypeList = ref([])
  const CategoryAList = ref([])
  const AttList = ref([])
  // 获取表单类型字段
  const getFormTypeList = async () => {
    const res = await GlobalAPI.getGlobalList([8])
    TypeList.value = res.data
  }

  // 获取表单分类字段
  const getFormCateList = async () => {
    const res = await PriceFormCategoryAPI.formCategoryList()
    const tree = arrayToTree(res.data, 'cateFormCode')
    addPropertyToTree(tree, 'cateName', 'cateFormCode')
    CategoryAList.value = tree
  }

  // 查询表格数据
  const getTableList = async () => {
    const res = await PriceFormyAPI.getFormPage(listForm)
    variables.tableData = res.data.records
    variables.total = res.data.total
  }

  // 表单同步缓存
  const formSynchronousCache = async () => {
    const res = await PriceFormyAPI.synRegister()
    ElMessage.success('表单同步缓存成功')
  }

  // 删除变量数据
  const selectdel = async (val) => {
    ElMessageBox({
      title: '删除公共变量',
      message: '确认要删除该公共变量吗？',
      type: 'warning',
      showCancelButton: true,
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      beforeClose: async (action, instance, done) => {
        if (action === 'confirm') {
          instance.confirmButtonLoading = true
          instance.confirmButtonText = '删除中...'
          // eslint-disable-next-line prefer-const
          let allcode = val.map((item) => item.formCode)
          const res = await PriceFormyAPI.delForm(allcode)
          if (res.code === 200) {
            instance.confirmButtonLoading = false
            ElMessage.success('删除成功')
            getTableList()
            done()
          } else {
            ElMessage.error(res.msg)
          }
        } else {
          done()
        }
      }
    })
  }

  // 查询表单详细信息
  const queryData = async (val) => {
    const res = await getFormBySpuCode({ code: val })
    if (res.data.priceFormVO) {
      upFlag.value = true
      Object.assign(form, res.data.priceFormVO)
      recurrence.value = [...res.data.priceFormVO.attributelist]

      if (form.formModifyCode) {
        form.formModifyCode = form.formModifyCode.split(',')
      } else {
        form.formModifyCode = []
      }

      form.formCode = res.data.priceFormVO.formCode.slice(3)
      const filter = new Map()

      form.formCateCode = res.data.priceFormVO.formCateCode
      let resfilter = form.attributelist.filter(
        (item) => !filter.has(item.attrCode) && filter.set(item.attrCode, 1)
      )

      resfilter = resfilter.filter((i) => i.attrCode != null)

      let arr = []
      let arr2 = []
      form.attributelist.map((item) => {
        if (arr[item.sortNo] == null) {
          let obj = {
            productOriginMaterialSkuAttrValues: [],
            materialSkuName: '',
            originMaterialSkuCode: ''
          }
          obj[item.attrCode] = item.attrLimitDisplayValue
          obj.originMaterialSkuCode += item.attrLimitDevelopValue
          obj.materialSkuName += item.attrLimitDisplayValue
          obj.productOriginMaterialSkuAttrValues.push(item)
          obj.sortNo = item.sortNo
          arr.push(obj)
        } else {
          arr[item.sortNo][item.attrCode] = item.attrLimitDisplayValue
          arr[item.sortNo].productOriginMaterialSkuAttrValues.push(item)
          arr[item.sortNo].originMaterialSkuCode +=
            '-' + item.attrLimitDevelopValue
          arr[item.sortNo].materialSkuName += item.attrLimitDisplayValue
          arr[item.sortNo].sortNo = item.sortNo
        }
      })
      let skuList = []
      form.attributelist.map((item) => {
        let arr = skuList.filter((i) => i.originMaterialSkuCode == item.skuCode)
        if (arr.length == 0) {
          let obj = {
            materialSkuName: item.skuName,
            originMaterialSkuCode: item.skuCode
          }
          skuList.push(obj)
        }
      })

      const skuCode = resfilter.map((item) => item.attrCode)

      // 获取字典
      const attList = await PriceFormyAPI.getSkuList(skuCode)
      attList.data.map((item) => {
        form.attributelist.map((i) => {
          if (item.attrCode == i.attrCode) {
            arr2.push(item)
          }
        })
      })
      arr2.map((item) => {
        item.basicAttributeLimitList = []
        arr.map((item2) => {
          item2.productOriginMaterialSkuAttrValues.map((item3) => {
            if (item.attrCode == item3.attrCode) {
              item.basicAttributeLimitList.push(item3)
            }
          })
        })
      })
      arr2 = uniqueByCode(arr2, 'attrCode')

      return {
        tableheader: arr2,
        table: arr,
        sku: { productOriginMaterialSkuVoList: skuList },
        basicAttrList: res.data.basicAttrList ? res.data.basicAttrList : []
      }
    } else if (res.data.basicAttrList) {
      form.formName = res.data.materialSpuName
      upFlag.value = false
      form.formCateCode = ''
      let arr = [...res.data.basicAttrList]
      arr.map((item) => {
        item.label = item.attrName
      })
      const selection = res.data.basicAttrList.map((item, index) => {
        return {
          curStatus: index === 0 ? 1 : item.curStatus,
          label: item.attrName,
          value: item.attrCode,
          attrName: item.attrName,
          attrCode: item.attrCode,
          basicAttributeLimitList: item.basicAttributeLimitList,
          attrKeyType: item.attrKeyType,
          sortNo: index,
          attrUnit: item.attrUnit
        }
      })

      const composed = []

      // 递归函数，用于计算数组的组合
      function recursiveCombine(combination, index, index2) {
        // 如果当前索引超出了数组的范围，则将当前组合加入结果数组
        if (index === selection.length) {
          composed.push(combination)
          return
        }
        // 使用当前元素和当前组合的副本调用递归函数
        if (selection[index].curStatus) {
          // 遍历当前数组的所有元素
          selection[index].basicAttributeLimitList.forEach((item, i2) => {
            recursiveCombine([...combination, item], index + 1, i2)
          })
        } else {
          const item =
            index2 <= selection[index].basicAttributeLimitList.length - 1
              ? selection[index].basicAttributeLimitList.find((item, i2) => {
                  return i2 === index2
                })
              : {
                  attrLimitDisplayValue: '?',
                  attrLimitDevelopValue: '?',
                  attrCode: selection[index].attrCode
                }
          recursiveCombine([...combination, item], index + 1, index2)
        }
      }

      recursiveCombine([], 0, 0)

      if (!composed.length) {
        return ElMessage.error('请先选择属性')
      }

      let array3 = composed.map((item1, index) => {
        const data = { sortNo: index }
        let materialSkuName = ''
        let originMaterialSkuCode = ''
        data.productOriginMaterialSkuAttrValues = item1.map((val) => {
          data[val.attrCode] = val.attrLimitDisplayValue
          materialSkuName += val.attrLimitDisplayValue
          originMaterialSkuCode += `-${getFirstLetter(val.attrLimitDevelopValue)}`
          return {
            attributeCode: val.attrCode,
            attrValueDisplay: val.attrLimitDisplayValue,
            attrValueDevelop: val.attrLimitDevelopValue,
            sortNo: val.sortNo
          }
        })
        if (route.name === 'MaterialEdit') {
          data.edit = true
        }
        data.materialSkuName = materialSkuName
        data.originMaterialSkuCode = originMaterialSkuCode
        return data
      })

      return {
        tableheader: arr,
        table: array3,
        attrList: res.data.basicAttrList,
        sku: res.data
      }
    } else {
      form.formName = res.data.materialSpuName
      upFlag.value = false
      form.formCateCode = ''
      return { tableheader: [], table: [], attrList: [], sku: res.data }
    }
  }
  // 添加表单数据
  const saveForm = async (data) => {
    const res = await saveFormRel(data)
    ElMessage.success('添加成功')
  }
  function groupBySortNo(arr) {
    return arr.reduce((result, item) => {
      const { sortNo } = item

      if (!result[sortNo]) {
        result[sortNo] = [item]
      } else {
        result[sortNo].push(item)
      }

      return result
    }, {})
  }
  // 更新表单数据
  const updateForm = async (data) => {
    const res = await PriceFormyAPI.upForm(data)
    ElMessage.success('修改成功')
  }
  return {
    form,
    getFormTypeList,
    TypeList,
    getFormCateList,
    CategoryAList,
    saveForm,
    updateForm,
    PriceFormCategoryAPI,
    variables,
    getTableList,
    listForm,
    formSynchronousCache,
    selectdel,
    queryData,
    AttList,
    onlyreadys,
    upFlag,
    PriceFormyAPI,
    saveFormRel,
    recurrence
  }
}
