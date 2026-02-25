<template>
  <div class="h-full editAllFormulaList" v-loading="canvasLoading">
    <div class="h-[78vh]">
      <vue3-tree-org
        ref="treeOrgRef"
        class="treeOrgContainer"
        :data="data"
        center
        :horizontal="horizontal"
        :collapsable="collapsable"
        :label-style="labelStyle"
        :only-one-node="onlyOneNode"
        :define-menus="defineMenus"
        :zoom-ratio="0.05"
        :default-expand-level="1"
        :draggable="true"
        :draggableOptions="{
          group: 'tree-node',
          animation: 150,
          ghostClass: 'opacity-0',
          dragClass: '',
          filter: '.unMoving',
          onAdd: (evt) => handleDraggleChange(evt),
          onUpdate: (evt) => handleDraggleChange(evt),
          onRemove: (evt) => handleDraggleChange(evt)
        }"
        :tool-bar="{
          placement: 'top-right',
          isHorizontal: true,
          visible: true
        }"
        @on-contextmenu="onMenus"
        @on-expand="onExpand"
        @on-node-dblclick="onNodeDblclick"
        @on-node-click="onNodeClick"
        @on-dragger-to-tree="onDraggerToTree"
        @on-dragger-to-recycle="onDraggerToRecycle"
        @on-form-submit="onFormSubmit"
        :delete-item="onDraggerToRecycle"
        :add-item="onDraggerToTree"
        :read-local="readLocal"
      >
      </vue3-tree-org>
    </div>
  </div>
</template>

<script setup>
import { nextTick, onMounted, onUnmounted, ref, toRaw } from 'vue'
import { useRoute } from 'vue-router'
import {
  FormulaTogetherAPI,
  ParamGroupAPI,
  PriceFormAPI,
  FormModeAPI,
  RangeAPI
} from '@/api/__generated__'
import to from 'await-to-js'
import { cloneDeep, random } from 'lodash-es'
import { useBottomBar } from '@qiyin/hooks'
import { ElButton, ElMessage } from 'element-plus'
import vue3TreeOrg from './treeOrg'
import editAllFormulaListStore from '@/store/modules/editAllFormulaList'
import {
  addNode,
  removeNode,
  orderNode,
  findIndexByNode,
  cloneNode,
  replaceNode
} from './treeOrg/utils/utils'

const { getCombinationById, getDeepDetail, saveCombination, upCombination } =
  FormulaTogetherAPI
const { getParamGroupVo, upParamGroupVo } = ParamGroupAPI
const { getFormAttrPage } = PriceFormAPI
const { getFormModel } = FormModeAPI

const route = useRoute()
const data = ref({})
const canvasLoading = ref(false)
const horizontal = ref(false)
const collapsable = ref(true)
const onlyOneNode = ref(false)
const expandAll = ref(true)
const labelStyle = ref({})
const commitFlag = ref(false)

const treeOrgRef = ref()

const defineMenus = ref([
  { name: '复制', command: 'copyNode' },
  { name: '添加节点', command: 'add' },
  { name: '展开公式', command: 'openFormulaCombination' },
  { name: '预览公式', command: 'previewFormulaCombination' },
  // { name: '添加入参', command: 'edit' },
  { name: '删除节点', command: 'deleteNode' }
])

const useEditAllFormulaListStore = editAllFormulaListStore()
const isUnmounted = ref(false)

// 可以加入实际入参组的类型
const actuallyInputList = ref([
  'GC_FP_FORM',
  'GC_FP_MODEL',
  'GC_FP_RANGE',
  'GC_FP_FUNCTION'
])

const attrTypeList = ref([
  {
    name: 'attributeVOList',
    key: 'GC_FP_OUTSIDE',
    label: '外部入参',
    color: 'transparent'
  },
  {
    name: 'variableList',
    key: 'GC_FP_VARIABLE',
    label: '公共变量入参',
    color: 'transparent'
  },
  {
    name: 'intermediateBoxConfigList',
    key: 'GC_FP_BOX',
    label: '中间箱变量',
    color: 'transparent'
  },
  {
    name: 'formVOList',
    key: 'GC_FP_FORM',
    label: '表单入参',
    color: 'transparent'
  },
  {
    name: 'formModelVOList',
    key: 'GC_FP_MODEL',
    label: '计算模型',
    color: 'transparent'
  },
  {
    name: 'formulaCombinationVOList',
    key: 'GC_FP_FORMULA',
    label: '公式入参',
    color: 'transparent'
  },
  {
    name: 'rangeVOList',
    key: 'GC_FP_RANGE',
    label: '自定义区间',
    color: 'transparent'
  },
  {
    name: 'selfDefineConfigList',
    key: 'GC_FP_FUNCTION',
    label: '自定义函数',
    color: 'transparent'
  },
  {
    name: 'actuallyInput',
    key: 'GC_NOR_PARAM',
    label: '实际入参组',
    color: 'transparent'
  },
  {
    name: 'symbol',
    key: null,
    label: '符号',
    color: 'transparent'
  }
])

const id = ref(0)

const itemStyle = ref({
  color: '#606266',
  height: '25px',
  borderRadius: '4px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: '4px 4px',
  border: '1px solid #EBEEF5',
  fontSize: '14px'
})

const symbolItemStyle = ref({
  color: '#606266',
  height: '25px',
  borderRadius: '4px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: '4px 4px',
  border: '1px solid #EBEEF5'
})

const clickNode = ref({})

/**
 * 这里处理第一层数据
 * @param res
 * @param parentId
 */
