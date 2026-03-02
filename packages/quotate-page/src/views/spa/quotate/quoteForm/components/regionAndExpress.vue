<template>
  <div
    class="relative border-gray-200 flex flex-col items-center border border-solid rounded-sm p-2 h-full min-w-[200px]"
    :class="{
      'unselect-notice': showNotice
    }"
  >
    <div class="flex flex-col space-y-2 w-full">
      <el-popover
        :visible="regionPopoverOpen"
        title="选择区域"
        trigger="click"
        :width="400"
        popper-class="region-popover"
      >
        <template #reference>
          <el-button
            class="!w-full !justify-start !px-3 !py-2 hover:!bg-blue-50/50 transition-colors duration-300 border border-gray-200 rounded-md shadow-sm"
            text
            type="primary"
            size="small"
            @click="openRegionPopover"
          >
            <div class="flex items-center w-full">
              <span
                class="icon-[mingcute--location-2-line] text-lg text-blue-500 mr-2"
                role="img"
                aria-hidden="true"
              ></span>
              <span class="truncate text-gray-700">{{
                selectedRegionLabel || '选择区域'
              }}</span>
              <span
                class="icon-[mingcute--down-line] ml-auto text-gray-400"
                role="img"
                aria-hidden="true"
              ></span>
            </div>
          </el-button>
        </template>
        <div class="p-2">
          <el-cascader
            v-model="selectedRegion"
            filterable
            :options="regionOptions"
            :props="{
              value: 'value',
              label: 'label',
              children: 'children',
              emitPath: true
            }"
            placeholder="请选择区域"
            clearable
            class="w-full"
            @change="handleRegionChange"
          />
          <div class="flex justify-end mt-4 space-x-2">
            <el-button
              size="small"
              @click="regionPopoverOpen = false"
              class="!px-4"
              >取消</el-button
            >
            <el-button
              size="small"
              type="primary"
              @click="confirmRegion"
              class="!px-4"
              >确认</el-button
            >
          </div>
        </div>
      </el-popover>
    </div>

    <div class="flex flex-col space-y-2 w-full mt-2">
      <el-popover
        :visible="expressPopoverOpen"
        title="选择快递"
        trigger="click"
        :width="400"
        popper-class="express-popover"
      >
        <template #reference>
          <el-button
            class="!w-full !justify-start !px-3 !py-2 hover:!bg-blue-50/50 transition-colors duration-300 border border-gray-200 rounded-md shadow-sm"
            text
            type="primary"
            size="small"
            @click="openExpressPopover"
          >
            <div class="flex items-center w-full">
              <span
                class="icon-[mingcute--truck-line] text-lg text-blue-500 mr-2"
                role="img"
                aria-hidden="true"
              ></span>
              <span class="truncate text-gray-700">{{
                selectedExpressLabel || '选择快递'
              }}</span>
              <span
                class="icon-[mingcute--down-line] ml-auto text-gray-400"
                role="img"
                aria-hidden="true"
              ></span>
            </div>
          </el-button>
        </template>
        <div class="p-2">
          <el-cascader
            v-model="selectedExpressPath"
            filterable
            :options="expressOptions"
            :props="{
              value: 'code',
              label: 'name',
              children: 'children',
              checkStrictly: true,
              emitPath: true
            }"
            placeholder="请选择快递及网点"
            clearable
            class="w-full"
            @change="handleExpressPathChange"
          />
          <div class="flex justify-end mt-4 space-x-2">
            <el-button
              size="small"
              @click="expressPopoverOpen = false"
              class="!px-4"
              >取消</el-button
            >
            <el-button
              size="small"
              type="primary"
              @click="confirmExpress"
              class="!px-4"
              >确认</el-button
            >
          </div>
        </div>
      </el-popover>
    </div>
    <div v-if="showNotice" class="text-[0.7rem] absolute bottom-0">
      未选择区域或快递
      <span class="cursor-pointer text-blue-400 ml-1" @click="recalculateFreight">重新计算运费</span>
    </div>
  </div>
