import {
  GlobalAPI,
  PriceVariableCategoryAPI,
  PriceFormCategoryAPI,
  PriceFormyAPI,
  FormModeAPI,
  FormModeCategoryAPI
} from '@/api/system'
import FormulaTogetherAPI from '@/api/__generated__/FormulaTogether'
import { ElMessage, ElMessageBox } from 'element-plus'
import { arrayToTree, addPropertyToTree } from '@/utils/dataProcess'
import { usePinyin } from '@/hooks'
import FormulaCombinationCategoryAPI from '@/api/__generated__/FormulaCombinationCategory'
import { reactive, ref } from 'vue'
import router from '@/router'

const { getCombinationCategoryList } = FormulaCombinationCategoryAPI
const {
  getPageByType,
  synRegister,
  delCombinations,
  getCombinationById,
  saveCombination,
  getCombinationPage
} = FormulaTogetherAPI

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
    type: '',
    togetherType: '',
    orgCode: ''
  })

  const form = reactive({
    formulaCode: '',
    formulaName: '',
    formulaCateCode: '',
    formulaDescription: '',
    formulaLinkAttrCode: '',
    formulaDisplayName: '',
    curStatus: 0,
    sortNo: 1,
    isDel: 0,
    updateVersion: 0,
    togetherWeightRel: {
      formulaCode: '',
      weightFormulaCode: ''
    },
    computationalFormula: '',
    formulaExpress: '',
    itemVOList: []
  })

  const leftTableData = ref([])
  const tableData = ref([])
  const firstLetter = usePinyin(toRef(form, 'formModelName'))
  watch(firstLetter, () => {
    // if (router.currentRoute.value.name !== 'editform') {
    //   form.formCode = firstLetter.value
    // }
  })
  const formula = reactive({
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
    const res = await getCombinationCategoryList()
    const tree = arrayToTree(res.data, 'cateFormulaCode')
    addPropertyToTree(tree, 'cateName', 'cateFormulaCode')
    CategoryAList.value = tree
  }

  // 查询表格数据
  const getTableList = async (page) => {
    if (page) {
      listForm.page = page
    }
    const res = await getCombinationPage(listForm)
    formula.tableData = res.data.records
    formula.total = res.data.total
  }

  // 计算模型同步缓存
  const formSynchronousCache = async () => {
    const res = await synRegister()
    ElMessage.success('表单模板同步缓存成功')
  }
  const reloadFlag = ref(false)
  const reload = () => {
    if (reloadFlag.value == false) {
      window.location.reload()
      reloadFlag.value = true
    }
  }
  // 删除变量数据
  const selectdel = async (val) => {
    // ElMessageBox({
    //   title: '删除公式',
    //   message: '确认要删除该公式吗？',
    //   type: 'warning',
    //   showCancelButton: true,
    //   confirmButtonText: '确认',
    //   cancelButtonText: '取消',
    //   beforeClose: async (action, instance, done) => {
    //     if (action === 'confirm') {
    //       instance.confirmButtonLoading = true
    //       instance.confirmButtonText = '删除中...'
    //       // eslint-disable-next-line prefer-const
    //       let allcode = val.map(item => item.formulaCode)
    //       const res = await delCombinations(allcode)
    //       if (res.code === 200) {
    //         instance.confirmButtonLoading = false
    //         ElMessage.success('删除成功')
    //         getTableList()
    //         done()
    //       } else {
    //         ElMessage.error(res.msg)
    //       }
    //     } else {
    //       done()
    //     }
    //   }
    // })
  }
  const reset = async () => {
    formModelCode.value = ''
    topSelection.value = []
  }
  // 查询表单详细信息
  const queryData = async (val) => {
    const data = await getCombinationById({ formulaCode: val })
    form = data
  }
  // 添加表单数据
  const saveForm = async (data) => {
    const res = await saveCombination(data)
    if (res.code == 200) {

      ElMessage.success('添加成功')
    }
    return res
  }

  // 更新表单数据
  const updateFormula = async (data) => {
    const res = await FormModeAPI.upFormModel(data)
    ElMessage.success('修改成功')
  }
  return {
    updateFormula,
    queryData,
    tableData,
    form,
    leftTableData,
    selectrow,
    saveForm,
    getFormCateList,
    CategoryAList,
    FormModeCategoryAPI,
    formula,
    listForm,
    getTableList,
    formSynchronousCache,
    selectdel,
    reloadFlag,
    reload,
    FormModeAPI
  }
}
