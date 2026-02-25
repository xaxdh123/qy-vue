<template>
  <div class="mx-auto">
    <qy-dialog
      :model-value="props.open"
      width="560px"
      @cancel="handleClosed"
      @confirm="add"
      :title="props.list?.finishedProductCode ? '修改固定属性' : '新增固定属性'"
      draggable
    >
      <el-form
        ref="formRef"
        :model="formSelect"
        :rules="rules"
        label-width="80px"
        label-position="right"
      >
        <el-form-item label="部件" prop="finishedProductCode">
          <el-tree-select
            class="w-full"
            v-model="formSelect.finishedProductCode"
            :data="categories.assembly"
            check-strictly
            :render-after-expand="false"
            @change="changeAssembly"
          />

          <!-- <el-select
            v-model="formSelect.finishedProductCode"
            clearable
            @change="changeAssembly"
            class="w-full"
          >
            <el-option
              v-for="item in categories.assembly"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select> -->
        </el-form-item>
        <el-form-item label="工艺" prop="effectCraftCode">
          <el-select
            v-model="formSelect.effectCraftCode"
            :disabled="!formSelect.finishedProductCode"
            clearable
            @change="changeCraft"
            class="w-full"
            @clear="changeAssembly"
          >
            <el-option
              v-for="item in categories.craft"
              :key="item.effectCraftCode"
              :label="item.effectCraftName"
              :value="item.effectCraftCode"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="属性" prop="attrCode">
          <div style="width: 100%">
            <el-select
              v-model="formSelect.attrCode"
              clearable
              :disabled="!formSelect.finishedProductCode"
              @change="attrChange"
              class="w-full"
              @clear="handleAttrClear"
            >
              <el-option
                v-for="item in categories.attr"
                :key="item.attrCode"
                :label="item.attrName"
                :value="item.attrCode"
              />
            </el-select>
          </div>
        </el-form-item>
        <el-form-item label="属性值" prop="attrLimitDevelopValue">
          <el-input
            v-if="attrKeyType === 'GC-INTEGER' || attrKeyType === 'GC-TEXT'"
            v-model="formSelect.attrLimitDevelopValue"
          ></el-input>
          <el-select
            v-else-if="attrIsMulti === 1"
            v-model="formSelect.attrLimitDevelopValue"
            :disabled="!formSelect.finishedProductCode"
            multiple
            placeholder="请选择属性值"
            @change="(val) => attrValueChange('mul', val)"
            class="w-full"
          >
            <el-option
              v-for="item in options"
              :key="item.attrLimitDevelopValue"
              :label="
                item.attrLimitDisplayValue +
                '(' +
                item.attrLimitDevelopValue +
                ')'
              "
              :value="item.attrLimitDevelopValue"
            />
          </el-select>
          <el-tree-select
            v-else-if="attrKeyType === 'GC-FROM-MK'"
            v-model="formSelect.attrLimitDevelopValue"
            :data="sku"
            class="w-full"
            :disabled="!formSelect.finishedProductCode"
            :render-after-expand="false"
          />
          <el-select
            v-else
            v-model="formSelect.attrLimitDevelopValue"
            :disabled="!formSelect.finishedProductCode"
            placeholder="请选择属性值"
            @change="(val) => attrValueChange('sin', val)"
            class="w-full"
          >
            <el-option
              v-for="item in options"
              :key="item.attrLimitDevelopValue"
              :label="
                item.attrLimitDisplayValue +
                '(' +
                item.attrLimitDevelopValue +
                ')'
              "
              :value="item.attrLimitDevelopValue"
            />
          </el-select>

          <template
            v-for="attrValue in selectAttrValue"
            v-if="
              selectAttr?.attrKeyType == 'GC-FROM-ATTRS' && hasSelectAttrValue
            "
          >
            <div
              class="border-[1px] border-solid rounded border-gray-200 flex px-2 py-1 mt-2 text-sm items-center w-full attrContainer"
              v-if="attrValue?.attrKeyType == 'GC-FROM-ATTRS'"
            >
              <div class="text-nowrap">{{ attrValue.attrName }}</div>
              <div
                class="flex flex-col ml-3 border-[1px] border-solid rounded px-2 border-gray-200 w-full"
              >
                <template
                  v-for="item in attrValue.basicAttributeLimitList
                    .map((limit) =>
                      attrValue.attrList.find(
                        (a) => a.attrCode === limit.attrLimitDevelopValue
                      )
                    )
                    .filter(Boolean)"
                  :key="item.attrCode"
                >
                  <div>
                    <!-- checkbox 已勾选排前面 -->
                    <div
                      class="flex items-center gap-x-2"
                      v-if="
                        item.attrKeyType === 'GC-INTEGER' ||
                        item.attrKeyType === 'GC-TEXT'
                      "
                    >
                      <el-checkbox
                        v-model="item.isChecked"
                        :label="item.attrName"
                      />
                      <el-input
                        v-model="item.attrValueDefault"
                        placeholder="请输入属性值"
                        style="
                          height: 26px;
                          font-size: 14px;
                          margin: 0;
                          padding: 0;
                          border-radius: 6px !important;
                        "
                      >
                        <template #suffix>
                          <span style="font-size: 12px">
                            {{ getUnitName(attrValue.attrUnit) }}
                          </span>
                        </template>
                      </el-input>
                    </div>
                    <div v-else-if="item.attrIsMulti === 1">
                      <el-select
                        v-model="item.attrValueDefault"
                        placeholder="请选择属性值"
                        multiple
                        style="width: 240px; border-radius: 8px !important"
                      >
                        <el-option
                          v-for="item in item.basicAttributeLimitList"
                          :key="item.attrLimitDevelopValue"
                          :label="
                            item.attrLimitDisplayValue +
                            '(' +
                            item.attrLimitDevelopValue +
                            ')'
                          "
                          :value="item.attrLimitDevelopValue"
                        />
                      </el-select>
                    </div>
                    <div v-else-if="item.attrKeyType === 'GC-FROM-MK'">
                      <!-- <el-tree-select
                        v-model="formSelect.attrLimitDevelopValue"
                        :data="sku"
                        class="w-full"
                        :disabled="!formSelect.finishedProductCode"
                        :render-after-expand="false"
                      /> -->
                    </div>
                    <div v-else class="flex items-center gap-x-2">
                      <el-checkbox
                        v-model="item.isChecked"
                        :label="item.attrName"
                      />
                      <el-select
                        v-if="item.isChecked"
                        v-model="item.attrValueDefault"
                        placeholder="请选择属性值"
                        style="
                          width: 240px;
                          height: 26px;
                          font-size: 14px;
                          margin: 0;
                          padding: 0;
                        "
                      >
                        <el-option
                          v-for="item in item.basicAttributeLimitList"
                          :key="item.attrLimitDevelopValue"
                          :label="
                            item.attrLimitDisplayValue +
                            '(' +
                            item.attrLimitDevelopValue +
                            ')'
                          "
                          :value="item.attrLimitDevelopValue"
                        />
                      </el-select>
                    </div>
                  </div>
                </template>
              </div>
            </div>
            <div
              class="border-[1px] border-solid rounded border-gray-200 flex px-2 py-1 mt-2 text-sm items-center w-full attrContainer"
              v-else
            >
              <div class="flex items-center gap-x-2">
                <!-- checkbox 已勾选排前面 -->
                <div
                  v-if="
                    attrValue.attrKeyType === 'GC-INTEGER' ||
                    attrValue.attrKeyType === 'GC-TEXT'
                  "
                  class="flex items-center gap-x-2"
                >
                  <!-- <el-checkbox
                    v-model="attrValue.isChecked"
                    :label="attrValue.attrName"
                  /> -->
                  {{ attrValue.attrName }}
                  <el-input
                    v-model="attrValue.attrValueDefault"
                    placeholder="请输入属性值"
                    style="
                      height: 26px;
                      font-size: 14px;
                      margin: 0;
                      padding: 0;
                      border-radius: 6px !important;
                    "
                  >
                    <template #suffix>
                      <span style="font-size: 12px">
                        {{ getUnitName(attrValue.attrUnit) }}
                      </span>
                    </template>
                  </el-input>
                </div>
                <div v-else-if="attrValue.attrIsMulti === 1">
                  <el-select
                    v-model="attrValue.attrValueDefault"
                    placeholder="请选择属性值"
                    multiple
                    style="width: 240px; border-radius: 8px !important"
                  >
                    <el-option
                      v-for="item in attrValue.basicAttributeLimitList"
                      :key="item.attrLimitDevelopValue"
                      :label="item.attrLimitDisplayValue"
                      :value="item.attrLimitDevelopValue"
                    />
                  </el-select>
                </div>
                <div v-else-if="attrValue.attrKeyType === 'GC-FROM-MK'">
                  <!-- <el-tree-select
                    v-model="formSelect.attrLimitDevelopValue"
                    :data="sku"
                    class="w-full"
                    :disabled="!formSelect.finishedProductCode"
                    :render-after-expand="false"
                  /> -->
                </div>
                <div v-else>
                  <el-select
                    v-model="attrValue.attrValueDefault"
                    placeholder="请选择属性值"
                    style="width: 240px; border-radius: 8px !important"
                  >
                    <el-option
                      v-for="item in attrValue.basicAttributeLimitList"
                      :key="item.attrLimitDevelopValue"
                      :label="item.attrLimitDisplayValue"
                      :value="item.attrLimitDevelopValue"
                    />
                  </el-select>
                </div>
              </div>
            </div>
          </template>
        </el-form-item>
        <el-form-item label="是否显示">
          <el-radio-group v-model="formSelect.isShow" style="margin: -4px 20px">
            <el-radio :label="1" size="large"> 是 </el-radio>
            <el-radio :label="0" size="large"> 否 </el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="固定/禁用">
          <el-radio-group
            v-model="formSelect.isDisable"
            style="margin: -4px 20px"
          >
            <el-radio :label="0" size="large"> 固定 </el-radio>
            <el-radio :label="1" size="large"> 禁用 </el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
    </qy-dialog>
  </div>
