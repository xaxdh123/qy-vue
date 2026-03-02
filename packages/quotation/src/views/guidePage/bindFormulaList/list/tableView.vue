<template>
  <div>
    <div class="el-descriptions__body">
      <table
        class="el-descriptions__table is-bordered"
        border="1"
        cellspacing="0"
        bordercolor="black"
      >
        <tbody>
          <shuxing />
        </tbody>
      </table>
    </div>
  </div>
</template>
<script setup lang="jsx">
import { cloneDeep } from 'lodash-es'
import router from '@/router'
import to from 'await-to-js'
import {
  ProductAPI,
  ExpansionAPI,
  FormulaTogetherAPI,
  AbstractStrategyAPI
} from '@/api/__generated__'
const sameStyle =
  'el-descriptions__cell !text-[14px] !border !border-solid !border-slate-500 !px-2 !py-0 !leading-relaxed '
const headerStyle = 'el-descriptions__label is-bordered-label ' + sameStyle
const contentStyle =
  'el-descriptions__content is-bordered-content !text-black ' + sameStyle
const props = defineProps({
  treeProd: {
    type: Array,
    default: []
  },
  nowStep: {
    type: Number,
    default: 0
  },
  expanList: {
    type: Array,
    default: null
  },
  formulaList: {
    type: Array,
    default: null
  },
  strategy: {
    type: Array,
    default: null
  }
})
const { saveSaleFinishProductExpansionRel } = ProductAPI

const { expansionPage, getUnusedExpansion } = ExpansionAPI
const { getCombinationPage } = FormulaTogetherAPI
const { strategyList: getStrategyList } = AbstractStrategyAPI
const expansionList = ref([])
const productData = ref()
const combinationList = ref([])
const strategyList = ref([])
const showSelect = ref({})
const selectRefs = ref({})
const showSelectWeight = ref({})
const selectWeightRefs = ref({})
const showSelectVolume = ref({})
const selectVolumeRefs = ref({})
const showSelectArea = ref({})
const selectAreaRefs = ref({})
const showSelectStrategy = ref({})
const selectStrategyRefs = ref({})
const emit = defineEmits(['changeProduct'])
const getExpansion = async (val = null) => {
  const [err, res] = await to(
    getUnusedExpansion({
      category: [],
      code: '',
      conditions: val ? val : '',
      orgCode: '',
      page: 1,
      pageSize: 100,
      required: '',
      togetherType: '',
      type: ''
    })
  )
  if (!err) {
    expansionList.value = res.data.records
    if (props.expanList) {
      expansionList.value.push(...props.expanList)
      // 根据expansionCode对expansionList进行去重
      expansionList.value = expansionList.value.filter(
        (item, index, self) =>
          index ===
          self.findIndex((t) => t.expansionCode === item.expansionCode)
      )
    }
    console.log(expansionList.value, 333)
  }
}
const getFormulaList = async (val = null) => {
  const [error1, response1] = await to(
    getCombinationPage({
      category: [],
      code: '',
      conditions: val ? val : '',
      orgCode: '',
      page: 1,
      pageSize: 100,
      required: '',
      togetherType: '',
      type: ''
    })
  )
  if (!error1) {
    combinationList.value = response1.data.records.map((item) => ({
      ...item,
      weightFormulaCode: item.formulaCode,
      volumeFormulaCode: item.formulaCode,
      areaFormulaCode: item.formulaCode
    }))
    if (props.formulaList) {
      combinationList.value.push(...props.formulaList)
      combinationList.value = combinationList.value.filter(
        (item, index, self) =>
          index === self.findIndex((t) => t.formulaCode === item.formulaCode)
      )
    }
  }
}
const getList = async (val = null) => {
  const [error2, response2] = await to(
    getStrategyList({
      category: [],
      code: '',
      conditions: val ? val : '',
      orgCode: '',
      page: 1,
      pageSize: 100,
      required: '',
      togetherType: '',
      type: ''
    })
  )
  if (!error2) {
    strategyList.value = response2.data.records
    if (props.strategy) {
      strategyList.value.push(...props.strategy)
      strategyList.value = strategyList.value.filter(
        (item, index, self) =>
          index === self.findIndex((t) => t.strategyCode === item.strategyCode)
      )
    }
  }
}
const typeList = ref({
  0: '展开方式',
  1: '重量公式',
  2: '体积公式',
  3: '面积公式',
  4: '策略'
})
// watch(
//   () => props.nowStep,
//   async () => {
//     if (props.nowStep === 0) {
//       await getExpansion();
//     } else if (props.nowStep === 4) {
//       await getList();
//     } else {
//       await getFormulaList();
//     }
//   },
//   {
//     immediate: true,
//   }
// );
watch(
  () => props.expanList,
  async () => {
    if (props.expanList) {
      await getExpansion()
      await getFormulaList()
      await getList()
    }
  },
  {
    immediate: true
  }
)
const handleAddStrategy = (row) => {
  router.push({
    name: 'AddStrategy',
    query: {
      type: 'add',
      product: JSON.stringify(row)
    }
  })
}