async function setData(res, parentId) {
  // 生成唯一ID的工具函数
  const generateUniqueId = () => ++id.value

  // 递归修复节点及其子节点的ID和PID
  const cloneAndFixNode = (node, newPid = null) => {
    const newNode = {
      ...cloneDeep(node), // 深拷贝原节点
      id: generateUniqueId(), // 生成新ID
      pid: newPid // 更新PID为父节点的新ID
    }

    // 递归处理子节点，将子节点的PID设为当前节点的新ID
    if (Array.isArray(newNode.children) && newNode.children.length) {
      newNode.children = newNode.children.map((child) =>
        cloneAndFixNode(child, newNode.id)
      )
    }
    return newNode
  }

  /**
   * 格式化数据
   * @param data 要处理的数据
   * @param pid 父级id
   * @param param 处理实际入参组
   */
  async function formatData(data, pid, param = false) {
    let arr = []
    let typeItem = attrTypeList.value.find(
      (typeItem) => typeItem.key === data.togetherItemType
    )
    let baseItemVO = {
      id: ++id.value,
      pid: pid ?? 0,
      label: param ? data.inputParamGroupName : data.itemName,
      value: param ? data.inputParamGroupCode : data.itemCode,
      type: param ? 'GC_NOR_PARAM' : (typeItem?.key ?? null),
      typeName: param ? '实际入参组' : (typeItem?.label ?? null),
      formAttrName: '',
      formAttrCode: '',
      attributelist: [],
      itemFormParamVOList: [],
      children: [],
      style: {
        ...itemStyle.value
      }
    }

    if (baseItemVO.type == 'GC_FP_FORM' || baseItemVO.type == 'GC_FP_MODEL') {
      baseItemVO.formAttrName = data.formAttrValue
      baseItemVO.formAttrCode = data.formAttrCode

      if (baseItemVO.type == 'GC_FP_FORM') {
        const exits = useEditAllFormulaListStore.getFormListItemByValue(
          baseItemVO.value
        )
        if (exits) {
          // console.log('存在表单入参', exits)
          baseItemVO.attributelist = exits.attributelist
        } else {
          useEditAllFormulaListStore
            .fetchOnce(`form-${baseItemVO.value}`, () =>
              getFormAttrPage({ code: baseItemVO.value })
            )
            .then((res) => {
              const data = res.data
              baseItemVO.attributelist = data.attributelist
              useEditAllFormulaListStore.setFormListItem(baseItemVO)
            })
        }
      }

      if (baseItemVO.type == 'GC_FP_MODEL') {
        const exits = useEditAllFormulaListStore.getFormModelListItemByValue(
          baseItemVO.value
        )
        if (exits) {
          // console.log('存在计算模型', exits)
          baseItemVO.attributelist = exits.attributelist
        } else {
          useEditAllFormulaListStore
            .fetchOnce(`model-${baseItemVO.value}`, () =>
              getFormModel({ code: baseItemVO.value })
            )
            .then((res) => {
              const data = res.data
              baseItemVO.attributelist = data.priceFormList[0].attributelist
              useEditAllFormulaListStore.setFormModelListItem(baseItemVO)
            })
        }
      }
    }

    if (param) {
      const exits = useEditAllFormulaListStore.getActuallyInputByValue(
        baseItemVO.value
      )
      if (exits) {
        // console.log('存在实际入参组', exits)
        baseItemVO.itemFormParamVOList = exits.itemFormParamVOList
      } else {
        Object.assign(baseItemVO, data)
        useEditAllFormulaListStore
          .fetchOnce(`actually-${baseItemVO.value}`, () =>
            getParamGroupVo({ code: baseItemVO.value })
          )
          .then((res) => {
            const data = res.data
            baseItemVO.itemFormParamVOList = data
            useEditAllFormulaListStore.setActuallyInput(baseItemVO)
          })
      }

      return baseItemVO
    }

    // 处理操作符（符号节点）
    const processSymbols = (symbolStr, parentId) => {
      if (!symbolStr || symbolStr.trim() === '') return []
      return symbolStr
        .split('')
        .filter((char) => char.trim() !== '') // 保留非空字符
        .map((char) => ({
          id: generateUniqueId(),
          pid: parentId,
          label: char,
          value: char,
          type: 'symbol',
          tagName: '符号',
          style: {
            ...symbolItemStyle.value
          }
        }))
    }
    // 前置符号
    if (data.firOperator) {
      arr.push(...processSymbols(data.firOperator, pid))
    }

    // 处理公式入参 后续提交时的内容
    if (data.formulaTogether) {
      // 遍历formulaTogether里面的属性赋值给baseItemVO
      Object.assign(baseItemVO, data.formulaTogether)
    }

    // 处理实际入参组 后续提交时需要的内容
    arr.push(baseItemVO)

    // 前置符号
    if (data.operator) {
      arr.push(...processSymbols(data.operator, pid))
    }

    return arr
  }

  async function traverseData(data, pid) {
    if (isUnmounted.value) return

    if (!data || !Array.isArray(data.itemDetailVOList)) return []

    // 用于存放本层所有节点
    const nodes = []
    for (const item of data.itemDetailVOList) {
      // formatData 可能返回多个节点（符号+实体+符号）
      // 这里的顺序是处理完正常节点之后再处理实际入参组
      // 把实际入参组添加到node.children里面
      // 也就是说正常节点和他的itemDetailVOList之间如果存在一个paramGroup的话
      // 就得把这个插入到他和他的子级中间 这个paramGroup存在于item属性下
      // 插入完item 如果有paramGroup 把他插入到item.children下,
      // 如果还有itemDetailVOList 插入到item.children.children下
      // 实际入参组加入完之后把itemDetailVoList里面的内容添加到实际入参组的children里面
      const nodeArr = await formatData(item, pid)
      for (const node of nodeArr) {
        if (node.type !== 'symbol') {
          // 处理 paramGroup 有paramGroup的是实际入参组
          if (item.paramGroup) {
            // 1. 先格式化 paramGroup
            const paramGroupEntity = await formatData(
              item.paramGroup,
              node.id,
              true
            )
            if (paramGroupEntity) {
              paramGroupEntity.children = await traverseData(
                item,
                paramGroupEntity.id
              )
            }
            node.children = [paramGroupEntity]
          } else {
            const children = await traverseData(item, node.id)
            if (item.togetherItemType == 'GC_FP_FORMULA') {
              const fixedChildren = fixTokens(children)
              if (fixedChildren && fixedChildren.length > 0) {
                node.children = fixedChildren
              }
            } else {
              node.children = children
            }
          }
          if (node.type === 'GC_FP_RANGE') {
            const [err, res] = await to(
              RangeAPI.getRange({
                code: node.value
              })
            )
            if (!err) {
              const rangeFormList = res?.data?.rangeFormList
              if (rangeFormList?.length) {
                for (const item of rangeFormList) {
                  const rangeFormListFormulaTogetherList =
                    item?.formulaTogetherList
                  if (rangeFormListFormulaTogetherList?.length) {
                    for (const item2 of rangeFormListFormulaTogetherList) {
                      const combinationNode = await initCombinationNode(
                        item2.formulaCode,
                        node.id
                      )
                      combinationNode.isRangeResult = true
                      node.children.push(combinationNode)
                    }
                  }
                }
              }
            }
          }

          // === 这里是关键补充 ===
          // 如果 type 在 actuallyInputList 里，并且没有 children，就补“暂无实际入参”
          if (
            actuallyInputList.value.includes(node.type) &&
            (!node.children || node.children.length === 0)
          ) {
            node.children = [
              {
                id: generateUniqueId(),
                label: '暂无实际入参',
                value: '',
                pid: node.id,
                type: '',
                style: {
                  ...symbolItemStyle.value
                }
              }
            ]
          }
        }
        nodes.push(node)
      }
    }

    return nodes
  }

  // 用法
  const tree = await traverseData(res, parentId)
  // 修正符号闭合（确保括号匹配）
  const resultArr = fixTokens(tree)

  return resultArr
}

