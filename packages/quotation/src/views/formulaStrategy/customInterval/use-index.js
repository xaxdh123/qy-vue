import {
  CommonVariableAPI,
  AttributeAPI,
  PriceVariableCategoryAPI,
  RangeCategoryAPI,
  GlobalAPI,
  basicCategoryAPI,
  RangeFormAPI
} from '@/api/system'
import { ElMessage, ElMessageBox } from 'element-plus'
import RangeAPI from '@/api/__generated__/Range'
import { getData } from '@/api/system/dict/data'

export function useIndex(state, props) {
  const form = reactive({
    page: 1,
    pageSize: 20,
    conditions: '',
    code: '',
    category: [],
    type: '',
    required: ''
  })
  const selectform = reactive({
    rangeCode: '',
    rangeName: '',
    rangeCateCode: '',
    rangeDescription: '',

    rangeParams: [],
    curStatus: 0,
    sortNo: 1
  })
  const { delRange, getRangePage, synRegister } = RangeAPI
  const variables = reactive({
    tableData: [],
    total: 0
  })
  // 情节单独row
  const situationRow = reactive({
    rangeCode: '',
    resultType: '',
    resultCode: '',
    resultValue: 0,
    sortNo: 0,
    isDel: 0,
    caseName: '',
    resultName: '',
    rangeFormConditionList: [
      {
        condType: '',
        rangeFormParam: '',
        matchText: '',
        matchRangeStart: 0,
        matchRangeStop: 0,
        matchAttrCode: '',
        matchAttrValue: '',
        rangeFromOtherParam: '',
        rangeFormSymbol: ''
      }
    ]
  })

  // 查询表格数据
  const getTableList = async () => {
    const res = await getRangePage(form)
    variables.tableData = res.data.records
    variables.total = res.data.total
  }

  // 删除变量数据
  const selectdel = async (val, getData) => {
    if (val.length) {
      ElMessageBox({
        title: '删除自定义区间',
        message: '确认要删除该自定义区间吗？',
        type: 'warning',
        showCancelButton: true,
        confirmButtonText: '确认',
        cancelButtonText: '取消',
        beforeClose: async (action, instance, done) => {
          if (action === 'confirm') {
            instance.confirmButtonLoading = true
            instance.confirmButtonText = '删除中...'
            // eslint-disable-next-line prefer-const
            let allcode = val.map((item) => item.rangeCode)
            const res = await delRange(allcode)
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
      ElMessage.error('请选择要删除的自定义区间')
    }
  }

  // 搜索变量数据
  const getList = () => {}

  const priceVariable = async (val) => {
    const res = await synRegister(val)
    ElMessage.success('同步自定义区间成功')
  }
  return {
    form,
    situationRow,
    selectform,
    AttributeAPI,
    GlobalAPI,
    basicCategoryAPI,
    PriceVariableCategoryAPI,
    CommonVariableAPI,
    priceVariable,
    getTableList,
    variables,
    selectdel,
    RangeFormAPI,
    RangeAPI,
    RangeCategoryAPI
  }
}