</template>

<script setup lang="jsx">
import { ref, computed, onMounted, watch } from 'vue'
import { regionData } from 'element-china-area-data'
import { to } from 'await-to-js'
import { QuoteAPI } from '@/api/__generated__'

const props = defineProps({
  region: {
    type: Array,
    default: () => []
  },
  express: {
    type: Object,
    default: () => ({})
  }
})

const emit = defineEmits(['update:region', 'update:express', 'recalculate-freight'])

const regionPopoverOpen = ref(false)
const expressPopoverOpen = ref(false)
const regionOptions = ref(regionData)
const expressList = ref([])
const expressOptions = ref([])
const dataInitialized = ref(false)
const showNotice = ref(false)
// 使用普通的ref替代useStorage
const selectedRegion = ref([])
const selectedExpressPath = ref([])

// 计算选中的区域标签
const selectedRegionLabel = computed(() => {
  if (!selectedRegion.value?.length) return ''

  const labels = []
  let currentOptions = regionOptions.value

  for (const value of selectedRegion.value) {
    const option = currentOptions.find((opt) => opt.value === value)
    if (option) {
      labels.push(option.label)
      currentOptions = option.children || []
    }
  }

  return labels.join(' / ')
})

// 计算选中的快递标签
const selectedExpressLabel = computed(() => {
  if (!selectedExpressPath.value?.length) return ''

  const expressCode = selectedExpressPath.value[0]
  if (!expressCode) return ''

  // 查找快递对象
  const express = expressList.value?.find(
    (e) => e && e.expressCode === expressCode
  )
  if (!express) return ''

  // 如果只选择了快递公司，只显示快递名称
  const dotCode = selectedExpressPath.value[1]
  if (!dotCode) return express.expressName

  // 查找网点对象
  const dot = express.networkDotVoList?.find(
    (d) => d && d.logisticsDotCode === dotCode
  )
  if (!dot) return express.expressName

  // 如果只选择了快递和网点，显示快递和网点名称
  const strategyCode = selectedExpressPath.value[2]
  if (!strategyCode) return `${express.expressName} / ${dot.logisticsDotName}`

  // 查找策略对象
  const strategy = dot.costStrategyRelList?.find(
    (s) => s && s.costStrategyCode === strategyCode
  )
  if (!strategy) return `${express.expressName} / ${dot.logisticsDotName}`

  // 显示完整路径
  return `${express.expressName} / ${dot.logisticsDotName} / ${strategy.costStrategyName || '策略'}`
})

// 处理区域变更
function handleRegionChange(value) {
  selectedRegion.value = value
  emit('update:region', value)
}

// 处理快递路径变更
function handleExpressPathChange(value) {
  // 确保 value 是数组
  const pathValue = Array.isArray(value) ? value : []
  selectedExpressPath.value = pathValue

  // 如果路径为空，发送空对象
  if (!pathValue.length) {
    emit('update:express', {
      expressCode: '',
      dotCode: '',
      strategyCode: '',
      express: null,
      dot: null,
      strategy: null
    })
    return
  }

  // 确保 expressList 存在
  if (!expressList.value || !Array.isArray(expressList.value)) {
    emit('update:express', {
      expressCode: pathValue[0] || '',
      networkDotCode: pathValue[1] || '',
      costStrategyCode: pathValue[2] || '',
      express: null,
      dot: null,
      strategy: null
    })
    return
  }

  // 提取快递编码、网点编码和策略编码
  const expressCode = pathValue[0] || ''
  const dotCode = pathValue[1] || ''
  const strategyCode = pathValue[2] || ''

  // 查找快递对象
  const express =
    expressList.value.find((e) => e && e.expressCode === expressCode) || null

  // 查找网点对象
  let dot = null
  if (
    express &&
    dotCode &&
    express.networkDotVoList &&
    Array.isArray(express.networkDotVoList)
  ) {
    dot =
      express.networkDotVoList.find(
        (d) => d && d.logisticsDotCode === dotCode
      ) || null
  }

  // 查找策略对象
  let strategy = null
  if (
    dot &&
    strategyCode &&
    dot.costStrategyRelList &&
    Array.isArray(dot.costStrategyRelList)
  ) {
    strategy =
      dot.costStrategyRelList.find(
        (s) => s && s.costStrategyCode === strategyCode
      ) || null
  }

  // 构建快递信息对象
  const expressInfo = {
    expressCode,
    dotCode,
    strategyCode,
    express,
    dot,
    strategy
  }

  // 发送更新事件
  emit('update:express', expressInfo)
}