</template>
<script setup>
import { ElButton, ElMessage } from 'element-plus'
import { BasicAPI, ProductAPI, GlobalAPI } from '@api/index'
import to from 'await-to-js'
import FromAttrItem from '@qiyin/components/productPreview/components/from/craft-from/from-attr-item'
import {
  getTargetAttr,
  formatParams
} from '@qiyin/components/productPreview/utils'
import { template } from 'lodash-es'
// import preview from '@qiyin/components/productPreview'

const props = defineProps({
  open: {
    type: Boolean,
    default: false
  },
  detail: {
    type: Object,
    default: null
  },
  data: {
    type: Object,
    default: null
  },
  list: {
    type: Object,
    default: null
  }
})

const options = ref()
const formRef = ref(null)
const sku = ref([])

const selectAttr = ref()
const selectAttrValue = ref()
const selectCraft = ref()
const form = ref([])
const unitList = ref([])
const hasSelectAttrValue = ref(false)

const productDetailWithWidget = ref()
const formSelect = reactive({
  finishedProductCode: props.list?.finishedProductCode
    ? props.list?.finishedProductCode
    : '',
  effectCraftCode: props.list?.effectCraftCode
    ? props.list?.effectCraftCode
    : '',
  attrCode: props.list?.attrCode ? props.list?.attrCode : '',
  attrLimitDevelopValue: props.list?.attrLimitDevelopValue
    ? props.list?.attrLimitDevelopValue
    : '',
  attrLimitDevelopValue: props.list?.attrLimitDevelopValue
    ? props.list?.attrLimitDevelopValue
    : '',
  attrName: '',
  defaultNames: '',
  effectCraftName: '',
  isShow: props.list?.finishedProductCode ? props.list?.isShow : 1,
  isDisable: props.list?.finishedProductCode ? props.list?.isDisable : 0
})

const attrIsMulti = ref(0)

const categories = reactive({
  assembly: [],
  craft: [],
  attr: []
})

const rules = reactive({
  finishedProductCode: [
    {
      required: true,
      message: '缺少部件',
      trigger: 'blur'
    }
  ],

  attrCode: [
    {
      required: true,
      message: '缺少属性',
      trigger: 'blur'
    }
  ],
  attrLimitDevelopValue: [
    {
      required: true,
      message: '缺少属性值',
      trigger: 'blur'
    }
  ]
})
const indexCur = ref([])

const emit = defineEmits(['change', 'close'])

function handleClosed() {
  emit('close')
}