/**
 * 获取公式
 * @param code 公式编码
 * @param pid 父节点id
 */
const initCombinationNode = async (code, pid) => {
  const [err, res] = await to(getDeepDetail({ code }))
  if (err) return

  const resData = res.data

  const { itemDetailVOList, ...rest } = resData

  if (!err) {
    const rootData = {
      ...rest,
      id: ++id.value,
      pid: pid ?? 0,
      label: resData.formulaName,
      value: resData.formulaCode,
      type: 'GC_FP_FORMULA',
      typeName: '公式入参',
      style: {
        ...itemStyle.value
      },
      children: []
    }

    rootData.children = await setData(resData, rootData.id)

    return rootData
  }
}

// 根据入参组编号加载节点
const initActuallyInputNode = async (code, pid) => {
  await nextTick()
  const [err, res] = await to(
    getParamGroupVo({
      code: code
    })
  )
  const { data } = res
  const node = {
    id: ++id.value,
    pid: pid,
    label: data.inputParamGroupName,
    value: data.inputParamGroupCode,
    type: 'GC_NOR_PARAM',
    typeName: '实际入参组',
    itemFormParamVOList: data,
    children: [],
    style: {
      ...itemStyle.value
    }
  }
  if (data?.groupRelVOList?.length) {
    for (const item of data.groupRelVOList) {
      if (item.inputParamType == 'GC_FP_FORMULA') {
        const child = await initCombinationNode(item.inputParamCode, node.id)
        node.children.push(child)
      } else {
        const itm = {
          id: ++id.value,
          pid: node.id,
          label: item.inputParamName,
          value: item.inputParamCode,
          type:
            attrTypeList.value.find((i) => i.key == item.inputParamType)?.key ||
            null,
          typeName: item.inputParamTypeValue,
          style: {
            ...itemStyle.value
          }
        }
        node.children.push(itm)
      }
    }
  }

  return node
}

/**
 * 检查 token 数组的括号匹配情况，并补充缺失的右括号
 * @param {Array} tokens - token 对象数组，每个对象至少包含 label 字段
 * @returns {Array} 新的 tokens 数组，保证所有左括号都匹配对应的右括号
 */
// 假设 id, itemStyle, attrTypeList 都是在作用域中的响应式变量
function fixTokens(tokens) {
  // 定义符号配对映射：开符号 -> 闭合符号
  const symbolPairs = {
    '(': ')',
    '[': ']',
    '{': '}'
  }

  // 取出所有闭合符号集合
  const closingSymbols = Object.values(symbolPairs)

  // 定义一个堆栈，用于存储未匹配的预期闭合符号
  const stack = []

  // 遍历 token 数组
  tokens.forEach((token) => {
    const label = token.label
    if (symbolPairs[label]) {
      // 如果是开符号，则推入对应的闭合符号
      stack.push(symbolPairs[label])
    } else if (closingSymbols.includes(label)) {
      // 如果是闭合符号，则检查堆栈顶是否匹配
      if (stack.length && stack[stack.length - 1] === label) {
        stack.pop()
      } else {
        // 如果不匹配，可以选择忽略该 token 或做其他处理
        // 这里暂不对多余的闭合符号做操作
      }
    }
    // 其他符号直接跳过
  })

  // 如果堆栈中还有预期的闭合符号，则依次追加到 tokens 数组末尾
  while (stack.length) {
    const missingSymbol = stack.pop()
    // 生成一个新的 token 对象
    const newToken = {
      id: id.value++, // 假设 id 是一个响应式计数器
      pid: tokens.length > 0 ? tokens[tokens.length - 1].pid : null, // 可根据需要设置 pid
      label: missingSymbol,
      value: missingSymbol,
      type: 'symbol',
      style: {
        ...symbolItemStyle.value,
        background:
          attrTypeList.value.find((i) => i.name === 'symbol')?.color || '#000'
      }
    }
    tokens.push(newToken)
  }

  return tokens
}