const handleEditStrategy = (row) => {
  router.push({
    name: 'AddStrategy',
    query: {
      type: 'edit',
      code: row.strategyVO.strategyCode
    }
  })
}

function shuxing() {
  let list = []

  productData.value = props.treeProd
  const data = props.treeProd

  const colCount = (tree) => {
    let res = 0
    tree?.widgetList?.forEach((it) => (res = Math.max(res, colCount(it))))
    res += tree ? 1 : 0
    return res
  }
  const widgetLen = colCount(data[0])
  list.push(
    <tr>
      <td
        class={headerStyle + ' !text-center'}
        colspan={widgetLen}
        style="--el-descriptions-item-bordered-label-background:#f0f0f0;"
      >
        部件
      </td>
      <td
        class={headerStyle + ' !text-center'}
        style="--el-descriptions-item-bordered-label-background:#f0f0f0;"
      >
        {typeList.value[props.nowStep]}
      </td>
      {props.nowStep == 4 && (
        <td
          class={headerStyle + ' !text-center'}
          style="--el-descriptions-item-bordered-label-background:#f0f0f0;"
        >
          操作
        </td>
      )}
    </tr>
  )
  loopAdd(data, [], list, widgetLen)
  return list
}

function loopAdd(widgetList, head, list, widgetLen) {
  const rowCount = (d) => {
    if (!d.widgetList || d.widgetList.length === 0) return 1
    return d.widgetList.reduce((a, c) => a + rowCount(c), 1)
  }

  widgetList?.forEach((item2) => {
    const currentRowCount = rowCount(item2)
    head.push(
      <td
        class={headerStyle + ' !text-center'}
        rowspan={currentRowCount}
        style={{
          '--el-descriptions-item-bordered-label-background': '#f0f0f0',
          width: '150px',
          minWidth: '150px',
          maxWidth: '350px'
        }}
      >
        {item2.finishedProductName}
      </td>
    )

    head = loopAdd(item2.widgetList, head, list, widgetLen - 1)

    // 判断是否为最后一层
    const isLastLevel = !item2.widgetList || item2.widgetList.length === 0

    if (widgetLen - 1 > 0) {
      head.push(
        <td
          class={
            '!text-[14px] !text-gray-800 !text-center !border !border-solid !border-slate-500 '
          }
          colspan={widgetLen - 1}
          style={{
            '--el-descriptions-item-bordered-label-background': '#f0f0f0',
            width: '150px',
            minWidth: '150px',
            maxWidth: '350px'
          }}
        >
          {item2.finishedProductName}
        </td>
      )
    }

    if (props.nowStep == 0) {
      head.push(
        <td
          class={`${contentStyle} !text-center `}
          style={{
            '--el-descriptions-item-bordered-label-background': '#f0f0f0',
            width: '400px'
          }}
        >
          <div class="flex flex-wrap gap-2 my-2 items-center">
            {/* tag 展示 */}
            {item2.expansionList?.map((item) => (
              <el-tag
                key={item.expansionCode}
                closable
                disable-transitions
                onClose={() => {
                  const idx = item2.expansionList.findIndex(
                    (i) => i.expansionCode === item.expansionCode
                  )
                  if (idx > -1) {
                    item2.expansionList.splice(idx, 1)
                    changeProduct(
                      [...item2.expansionList],
                      item2,
                      'expansionList'
                    )
                  }
                }}
              >
                {item.expansionName}
              </el-tag>
            ))}
            {/* 选择按钮/选择器紧跟其后 */}
            {!showSelect.value[item2.id] && (
              <el-button
                size="small"
                type="primary"
                onClick={async () => {
                  showSelect.value[item2.id] = true
                  await nextTick()
                  const select = selectRefs.value[item2.id]
                  select?.focus?.()
                  select?.toggleMenu?.()
                }}
              >
                选择
              </el-button>
            )}
            {showSelect.value[item2.id] && (
              <el-select
                ref={(el) => {
                  if (el) selectRefs.value[item2.id] = el
                }}
                v-model={item2.expansionList}
                placeholder="请选择展开方式"
                filterable
                value-key="expansionCode"
                size="small"
                placement="bottom"
                style={{ width: '250px' }}
                multiple
                clearable
                collapse-tags
                remote
                remote-method={(val) => {
                  getExpansion(val, item2.expansionList)
                }}
                onChange={(val) => {
                  changeProduct(val, item2, 'expansionList')
                }}
                onBlur={() => {
                  {
                    showSelect.value[item2.id] = false
                  }
                }}
              >
                {expansionList.value.map((item) => (
                  <el-option
                    key={item.expansionCode}
                    label={`${item.expansionName}(${item.expansionCode})`}
                    value={item}
                  />
                ))}
              </el-select>
            )}
          </div>
        </td>
      )
    } else if (props.nowStep == 1) {
      head.push(
        <td
          class={`${contentStyle} !text-center`}
          style={{
            '--el-descriptions-item-bordered-label-background': '#f0f0f0',
            width: '400px'
          }}
        >
          <div class="flex flex-wrap gap-2 my-2 items-center">
            {/* tag 展示 */}
            {item2.weightFormulaRelVO && (
              <el-tag
                key={item2.weightFormulaRelVO.weightFormulaCode}
                closable
                disable-transitions
                onClose={() => {
                  changeProduct(null, item2, 'weightFormulaRelVO')
                }}
              >
                {item2.weightFormulaRelVO.formulaName}
              </el-tag>
            )}
            {/* 选择按钮/选择器紧跟其后 */}
            {!showSelectWeight.value[item2.id] && (
              <el-button
                size="small"
                type="primary"
                onClick={async () => {
                  showSelectWeight.value[item2.id] = true
                  await nextTick()
                  const select = selectWeightRefs.value[item2.id]
                  select?.focus?.()
                  select?.toggleMenu?.()
                }}
              >
                选择
              </el-button>
            )}
            {showSelectWeight.value[item2.id] && (
              <el-select
                ref={(el) => {
                  if (el) selectWeightRefs.value[item2.id] = el
                }}
                v-model={item2.weightFormulaRelVO}
                placeholder={
                  item2.weightFormulaRelVO
                    ? item2.weightFormulaRelVO.weightFormulaName
                    : '请选择重量公式'
                }
                filterable
                clearable
                size="small"
                placement="bottom"
                value-key="weightFormulaCode"
                style={{ width: '300px' }}
                remote
                remote-method={(val) => {
                  getFormulaList(val)
                }}
                onChange={(val) => {
                  changeProduct(val, item2, 'weightFormulaRelVO')
                }}
                onBlur={() => {
                  showSelectWeight.value[item2.id] = false
                }}
              >
                {combinationList.value.map((item) => (
                  <el-option
                    key={item.formulaCode}
                    label={`${item.formulaName}(${item.formulaCode})`}
                    value={item}
                  />
                ))}
              </el-select>
            )}
          </div>
        </td>
      )
    } else if (props.nowStep == 2) {
      head.push(
        <td
          class={`${contentStyle} !text-center`}
          style={{
            '--el-descriptions-item-bordered-label-background': '#f0f0f0',
            width: '400px'
          }}
        >
          <div class="flex flex-wrap gap-2 my-2 items-center">
            {/* tag 展示 */}
            {item2.volumeFormulaRelVO && (
              <el-tag
                key={item2.volumeFormulaRelVO.volumeFormulaCode}
                closable
                disable-transitions
                onClose={() => {
                  changeProduct(null, item2, 'volumeFormulaRelVO')
                }}
              >
                {item2.volumeFormulaRelVO.formulaName}
              </el-tag>
            )}
            {!showSelectVolume.value[item2.id] && (
              <el-button
                size="small"
                type="primary"
                onClick={async () => {
                  showSelectVolume.value[item2.id] = true
                  await nextTick()
                  const select = selectVolumeRefs.value[item2.id]
                  select?.focus?.()
                  select?.toggleMenu?.()
                }}
              >
                选择
              </el-button>
            )}
            {showSelectVolume.value[item2.id] && (
              <el-select
                ref={(el) => {
                  if (el) selectVolumeRefs.value[item2.id] = el
                }}
                v-model={item2.volumeFormulaRelVO}
                placeholder={
                  item2.volumeFormulaRelVO
                    ? item2.volumeFormulaRelVO.volumeFormulaName
                    : '请选择体积公式'
                }
                filterable
                clearable
                value-key="volumeFormulaCode"
                style={{ width: '300px' }}
                remote
                size="small"
                placement="bottom"
                remote-method={(val) => {
                  getFormulaList(val)
                }}
                onChange={(val) => {
                  changeProduct(val, item2, 'volumeFormulaRelVO')
                }}
                onBlur={() => {
                  showSelectVolume.value[item2.id] = false
                }}
              >
                {combinationList.value.map((item) => (
                  <el-option
                    key={item.formulaCode}
                    label={`${item.formulaName}(${item.formulaCode})`}
                    value={item}
                  />
                ))}
              </el-select>
            )}
          </div>
        </td>
      )
    } else if (props.nowStep == 3) {
      head.push(
        <td
          class={`${contentStyle} !text-center`}
          style={{
            '--el-descriptions-item-bordered-label-background': '#f0f0f0',
            width: '400px'
          }}
        >
          <div class="flex flex-wrap gap-2 my-2 items-center">
            {/* tag 展示 */}
            {item2.areaFormulaRelVO && (
              <el-tag
                key={item2.areaFormulaRelVO.areaFormulaCode}
                closable
                disable-transitions
                onClose={() => {
                  changeProduct(null, item2, 'areaFormulaRelVO')
                }}
              >
                {item2.areaFormulaRelVO.formulaName}
              </el-tag>
            )}
            {!showSelectArea.value[item2.id] && (
              <el-button
                size="small"
                type="primary"
                onClick={async () => {
                  showSelectArea.value[item2.id] = true
                  await nextTick()
                  const select = selectAreaRefs.value[item2.id]
                  select?.focus?.()
                  select?.toggleMenu?.()
                }}
              >
                选择
              </el-button>
            )}
            {showSelectArea.value[item2.id] && (
              <el-select
                ref={(el) => {
                  if (el) selectAreaRefs.value[item2.id] = el
                }}
                v-model={item2.areaFormulaRelVO}
                placeholder={
                  item2.areaFormulaRelVO
                    ? item2.areaFormulaRelVO.areaFormulaName
                    : '请选择面积公式'
                }
                filterable
                clearable
                size="small"
                value-key="areaFormulaCode"
                style={{ width: '300px' }}
                remote
                placement="bottom"
                remote-method={(val) => {
                  getFormulaList(val)
                }}
                onChange={(val) => {
                  changeProduct(val, item2, 'areaFormulaRelVO')
                }}
                onBlur={() => {
                  showSelectArea.value[item2.id] = false
                }}
              >
                {combinationList.value.map((item) => (
                  <el-option
                    key={item.formulaCode}
                    label={`${item.formulaName}(${item.formulaCode})`}
                    value={item}
                  />
                ))}
              </el-select>
            )}
          </div>
        </td>
      )
    } else if (props.nowStep == 4) {
      head.push(
        <td
          class={`${contentStyle} !text-center`}
          style={{
            '--el-descriptions-item-bordered-label-background': '#f0f0f0',
            width: '400px'
          }}
        >
          <div class="flex flex-wrap gap-2 my-2 items-center">
            {/* tag 展示 */}
            {item2.strategyVO && (
              <el-tag
                key={item2.strategyVO.strategyCode}
                closable
                disable-transitions
                onClose={() => {
                  changeProduct(null, item2, 'strategyVO')
                }}
              >
                {item2.strategyVO.strategyName}
              </el-tag>
            )}
            {!showSelectStrategy.value[item2.id] && (
              <el-button
                size="small"
                type="primary"
                onClick={async () => {
                  showSelectStrategy.value[item2.id] = true
                  await nextTick()
                  const select = selectStrategyRefs.value[item2.id]
                  select?.focus?.()
                  select?.toggleMenu?.()
                }}
              >
                选择
              </el-button>
            )}
            {showSelectStrategy.value[item2.id] && (
              <el-select
                ref={(el) => {
                  if (el) selectStrategyRefs.value[item2.id] = el
                }}
                v-model={item2.strategyVO}
                placeholder={
                  item2.strategyVO
                    ? item2.strategyVO.strategyName
                    : '请选择策略'
                }
                filterable
                clearable
                value-key="strategyCode"
                style={{ width: '300px' }}
                remote
                remote-method={(val) => {
                  getList(val)
                }}
                size="small"
                placement="bottom"
                onChange={(val) => {
                  changeProduct(val, item2, 'strategyVO')
                }}
                onBlur={() => {
                  showSelectStrategy.value[item2.id] = false
                }}
              >
                {strategyList.value.map((item) => (
                  <el-option
                    key={item.strategyCode}
                    label={`${item.strategyName}(${item.strategyCode})`}
                    value={item}
                  />
                ))}
              </el-select>
            )}
          </div>
        </td>
      )
      head.push(
        <td
          class={`${contentStyle} !text-center `}
          style={{
            '--el-descriptions-item-bordered-label-background': '#f0f0f0',
            width: '80px'
          }}
        >
          <div class="flex justify-around items-center mt-[6px] mb-[6px]">
            <el-text
              size="small"
              class="cursor-pointer"
              onClick={() => handleAddStrategy(item2)}
            >
              添加
            </el-text>
            {item2.strategyVO !== null && (
              <el-text
                size="small"
                class="cursor-pointer"
                onClick={() => handleEditStrategy(item2)}
              >
                编辑
              </el-text>
            )}
          </div>
        </td>
      )
    }

    list.push(<tr>{...head}</tr>)
    head = []
  })

  return head
}
const changeProduct = (val, product, type) => {
  emit('changeProduct', val, product, type)
}
</script>
<style scoped>
:deep(.el-select__selection) {
  flex-wrap: nowrap;
}

:deep(.el-select__tags-text) {
  max-width: 100px;
}
</style>