/**
 * 根据传入的目标对象（target），按规则拼接属性字符串。
 *
 * 规则（严格实现你的要求）：
 *  1. 顶层代码来源： target.attrLimitDevelopValue || target.attrValueDefault
 *  2. 顶层顺序遵从上面的字符串顺序（逗号分隔）
 *  3. 每个顶层 code 在 target.attrList 中查找对应子对象（attrCode === code）
 *  4. 子对象的子项按子对象的 basicAttributeLimitList 顺序排列（若 basic 缺失则按 attrList 原序）
 *  5. 仅保留子项中 isChecked === true 的项，子项若有下一级 attrList 则递归同样规则
 *  6. 子项输出样式：
 *       - 叶子项：   CHILD_CODE[child.attrValueDefault]  （若没有 attrValueDefault 则只输出 CHILD_CODE）
 *       - 含已选子项：PARENT_CODE[CHILD1...,CHILD2...]
 *  7. 若最终没有任何匹配（result.length === 0），则返回原始顶层字符串（fallback）
 *
 *  返回： 字符串，例如：
 *    "BA-TJFW1[BA-C[500],BA-K[500]],BA-TJFW3[BA-K[500],BA-C[500],BA-DSM[2]],BA-TJFW2[BA-K[500],BA-C[500],BA-DSM[2]]"
 *
 * @param {Object} target - 你传入的目标对象（含 attrList、basicAttributeLimitList、attrValueDefault/attrLimitDevelopValue）
 * @returns {String} 拼接后的字符串，或在无匹配时返回原始 attrLimitDevelopValue/attrValueDefault 字符串
 */
function buildAttrValueFromTarget(target) {
  if (!target || typeof target !== 'object') return ''

  // 顶层原始串（兼容两种命名）
  const originalTopStr =
    (target.attrLimitDevelopValue ?? target.attrValueDefault ?? '') + ''
  const topCodes = originalTopStr
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)

  // 没有顶层代码，直接返回原始
  if (!topCodes.length) return originalTopStr

  /**
   * 按 basicAttributeLimitList 对 parent.attrList 排序（返回项数组）
   * @param {Object} parent 节点对象，包含 attrList/basicAttributeLimitList
   * @returns {Array} 排序后的子项数组（若 basic 缺失则返回 parent.attrList 的浅拷贝）
   */
  function orderChildrenByBasic(parent) {
    const list = Array.isArray(parent?.attrList) ? parent.attrList.slice() : []
    const basic = Array.isArray(parent?.basicAttributeLimitList)
      ? parent.basicAttributeLimitList
      : null

    if (basic && basic.length) {
      // basic 每一项的 attrLimitDevelopValue 对应子项的 attrCode
      return basic
        .map((b) =>
          list.find((item) => item && item.attrCode === b.attrLimitDevelopValue)
        )
        .filter(Boolean)
    }
    return list
  }

  /**
   * 递归构造 node 的字符串表示（包含 node 自身）
   * @param {Object} node 当前属性节点（可能是树结构，也可能是叶子节点）
   * @returns {String} 例如： node.attrCode[CHILD1...,CHILD2...] 或 node.attrCode[VALUE] 或 node.attrCode
   */
  function buildNodeRepresentation(node) {
    if (!node) return ''

    // ✅ 情况1：node 没有 attrList（是叶子节点）
    if (!Array.isArray(node.attrList) || node.attrList.length === 0) {
      const val = node.attrValueDefault ?? ''
      return val === '' ? `${node.attrCode}` : `${node.attrCode}[${val}]`
    }

    // ✅ 情况2：node 是有子项的父节点
    const orderedChildren = orderChildrenByBasic(node)
    const checkedChildren = orderedChildren.filter((c) => c && c.isChecked)

    if (checkedChildren.length === 0) {
      // 没有勾选的子项，直接输出父节点
      return node.attrCode
    }

    // ✅ 递归拼接子节点表示
    const childrenStr = checkedChildren
      .map((child) => buildNodeRepresentation(child))
      .filter(Boolean)
      .join(',')

    return `${node.attrCode}[${childrenStr}]`
  }

  const resultParts = []

  // ✅ 按顶层顺序遍历
  topCodes
    .map((code) =>
      (Array.isArray(target.attrList) ? target.attrList : []).find(
        (x) => x && x.attrCode === code
      )
    )
    .filter(Boolean)
    // ✅ 排序（只对叶子节点有效）
    .sort((a, b) => {
      const isLeafA = !Array.isArray(a.attrList) || a.attrList.length === 0
      const isLeafB = !Array.isArray(b.attrList) || b.attrList.length === 0
      if (isLeafA && isLeafB) return (a.sortNo ?? 0) - (b.sortNo ?? 0)
      return 0 // 非叶节点保持原顺序
    })
    .forEach((sub) => {
      // ✅ 不再单独判断叶子节点，也不遍历兄弟，避免重复
      const repr = buildNodeRepresentation(sub)
      if (repr) resultParts.push(repr)
    })

  // 如果没有任何匹配项，就原路返回顶层原始串（fallback）
  // 如果没有任何匹配项，就原路返回顶层原始串（fallback）
  return resultParts.length
    ? `[${resultParts.join(',')}]`
    : `[${originalTopStr}]`
}

async function add() {
  if (!formRef.value) return
  const valid = await formRef.value.validate()
  if (!valid) return
  if (attrIsMulti.value === 1) {
    formSelect.attrLimitDevelopValue =
      formSelect.attrLimitDevelopValue.join(',')
    if (selectAttrValue?.value?.length) {
      formSelect.attrLimitDevelopValue = buildAttrValueFromTarget(
        selectAttr.value
      )
    }
  } else {
    formSelect.attrLimitDevelopValue = formSelect.attrLimitDevelopValue
  }
  emit('change', formSelect)
}

const productData = ref([])
const attrValue = ref([])
const attrKeyType = ref()