function confirmRegion() {
  regionPopoverOpen.value = false
}

function confirmExpress() {
  expressPopoverOpen.value = false
}

// 添加一个辅助函数，用于检查和修复数据结构
function ensureValidExpressData(express) {
  if (!express) return null

  // 确保基本字段存在
  const validExpress = {
    expressCode: express.expressCode || '',
    expressName: express.expressName || '未知快递',
    expressManager: express.expressManager || '',
    networkDotVoList: []
  }

  // 确保网点列表是数组
  if (express.networkDotVoList && Array.isArray(express.networkDotVoList)) {
    validExpress.networkDotVoList = express.networkDotVoList
      .filter((dot) => dot && dot.logisticsDotCode)
      .map((dot) => {
        // 确保策略列表是数组
        const validDot = { ...dot }
        if (
          !validDot.costStrategyRelList ||
          !Array.isArray(validDot.costStrategyRelList)
        ) {
          validDot.costStrategyRelList = []
        }
        return validDot
      })
  }

  return validExpress
}

// 转换快递列表为级联选项
function transformExpressListToCascader(list) {
  if (!list || !Array.isArray(list)) {
    console.warn('转换级联选项时，快递列表无效:', list)
    return []
  }

  // 过滤并修复数据
  const validList = list.map(ensureValidExpressData).filter(Boolean)

  return validList.map((express) => {
    // 处理网点列表
    let children = []
    if (
      express.networkDotVoList &&
      Array.isArray(express.networkDotVoList) &&
      express.networkDotVoList.length > 0
    ) {
      children = express.networkDotVoList.map((dot) => {
        // 处理策略列表
        let strategyChildren = []
        if (
          dot.costStrategyRelList &&
          Array.isArray(dot.costStrategyRelList) &&
          dot.costStrategyRelList.length > 0
        ) {
          strategyChildren = dot.costStrategyRelList.map((strategy) => ({
            code: strategy.costStrategyCode,
            name: strategy.costStrategyName || '未知策略',
            // 保存原始数据
            raw: strategy
          }))
        }

        return {
          code: dot.logisticsDotCode,
          name: dot.logisticsDotName || '未知网点',
          children: strategyChildren.length > 0 ? strategyChildren : [],
          // 保存原始数据
          raw: dot
        }
      })
    }

    return {
      code: express.expressCode,
      name: express.expressName,
      children: children, // 始终提供children数组，即使为空
      // 保存原始数据以便后续使用
      raw: express
    }
  })
}

// 监听弹窗状态，确保只有一个弹窗打开
function openRegionPopover() {
  regionPopoverOpen.value = true
  expressPopoverOpen.value = false
}

function openExpressPopover() {
  expressPopoverOpen.value = true
  regionPopoverOpen.value = false
}

// 设置快递选择路径
function setSelectedExpressPath(expressInfo) {
  if (!expressInfo || !expressInfo.expressCode) {
    selectedExpressPath.value = []
    return
  }

  const path = [expressInfo.expressCode]

  if (expressInfo.dotCode) {
    path.push(expressInfo.dotCode)

    if (expressInfo.strategyCode) {
      path.push(expressInfo.strategyCode)
    }
  }

  selectedExpressPath.value = path
}

// 监听父组件传递的区域值变化
watch(
  () => props.region,
  (newValue) => {
    if (newValue && Array.isArray(newValue) && newValue.length > 0) {
      selectedRegion.value = [...newValue]
    }
  },
  { deep: true }
)

