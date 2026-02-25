import {
  GlobalAPI,
  PriceVariableCategoryAPI,
  PriceFormCategoryAPI,
  PriceFormyAPI
} from '@/api/system'

import { ElMessage, ElMessageBox } from 'element-plus'
import { arrayToTree, addPropertyToTree } from '@/utils/dataProcess'
import { usePinyin } from '@qiyin/hooks'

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

  // 添加表单数据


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

    updateForm,
    PriceFormCategoryAPI,
    variables,
    getTableList,
    listForm,
    formSynchronousCache,
    selectdel,

    AttList,
    PriceFormyAPI,
    recurrence
  }
}
