<template>
  <el-scrollbar max-height="65vh">
    <div>
      <el-alert class="text-base" :closable="false">
        上次报价结果:
        <span class="text-red-500">
          {{ quoteDetail.data[props.typeKey].priceDetail }}
        </span>
      </el-alert>
      <div class="mt-2">
        <detail
          :select-material="selectMaterial"
          :data="quoteList"
          @set-cost-amount="setCostAmount"
        />
      </div>
      <el-alert
        :closable="false"
        class="!mt-2"
        title="订单实际生产信息"
        show-icon
      >
        <div class="flex items-center space-x-2">
          <div
            v-for="[propName, propValue] in Object.entries(
              JSON.parse(props.orderProd.thirdLineProdProp).cusProps
            )"
          >
            <div class="flex items-center">
              <div class="font-bold mr-2">{{ propName }}:</div>
              <div class="text-red-500">
                {{ Array.isArray(propValue) ? propValue.join(',') : propValue }}
              </div>
            </div>
          </div>
        </div>
      </el-alert>
      <div class="border border-solid border-gray-200 p-2 mt-2">
        <div class="flex items-center mb-2 font-bold">
          <span
            class="icon-[carbon--recommend] text-2xl"
            role="img"
            aria-hidden="true"
          ></span>
          <span class="text-base ml-1">推荐报价方式</span>
        </div>

        <qy-table border :data="recommends">
          <quote-cols />
        </qy-table>
      </div>
    </div>
  </el-scrollbar>
</template>
<script setup lang="jsx">
import { useCol } from '@qiyin/hooks'
import { amountFormatter } from '@qiyin/utils'
import detail from './detail'
const props = defineProps({
  quoteDetail: {
    type: Object,
    default: null
  },
  quotes: {
    type: Object,
    default: null
  },
  orderProd: {
    type: Object,
    default: null
  },
  typeKey: {
    type: String,
    default: null
  }
})
console.log(props.quotes)
const emit = defineEmits(['setCostAmount'])
const recommends = ref([])
const quoteList = ref(props.quotes[props.typeKey].data)
const selectMaterial = ref(
  props.quotes[props.typeKey].data.materialResultList[0].rangeResultList
    ? Object.fromEntries(
        props.quotes[
          props.typeKey
        ].data.materialResultList[0].rangeResultList.map((i, index) => [
          index,
          null
        ])
      )
    : []
)

const { cols: quoteCols } = useCol([
  {
    label: '公式名',
    prop: 'formulaName',
    width: 150
  },
  {
    label: '公式编码',
    prop: 'formulaCode',
    width: 150
  },
  {
    label: '公式详情',
    prop: 'formulaResultDetail'
  },
  {
    label: '公式参数',
    prop: 'inputParamList',
    render(h, { row }) {
      return (
        <div class="space-x-1">
          {row.inputParamList?.map((param) => (
            <el-tag>{param.attr_name}</el-tag>
          ))}
        </div>
      )
    }
  },
  {
    label: '价格',
    prop: 'formulaResultPrice',
    width: 120,
    formatter: (r, c, v) => amountFormatter(v)
  },
  {
    label: '操作',
    render(h, { row }) {
      const using = selectMaterial.value[row.rangeIndex]
        ? selectMaterial.value[row.rangeIndex].formulaCode === row.formulaCode
        : false
      return (
        <ElButton
          type="success"
          disabled={using}
          size="small"
          onClick={() => {
            setCostAmount(row)
          }}
        >
          {using ? '使用中' : '使用'}
        </ElButton>
      )
    }
  }
])

function init() {
  if (quoteList.value) {
    const cate = JSON.parse(props.orderProd.thirdLineProdProp).cusProps['品类']
    const recommendQuotes = []
    for (
      let i = 0;
      i < (quoteList.value.materialResultList[0].rangeResultList?.length ?? 0);
      i++
    ) {
      const item = quoteList.value.materialResultList[0].rangeResultList[i]
      const defaultQuote = [
        ...(item.leftFormulaResultList ?? []),
        item.formulaResult
      ].find((i) => i.formulaName.includes(cate))
      if (defaultQuote) {
        defaultQuote.rangeIndex = i
        recommendQuotes.push(defaultQuote)
      }
    }
    recommends.value = recommendQuotes
  }
}

function setCostAmount(quote) {
  selectMaterial.value[quote.rangeIndex] = quote
  const craftsPrice = quoteList.value.craftResultList.reduce(
    (a, b) => a + +b.widgetItemPrice,
    0
  )
  const quotes = Object.values(selectMaterial.value)
  if (quotes.every((i) => i !== null)) {
    const amount =
      craftsPrice + quotes.reduce((a, b) => a + +b.formulaResultPrice, 0)
    emit('setCostAmount', amountFormatter(amount))
  }
}

init()
</script>
<style lang=""></style>
