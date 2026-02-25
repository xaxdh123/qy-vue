<template>
  <div class="product-item rounded-lg p-2 px-4 border bg-zinc-50 mb-2">
    <!-- 当前层级产品/部件名称 + 自定义收缩按钮 -->
    <h3
      class="text-lg font-medium text-gray-800 my-2 flex items-center cursor-pointer"
      @click="toggleExpand"
    >
      <!-- 自定义圆形边框实心三角形收缩按钮 -->
      <div class="triangle-container mr-2" :class="{ expanded: isExpand }">
        <svg
          width="12"
          height="12"
          viewBox="0 0 12 12"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <!-- 实心三角形 -->
          <path d="M3 5L6 9L9 5" fill="#409eff" />
        </svg>
      </div>
      {{ level > 0 ? `部件:` : '' }}{{ data.finishedProductName }}
    </h3>

    <!-- 材质表格区域 - 带收缩动画 -->
    <transition name="collapse">
      <div v-show="isExpand" class="mb-5">
        <h4 class="text-base font-medium text-gray-700 my-1 flex items-center">
          <i class="el-icon-menu text-gray-500 mr-2 text-sm"></i>
          材质
        </h4>
        <template
          v-for="(material, index) in data.materialAttrList"
          :key="`material-${index}-${data.finishedProductCode}`"
        >
          <el-table
            :data="material.spuVoList"
            border
            size="small"
            :span-method="
              (params) => handleRowSpanMemo(params, material.spuVoList)
            "
            class="mb-2"
            :empty-text="''"
            v-memo="[
              material.spuVoList.length,
              material.spuVoList
                .map((item) => item.formulaTogetherVO?.formulaCode)
                .join(',')
            ]"
          >
            <el-table-column label="材质名称" width="180">
              <template #default="{ row }" v-memo="[row.materialSpuName]">
                <el-tag size="small">{{ row.materialSpuName || '-' }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column label="公式" width="200">
              <template
                #default="{ row }"
                v-memo="[row.formulaTogetherVO?.formulaName]"
              >
                <div
                  @dblclick="
                    () =>
                      openFollow(
                        'GC_FP_FORMULA',
                        row.formulaTogetherVO?.formulaCode
                      )
                  "
                >
                  <el-tag
                    class="cursor-pointer"
                    size="small"
                    type="primary"
                    v-show="row.formulaTogetherVO?.formulaName"
                  >
                    {{ row.formulaTogetherVO?.formulaName }}
                  </el-tag>
                </div>
              </template>
            </el-table-column>
            <el-table-column label="公式详情" min-width="400">
              <template
                #default="{ row }"
                v-memo="[
                  row.formulaTogetherVO?.formulaDetailMap?.['GC_FP_VARIABLE']
                    ?.length,
                  row.formulaTogetherVO?.formulaDetailMap?.['PARAM']?.length,
                  row.formulaTogetherVO?.formulaDetailMap?.['GC_FP_RANGE']
                    ?.length,
                  row.formulaTogetherVO?.formulaDetailMap?.['GC_FP_FORM']
                    ?.length,
                  row.formulaTogetherVO?.formulaDetailMap?.['GC_FP_MODEL']
                    ?.length,
                  row.formulaTogetherVO?.formulaDetailMap?.['GC_FP_FORMULA']
                    ?.length
                ]"
              >
                <div class="space-y-1 text-sm">
                  <!-- 变量 - 增加空值保护 -->
                  <div
                    class="flex items-center py-1 border-b border-gray-200"
                    v-show="
                      row.formulaTogetherVO?.formulaDetailMap?.[
                        'GC_FP_VARIABLE'
                      ]?.length
                    "
                  >
                    <span class="w-24 text-gray-600">变量：</span>
                    <div class="flex flex-wrap gap-1 flex-1">
                      <el-tag
                        v-for="(item, idx) in row.formulaTogetherVO
                          ?.formulaDetailMap?.['GC_FP_VARIABLE'] || []"
                        :key="idx"
                        size="small"
                        @click="toChannel('GC_FP_VARIABLE', item?.itemCode)"
                        v-memo="[item.itemCode, item.itemName]"
                      >
                        {{ item?.itemName || '-' }}
                      </el-tag>
                    </div>
                  </div>
                  <!-- 实际入参 - 增加空值保护 -->
                  <div
                    class="flex items-center py-1 border-b border-gray-200"
                    v-show="
                      row.formulaTogetherVO?.formulaDetailMap?.['PARAM']?.length
                    "
                  >
                    <span class="w-24 text-gray-600">实际入参：</span>
                    <div class="flex flex-wrap gap-1 flex-1">
                      <el-tag
                        v-for="(item, idx) in row.formulaTogetherVO
                          ?.formulaDetailMap?.['PARAM'] || []"
                        :key="idx"
                        size="small"
                        @click="toChannel('PARAM', item?.itemCode)"
                        v-memo="[item.itemCode, item.itemName]"
                      >
                        {{ item?.itemName || '-' }}
                      </el-tag>
                    </div>
                  </div>
                  <!-- 区间 - 增加空值保护 -->
                  <div
                    class="flex items-center py-1 border-b border-gray-200"
                    v-show="
                      row.formulaTogetherVO?.formulaDetailMap?.['GC_FP_RANGE']
                        ?.length
                    "
                  >
                    <span class="w-24 text-gray-600">区间：</span>
                    <div class="flex flex-wrap gap-1 flex-1">
                      <el-tag
                        v-for="(item, idx) in row.formulaTogetherVO
                          ?.formulaDetailMap?.['GC_FP_RANGE'] || []"
                        :key="idx"
                        size="small"
                        @click="toChannel('GC_FP_RANGE', item?.itemCode)"
                        v-memo="[item.itemCode, item.itemName]"
                      >
                        {{ item?.itemName || '-' }}
                      </el-tag>
                    </div>
                  </div>
                  <!-- 表单 - 增加空值保护 -->
                  <div
                    class="flex items-center py-1 border-b border-gray-200"
                    v-show="
                      row.formulaTogetherVO?.formulaDetailMap?.['GC_FP_FORM']
                        ?.length
                    "
                  >
                    <span class="w-24 text-gray-600">表单：</span>
                    <div class="flex flex-wrap gap-1 flex-1">
                      <el-tag
                        v-for="(item, idx) in row.formulaTogetherVO
                          ?.formulaDetailMap?.['GC_FP_FORM'] || []"
                        :key="idx"
                        size="small"
                        @click="toChannel('GC_FP_FORM', item?.itemCode)"
                        v-memo="[item.itemCode, item.itemName]"
                      >
                        {{ item?.itemName || '-' }}
                      </el-tag>
                    </div>
                  </div>
                  <!-- 表单模型 - 增加空值保护 -->
                  <div
                    class="flex items-center py-1 border-b border-gray-200"
                    v-show="
                      row.formulaTogetherVO?.formulaDetailMap?.['GC_FP_MODEL']
                        ?.length
                    "
                  >
                    <span class="w-24 text-gray-600">表单模型：</span>
                    <div class="flex flex-wrap gap-1 flex-1">
                      <el-tag
                        v-for="(item, idx) in row.formulaTogetherVO
                          ?.formulaDetailMap?.['GC_FP_MODEL'] || []"
                        :key="idx"
                        size="small"
                        @click="toChannel('GC_FP_MODEL', item?.itemCode)"
                        v-memo="[item.itemCode, item.itemName]"
                      >
                        {{ item?.itemName || '-' }}
                      </el-tag>
                    </div>
                  </div>
                  <!-- 公式 - 增加空值保护 -->
                  <div
                    class="flex items-center py-1"
                    v-show="
                      row.formulaTogetherVO?.formulaDetailMap?.['GC_FP_FORMULA']
                        ?.length
                    "
                  >
                    <span class="w-24 text-gray-600">公式：</span>
                    <div class="flex flex-wrap gap-1 flex-1">
                      <el-tag
                        v-for="(item, idx) in row.formulaTogetherVO
                          ?.formulaDetailMap?.['GC_FP_FORMULA'] || []"
                        :key="idx"
                        size="small"
                        @click="toChannel('GC_FP_FORMULA', item?.itemCode)"
                        v-memo="[item.itemCode, item.itemName]"
                      >
                        {{ item?.itemName || '-' }}
                      </el-tag>
                    </div>
                  </div>
                </div>
              </template>
            </el-table-column>
          </el-table>
        </template>
        <!-- 无材质数据提示 -->
        <div
          v-if="!data.materialAttrList.length"
          class="text-gray-400 text-center py-3 bg-gray-50 rounded border border-gray-100"
        >
          暂无材质数据
        </div>
      </div>
    </transition>

    <!-- 工艺表格区域 - 带收缩动画 -->
    <transition name="collapse">
      <div v-show="isExpand" class="mb-5">
        <h4 class="text-base font-medium text-gray-700 my-1 flex items-center">
          <i class="el-icon-s-tools text-gray-500 mr-2 text-sm"></i>
          工艺
        </h4>
        <el-table
          :data="flattenCraftVoListMemo"
          border
          size="small"
          :span-method="
            (params) => handleRowSpanMemo(params, flattenCraftVoListMemo)
          "
          v-if="flattenCraftVoListMemo.length"
          :empty-text="''"
          v-memo="[
            flattenCraftVoListMemo.length,
            flattenCraftVoListMemo
              .map((item) => item.formulaTogetherVO?.formulaCode)
              .join(',')
          ]"
        >
          <el-table-column label="工艺名称" width="180">
            <template #default="{ row }" v-memo="[row.effectCraftName]">
              <el-tag size="small">{{ row.effectCraftName || '-' }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="公式" width="200">
            <template
              #default="{ row }"
              v-memo="[row.formulaTogetherVO?.formulaName]"
            >
              <el-tag
                size="small"
                type="primary"
                v-if="row.formulaTogetherVO?.formulaName"
              >
                {{ row.formulaTogetherVO?.formulaName || '-' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="公式详情" min-width="400">
            <template
              #default="{ row }"
              v-memo="[
                row.formulaTogetherVO?.formulaDetailMap?.['GC_FP_VARIABLE']
                  ?.length,
                row.formulaTogetherVO?.formulaDetailMap?.['PARAM']?.length,
                row.formulaTogetherVO?.formulaDetailMap?.['GC_FP_RANGE']
                  ?.length,
                row.formulaTogetherVO?.formulaDetailMap?.['GC_FP_FORM']?.length,
                row.formulaTogetherVO?.formulaDetailMap?.['GC_FP_MODEL']
                  ?.length,
                row.formulaTogetherVO?.formulaDetailMap?.['GC_FP_FORMULA']
                  ?.length
              ]"
            >
              <div class="space-y-1 text-sm">
                <!-- 变量 - 增加空值保护 -->
                <div
                  class="flex items-center py-1 border-b border-gray-200"
                  v-show="
                    row.formulaTogetherVO?.formulaDetailMap?.['GC_FP_VARIABLE']
                      ?.length
                  "
                >
                  <span class="w-24 text-gray-600">变量：</span>
                  <div class="flex flex-wrap gap-1 flex-1">
                    <el-tag
                      v-for="(item, idx) in row.formulaTogetherVO
                        ?.formulaDetailMap?.['GC_FP_VARIABLE'] || []"
                      :key="idx"
                      size="small"
                      @click="toChannel('GC_FP_VARIABLE', item?.itemCode)"
                      v-memo="[item.itemCode, item.itemName]"
                    >
                      {{ item?.itemName || '-' }}
                    </el-tag>
                  </div>
                </div>
                <!-- 实际入参 - 增加空值保护 -->
                <div
                  class="flex items-center py-1 border-b border-gray-200"
                  v-show="
                    row.formulaTogetherVO?.formulaDetailMap?.['PARAM']?.length
                  "
                >
                  <span class="w-24 text-gray-600">实际入参：</span>
                  <div class="flex flex-wrap gap-1 flex-1">
                    <el-tag
                      v-for="(item, idx) in row.formulaTogetherVO
                        ?.formulaDetailMap?.['PARAM'] || []"
                      :key="idx"
                      size="small"
                      @click="toChannel('PARAM', item?.itemCode)"
                      v-memo="[item.itemCode, item.itemName]"
                    >
                      {{ item?.itemName || '-' }}
                    </el-tag>
                  </div>
                </div>
                <!-- 区间 - 增加空值保护 -->
                <div
                  class="flex items-center py-1 border-b border-gray-200"
                  v-show="
                    row.formulaTogetherVO?.formulaDetailMap?.['GC_FP_RANGE']
                      ?.length
                  "
                >
                  <span class="w-24 text-gray-600">区间：</span>
                  <div class="flex flex-wrap gap-1 flex-1">
                    <el-tag
                      v-for="(item, idx) in row.formulaTogetherVO
                        ?.formulaDetailMap?.['GC_FP_RANGE'] || []"
                      :key="idx"
                      size="small"
                      @click="toChannel('GC_FP_RANGE', item?.itemCode)"
                      v-memo="[item.itemCode, item.itemName]"
                    >
                      {{ item?.itemName || '-' }}
                    </el-tag>
                  </div>
                </div>
                <!-- 表单 - 增加空值保护 -->
                <div
                  class="flex items-center py-1 border-b border-gray-200"
                  v-show="
                    row.formulaTogetherVO?.formulaDetailMap?.['GC_FP_FORM']
                      ?.length
                  "
                >
                  <span class="w-24 text-gray-600">表单：</span>
                  <div class="flex flex-wrap gap-1 flex-1">
                    <el-tag
                      v-for="(item, idx) in row.formulaTogetherVO
                        ?.formulaDetailMap?.['GC_FP_FORM'] || []"
                      :key="idx"
                      size="small"
                      @click="toChannel('GC_FP_FORM', item?.itemCode)"
                      v-memo="[item.itemCode, item.itemName]"
                    >
                      {{ item?.itemName || '-' }}
                    </el-tag>
                  </div>
                </div>
                <!-- 表单模型 - 增加空值保护 -->
                <div
                  class="flex items-center py-1 border-b border-gray-200"
                  v-show="
                    row.formulaTogetherVO?.formulaDetailMap?.['GC_FP_MODEL']
                      ?.length
                  "
                >
                  <span class="w-24 text-gray-600">表单模型：</span>
                  <div class="flex flex-wrap gap-1 flex-1">
                    <el-tag
                      v-for="(item, idx) in row.formulaTogetherVO
                        ?.formulaDetailMap?.['GC_FP_MODEL'] || []"
                      :key="idx"
                      size="small"
                      @click="toChannel('GC_FP_MODEL', item?.itemCode)"
                      v-memo="[item.itemCode, item.itemName]"
                    >
                      {{ item?.itemName || '-' }}
                    </el-tag>
                  </div>
                </div>
                <!-- 公式 - 增加空值保护 -->
                <div
                  class="flex items-center py-1"
                  v-show="
                    row.formulaTogetherVO?.formulaDetailMap?.['GC_FP_FORMULA']
                      ?.length
                  "
                >
                  <span class="w-24 text-gray-600">公式：</span>
                  <div class="flex flex-wrap gap-1 flex-1">
                    <el-tag
                      v-for="(item, idx) in row.formulaTogetherVO
                        ?.formulaDetailMap?.['GC_FP_FORMULA'] || []"
                      :key="idx"
                      size="small"
                      @click="toChannel('GC_FP_FORMULA', item?.itemCode)"
                      v-memo="[item.itemCode, item.itemName]"
                    >
                      {{ item?.itemName || '-' }}
                    </el-tag>
                  </div>
                </div>
              </div>
            </template>
          </el-table-column>
        </el-table>
        <div
          v-else
          class="text-gray-400 text-center py-3 bg-gray-50 rounded border border-gray-100"
        >
          暂无工艺数据
        </div>
      </div>
    </transition>
  </div>
  <!-- 递归渲染子部件 - 带收缩动画 + 延迟加载 -->
  <transition name="collapse">
    <div v-if="data.widgetList && data.widgetList.length">
      <div
        v-for="(widget, idx) in data.widgetList"
        :key="`widget-${idx}-${widget.finishedProductCode}`"
      >
        <!-- 延迟加载子组件，减少初始渲染压力 -->
        <ProductRelatedItemAsync
          :data="widget"
          :level="level + 1"
          @toChannel="toChannel"
        />
      </div>
    </div>
  </transition>
</template>

<script setup>
import { defineProps, defineEmits, ref, computed, shallowRef, watch } from 'vue'
import { useRouter } from 'vue-router'

// 定义props
const props = defineProps({
  data: {
    type: Object,
    required: true
  },
  level: {
    type: Number,
    default: 0
  }
})

const emit = defineEmits(['toChannel'])
const router = useRouter()

// 收缩状态管理 - 默认展开（三角形向下）
const isExpand = ref(true)

// 切换收缩状态
const toggleExpand = () => {
  isExpand.value = !isExpand.value
}

// ========== 核心优化1：缓存扁平化工艺数据 ==========
// 使用shallowRef减少响应式开销，computed缓存计算结果
const flattenCraftVoListMemo = computed(() => {
  if (!props.data.craftAttrList || !Array.isArray(props.data.craftAttrList))
    return []
  const result = []
  for (const craft of props.data.craftAttrList) {
    if (craft.craftVoList && Array.isArray(craft.craftVoList)) {
      const validList = craft.craftVoList.filter(
        (item) => item && item.effectCraftName
      )
      result.push(...validList)
    }
  }
  return result
})

// ========== 核心优化2：缓存行合并计算结果 ==========
// 创建缓存对象，避免重复计算
const rowSpanCache = shallowRef({})

// 清理缓存的watch
watch(
  [() => props.data.materialAttrList, () => props.data.craftAttrList],
  () => {
    rowSpanCache.value = {}
  },
  { deep: true }
)

// 带缓存的行合并处理函数
const handleRowSpanMemo = (params, tableData) => {
  // 生成唯一缓存key
  const cacheKey = `${tableData.length}-${params.rowIndex}-${params.columnIndex}-${tableData.map((item) => item?.formulaTogetherVO?.formulaCode).join(',')}`

  // 如果缓存存在，直接返回
  if (rowSpanCache.value[cacheKey]) {
    return rowSpanCache.value[cacheKey]
  }

  const { rowIndex, columnIndex, row } = params

  // 只合并公式列(1)和公式详情列(2)
  if (![1, 2].includes(columnIndex)) {
    const result = { rowspan: 1, colspan: 1 }
    rowSpanCache.value[cacheKey] = result
    return result
  }

  // 步骤1：生成所有行的分组key（有公式用code，无公式用固定值）
  const rowKeys = tableData.map((r) => {
    return r?.formulaTogetherVO?.formulaCode || 'NO_FORMULA'
  })
  const currentKey = rowKeys[rowIndex]

  // 步骤2：计算当前key的连续行数
  let rowspan = 1
  // 向下找相同key的行
  for (let i = rowIndex + 1; i < rowKeys.length; i++) {
    if (rowKeys[i] === currentKey) {
      rowspan++
    } else {
      break
    }
  }
  // 向上找相同key的行（判断是否是第一个）
  let isFirst = true
  for (let i = rowIndex - 1; i >= 0; i--) {
    if (rowKeys[i] === currentKey) {
      isFirst = false
      break
    } else {
      break
    }
  }

  // 步骤3：只有第一个行显示，其余隐藏（保证合并且线条完整）
  const result = {
    rowspan: isFirst ? rowspan : 0,
    colspan: 1
  }

  // 存入缓存
  rowSpanCache.value[cacheKey] = result
  return result
}
const openFollow = (type, value) => {
  console.log(1212312)
  const openNewPage = (path, query = {}) => {
    const { href } = router.resolve({
      path,
      query
    })

    window.open(href, '_blank')
  }

  switch (type) {
    case 'GC_FP_FORMULA':
      openNewPage('/formulaStrategy/formula/editAllFormulaList', {
        code: value
      })
      break

    // case 'GC_FP_VARIABLE':
    //   openNewPage('/formulaStrategy/commonVariable/editCommonVariableAppend', {
    //     row: JSON.stringify({
    //       publicVariableCode: typeItem.value
    //     })
    //   })
    //   break

    // case 'GC_FP_RANGE':
    //   openNewPage('/formulaStrategy/customInterval/editCustomInterval', {
    //     code: typeItem.value
    //   })
    //   break

    // case 'GC_FP_FUNCTION':
    //   openNewPage('/dataSystem/function', {
    //     code: typeItem.value
    //   })
    //   break

    // case 'GC_NOR_PARAM':
    //   openNewPage('/formulaStrategy/actualInput/actualInputEdit', {
    //     code: typeItem.value
    //   })
    //   break

    // case 'GC_FP_MODEL':
    //   openNewPage('/formulaStrategy/formCalculationModel/modelseditAppend', {
    //     code: typeItem.value
    //   })
    //   break

    // case 'GC_FP_FORM':
    //   openNewPage('/formulaStrategy/form/editform', {
    //     code: typeItem.value
    //   })
    //   break

    // case 'GC_FP_BOX':
    //   openNewPage('/dataSystem/intermediateBox', {
    //     code: typeItem.value
    //   })
    //   break

    default:
      console.warn('暂不支持的类型:', typeItem)
      break
  }
}

// ========== 核心优化3：异步加载子组件 ==========
// 延迟加载子组件，避免初始渲染时一次性加载所有递归组件
const ProductRelatedItemAsync = defineAsyncComponent({
  loader: () => import('./ProductRelatedItem.vue'), // 请确保路径正确
  delay: 200, // 延迟200ms加载
  suspensible: false,
  // 加载中占位
  loadingComponent: {
    template:
      '<div class="p-3 bg-zinc-100 text-center text-gray-400">加载中...</div>'
  }
})

// 跳转方法 - 保留原有逻辑
const toChannel = (type, code) => {
  if (code) {
    emit('toChannel', type, code)
  }
}
</script>

<style lang="scss" scoped>
.product-item {
  :deep(.el-table) {
    --el-table-row-hover-bg-color: #f8fafc;
    --el-table-header-text-color: #334155;
    --el-table-text-color: #475569;
    // 优化表格渲染性能
    table {
      table-layout: fixed;
    }
  }

  :deep(.el-table .el-table__cell) {
    padding: 6px 12px;
    border-right: 1px solid #e2e8f0;
    /* 强制所有单元格显示边框，解决线条缺失 */
    border: 1px solid #e2e8f0 !important;
    // 减少重绘
    will-change: contents;
  }

  :deep(.el-table .el-tag) {
    margin: 0 2px;
  }

  :deep(.el-table--border) {
    border: 1px solid #e2e8f0;
  }

  :deep(.el-table--border th, .el-table--border td) {
    border-bottom: 1px solid #e2e8f0 !important;
  }

  /* 表头也强制显示边框 */
  :deep(.el-table th) {
    border: 1px solid #e2e8f0 !important;
  }
}

// 自定义收缩动画 - 优化动画性能
.collapse {
  &-enter-active,
  &-leave-active {
    transition:
      max-height 0.3s ease-out,
      opacity 0.3s ease-out;
    max-height: 2000px;
    opacity: 1;
    overflow: hidden;
  }

  &-enter-from,
  &-leave-to {
    max-height: 0;
    opacity: 0;
    overflow: hidden;
    // 硬件加速
    transform: translateZ(0);
  }
}

// 自定义圆形边框实心三角形按钮样式
.triangle-container {
  width: 16px;
  height: 16px;
  border: 1px solid #409eff;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: transform 0.2s ease;
  background-color: #f0f8ff;
  // 硬件加速
  transform: translateZ(0);

  // 展开状态：三角形向下（默认）
  &.expanded {
    // 收缩状态：三角形朝右（旋转 -90deg）
    transform: rotate(-90deg) translateZ(0);
  }
}

// 标题可点击样式
.cursor-pointer {
  cursor: pointer;
}

// 减少重绘
* {
  will-change: auto;
}
</style>
