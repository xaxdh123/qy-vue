import {
  GlobalAPI,
  PriceVariableCategoryAPI,
  PriceFormCategoryAPI,
  PriceFormyAPI
} from '@/api/system'

import { ElMessage, ElMessageBox } from 'element-plus'
import { arrayToTree, addPropertyToTree } from '@/utils/dataProcess'
import { usePinyin } from '@/hooks'

import { watchEffect } from 'vue'

export function useIndex(state, props) {
  const listForm = reactive({
    page: 1,
    pageSize: 20,
    conditions: '',
    code: '',
    category: '',
    type: ''
  })
  const form = reactive({
    formCode: '',
    formName: '',
    formCateCode: 'FC-WFL',
    formDescription: '',
    formResultType: 'GC_FORM_FIRST',
    formMatchCode: '',
    formModifyCode: '',
    curStatus: 0,
    sortNo: 1
  })
  const firstLetter = usePinyin(toRef(form, 'formName'))
  watch(firstLetter, () => {

    form.formCode = firstLetter.value

  })
  const variables = reactive({
    tableData: [],
    total: 0
  })
  const recurrence = ref([])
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
    if (val.length) {
      ElMessageBox({
        title: '删除表单',
        message: '确认要删除该表单吗？',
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
    } else {
      ElMessage.error('请选择要删除的表单')
    }
  }

  // 查询表单详细信息
  const queryData = async (val) => {
    const res = await PriceFormyAPI.getFormAttr({ code: val })

    Object.assign(form, res.data)
    form.formCode = res.data.formCode
    recurrence.value = [...res.data.attributelist]
    form.formModifyCode = form.formModifyCode.split(',')
    const filter = new Map()
    const resfilter = form.attributelist.filter(
      (item) => !filter.has(item.attrCode) && filter.set(item.attrCode, 1)
    )
    let arr = []
    let obj = {
      productOriginMaterialSkuAttrValues: [],
      materialSkuName: '',
      originMaterialSkuCode: ''
    }
    let obj2 = {}
    let arr2 = []
    let num = 0

    form.attributelist.map((item, index) => {
      let key = item.attrCode
      if (index + 1 !== form.attributelist.length) {
        if (item.sortNo == form.attributelist[index + 1].sortNo) {
          obj[key] = item.attrLimitDisplayValue
          obj.productOriginMaterialSkuAttrValues.push(item)
          obj.originMaterialSkuCode += '-' + item.attrLimitDevelopValue
          obj.materialSkuName += item.attrLimitDisplayValue
        } else {
          num += 1
          if (num > 0) {
            obj[key] = item.attrLimitDisplayValue
            obj.productOriginMaterialSkuAttrValues.push(item)
            obj.originMaterialSkuCode += '-' + item.attrLimitDevelopValue
            obj.materialSkuName += item.attrLimitDisplayValue
            num = 0
            arr.push(obj)
            obj = {
              productOriginMaterialSkuAttrValues: [],
              materialSkuName: '',
              originMaterialSkuCode: ''
            }
          }
        }
      } else {
        obj[key] = item.attrLimitDisplayValue
        obj.productOriginMaterialSkuAttrValues.push(item)
        obj.originMaterialSkuCode += '-' + item.attrLimitDevelopValue
        obj.materialSkuName += item.attrLimitDisplayValue
        num = 0
        arr.push(obj)
      }
    })

    const skuCode = resfilter.map((item) => item.attrCode)

    // 获取字典
    const attList = await PriceFormyAPI.getSkuList(skuCode)
    attList.data.map((item) => {
      form.attributelist.map((i) => {

        if (item.attrCode == i.attrCode) {
          obj2 = item
          arr2.push(obj2)
        }
      })
    })
    arr2 = uniqueArray(arr2)
    arr2.map((item) => {
      item.basicAttributeLimitList = compareArrays(
        item.basicAttributeLimitList,
        form.attributelist
      )
      item.label = item.attrName
    })

    const table = generateNewData(
      attList.data,
      transformArray(form.attributelist)
    )

    AttList.value = attList.data.map((item) => {
      return {
        ...item,
        label: item.attrName
      }
    })
    function uniqueArray(arr) {
      return arr.filter((item, index, array) => {
        // 通过查找当前元素之前的元素，判断是否已存在相同元素
        const foundIndex = array.findIndex(
          (el) => JSON.stringify(el) === JSON.stringify(item)
        )

        // 保留第一个出现的元素，过滤掉后续重复的元素
        return foundIndex === index
      })
    }
    function compareArrays(arr1, arr2) {
      return arr1.filter((item1) => {
        return arr2.some(
          (item2) => item1.attrLimitDisplayValue === item2.attrLimitDisplayValue
        )
      })
    }

    // 合成数据
    function transformArray(arr) {
      let result = {}
      arr.forEach((item) => {
        const key = item.formSkuCode

        if (!result[key]) {
          result[key] = { formCode: item.formCode }
        }
        result[key][item.attrCode] = item.attrLimitDisplayValue
      })

      return Object.values(result)
    }



    const newTableData = generateNewData(
      AttList.value,
      await transformArray(res.data.attributelist)
    )
    // 给数据添加对应的字典的数据用来回显编辑时候用
    function generateNewData(arr, arr2) {
      // arr是字典
      // arr2是表格数据
      const newArr = []
      // 遍历arr2数组中的每个对象。
      arr2.forEach((obj) => {
        const newObj = { ...obj }
        const productOriginMaterialSkuAttrValues = []
        // 对于每个对象，遍历它的属性，
        // 找到与该对象中相同的属性代码（例如 BA-BM）的属性对象。
        Object.entries(obj).forEach(([key, value]) => {
          const attrObj = arr.find((o) => o.attrCode === key)

          if (attrObj) {
            // 在找到的属性对象中，遍历basicAttributeLimitList数组中的每个对象，
            // 找到与该对象中相同的属性值（例如彩色）的对象。
            const attrValueObj = attrObj.basicAttributeLimitList.find(
              (o) => o.attrLimitDisplayValue === value
            )

            if (!attrValueObj) {
              productOriginMaterialSkuAttrValues.push({
                attributeCode: attrObj.attrCode,
                attrValueDisplay: '?',
                attrValueDevelop: '?'
              })
            } else {
              productOriginMaterialSkuAttrValues.push({
                attributeCode: attrObj.attrCode,
                attrValueDisplay: attrValueObj.attrLimitDisplayValue,
                attrValueDevelop: attrValueObj.attrLimitDevelopValue
              })
            }
          }
        })

        // 将新的productOriginMaterialSkuAttrValues数组对象添加到修改后的对象中。
        newObj.productOriginMaterialSkuAttrValues =
          productOriginMaterialSkuAttrValues

        // 将修改后的对象添加到一个新数组中。
        newArr.push(newObj)
      })

      return newArr
    }
    return { tableheader: arr2, table: arr }
  }
  // 添加表单数据
  const saveForm = async (data) => {
    const res = await PriceFormyAPI.saveForm(data)
    return res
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
    PriceFormyAPI,
    recurrence
  }
}