// 改变部件
function changeAssembly(selVal) {
  // 属性值
  categories.attr = []
  categories.craft = []
  formSelect.attrCode = ''
  formSelect.effectCraftCode = ''
  formSelect.effectCraftName = ''
  formSelect.attrLimitDevelopValue = ''
  selectAttr.value = null
  selectAttrValue.value = null
  sku.value = []
  attrValue.value = []
  options.value = []

  // if (
  //   productData.value.finishedProductCode === formSelect.finishedProductCode
  // ) {
  //   if (productData.value?.craftAttrList) {
  //     categories.attr = [...productData.value.craftAttrList, ...categories.attr]
  //   }
  //   if (productData.value?.materialAttrList) {
  //     categories.attr = [
  //       ...productData.value.materialAttrList,
  //       ...categories.attr
  //     ]
  //   }
  //   if (productData.value?.proprietaryAttrList) {
  //     categories.attr = [
  //       ...productData.value.proprietaryAttrList,
  //       ...categories.attr
  //     ]
  //   }
  // } else {
  //   addPropertyToAttr(productData.value.widgetList)
  // }
  indexCur.value = productData.value.findIndex(
    (val) => val.finishedProductCode === formSelect.finishedProductCode
  )
  if (indexCur.value > -1) {
    if (productData.value[indexCur.value]?.craftAttrList) {
      categories.attr = [
        ...productData.value[indexCur.value].craftAttrList,
        ...categories.attr
      ]
    }
    if (productData.value[indexCur.value]?.materialAttrList) {
      categories.attr = [
        ...productData.value[indexCur.value].materialAttrList,
        ...categories.attr
      ]
    }
    if (productData.value[indexCur.value]?.proprietaryAttrList) {
      categories.attr = [
        ...productData.value[indexCur.value].proprietaryAttrList,
        ...categories.attr
      ]
    }
  }
  attrValue.value = categories.attr

  // 工艺值
  // if (
  //   productData.value.finishedProductCode === formSelect.finishedProductCode
  // ) {
  //   if (productData.value?.craftAttrList) {
  //     productData.value?.craftAttrList.map((item) => {
  //       if (item?.craftVoList) {
  //         categories.craft = [...item?.craftVoList, ...categories.craft]
  //       }
  //     })
  //   }
  // } else {
  //   addProperty(productData.value?.widgetList)
  // }

  // categories.craft = categories.craft.filter(
  //   (item) =>
  //     !(
  //       item.materialCraftAttrRels == null &&
  //       item.proprietaryCraftAttrRels == null &&
  //       item.requiredAttrRel == null
  //     )
  // )

  // 工艺值
  if (indexCur.value > -1) {
    if (productData.value[indexCur.value]?.craftAttrList) {
      productData.value[indexCur.value]?.craftAttrList.map((item) => {
        if (item?.craftVoList) {
          categories.craft = [...item?.craftVoList, ...categories.craft]
        }
      })
    }
  } else {
    addProperty(productData.value[indexCur.value]?.widgetList)
  }

  categories.craft = categories.craft.filter(
    (item) =>
      !(
        item.materialCraftAttrRels == null &&
        item.proprietaryCraftAttrRels == null &&
        item.requiredAttrRel == null
      )
  )
}
const craftsvalue = ref([])

function changeCraft(selVal) {
  // 在 categories.attr 中查找
  selectCraft.value = (categories?.craft || []).find(
    (item) => item.effectCraftCode === selVal
  )
  craftsvalue.value = []

  formSelect.attrCode = ''
  categories.attr = []

  formSelect.attrLimitDevelopValue = ''
  formSelect.attrLimitDevelopValue = ''
  selectAttr.value = null
  selectAttrValue.value = null
  if (formSelect.effectCraftCode === '') {
    categories.attr = attrValue.value
  }

  // Crafts(productData.value?.widgetList)
  // if (productData.value?.craftAttrList) {
  //   productData.value?.craftAttrList.map((item) => {
  //     if (item?.craftVoList) {
  //       craftsvalue.value.push(...item?.craftVoList, ...craftsvalue.value)
  //     }
  //   })
  // }

  Crafts(productData.value[indexCur.value]?.widgetList)
  if (productData.value[indexCur.value]?.craftAttrList) {
    productData.value[indexCur.value]?.craftAttrList.map((item) => {
      if (item?.craftVoList) {
        craftsvalue.value.push(...item?.craftVoList)
      }
    })
  }

  // console.log(craftsvalue.value,'craftsvalue.value')

  // 去重 筛选属性值
  const data = new Set(craftsvalue.value)
  // console.log(data,'data');
  for (const i of data.values()) {
    if (i.effectCraftCode === formSelect.effectCraftCode) {
      formSelect.effectCraftName = i.effectCraftName
      if (i.materialCraftAttrRels !== null) {
        categories.attr = [...i?.materialCraftAttrRels, ...categories.attr]
      }
      if (i.proprietaryCraftAttrRels !== null) {
        categories.attr = [...i?.proprietaryCraftAttrRels, ...categories.attr]
      }
      if (i.requiredAttrRel !== null) {
        categories.attr = [i?.requiredAttrRel, ...categories.attr]
      }
    }
  }
}

// 属性改变 获取该层属性值
async function attrChange(selVal) {
  // 找到选中的属性
  selectAttr.value = (categories?.attr || []).find(
    (item) => item.attrCode === selVal
  )

  // 如果是来源属性 GC-FORM-ATTRS 就有attrList
  // 如果不是来源属性  没有attrList 用basicAttributeLimitList
  if (selectAttr.value?.attrList) {
    // 处理顶层默认值
    const defaults = (selectAttr.value?.attrValueDefault || '')
      .split(',')
      .filter(Boolean)

    // 递归处理所有层级的 isChecked
    function setIsCheckedRecursive(list, parentDefaults) {
      if (!Array.isArray(list)) return

      list.forEach((item) => {
        // 初始化 isChecked
        item.isChecked = parentDefaults.includes(item.attrCode)

        // 当前节点自己的默认值列表
        const currentDefaults = item.attrValueDefault.split(',').filter(Boolean)

        // 如果有子节点，递归处理
        if (item.attrList && item.attrList.length) {
          setIsCheckedRecursive(item.attrList, currentDefaults)
        }
      })
    }

    setIsCheckedRecursive(selectAttr.value.attrList, defaults)

    // 找到顶层所有默认选中的项
    selectAttrValue.value =
      selectAttr.value?.attrList?.filter((item) =>
        defaults.includes(item.attrCode)
      ) || []
    hasSelectAttrValue.value = true
  }

  // console.log(selectAttr.value, selectAttrValue.value, 'selectAttr.value')

  formSelect.attrLimitDevelopValue = ''
  if (formSelect.attrCode === '' || !formSelect.attrCode) return
  const res = await BasicAPI.getDetails({
    code: formSelect.attrCode
  })
  if (res.data.basicAttributeLimitList.length) {
    options.value = res.data.basicAttributeLimitList
  }

  attrIsMulti.value = res.data.attrIsMulti
  attrKeyType.value = res.data.attrKeyType

  formSelect.attrName = res.data.attrName

  // sku.value = res.data?.spuVoList
  //   ? categories.assembly[0].materialAttrList[0].spuVoList
  //   : null
  sku.value = categories.attr.find(
    (item) => item.attrCode === formSelect.attrCode
  ).spuVoList

  // 判断是否有材质属性
  for (const i in sku.value) {
    sku.value[i].value = sku.value[i].originMaterialSpuCode
    sku.value[i].label = sku.value[i].materialSpuName
    sku.value[i].children = sku.value[i].selectSkus
    sku.value[i].selectSkus.forEach((item) => {
      item.value = item.originMaterialSkuCode
      item.label = item.materialSkuName
    })
  }

  // console.log('res.data', res.data)
  // console.log('formSelect', formSelect)
  // console.log('props', props)
  // console.log('categories', categories)
  // console.log('sku.value', sku.value)

  if (attrIsMulti.value === 1) {
    if (res.data.attrKeyType == 'GC-FROM-MK') {
      formSelect.attrLimitDevelopValue = res.data?.spuVoList
        ? categories.attr
            .find((item) => item.attrCode === formSelect.attrCode)
            .attrValueDefault.split(',')
        : null
    } else {
      formSelect.attrLimitDevelopValue = res.data.attrValueDefault.split(',')
    }
  } else {
    if (res.data.attrKeyType == 'GC-FROM-MK') {
      formSelect.attrLimitDevelopValue = res.data?.spuVoList
        ? categories.attr.find((item) => item.attrCode === formSelect.attrCode)
            .attrValueDefault
        : null
    } else {
      formSelect.attrLimitDevelopValue = res.data.attrValueDefault
    }
  }
}
function handleAttrClear() {
  options.value = null
  selectAttr.value = null
  selectAttrValue.value = []
}

