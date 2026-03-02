import {
  CommonVariableAPI,
  AttributeAPI,
  GlobalAPI,
  basicCategoryAPI,
  PriceVariableCategoryAPI
} from '@/api/system'

import { ElMessage, ElMessageBox } from 'element-plus'
import { watch } from 'vue'
export function useIndex(state, props) {
  const form = reactive({
    page: 1,
    pageSize: 20,
    conditions: '',
    code: '',
    category: [],
    type: '',
    required: '',
    orgCode: ''
  })
  const selectform = reactive({
    publicVariableName: '',
    publicVariableRealValue: '',
    variableCateCode: '',
    publicVariableCode: '',
    variableDescription: '',
    curStatus: 0,
    sortNo: 1,
    publicVariableUnit: 'GC-NULL'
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
    }).then(async () => {
      
    })
  }

  // 查询表格数据
  const getTableList = () => {
    CommonVariableAPI.getVariablePage(form).then((res) => {
      variables.tableData = res.data.records
      variables.total = res.data.total
      variables.tableData.map((item) => {
        item.flag = false
      })
    })
  }
  // 添加变量数据
  const init = () => {}
  // 删除变量数据
  const selectdel = async (val, getData) => {
    if (val.length) {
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
            let allcode = val.map((item) => item.publicVariableCode)
           
            const res = await CommonVariableAPI.delVariable(allcode)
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
      ElMessage.error('请选择要删除的公共变量')
    }
  }

  // 搜索变量数据
  const getList = () => {}

  const priceVariable = async (val) => {
    const res = await CommonVariableAPI.synRegister(val)
    ElMessage.success('更新公共变量缓存成功')
  }
  return {
    form,
    selectform,
    test,
    total,
    AttributeAPI,
    GlobalAPI,
    basicCategoryAPI,
    PriceVariableCategoryAPI,
    CommonVariableAPI,
    priceVariable,
    init,
    getTableList,
    variables,
    selectdel
  }
}
