<template>
  <qy-dialog
    :title="isQuoter ? '' : `${props.quotateRes?.quoteSnapshotCode}-报价结果`"
    :model-value="props.open"
    @cancel="emit('close')"
    width="90vw"
    class="sm:!w-[100vw]"
    top="25px"
    show-fullscreen
    :layout="false"
    append-to-body
    align-center
  >
    <div class="quote-result-Container">
      <!-- 加载态 -->
      <div v-if="loading" class="text-center text-lg py-4">加载中...</div>

      <!-- 报价员视角：标签页展示 + 绑定切换事件 -->
      <el-tabs
        class="-mt-5"
        type="card"
        v-else-if="isQuoter && tabList.length"
        @tab-change="handleTabChange"
        :model-value="activeStrategyTypeName"
      >
        <el-tab-pane
          v-for="tab in tabList"
          :key="tab.typeCode"
          :label="tab.typeName"
          :name="tab.typeName"
        >
          <!-- 固定展示的报价编号，不参与滚动 -->
          <div class="text-xl" v-if="tab.dataList.length">
            {{ tab.dataList[0].quoteSnapshotCode }}
          </div>
          <div class="h-[70vh] overflow-y-auto">
            <!-- 核心：独立滚动容器 - 仅数据列表滚动 -->
            <div v-for="(item, idx) in tab.dataList" :key="idx" class="my-2">
              <el-divider>
                <div class="font-bold mb-2 text-xl text-blue-500">
                  报价结果 {{ idx + 1 }}
                </div>
              </el-divider>
              <detail :data="item" />
            </div>
          </div>
        </el-tab-pane>
      </el-tabs>

      <!-- 非报价员视角：平铺展示 -->
      <div v-else-if="!isQuoter && result.length" class="non-quoter-wrapper">
        <div class="">
          <div v-for="(item, idx) in result" :key="idx">
            <div class="font-bold mb-2 text-xl text-blue-500">
              报价结果 {{ idx + 1 }}
            </div>
            <detail-quoter :data="item" />
          </div>
        </div>
      </div>

      <!-- 空数据兜底 -->
      <div v-else class="text-center py-4 text-gray-500">暂无报价数据</div>
    </div>

    <!-- 底部操作栏 -->
    <template #footer>
      <el-button
        :loading="typesetDetailLoading"
        type="primary"
        @click="showTypesetDetail"
      >
        版号详情
      </el-button>
      <el-button type="primary" @click="createPbCompose">拼版组合</el-button>
    </template>
  </qy-dialog>
</template>

<script setup lang="jsx" name="QuoteDetail">
import { QuoteAPI } from '@/api/__generated__'
import to from 'await-to-js'
import detail from '../../ownProductQuote/detail'
import detailQuoter from '../../ownProductQuote/detail-quoter'
import qyDialog from '@qiyin/components/qyDialog'
import PbCompose from '../../ownProductQuote/pb-compose'
import { useCreateInstance } from '@qiyin/hooks'
import TypesetDetail from './typesetDetail'
import { ref, onUnmounted, computed, watch } from 'vue'

// 响应式数据定义
const result = ref([]) // 非报价员数据
const tabList = ref([]) // 报价员标签页数据
const loading = ref(false)
const typesetDetailLoading = ref(false)
// 修改：存储当前激活的策略类型名称，替代code
const activeStrategyTypeName = ref('')

// 事件与依赖注入
const emit = defineEmits(['close'])
const createInstance = useCreateInstance()
const isQuoter = inject('isQuoter')
const isManager = inject('isManager')
const isTablet = inject('isTablet')

// 组件参数定义
const props = defineProps({
  quotateRes: {
    type: Object,
    default: () => ({})
  },
  open: {
    type: Boolean,
    default: false
  },
  strategyTypeName: {
    type: String,
    default: null
  },
  strategyTypeCode: {
    type: String,
    default: null
  }
})

// 监听标签列表加载完成，初始化激活项（按名称匹配）
watch(
  tabList,
  (val) => {
    if (val.length) {
      // 优先级：父组件传入的名称 > 第一个标签名称
      activeStrategyTypeName.value = props.strategyTypeName || val[0].typeName
    }
  },
  { immediate: true }
)

/**
 * 标签切换事件
 * @param {string} tabName - 当前激活标签的名称
 */
const handleTabChange = (tabName) => {
  activeStrategyTypeName.value = tabName
}

/**
 * 计算属性：仅按类型名称匹配
 * 匹配规则：
 * 1. 匹配当前激活的类型名称
 * 2. 无匹配项 → 返回第一个标签的名称
 * 3. 无标签数据 → 返回兜底文本
 */
const currentStrategyTypeName = computed(() => {
  // 无标签数据，直接返回兜底
  if (!tabList.value.length) {
    return '默认类型'
  }
  // 按名称匹配当前激活的标签
  const targetTab = tabList.value.find(
    (item) => item.typeName === activeStrategyTypeName.value
  )
  // 匹配成功返回名称，失败返回第一个标签名称
  return targetTab?.typeName || tabList.value[0]?.typeName || '未匹配到类型'
})