// 监听父组件传递的快递值变化
watch(
  () => props.express,
  (newValue) => {
    if (newValue && typeof newValue === 'object') {
      // 只有在快递列表加载完成后再设置值，否则可能显示不正确
      if (expressList.value.length > 0) {
        setSelectedExpressPath(newValue)
      }
    }
  },
  { deep: true }
)

init()
async function init() {
  const [err, res] = await to(
    QuoteAPI.getExpressList({
      page: 1,
      pageSize: 100
    })
  )

  if (!err && res?.data) {
    // 添加日志输出，查看API返回的数据结构

    // 检查数据结构，确保正确处理
    if (Array.isArray(res.data)) {
      expressList.value = res.data
    } else if (res.data.records && Array.isArray(res.data.records)) {
      expressList.value = res.data.records
    } else {
      console.warn('API返回的数据结构不符合预期:', res.data)
      expressList.value = []
    }

    // 确保expressList不为空
    if (expressList.value.length > 0) {
      // 转换为级联选择需要的格式
      expressOptions.value = transformExpressListToCascader(expressList.value)

      // 如果父组件传递了初始快递值，设置为选中状态
      if (props.express && props.express.expressCode) {
        setSelectedExpressPath(props.express)
      }
    } else {
      console.warn('API返回的快递列表为空')
      expressOptions.value = []
    }

    // 如果有缓存的快递选择但不在当前快递列表中，清空选择
    if (selectedExpressPath.value?.length > 0) {
      const expressCode = selectedExpressPath.value[0]
      const dotCode = selectedExpressPath.value[1]

      const expressExists = expressList.value.some(
        (e) => e && e.expressCode === expressCode
      )
      if (!expressExists) {
        selectedExpressPath.value = []
      } else if (dotCode) {
        const express = expressList.value.find(
          (e) => e && e.expressCode === expressCode
        )
        const dotExists = express?.networkDotVoList?.some(
          (d) => d && d.logisticsDotCode === dotCode
        )
        if (!dotExists) {
          selectedExpressPath.value = [expressCode]
        }
      }
    }
  } else {
    // 处理API错误情况
    console.error('获取快递列表失败:', err)
    expressList.value = []
    expressOptions.value = []
  }

  // 设置初始区域值
  if (props.region && Array.isArray(props.region) && props.region.length > 0) {
    selectedRegion.value = [...props.region]
  }

  // 触发初始值的更新
  handleRegionChange(selectedRegion.value)
  handleExpressPathChange(selectedExpressPath.value)

  // 标记数据已初始化
  dataInitialized.value = true
}

// 在 script setup 部分添加 emit 和 recalculateFreight 方法
// 添加重新计算运费的方法
function recalculateFreight() {
  // 触发事件通知父组件重新计算运费
  emit('recalculate-freight')
}

// 暴露方法给父组件
defineExpose({
  setNotice(show) {
    showNotice.value = show
  },
  clearSelection() {
    selectedRegion.value = []
    selectedExpressPath.value = []
    // 触发更新事件
    handleRegionChange([])
    handleExpressPathChange([])
  },
  setValues(regionValue, expressValue) {
    // 设置区域值
    if (regionValue && Array.isArray(regionValue)) {
      selectedRegion.value = [...regionValue]
      handleRegionChange(selectedRegion.value)
    }

    // 设置快递值
    if (expressValue && typeof expressValue === 'object') {
      setSelectedExpressPath(expressValue)
      handleExpressPathChange(selectedExpressPath.value)
    }
  },
  selectedRegionLabel
})
</script>

<style lang="scss" scoped>
@keyframes unselect-notice {
  0% {
    @apply border-red-500;
  }
  25% {
    @apply border-gray-200;
  }
  50% {
    @apply border-red-500;
  }
  75% {
    @apply border-gray-200;
  }
  100% {
    @apply border-red-500;
  }
}

.unselect-notice {
  animation: unselect-notice 1s ease-in-out infinite;
}

</style>
