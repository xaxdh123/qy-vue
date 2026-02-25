import { uniqueId } from 'lodash-es'
import { nextTick } from 'vue'

export function buildFormDataFromProducts(products: any[], quoteOrderCode: string) {
  const formData: any[] = []
  products.forEach((itemR: any, indexR: number) => {
    formData.push({
      index: uniqueId() + indexR * 1000,
      tapsItem: '',
      form: { finishedProductName: '' },
      product: null,
      presetProductName: '',
      quoteOrderCode,
      autoProduction: '',
      defaultData: {},
      select: {},
      children: [],
      parentIndex: 0,
      quoteData: itemR
    })
  })
  return formData
}

export function insertParentCombination(forms: any, parentIndex: any, formData: any[], parentExtras: any) {
  forms.value.push({
    index: parentIndex,
    tapsItem: '',
    form: { finishedProductName: '' },
    product: null,
    presetProductName: '',
    autoProduction: '',
    quoteOrderCode: parentExtras.quoteOrderCode,
    defaultData: {},
    select: {},
    children: formData.map((item: any) => item.index),
    parentIndex: 0,
    quoteData: '',
    costCostAmount: parentExtras.costCostAmount,
    freight: parentExtras.freight
  })
  formData.forEach((itemS: any) => {
    itemS.parentIndex = forms.value[forms.value.length - 1].index
  })
}

export function finalizeSplit(forms: any, oldFormIndex: any, formData: any[], parentIndex: any, numberArr: string[], pingbangIndex: any, setProName: Function, quoteOrderCode: string) {
  forms.value = [...forms.value.filter((item: any) => item.index !== oldFormIndex), ...formData]
  const findIndex = forms.value.findIndex((itemF: any) => itemF.index === parentIndex)
  nextTick(() => {
    setProName(findIndex, quoteOrderCode ?? ('拼版' + numberArr[pingbangIndex.value]))
  })
  return findIndex
}