// 获取工艺选项值
function addProperty(
  tree,
  labelkey = 'finishedProductName',
  valuekey = 'finishedProductCode'
) {
  if (tree && tree.length > 0) {
    for (let i = 0; i < tree.length; i++) {
      if (tree[i][valuekey] === formSelect.finishedProductCode) {
        if (tree[i]?.craftAttrList) {
          tree[i]?.craftAttrList.map((item) => {
            if (item?.craftVoList) {
              categories.craft = [...item?.craftVoList, ...categories.craft]
            }
          })
        }
      } else {
        addProperty(tree[i].widgetList, labelkey, valuekey)
      }
    }
  }
}

// 获取属性选项
function addPropertyToAttr(
  tree,
  labelkey = 'finishedProductName',
  valuekey = 'finishedProductCode'
) {
  if (tree && tree.length > 0) {
    for (let i = 0; i < tree.length; i++) {
      if (tree[i][valuekey] === formSelect.finishedProductCode) {
        if (tree[i]?.craftAttrList) {
          categories.attr = [...tree[i].craftAttrList, ...categories.attr]
        }
        if (tree[i]?.materialAttrList) {
          categories.attr = [...tree[i].materialAttrList, ...categories.attr]
        }
        if (tree[i]?.proprietaryAttrList) {
          categories.attr = [...tree[i].proprietaryAttrList, ...categories.attr]
        }
      } else {
        addPropertyToAttr(tree[i].widgetList, labelkey, valuekey)
      }
    }
  }
}

// 获取部件
function addPropertyToTree(
  tree,
  labelkey = 'finishedProductName',
  valuekey = 'finishedProductCode'
) {
  if (tree && tree.length > 0) {
    for (let i = 0; i < tree.length; i++) {
      categories.assembly.push({
        label: tree[i][labelkey],
        value: tree[i][valuekey]
      })
      addPropertyToTree(tree[i].widgetList, labelkey, valuekey)
    }
  }
}

// 获取工艺
function Crafts(
  tree,
  labelkey = 'finishedProductName',
  valuekey = 'finishedProductCode'
) {
  if (tree && tree.length > 0) {
    for (let i = 0; i < tree.length; i++) {
      if (tree[i]?.craftAttrList) {
        tree[i]?.craftAttrList.map((item) => {
          if (item?.craftVoList) {
            dataFormat(item.craftVoList)
            // craftsvalue.value.push(...item?.craftVoList, ...craftsvalue.value)
          }
        })
      }
      Crafts(tree[i].widgetList, labelkey, valuekey)
    }
  }
}

async function init() {
  const tree = deepWidget([props.data.data, ...props.data.data.widgetList])

  categories.assembly = widgetToTree([props.data.data])
  console.log('tree', props.data.data)
  productData.value = JSON.parse(JSON.stringify(props.data.data))
  productData.value = tree
  // 编辑时数据复显
  if (props.list?.finishedProductCode) {
    changeAssembly()
    ;(formSelect.finishedProductCode = props.list?.finishedProductCode
      ? props.list?.finishedProductCode
      : ''),
      (formSelect.effectCraftCode = props.list?.effectCraftCode
        ? props.list?.effectCraftCode
        : '')

    // 判断是否有工艺 改变属性值
    if (formSelect.effectCraftCode) {
      changeCraft()
    }
    formSelect.attrCode = props.list?.attrCode ? props.list?.attrCode : ''
    await attrChange()
    if (attrIsMulti.value === 1) {
      selectAttr.value = (categories?.attr || []).find(
        (item) => item.attrCode === formSelect.attrCode
      )
      // initAttrTree(selectAttr.value)
      let originalValue = JSON.parse(
        JSON.stringify(props.list.attrLimitDevelopValue)
      )
      // 去掉最外层括号
      if (originalValue.startsWith('[') && originalValue.endsWith(']')) {
        originalValue = originalValue.slice(1, -1)
      }

      applyCheckedFromValueStr(selectAttr.value, originalValue)

      const defaultResult = extractTopLevelCodes(originalValue)
      formSelect.attrLimitDevelopValue = defaultResult
      selectAttr.value.attrValueDefault = defaultResult.join(',')

      if (selectAttr.value?.attrList) {
        // 找到顶层所有默认选中的项
        selectAttrValue.value =
          selectAttr.value?.attrList?.filter((item) =>
            formSelect.attrLimitDevelopValue.includes(item.attrCode)
          ) || []
        if (selectAttrValue.value.length) hasSelectAttrValue.value = true
      }
    } else {
      formSelect.attrLimitDevelopValue = props.list?.attrLimitDevelopValue
        ? props.list?.attrLimitDevelopValue
        : ''
    }
  }
  // console.log('selectAttr.value', selectAttr.value)
  // console.log('formSelect', formSelect)
  // console.log('originalValue', originalValue)
}

// 属性值改变
async function attrValueChange(type, selVal) {
  if (type == 'mul') {
    selectAttr.value.attrValueDefault = selVal.join(',')
  } else {
    selectAttr.value.attrValueDefault = selVal
  }
  if (selectAttr.value.attrKeyType == 'GC-FROM-ATTRS') {
    const values = Array.isArray(selVal) ? selVal : [selVal]
    // 在 attrList 中查找所有匹配的对象
    const matched = (selectAttr.value?.attrList || []).filter((item) => {
      if (values.includes(item.attrCode)) {
        item.isChecked = true
        return true
      }
      return false
    })
    selectAttrValue.value = matched
  }

  // console.log('selVal', selVal, type, selectAttr.value)
}

/**
 * 工具函数
 */

