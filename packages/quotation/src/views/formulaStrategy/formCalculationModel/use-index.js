import {
  GlobalAPI,
  FormModeAPI,
  FormModeCategoryAPI
} from '@/api/__generated__/index'
import { ElMessage, ElMessageBox } from 'element-plus'
import { arrayToTree, addPropertyToTree } from '@/utils/dataProcess'
import { usePinyin } from '@/hooks'
import router from '@/router'

// 查询用的计算的模板的值
export const formModelCode = ref('')

// 已经属性的值
export const topSelection = ref([])
// 表格的attrLimitDevelopValue
export const selectrow = ref('')

// 表格数据
export const bottomTabledata = ref([])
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
    formModelCode: '',
    formModelName: '',
    formModelCate: '',
    formModelDescription: '',
    formModelLinkAttrCode: '',
    curStatus: 0,
    sortNo: 1,
    isDel: 0,
    updateVersion: 0,
    attrConfigKey: '',
    modelKey: ''
  })

  const leftTableData = ref([])
  const tableData = ref([])
  const firstLetter = usePinyin(toRef(form, 'formModelName'))
  // watch(firstLetter, () => {
  //   // if (router.currentRoute.value.name !== 'editform') {
  //   //   form.formCode = firstLetter.value
  //   // }
  // })
  const variables = reactive({
    tableData: [],
    total: 0
  })

  const TypeList = ref([])
  const CategoryAList = ref([])
  const AttList = ref([])
  const priceFormList = ref([])
  // 获取表单类型字段
  const getFormTypeList = async () => {
    const res = await GlobalAPI.getGlobalList([8])
    TypeList.value = res.data
  }

  // 获取表单分类字段
  const getFormCateList = async () => {
    const res = await FormModeCategoryAPI.getCategoryList()
    const tree = arrayToTree(res.data, 'cateFormCode')
    addPropertyToTree(tree, 'cateName', 'cateFormCode')

    CategoryAList.value = tree
  }

  // 查询表格数据
  const getTableList = async () => {
    const res = await FormModeAPI.getFormModelPage(listForm)
    variables.tableData = res.data.records
    variables.total = res.data.total
  }

  // 计算模型同步缓存
  const formSynchronousCache = async (val) => {
    const res = await FormModeAPI.synRegister(val)
    ElMessage.success('表单模板刷新缓存成功')
  }

  // 删除变量数据
  const selectdel = async (val, getData) => {
    if (val.length) {
      ElMessageBox({
        title: '删除计算模型',
        message: '确认要删除该计算模型吗？',
        type: 'warning',
        showCancelButton: true,
        confirmButtonText: '确认',
        cancelButtonText: '取消',
        beforeClose: async (action, instance, done) => {
          if (action === 'confirm') {
            instance.confirmButtonLoading = true
            instance.confirmButtonText = '删除中...'
            // eslint-disable-next-line prefer-const
            let allcode = val.map((item) => item.formModelCode)
            const res = await FormModeAPI.delFormModel(allcode)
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
      ElMessage.error('请选择要删除的计算模型')
    }
  }

  const reset = async () => {
    formModelCode.value = ''
    topSelection.value = []
  }
  // 查询表单详细信息
  const queryData = async (val) => {
    const res = await FormModeAPI.getFormModel({ code: val })
    await reset()
    Object.assign(form, res.data)
    form.formModelCode = res.data.formModelCode.slice(3)
    const attobj = {
      configKey: res.data.attrConfigKey || '',
      attrCode: res.data.formModelLinkAttrCode || '',
      attrName: res.data.formModelLinkAttrName || ''
    }
    topSelection.value.push(attobj)
    return { tableData: res.data.priceFormList }
  }
  // 添加表单数据
  const saveForm = async (data) => {
    const res = await FormModeAPI.saveFormModel(data)
    if (res.code == 200) {
      ElMessage.success('添加成功')

    }
    return res

  }

  // 更新表单数据
  const updateForm = async (data) => {
    const res = await FormModeAPI.upFormModel(data)
    ElMessage.success('修改成功')
    router.push({ name: 'ModelsList' })
  }
  return {
    updateForm,
    queryData,
    tableData,
    form,
    leftTableData,
    selectrow,
    saveForm,
    getFormCateList,
    CategoryAList,
    FormModeCategoryAPI,
    variables,
    listForm,
    getTableList,
    formSynchronousCache,
    selectdel,
    FormModeAPI
  }
}
