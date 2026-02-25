import FormulaTogetherAPI from '@/api/__generated__/FormulaTogether'
import FormulaCombinationCategoryAPI from '@/api/__generated__/FormulaCombinationCategory'
import { reactify } from '@vueuse/core'
import { ref, reactive } from 'vue'
export default function useIndex() {
  const {getCombinationPage}=FormulaTogetherAPI
  const listMaterial = reactive({
    page: 1,
    pageSize: 10,
    conditions: '',
    code: '',
    category: '',
    type: '',
    togetherType: '',
    orgCode: ''
  })
  const formulaData = reactive({
    tableData: [],
    total: 0
  })
  // const getFormula = async () => {
  //   const { data } = await getCombinationPage(listMaterial)
  //   formulaData.tableData = data.records
  //   formulaData.total = data.total
  // }
  return{
    listMaterial,
    formulaData,
    getFormula
  }
}
