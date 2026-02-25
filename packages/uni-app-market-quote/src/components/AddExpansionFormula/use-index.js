import { ExpansionFormulaWidgetAPI, GlobalAPI } from '@api/index'
import { ElMessage, ElMessageBox } from 'element-plus'
import { watch } from 'vue'
export function useIndex(state, props) {
  const form = reactive({
    page: 1,
    pageSize: 10,
    conditions: '',
    code: '',
    category: '',
    type: '',
    required: '',
    orgCode: ''
  })
  const selectform = reactive({
    expansionFormulaCode: "",
    expansionFormulaName: "",
    expansionFormulaCateCode: "WC-WFL",
    expansionFormulaDescription: "",
    curStatus: 0,
    sortNo: 0,
    isDel: 0,
    updateVersion: 0,
    lengthFormulaCode: "",
    widthFormulaCode: "",
    lengthFormulaName: "",
    widthFormulaName: "",
    knifeLineUrl: ''
  })
  const variables = reactive({
    tableData: [],
    total: 0
  })
  const total = ref(0)
  const tableData = ref([])
  const leftList = ref([])

  const test = () => {
    ElMessageBox.confirm('确定批量删除选中的属性吗?', '批量删除', {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: 'warning'
    })
      .then(async () => {

      })
  }

  // 查询表格数据
  const getTableList = () => {
    ExpansionFormulaWidgetAPI.getVariablePage(form).then(res => {
      variables.tableData = res.data.records
      variables.total = res.data.total
    })
  }
  // 添加变量数据
  const init = () => {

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
          let allcode = val.map(item => item.publicVariableCode)

          const res = await ExpansionFormulaWidgetAPI.delVariable(allcode)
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

  // 搜索变量数据
  const getList = () => {

  }

  const priceVariable = async () => {
    const res = await ExpansionFormulaWidgetAPI.synRegister()
    ElMessage.success('同步公共变量成功')
  }
  return {
    form,
    selectform,
    test,
    total,
    // AttributeAPI,
    GlobalAPI,
    // basicCategoryAPI,
    // PriceVariableCategoryAPI,
    ExpansionFormulaWidgetAPI,
    priceVariable,
    init,
    getTableList,
    variables,
    selectdel
  }
}