const readLocal = ref(false)

const mounted = ref(false)
onMounted(() => {
  console.log(isUnmounted.value)
  const localStorageData = localStorage.getItem('editAllFormulaList')

  if (localStorageData) {
    // data.value = JSON.parse(localStorageData)
    // readLocal.value = true
    // return
    ElMessageBox.confirm(
      '本地记录中存在一条未提交的记录，是否继续编辑',
      '系统提示',
      {
        confirmButtonText: '确认',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
      .then(() => {
        data.value = JSON.parse(localStorageData)
        readLocal.value = true
      })
      .catch(() => {
        if (route.query.code) {
          init(route.query.code)
          readLocal.value = false
        }
        deleteLocalData()
      })
  } else {
    if (route.query.code) {
      init(route.query.code)
      readLocal.value = false
    }
    deleteLocalData()
  }
  mounted.value = true
})

onUnmounted(() => {
  isUnmounted.value = true
})

const init = async (code) => {
  canvasLoading.value = true
  const node = await initCombinationNode(code)
  data.value = node
  // console.log('root', node)
  clickNode.value = cloneDeep(data.value)
  canvasLoading.value = false
}

useBottomBar(
  (h) => {
    return h('div', [
      h(
        ElButton,
        {
          type: 'primary',
          loading: canvasLoading.value,
          onClick() {
            handleSubmit()
          }
        },
        { default: () => '提交' }
      )
    ])
  },
  { id: 'editAllFormulaList' }
)
// 拼接英文公式 组合数据
const getCompute = (formula) => {
  let strEnd = ''
  // let strCnd = ''
  let itemVOList = []

  const itemCountMap = {} // 用于跟踪每个 item 的出现次数

  if (!formula.children || !formula.children.length) {
    ElMessage.error(formula.label + '公式内容为空')
    return
  }

  /**
   * 查找 itemVOList 中是否存在相同 togetherItemCode + togetherItemType 的项
   * @param {string} code
   * @param {string} type
   * @returns {Object|null}
   */
  const findExistItem = (code, type) => {
    return itemVOList.find(
      (vo) => vo.togetherItemCode === code && vo.togetherItemType === type
    )
  }
  formula.children.forEach((item) => {
    const itemKey = item.value
    if (!itemCountMap[itemKey]) itemCountMap[itemKey] = 0
    itemCountMap[itemKey] += 1

    let baseItemVO = {
      formulaCode: formula.value,
      formulaName: formula.label,
      count: itemCountMap[itemKey], // 要填 使用次数
      togetherItemCode: item.value, // 要填
      togetherItemName: item.label, // 要填
      togetherItemType: null, // 要填
      togetherItemTypeName: null, // 要填
      itemFormParamVOList: [], // 要填
      itemInputParamVOList: [] // 要填
    }

    let baseItemParamVO = {
      togetherItemTypeName: null,
      togetherItemType: null,
      itemInputParamCode: null,
      itemInputParamName: null,
      togetherItemName: item.label,
      togetherItemCode: item.value,
      formulaName: formula.label,
      formulaCode: formula.value
    }

    let baseItemFormParamVO = {
      count: 0,
      togetherItemTypeName: null,
      togetherItemType: null,
      itemFormParamCode: null,
      itemFormParamName: null,
      listOfChildItems: null,
      togetherItemName: null,
      togetherItemCode: null,
      formulaName: formula.label,
      formulaCode: formula.value
    }

    switch (item.type) {
      // 外部入参
      case 'GC_FP_OUTSIDE':
        strEnd = strEnd + `《GC_FP_OUTSIDE~${item.value}》`
        // strCnd = strCnd + `《${item.label}》`
        baseItemVO.togetherItemType = 'GC_FP_OUTSIDE'
        baseItemVO.togetherItemTypeName = '外部入参'
        break
      // 公共变量
      case 'GC_FP_VARIABLE':
        strEnd = strEnd + `《GC_FP_VARIABLE~${item.value}》`
        // strCnd = strCnd + `《${item.label}》`
        baseItemVO.togetherItemType = 'GC_FP_VARIABLE'
        baseItemVO.togetherItemTypeName = '公共变量入参'
        break
      // 中间箱变量
      case 'GC_FP_BOX':
        strEnd = strEnd + `《GC_FP_BOX~${item.value}》`
        // strCnd = strCnd + `《${item.label}》`
        baseItemVO.togetherItemType = 'GC_FP_BOX'
        baseItemVO.togetherItemTypeName = '中间箱变量入参'
        break
      // 表单入参
      case 'GC_FP_FORM':
        strEnd = strEnd + `《GC_FP_FORM~${item.value}`
        // strCnd = strCnd + `《`
        if (item.formAttrCode) {
          strEnd = strEnd + `~${item.formAttrCode}`
          // strCnd = strCnd + `${item.formAttrValue}`
        }
        if (item.children?.length) {
          // 处理入参
          // strCnd = strCnd + '('
          item.children.forEach((li) => {
            if (li.label && li.label.includes('暂无')) {
              return
            }
            // console.log('表单入参', item)
            strEnd = strEnd + `~${li.value}`

            const attr = Object.assign({}, baseItemParamVO, {
              togetherItemTypeName: '表单入参',
              togetherItemType: 'GC_FP_FORM',
              itemInputParamCode: li.value,
              itemInputParamName: li.label,
              inputParamGroupVO: li.itemFormParamVOList
            })

            baseItemVO.itemInputParamVOList.push(attr)
            // strCnd = strCnd + `${item.label}`
          })

          // 组织表单里面的itemFormParamVOList
          let itemFormParamVOList = []

          // 找一下itemVOList 里面有没有已存在的
          const existItem = itemVOList.find(
            (item1) => item1.togetherItemCode == item.value
          )

          if (item.attributeList) {
            item.attributeList.forEach((li2) => {
              const newFormParam = Object.assign({}, baseItemFormParamVO, {
                count: item.formAttrCode == li2.attrCode ? 1 : 0,
                listOfChildItems: li2.attrName,
                togetherItemTypeName: '表单入参',
                togetherItemType: 'GC_FP_FORM',
                togetherItemCode: li2.formCode,
                itemFormParamCode: li2.attrCode
              })

              if (existItem) {
                // 如果找到了已存在的 item，检查 itemFormParamVOList 中是否有相同的
                const existFormParam = existItem.itemFormParamVOList.find(
                  (param) => param.itemFormParamCode === li2.attrCode
                )

                if (existFormParam) {
                  // 如果找到了相同的，count 加1
                  existFormParam.count +=
                    item.formAttrCode == li2.attrCode ? 1 : 0
                } else {
                  // 如果没有找到相同的，添加新的
                  existItem.itemFormParamVOList.push(newFormParam)
                }
              } else {
                // 如果没有找到已存在的 item，添加到新的 itemFormParamVOList
                itemFormParamVOList.push(newFormParam)
              }
            })
          }

          // 只有在没有找到已存在 item 时，才设置 baseItemVO 的 itemFormParamVOList
          if (!existItem) {
            baseItemVO.itemFormParamVOList = itemFormParamVOList
          }
          // strCnd = strCnd + ')'
        }
        strEnd = strEnd + `》`
        baseItemVO.togetherItemType = 'GC_FP_FORM'
        baseItemVO.togetherItemTypeName = '表单入参'
        // strCnd = strCnd + `》`

        break
      // 计算模型
      case 'GC_FP_MODEL':
        strEnd = strEnd + `《GC_FP_MODEL~${item.value}`
        // strCnd = strCnd + `《`
        if (item.formAttrCode) {
          strEnd = strEnd + `~${item.formAttrCode}`
          // strCnd = strCnd + `${item.formAttrValue}`
        }
        if (item.children?.length) {
          // 处理入参
          // strCnd = strCnd + '('
          item.children.forEach((li) => {
            if (li.label && li.label.includes('暂无')) {
              return
            }
            strEnd = strEnd + `~${li.value}`
            const attr = Object.assign({}, baseItemParamVO, {
              togetherItemTypeName: '计算模型',
              togetherItemType: 'GC_FP_MODEL',
              itemInputParamCode: li.value,
              itemInputParamName: li.label,
              inputParamGroupVO: li.itemFormParamVOList
            })

            baseItemVO.itemInputParamVOList.push(attr)
            // strCnd = strCnd + `${item.label}`
          })

          // 组织表单里面的itemFormParamVOList
          let itemFormParamVOList = []

          // 找一下itemVOList 里面有没有已存在的
          const existItem = itemVOList.find(
            (item1) => item1.togetherItemCode == item.value
          )
          if (item.attributeList) {
            item.attributeList.forEach((li2) => {
              const newFormParam = Object.assign({}, baseItemFormParamVO, {
                count: item.formAttrCode == li2.attrCode ? 1 : 0,
                listOfChildItems: li2.attrName,
                togetherItemTypeName: '计算模型',
                togetherItemType: 'GC_FP_MODEL',
                togetherItemCode: li2.formCode,
                itemFormParamCode: li2.attrCode
              })

              if (existItem) {
                // 如果找到了已存在的 item，检查 itemFormParamVOList 中是否有相同的
                const existFormParam = existItem.itemFormParamVOList.find(
                  (param) => param.itemFormParamCode === li2.attrCode
                )

                if (existFormParam) {
                  // 如果找到了相同的，count 加1
                  existFormParam.count +=
                    item.formAttrCode == li2.attrCode ? 1 : 0
                } else {
                  // 如果没有找到相同的，添加新的
                  existItem.itemFormParamVOList.push(newFormParam)
                }
              } else {
                // 如果没有找到已存在的 item，添加到新的 itemFormParamVOList
                itemFormParamVOList.push(newFormParam)
              }
            })
          }

          // 只有在没有找到已存在 item 时，才设置 baseItemVO 的 itemFormParamVOList
          if (!existItem) {
            baseItemVO.itemFormParamVOList = itemFormParamVOList
          }
          // strCnd = strCnd + ')'
        }
        strEnd = strEnd + `》`
        baseItemVO.togetherItemType = 'GC_FP_MODEL'
        baseItemVO.togetherItemTypeName = '计算模型'
        // strCnd = strCnd + `》`

        break
      // 公式入参
      case 'GC_FP_FORMULA':
        strEnd = strEnd + `《GC_FP_FORMULA~${item.value}》`
        // strCnd = strCnd + `《${item.label}》`
        baseItemVO.togetherItemType = 'GC_FP_FORMULA'
        baseItemVO.togetherItemTypeName = '公式入参'
        break
      // 自定义区间
      case 'GC_FP_RANGE':
        strEnd = strEnd + `《GC_FP_RANGE~${item.value}`
        // strCnd = strCnd + `《${item.label}`

        if (item.children?.length) {
          // 处理入参
          // strCnd = strCnd + '('
          item.children.forEach((li) => {
            if (li.label && li.label.includes('暂无')) {
              return
            }

            const attr = Object.assign({}, baseItemParamVO, {
              togetherItemTypeName: '自定义区间入参',
              togetherItemType: 'GC_FP_RANGE',
              itemInputParamCode: li.value,
              itemInputParamName: li.label,
              inputParamGroupVO: li.itemFormParamVOList
            })
            if (!li.isRangeResult) {
              strEnd = strEnd + `~${li.value}`
              baseItemVO.itemInputParamVOList.push(attr)
            }
            // strCnd = strCnd + `${item.label}`
          })

          // strCnd = strCnd + ')'
        }

        strEnd = strEnd + `》`
        baseItemVO.togetherItemType = 'GC_FP_RANGE'
        baseItemVO.togetherItemTypeName = '自定义区间入参'
        // strCnd = strCnd + `》`

        break
      // 自定义函数
      case 'GC_FP_FUNCTION':
        strEnd = strEnd + `《GC_FP_FUNCTION~${item.value}`
        // strCnd = strCnd + `《${item.label}`
        if (item.children?.length) {
          // 处理有入参
          // strCnd = strCnd + '('
          item.children.forEach((li) => {
            if (li.label && li.label.includes('暂无')) {
              return
            }
            strEnd = strEnd + `~${li.value}`
            const attr = Object.assign({}, baseItemParamVO, {
              togetherItemTypeName: '自定义函数入参',
              togetherItemType: 'GC_FP_FUNCTION',
              itemInputParamCode: li.value,
              itemInputParamName: li.label,
              inputParamGroupVO: li.itemFormParamVOList
            })
            baseItemVO.itemInputParamVOList.push(attr)
            // strCnd = strCnd + `${item.label}`
          })
          // strCnd = strCnd + ')'
        }
        strEnd = strEnd + `》`
        baseItemVO.togetherItemType = 'GC_FP_FUNCTION'
        baseItemVO.togetherItemTypeName = '自定义函数入参'
        // strCnd = strCnd + `》`
        break
      // 符号
      case 'symbol':
        strEnd = strEnd + `${item.value}`
        // strCnd = strCnd + `${item.label}`
        break
      default:
        break
    }

    if (baseItemVO.itemInputParamVOList.length) {
      baseItemVO.itemInputParamVOList.forEach((li, index) => {
        const { id, sortNo, ...rest } = li
        rest.formulaName = baseItemVO.formulaName
        rest.togetherItemName = baseItemVO.togetherItemName
        rest.togetherItemTypeName = baseItemVO.togetherItemTypeName
        baseItemVO.itemInputParamVOList[index] = cloneDeep(rest) // 直接修改原数组
      })
    }

    // 这里做itemVOList count 统计
    if (baseItemVO.togetherItemType) {
      const exist = findExistItem(
        baseItemVO.togetherItemCode,
        baseItemVO.togetherItemType
      )
      if (exist) {
        exist.count = itemCountMap[itemKey]
      } else {
        itemVOList.push(baseItemVO)
      }
    }
  })

  return {
    strEnd,
    itemVOList
    // strCnd
  }
}

/**
 * 提交公式组合及子项，失败时终止提交
 */
const handleSubmit = async () => {
  canvasLoading.value = true

  // 成功和失败节点列表
  const successList = []
  const failList = []

  /**
   * 递归处理公式组合节点（失败即中断）
   * @param {Object} node 当前节点
   * @returns {boolean} 是否成功
   */
  async function processFormulaCombination(node) {
    // 跳过空节点或“暂无”节点
    if (!node || (node.label && node.label.includes('暂无'))) {
      return true
    }

    // console.log(213123, node)
    // 先递归子节点（不管自己是什么类型，子节点里可能有公式组合）
    if (Array.isArray(node.children) && node.children.length) {
      for (const child of node.children) {
        const childResult = await processFormulaCombination(child)
        if (!childResult) {
          console.log('子节点提交失败', child)
          return false
        }
      }
    }

    // 当前节点是公式组合，提交自己
    if (node?.type === 'GC_NOR_PARAM') {
      // console.log('准备提交实际入参', node)
      const currentResult = await saveActuallyInput(node)
      if (!currentResult) {
        console.log('GC_NOR_PARAM 提交失败', node)
        return false
      }
    }

    // 当前节点是公式组合，提交自己
    if (node?.type === 'GC_FP_FORMULA') {
      // console.log('准备提交公式', node)
      const currentResult = await saveFormulaCombination(node)
      if (!currentResult) {
        console.log('GC_FP_FORMULA 提交失败', node)
        return false
      }
    }

    // 当前节点没问题，或者不是公式组合，不是实际入参，返回成功
    return true
  }

  /**
   * 保存单个公式
   * @returns {boolean} 是否成功
   */
  async function saveFormulaCombination(node) {
    const { strEnd, itemVOList } = getCompute(node)
    // 如果请求成功且有成功项
    if (successList.length > 0) {
      // 统计 successList 中有多少项与当前 node.value 相同
      const sameCount = successList.reduce((count, item) => {
        return item.value === node.value ? count + 1 : count
      }, 0)

      // 如果有相同项，根据数量增加 updateVersion
      if (sameCount > 0) {
        node.updateVersion += sameCount
      }
    }

    const { id, style, label, pid, value, children, type, typeName, ...rest } =
      toRaw(node)
    const commitBody = {
      ...rest,
      formulaExpress: strEnd,
      itemVOList: itemVOList,
      computationalFormula: '',
      formulaLinkAttrCode: rest.formulaLinkAttrCode ?? ''
    }
    // console.log('提交公式:', commitBody)
    // successList.push(node)
    // return true

    const [err, res] = await to(upCombination(commitBody))

    if (res?.code === 200) {
      successList.push(node)
      return true
    } else {
      failList.push(node)
      return false
    }
  }

  /**
   * 保存实际入参
   * @returns {boolean} 是否成功
   */
  async function saveActuallyInput(node) {
    if (node.children) {
      let arr = []
      node.children.forEach((li, index) => {
        let baseActuallyInputParamVO = {
          inputParamCode: li.value,
          inputParamName: li.label,
          inputParamGroupCode: node.value,
          inputParamGroupName: node.label,
          inputParamType: attrTypeList.value.find((i) => i.key == li.type).key,
          inputParamTypeValue: attrTypeList.value.find((i) => i.key == li.type)
            .label,
          sortNo: index
        }

        arr.push(baseActuallyInputParamVO)
      })

      node.itemFormParamVOList.groupRelVOList = arr
    }

    // console.log('提交入参:', node.inputParamGroupVO)
    // return true

    const [err, res] = await to(upParamGroupVo(node.itemFormParamVOList))
    node.itemFormParamVOList.updateVersion += 1

    if (res?.code === 200) {
      return true
    } else {
      return false
    }
  }

  if (data.value) {
    try {
      const result = await processFormulaCombination(data.value)
      console.log('result', successList, failList)

      for (const attr of successList) {
        const newNode = await initCombinationNode(attr.value)
        replaceNode(data.value, newNode)
      }

      if (!result && failList.length) {
        const failName = failList[0].label
        ElMessage.error(`公式 ${failName} 修改失败，操作已终止`)
        console.error('失败公式:', failList[0])
      } else {
        await init(data.value.value)
        ElMessage.success('所有公式修改成功！')
      }
    } catch (err) {
      ElMessage.error('公式修改失败，操作已终止', err)
      canvasLoading.value = false
    } finally {
      canvasLoading.value = false
    }
  }
  treeOrgRef.value.rebuildExpandedKeysFromTree()
  canvasLoading.value = false
}

const onDraggerToTree = async (val) => {
  return new Promise(async (resolve, reject) => {
    canvasLoading.value = true
    try {
      const nodeData = val.nodeData

      let newNode = {
        ...nodeData,
        style: itemStyle.value
      }

      // 这里是处理放进回收站之后的数据
      // 如果之前编辑过数据再放进回收站
      // 取出来之前先询问是否使用上一次编辑的数据
      if (val.recycle) {
        if (nodeData.type === 'GC_FP_FORMULA') {
          if (nodeData.children?.length) {
            await ElMessageBox.confirm('是否使用上一次编辑的公式', '系统提示', {
              confirmButtonText: '确认',
              cancelButtonText: '取消',
              type: 'warning'
            })
              .then(() => {
                newNode.children = nodeData.children
              })
              .catch(async () => {
                newNode = await loadNodeChild(newNode)
              })
          } else {
            newNode = await loadNodeChild(newNode)
          }
        }

        if (nodeData.type === 'GC_NOR_PARAM') {
          if (nodeData.children?.length) {
            await ElMessageBox.confirm('是否使用上一次编辑的入参', '系统提示', {
              confirmButtonText: '确认',
              cancelButtonText: '取消',
              type: 'warning'
            })
              .then(() => {
                newNode.children = nodeData.children
              })
              .catch(async () => {
                newNode = await loadNodeChild(newNode)
              })
          } else {
            newNode = await loadNodeChild(newNode)
          }
        }
      }
      // else {
      //   newNode = await loadNodeChild(newNode)
      // }
      if (
        (newNode?.children?.length == 0 || !newNode?.children) &&
        actuallyInputList.value.includes(newNode.type)
      ) {
        newNode.children = []
        newNode.children.push({
          id: Date.now() + Math.floor(Math.random() * 1000),
          label: newNode.type == 'GC_FP_FORMULA' ? '暂无数据' : '暂无实际入参',
          value: '',
          pid: newNode.id,
          type: '',
          style: { ...itemStyle.value }
        })
      }

      console.log('newnode', newNode)

      if (val.order) {
        await orderNode(data.value, newNode, val.insertIndex)
        await saveLocalData()
      } else {
        await addNewNode(newNode, val.insertIndex)
        treeOrgRef.value.setExpandNode(newNode, true)
      }

      resolve()
    } catch (error) {
      ElMessage.error('插入失败')
      reject(error)
    } finally {
      canvasLoading.value = false
    }
  })
}

/**
 * 拖拽到回收站的处理方法，递归删除目标节点
 * @param {Object} val 拖拽事件携带的数据对象
 */
const onDraggerToRecycle = (val) => {
  return new Promise(async (resolve) => {
    const nodeData = val.nodeData
    if (val.needsDelete) {
      removeNode(data.value, nodeData)
      await nextTick()
      saveLocalData()
      resolve()
    }
  })
}

/**
 * 菜单操作
 * @param param0
 */
const onMenus = async ({ node, command }) => {
  if (node.id == 1) {
    return
  }
  if (command == 'copyNode') {
    // console.log(node, command)
    const toIndex = findIndexByNode(data.value, node)
    const copyNode = cloneNode(node.$$data, node.$$data.pid)
    console.log('123312321123', copyNode)
    addNewNode(copyNode, toIndex + 1)
    await nextTick()
    saveLocalData()
    treeOrgRef.value.rebuildExpandedKeysFromTree()
  }

  if (command == 'openFormulaCombination') {
    treeOrgRef.value.setExpandNode(node, true)
  }

  if (command == 'deleteNode') {
    removeNode(data.value, node.$$data)
    await nextTick()
    saveLocalData()
    treeOrgRef.value.rebuildExpandedKeysFromTree()
  }
}

/**
 * 插入一个新节点
 * @param newNode 新节点
 * @param toIndex 插入的位置
 */
async function addNewNode(newNode, toIndex) {
  canvasLoading.value = true
  addNode(data.value, newNode, toIndex)
  saveLocalData()
  canvasLoading.value = false
}

function saveLocalData() {
  canvasLoading.value = true
  // console.log('要存储的数据:', JSON.stringify(data.value))
  localStorage.setItem('editAllFormulaList', JSON.stringify(data.value))
  canvasLoading.value = false
}

function deleteLocalData() {
  localStorage.removeItem('editAllFormulaList')
  localStorage.removeItem('recycleDataList')
}

const onExpand = (e, data) => {
  // console.log(e, data)
}
const onExpandAll = (b) => {
  // console.log(b)
}

const onNodeDblclick = () => {
  // console.log('onNodeDblclick')
}
const onNodeClick = (e, data) => {
  clickNode.value = cloneDeep(data)
  commitFlag.value = false
}

/**
 * 更新数据
 * 在表单里修改数据了之后要刷新页面中节点的旧值
 * 找到 data.value 对象里面 以及children里面的目标对象node
 * 把所有匹配到的 node 替换成新节点
 */
const onFormSubmit = async (val) => {
  clickNode.value = null
  const { flag, newVal, oldVal } = val
  // console.log('flag', flag)
  // console.log('newVal', newVal)
  // console.log('oldVal', oldVal)

  // 用于跟踪已替换的节点
  const replacedNodes = new Set()

  const updateNode = async (node) => {
    // 检查当前节点是否与 oldVal 匹配
    if (node.label === oldVal.label && node.value === oldVal.value) {
      // 生成唯一标识符
      const nodeIdentifier = `${node.label}-${node.value}`

      // 如果节点已经被替换，直接返回
      if (replacedNodes.has(nodeIdentifier)) {
        return
      }

      // 标记节点为已替换
      replacedNodes.add(nodeIdentifier)

      if (node.type == 'GC_FP_FORMULA') {
        const newNode = await initCombinationNode(newVal.value)
        replaceNode(data.value, newNode)
      } else if (node.type == 'GC_NOR_PARAM') {
        // 入参组 : 根据入参组编号重新获取新入参组的数据
        const newNode = await initActuallyInputNode(newVal.value, oldVal.pid)
        replaceNode(data.value, newNode)
      } else {
        node.label = newVal.label
        node.value = newVal.value
      }
    }

    // 如果有子节点，递归更新
    if (node.children && node.children.length) {
      for (const child of node.children) {
        await updateNode(child)
      }
    }
  }

  // 遍历 data.value，更新匹配的节点
  if (newVal) {
    await nextTick()
    await updateNode(data.value)
  }

  saveLocalData()
}

const handleDraggleChange = (evt) => {
  // console.log('保存了数据')
  saveLocalData()
}

// 加载子节点中所有可展开的孙节点
// node 需要加载的node
const loadNodeChild = async (node) => {
  if (!node) return
  // 公式入参
  if (node.type === 'GC_FP_FORMULA') {
    const newNode = await initCombinationNode(node.value, node.pid)
    return newNode
  }

  if (node.type === 'GC_NOR_PARAM') {
    const newNode = await initActuallyInputNode(node.value, node.pid)
    return newNode
  }

  // 如果不是公式入参，递归加载子节点
  if (node.children && node.children.length) {
    // 创建一个新的数组来存储加载后的子节点
    const loadedChildren = []
    for (const child of node.children) {
      if (child.value == '') {
        continue
      }
      // 递归调用，加载每个子节点
      const childNode = await loadNodeChild(child)
      if (childNode) {
        childNode.style = itemStyle.value
        // 将加载的子节点添加到新的数组中
        loadedChildren.push(childNode)
      }
    }
    // 将加载后的子节点赋值给 node.children
    node.children = loadedChildren
    node.style = itemStyle.value
  }

  return node // 返回更新后的 node
}
</script>

<style lang="scss" scoped>
:deep(.tree-org-node__content .tree-org-node__text) {
  padding: 0px 0px;
  font-size: 14px;
  white-space: nowrap;
}

// 节点
:deep(.tree-org-node__content .tree-org-node__inner) {
  cursor: pointer;
  box-shadow: none;
  background-color: transparent;
  transition: background-color 0.2s ease;
}

// 悬浮高亮的节点
:deep(.tree-org-node__content .tree-org-node__inner:hover) {
  background-color: #ebeef5 !important;
  color: #ffffff;
}

:deep(.tree-org-node) {
  padding: 20px 2px;
  height: 60px;
}

:deep(.tree-org-node.collapsed) {
  padding: 20px 2px;
  height: 60px;
}

// 子节点的连接线
:deep(.tree-org-node:before) {
  content: none;
}

// 子节点的连接线
:deep(.tree-org-node:after) {
  content: none;
}

// 删除符号的连接线
:deep(.tree-org-node__children:before) {
  content: none;
}

// 添加符号的连接线
:deep(.collapsable .tree-org-node.collapsed .tree-org-node__content:after) {
  content: none;
}

// 移动中的节点
:deep(.tree-org-node__moving) {
  white-space: nowrap;
}

:deep(.zm-tree-handle) {
  display: flex;
}
</style>