/**
 * 计算属性：获取当前激活Tab的quoteSnapshotCode
 */
const currentQuoteSnapshotCode = computed(() => {
  // 基础兜底值：优先取props传入的编号
  const defaultCode = props.quotateRes?.quoteSnapshotCode || '未知编号'

  // 非报价员视角，直接返回默认值
  if (!isQuoter) {
    return defaultCode
  }

  // 无标签数据，返回默认值
  if (!tabList.value.length) {
    return defaultCode
  }

  // 找到当前激活的Tab
  const targetTab = tabList.value.find(
    (item) => item.typeName === activeStrategyTypeName.value
  )

  // 未匹配到Tab / Tab数据列表为空，返回默认值
  if (!targetTab || !targetTab.dataList || targetTab.dataList.length === 0) {
    return defaultCode
  }

  // 返回当前Tab第一条数据的报价编号
  return targetTab.dataList[0]?.quoteSnapshotCode || defaultCode
})

/**
 * 处理报价员视角数据结构
 */
const handleQuoterData = (data) => {
  const { firstResult = [], nextResult = [] } = data || {}
  const tabs = []

  // 无nextResult，firstResult直接作为展示数据
  if (!nextResult.length) {
    firstResult.forEach((item) => {
      const typeCode =
        item.mainPlanHeaderVO?.strategyTreeTypeCode || `tab_${Date.now()}`
      const typeName = item.mainPlanHeaderVO?.strategyTreeType || '未知类型'
      tabs.push({
        typeCode,
        typeName,
        dataList: [item]
      })
    })
    tabList.value = tabs
    return
  }

  // 有nextResult，合并基础数据+追加数据
  firstResult.forEach((baseItem) => {
    const typeCode = baseItem.mainPlanHeaderVO?.strategyTreeTypeCode
    const typeName = baseItem.mainPlanHeaderVO?.strategyTreeType || '未知类型'
    const matchedNextData = nextResult.filter(
      (item) => item.mainPlanHeaderVO?.strategyTreeTypeCode === typeCode
    )
    const dataList = [baseItem, ...matchedNextData]
    tabs.push({
      typeCode,
      typeName,
      dataList
    })
  })
  tabList.value = tabs
}

/**
 * 获取报价详情数据
 */
const showDetail = async () => {
  result.value = []
  tabList.value = []
  activeStrategyTypeName.value = ''
  loading.value = true

  try {
    const apiMethod = isQuoter
      ? QuoteAPI.getProductQuoteInfo
      : QuoteAPI.getProductQuoteSimpleInfo
    const [err, res] = await to(
      apiMethod({
        cacheKey: props.quotateRes.priceDetail,
        quoteSnapshotCode: props.quotateRes.quoteSnapshotCode
      })
    )

    if (err || !res?.data) {
      console.error('获取报价数据失败：', err)
      return
    }

    const resData = res.data
    if (isQuoter) {
      handleQuoterData(resData)
    } else {
      result.value = resData || []
    }
  } catch (error) {
    console.error('报价详情处理异常：', error)
  } finally {
    loading.value = false
  }
}

// 数据转换、弹窗方法（保留原有逻辑）
const transformData = (data) => {
  function processWidgets(widgetObj) {
    if (widgetObj.childWidgetList?.length) {
      const transformedChildren = []
      widgetObj.childWidgetList.forEach((child) => {
        const obj = {}
        obj[child.widgetName] = processWidgets(child)
        transformedChildren.push(obj)
      })
      widgetObj.childWidgetList = transformedChildren
    }
    return widgetObj
  }
  data.forEach((obj) => {
    Object.keys(obj).forEach((key) => {
      obj[key] = processWidgets(obj[key])
    })
  })
  return data
}

const createPbCompose = () => {
  createInstance((destroy) => (
    <qyDialog title="拼版组合" open onCancel={() => destroy()}>
      <PbCompose quoteSnapshotCode={currentQuoteSnapshotCode.value} />
    </qyDialog>
  ))
}

const showTypesetDetail = async () => {
  typesetDetailLoading.value = true
  try {
    const [err, res] = await to(
      QuoteAPI.getListByQuoteNo({
        quoteOrderNo: currentQuoteSnapshotCode.value
      })
    )
    if (!err && res?.data) {
      createInstance((destroy) => (
        <qyDialog width="80vw" title="版号详情" open onCancel={() => destroy()}>
          <TypesetDetail data={res.data} layout={false} />
        </qyDialog>
      ))
    }
  } catch (error) {
    console.error('获取版号详情失败：', error)
  } finally {
    typesetDetailLoading.value = false
  }
}

// 初始化执行
showDetail()

// 清理实例
onUnmounted(() => {
  result.value = []
  tabList.value = []
  activeStrategyTypeName.value = ''
})
</script>

<style lang="scss" scoped>
.quote-result-Container {
  :deep(.el-tabs__content) {
    padding: 0;
  }
  :deep(.el-tabs__header) {
    margin-bottom: 8px;
  }
  .el-divider {
    margin: 16px 0;
  }
}
</style>
