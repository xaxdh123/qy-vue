import {
  GlobalAPI,
  PriceVariableCategoryAPI,
  PriceFormCategoryAPI,
  PriceFormAPI
} from '@/api/__generated__/index'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  arrayToTree,
  addPropertyToTree,
  uniqueByCode
} from '@/utils/dataProcess'
import { usePinyin } from '@/hooks'
import { watchEffect } from 'vue'
import { useRoute } from 'vue-router'

export function useIndex(state, props) {
  const listForm = reactive({
    page: 1,
    pageSize: 20,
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
    formResultType: 'GC_FORM_FIRST',
    formMatchCode: '',
    formModifyCode: '',
    curStatus: 0,
    sortNo: 1
  })
  const route = useRoute()
  const firstLetter = usePinyin(toRef(form, 'formName'))
  watch(firstLetter, () => {
    if (route.name === 'FormAppend') {
      form.formCode = firstLetter.value
    }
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
    const res = await PriceFormAPI.getFormPage(listForm)
    variables.tableData = res.data.records
    variables.total = res.data.total
  }

  // 表单同步缓存
  const formSynchronousCache = async (val) => {
    const res = await PriceFormAPI.synRegister(val)
    ElMessage.success('表单同步缓存成功')
  }

  // 删除变量数据
  const selectdel = async (val, getData) => {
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
            const res = await PriceFormAPI.delForm(allcode)
            if (res.code === 200) {
              instance.confirmButtonLoading = false
              ElMessage.success('删除成功')
              getData()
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
  watchEffect(() => {})
  // 查询表单详细信息
  const queryData = async (val) => {
    recurrence.value = []
    const res = await PriceFormAPI.getFormAttrPage({ code: val })

    Object.assign(form, res.data)

    form.formCode = res.data.formCode.slice(3)
    recurrence.value = res.data.attributelist
    if (form.formModifyCode == '') {
      form.formModifyCode = []
    } else {
      form.formModifyCode = form.formModifyCode.split(',')
    }

    const filter = new Map()
    const resfilter = form.attributelist.filter(
      (item) => !filter.has(item.attrCode) && filter.set(item.attrCode, 1)
    )
    let arr = []
    let arr2 = []
    form.attributelist.map((item) => {
      if (arr[item.sortNo] == null) {
        let obj = {}
        obj[item.attrCode] = item.attrLimitDisplayValue
        obj.productOriginMaterialSkuAttrValues = []
        obj.productOriginMaterialSkuAttrValues.push(item)
        obj.sortNo = item.sortNo
        arr.push(obj)
      } else {
        arr[item.sortNo][item.attrCode] = item.attrLimitDisplayValue
        arr[item.sortNo].productOriginMaterialSkuAttrValues.push(item)
        arr[item.sortNo].sortNo = item.sortNo
      }
    })
    const skuCode = resfilter.map((item) => item.attrCode)
    // 获取字典
    const attList = await PriceFormAPI.getSkuList(skuCode)
    attList.data.map((item) => {
      form.attributelist.map((i) => {
        if (item.attrCode == i.attrCode) {
          arr2.push(item)
        }
      })
    })

    // arr2 = uniqueArray(arr2)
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

    return { tableheader: arr2, table: arr, res: res.data }
  }
  // 添加表单数据
  const saveForm = async (data) => {
    const res = await PriceFormAPI.saveVariable(data)
    return res
  }

  // 更新表单数据
  const updateForm = async (data) => {
    const res = await PriceFormAPI.upForm(data)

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
    PriceFormAPI,
    recurrence
  }
}