/**
 * applyCheckedFromValueStr
 * 将 valueStr 的回显字符串（形如：
 *   "BA-TJFW3[BA-C[10],BA-K[20]],BA-TJFW1[BA-C[10],BA-K[20]]"
 * ）解析并应用到 target.attrList 上。
 *
 * 解析结果节点格式:
 * {
 *   code: "BA-TJFW3",
 *   value: undefined | "someValue",   // 如果该节点自己带值
 *   children: [ ...同样结构 ]         // 子节点数组
 * }
 *
 * 使用方法：直接替换原函数，调用： applyCheckedFromValueStr(data, valueStr)
 */
function applyCheckedFromValueStr(target, valueStr) {
  // 防御：确保传入数据有效
  if (!target || !Array.isArray(target.attrList) || !valueStr) return

  // 如果 valueStr 不是字符串，先转成字符串（有时后端会传数组或对象）
  if (typeof valueStr !== 'string') valueStr = String(valueStr)

  // ---------- 辅助：查找匹配括号位置 ----------
  function findMatchingBracket(s, startIndex) {
    // startIndex 指向 '['
    let depth = 0
    for (let k = startIndex; k < s.length; k++) {
      if (s[k] === '[') depth++
      else if (s[k] === ']') {
        depth--
        if (depth === 0) return k
      }
    }
    return -1
  }

  // ---------- 递归解析区间内的节点（不包含外侧括号） ----------
  // parseRange("BA-C[10],BA-K[20]", 0, len) => [{code: 'BA-C', value:'10', children:[]}, ...]
  function parseRange(s, start, end) {
    let j = start
    const nodes = []

    function skipSpaces() {
      while (j < end && /\s/.test(s[j])) j++
    }

    while (j < end) {
      skipSpaces()
      if (j >= end) break

      // 1) 读取 code token（直到 '[' or ',' or ']' or end）
      const st = j
      while (j < end && s[j] !== '[' && s[j] !== ']' && s[j] !== ',') j++
      const code = s.slice(st, j).trim()
      if (!code) {
        // 可能是连续逗号或多余空格，跳过逗号继续
        if (j < end && s[j] === ',') {
          j++
          continue
        }
        break
      }

      const node = { code, children: [], value: undefined }

      skipSpaces()
      // 2) 如果后面是 '[', 需要决定是 value 还是 children
      if (j < end && s[j] === '[') {
        const openPos = j
        const closePos = findMatchingBracket(s, openPos)
        if (closePos === -1) {
          // 括号不匹配，作为容错：把剩下当作 value
          node.value = s.slice(openPos + 1, end).trim()
          j = end
        } else {
          const inner = s.slice(openPos + 1, closePos)
          // 判断 inner 是否包含子节点标志（',' 或 '['），有则解析为 children，否则视为 value
          if (inner.indexOf(',') !== -1 || inner.indexOf('[') !== -1) {
            node.children = parseRange(s, openPos + 1, closePos)
          } else {
            node.value = inner.trim()
          }
          j = closePos + 1
        }
      }

      nodes.push(node)

      // 跳过空白和单个逗号分隔符
      skipSpaces()
      if (j < end && s[j] === ',') j++
    }

    return nodes
  }

  // ---------- 顶层解析入口 ----------
  const s = valueStr.trim()
  const trees = parseRange(s, 0, s.length)

  // ---------- 将单个解析节点应用到 attrList（递归） ----------
  function applyNodeToList(attrList, node) {
    if (!Array.isArray(attrList) || !node || !node.code) return false

    // 精确匹配 attrCode
    const found = attrList.find((a) => String(a.attrCode) === node.code)

    if (!found) {
      // 没找到的情况记录日志，便于排查层级/命名不一致的问题
      // console.warn(
      //   `[applyCheckedFromValueStr] 未在当前层级找到 attrCode='${node.code}'，当前层级 attrCodes =`,
      //   attrList.map((a) => a.attrCode)
      // )
      return false
    }

    // 标记选中（确保属性被写上）
    found.isChecked = true

    // 如果解析节点有 value，则直接写入 attrValueDefault（覆盖已有）
    if (node.value !== undefined) {
      found.attrValueDefault = node.value
      // console.log(
      //   `[applyCheckedFromValueStr] 设置 ${found.attrCode}.attrValueDefault = ${node.value}`
      // )
    }

    // 如果有子节点，则递归到 found.attrList（常见结构：父项的 attrList 存放子项）
    if (node.children && node.children.length) {
      if (!Array.isArray(found.attrList)) {
        // console.warn(
        //   `[applyCheckedFromValueStr] ${found.attrCode} 没有 attrList 用于挂子节点，但解析得到子节点：`,
        //   node.children
        // )
      } else {
        node.children.forEach((child) => applyNodeToList(found.attrList, child))
      }
    }

    return true
  }

  // 将所有顶层解析树应用到 target.attrList
  trees.forEach((t) => {
    const ok = applyNodeToList(target.attrList, t)
    if (!ok) {
      // console.warn(
      //   `[applyCheckedFromValueStr] 顶层节点 '${t.code}' 未能匹配到 target.attrList。请检查 target.attrList 是否包含该 attrCode。`
      // )
    }
  })
}

function extractTopLevelCodes(valueStr) {
  if (!valueStr || typeof valueStr !== 'string') return []

  function findMatchingBracket(s, start) {
    let depth = 0
    for (let i = start; i < s.length; i++) {
      if (s[i] === '[') depth++
      else if (s[i] === ']') {
        depth--
        if (depth === 0) return i
      }
    }
    return -1
  }

  let s = valueStr.trim()

  while (s.startsWith('[')) {
    const matchPos = findMatchingBracket(s, 0)
    if (matchPos === s.length - 1) {
      s = s.slice(1, -1).trim()
    } else {
      break
    }
  }

  const tokens = []
  let depth = 0
  let tokenStart = 0

  for (let i = 0; i < s.length; i++) {
    const ch = s[i]
    if (ch === '[') depth++
    else if (ch === ']') depth = Math.max(0, depth - 1)
    else if (ch === ',' && depth === 0) {
      tokens.push(s.slice(tokenStart, i))
      tokenStart = i + 1
    }
  }
  tokens.push(s.slice(tokenStart))

  const out = []
  const seen = new Set()

  for (let raw of tokens) {
    if (!raw) continue
    raw = raw.trim()
    if (!raw) continue

    // 如果 token 仍然以 [ 开头并以 ] 结尾（单个 token 包含一整个列表），递归解析内部，
    // 这是一种容错：例如 "[A,B]" 在上面 while 没去除时会出现
    if (raw.startsWith('[') && raw.endsWith(']')) {
      const inner = raw.slice(1, -1).trim()
      const innerCodes = extractTopLevelCodes(inner)
      for (const c of innerCodes) {
        if (!seen.has(c)) {
          seen.add(c)
          out.push(c)
        }
      }
      continue
    }

    const idx = raw.indexOf('[')
    const code = (idx === -1 ? raw : raw.slice(0, idx)).trim()

    if (code) {
      if (!seen.has(code)) {
        seen.add(code)
        out.push(code)
      }
    }
  }

  return out
}

/**
 * 初始化整个属性树，给每个节点补上 isChecked
 */
function initAttrTree(node) {
  if (!node) return

  // 保证有 isChecked
  if (node.isChecked === undefined) {
    node.isChecked = false
  }

  // 保证有 attrValueDefault（避免 undefined 报错）
  if (typeof node.attrValueDefault !== 'string') {
    node.attrValueDefault = ''
  }

  // 递归处理子节点
  if (Array.isArray(node.attrList)) {
    node.attrList.forEach((child) => initAttrTree(child))
  }
}

function dataFormat(data) {
  data.forEach((item) => {
    const indeCur = craftsvalue.value.findIndex(
      (val) => val.effectCraftCode === item.effectCraftCode
    )
    if (indeCur <= -1) {
      craftsvalue.value.push(item)
    }
  })
}

/**
 * 将部件数组/对象转换为树形结构（保留原有大结构，仅补上丢失的全局子节点）
 *
 * - 支持传入两种 allTree 形态：
 *   1. Array: [{...}, {...}, ...]
 *   2. Object: { finishedProductCode: 'XXX', widgetList: [...] } （把根对象作为根节点处理）
 * - 关键点：在局部来源（craftAttrList/proprietaryAttrList -> getAllWidget、item.widgetList、item.children）之外
 *   还会从“全局平铺节点集合（flatten 后）”中找 parentProductCode === 当前 item 的节点，解决丢数据问题。
 *
 * @param {Array|Object} allTree 原始数据（数组或单个 root 对象）
 * @param {string} labelkey 节点显示字段名（默认 finishedProductName）
 * @param {string} valuekey 节点唯一字段名（默认 finishedProductCode）
 * @returns {Array} 树形节点数组，节点格式：{ label, value, children: [...] }
 */
function widgetToTree(
  allTree,
  labelkey = 'finishedProductName',
  valuekey = 'finishedProductCode'
) {
  // 1. 规范化入参：把传入的 root 变成 rootNodes（数组）
  const rootNodes = Array.isArray(allTree) ? allTree : allTree ? [allTree] : []

  // 2. 平铺所有可达节点（通过 widgetList / children 递归收集）
  //    目的是让我们能从“全局集合”中拾取 parentProductCode === 当前节点 的子节点（修复丢失项）
  const allNodes = []
  const _seen = new Set()
  function _walk(node) {
    if (!node || typeof node !== 'object') return
    const code = node[valuekey]
    if (!code) return
    if (_seen.has(code)) return
    _seen.add(code)
    allNodes.push(node)
    const sub = []
    if (Array.isArray(node.widgetList)) sub.push(...node.widgetList)
    if (Array.isArray(node.children)) sub.push(...node.children)
    for (const c of sub) {
      _walk(c)
    }
  }
  for (const rn of rootNodes) _walk(rn)

  // 3. 辅助：去重（按 valuekey）
  function uniqueByValue(arr) {
    const m = new Map()
    for (const it of arr) {
      if (!it || typeof it !== 'object') continue
      const k = it[valuekey]
      if (!k) continue
      if (!m.has(k)) m.set(k, it)
    }
    return Array.from(m.values())
  }

  // 4. 主递归函数：沿用你原来的模式，但把 allNodes（全局）也纳入候选数据源
  function getTreeWidget(tree) {
    const widgets = []
    if (!Array.isArray(tree) || tree.length === 0) return widgets

    for (const item of tree) {
      // 收集属性来源（保持你原有逻辑）
      const allAttrs = [
        ...(item?.craftAttrList || []),
        ...(item?.proprietaryAttrList || [])
      ].filter(Boolean)

      // 局部来源（你的原实现里使用的那些）
      let data = [
        ...getAllWidgetUnFlat(allAttrs || [], item[valuekey]),
        ...(Array.isArray(item?.widgetList)
          ? item.widgetList.filter(
              (val) => val?.parentProductCode === item[valuekey]
            )
          : [])
      ]
      // item.children（如果存在）里的显式子节点
      if (Array.isArray(item?.children)) {
        data = [
          ...data,
          ...item.children.filter(
            (val) => val?.parentProductCode === item[valuekey]
          )
        ]
      }

      // -------------- ✅ 关键补充：从全局平铺集合 allNodes 中拾取 parentProductCode === 当前 item 的节点 --------------
      data = [
        ...data,
        ...allNodes.filter((val) => val?.parentProductCode === item[valuekey])
      ]
      // -----------------------------------------------------------------------------------------------

      // 去重（按 valuekey），防止同一节点被多次加入（例如同时存在于 widgetList 与 allNodes）
      data = uniqueByValue(data)

      // 递归构建 children（始终递归 data，保证即使没有 attrs 也能继续往下找到子节点）
      const children = getTreeWidget(data)

      // 保持输出结构与原来一致（label/value/children）
      widgets.push({
        label: item[labelkey],
        value: item[valuekey],
        ...item,
        children
      })
    }
    return widgets
  }

  // 调用递归，返回树
  return getTreeWidget(rootNodes)
}

function getAllWidgetUnFlat(data, parentCode = null) {
  if (!Array.isArray(data)) return []

  const list = []

  for (const item of data) {
    const hasCraft = Array.isArray(item.craftVoList) && item.craftVoList.length
    const hasAttr = Array.isArray(item.attrList) && item.attrList.length
    const hasProduct =
      Array.isArray(item.productVoList) && item.productVoList.length
    const hasWidget = Array.isArray(item.widgetList) && item.widgetList.length

    // ========== ✅ 如果四个关键字段都没有，直接视为叶节点 ==========
    if (!hasCraft && !hasAttr && !hasProduct && !hasWidget) {
      list.push({
        ...item,
        parentProductCode: parentCode,
        children: []
      })
      continue
    }

    // ============================ 工艺部件 ============================
    if (hasCraft) {
      for (const craft of item.craftVoList) {
        // 私有属性工艺关联
        if (Array.isArray(craft.proprietaryCraftAttrRels)) {
          for (const rel of craft.proprietaryCraftAttrRels) {
            if (Array.isArray(rel.productVoList)) {
              for (const product of rel.productVoList) {
                const node = {
                  ...product,
                  parentProductCode: parentCode,
                  children: [
                    // 自身属性递归
                    ...getAllWidgetUnFlat(
                      [
                        ...(product.craftAttrList || []),
                        ...(product.proprietaryAttrList || [])
                      ],
                      product.finishedProductCode
                    ),
                    // 自身部件递归
                    ...(Array.isArray(product.widgetList)
                      ? getAllWidgetUnFlat(
                          product.widgetList,
                          product.finishedProductCode
                        )
                      : [])
                  ]
                }
                list.push(node)
              }
            }
          }
        }
        if (Array.isArray(craft.proprietaryAttrList)) {
          for (const rel of craft.proprietaryAttrList) {
            if (Array.isArray(rel.productVoList)) {
              for (const product of rel.productVoList) {
                const node = {
                  ...product,
                  parentProductCode: parentCode,
                  children: [
                    // 自身属性递归
                    ...getAllWidgetUnFlat(
                      [
                        ...(product.craftAttrList || []),
                        ...(product.proprietaryAttrList || [])
                      ],
                      product.finishedProductCode
                    ),
                    // 自身部件递归
                    ...(Array.isArray(product.widgetList)
                      ? getAllWidgetUnFlat(
                          product.widgetList,
                          product.finishedProductCode
                        )
                      : [])
                  ]
                }
                list.push(node)
              }
            }
          }
        }
        // 必要属性工艺关联
        if (craft.requiredAttrRel?.productVoList?.length) {
          for (const product of craft.requiredAttrRel.productVoList) {
            const node = {
              ...product,
              parentProductCode: parentCode,
              children: [
                ...getAllWidgetUnFlat(
                  [
                    ...(product.craftAttrList || []),
                    ...(product.proprietaryAttrList || [])
                  ],
                  product.finishedProductCode
                ),
                ...(Array.isArray(product.widgetList)
                  ? getAllWidgetUnFlat(
                      product.widgetList,
                      product.finishedProductCode
                    )
                  : [])
              ]
            }
            list.push(node)
          }
        }
      }
    }

    // ============================ 普通属性 ============================
    if (hasAttr) {
      for (const attr of item.attrList) {
        if (Array.isArray(attr.productVoList)) {
          for (const product of attr.productVoList) {
            const node = {
              ...product,
              parentProductCode: parentCode,
              children: [
                ...getAllWidgetUnFlat(
                  [
                    ...(product.craftAttrList || []),
                    ...(product.proprietaryAttrList || [])
                  ],
                  product.finishedProductCode
                ),
                ...(Array.isArray(product.widgetList)
                  ? getAllWidgetUnFlat(
                      product.widgetList,
                      product.finishedProductCode
                    )
                  : [])
              ]
            }
            list.push(node)
          }
        }
      }
    }

    // ============================ 本身包含部件 ============================
    if (hasProduct) {
      for (const product of item.productVoList) {
        const node = {
          ...product,
          parentProductCode: parentCode,
          children: [
            ...getAllWidgetUnFlat(
              [
                ...(product.craftAttrList || []),
                ...(product.proprietaryAttrList || [])
              ],
              product.finishedProductCode
            ),
            ...(Array.isArray(product.widgetList)
              ? getAllWidgetUnFlat(
                  product.widgetList,
                  product.finishedProductCode
                )
              : [])
          ]
        }
        list.push(node)
      }
    }

    // ============================ 自身 widgetList ============================
    if (hasWidget) {
      for (const w of item.widgetList) {
        // 避免重复加入已在 productVoList 里的节点
        if (
          !item.productVoList?.some(
            (p) => p.finishedProductCode === w.finishedProductCode
          )
        ) {
          const node = {
            ...w,
            parentProductCode: parentCode,
            children: [
              ...getAllWidgetUnFlat(
                [...(w.craftAttrList || []), ...(w.proprietaryAttrList || [])],
                w.finishedProductCode
              ),
              ...(Array.isArray(w.widgetList)
                ? getAllWidgetUnFlat(w.widgetList, w.finishedProductCode)
                : [])
            ]
          }
          list.push(node)
        }
      }
    }
  }

  return list
}
function deepWidget(allWidgets) {
  const widgets = []
  function trans(list) {
    for (const item of list) {
      const index = widgets.findIndex(
        (val) => val.finishedProductCode === item.finishedProductCode
      )
      if (index <= -1) {
        widgets.push(item)
      }
      //  所有属性值里的部件
      let all = [
        ...(item?.craftAttrList || []),
        ...(item?.proprietaryAttrList || [])
      ].filter((val) => val)
      if (all.length) {
        let data = getAllWidget(all)
        if (data.length) {
          widgets.push(...data)
          trans(data ?? [])
        }
      }
      // 属性下的部件
      if (item?.widgetList) {
        widgets.push(...item?.widgetList)
        trans(item?.widgetList ?? [])
      }
      trans(item?.children ?? [])
    }
  }
  trans(allWidgets)
  return widgets
}

function getUnitName(code) {
  const unit = unitList.value.find((val) => val.globalKey === code)
  return unit?.globalValue
}

function getAllWidget(data) {
  if (!data) return []
  let list = []
  for (const item of data) {
    // 工艺部件
    if (item?.craftVoList) {
      // let craft = item.craftVoList.filter((val) =>val?.proprietaryCraftAttrRels || val?.requiredAttrRel)
      item.craftVoList.map((val) => {
        if (val?.proprietaryCraftAttrRels) {
          let indexAttr = val?.proprietaryCraftAttrRels.findIndex(
            (value) => value?.productVoList
          )
          if (indexAttr > -1) {
            list.push(...val?.proprietaryCraftAttrRels[indexAttr].productVoList)
          }
        }

        if (val?.requiredAttrRel) {
          let indexAttr = [val?.requiredAttrRel].findIndex(
            (value) => value?.productVoList
          )
          if (indexAttr > -1) {
            list.push(...[val?.requiredAttrRel][indexAttr].productVoList)
          }
        }
      })
    }
    // attrList
    if (item?.attrList) {
      let attr = item.attrList.filter((val) => val?.productVoList).flat()
      if (attr.length) {
        list.push(
          ...attr
            .map((val) => {
              return val.productVoList
            })
            .flat()
        )
      }
    }
    // 本身有的部件
    if (item?.productVoList) {
      list.push(...item.productVoList)
    }
  }
  return list
}

init()
</script>

<style lang="scss" scoped>
.attrContainer {
  :deep(.el-input__wrapper) {
    border-radius: 4px !important;
  }

  :deep(.el-select__wrapper) {
    border-radius: 4px !important;
    height: 28px !important;
    min-height: 26px !important;
  }
}
</style>
