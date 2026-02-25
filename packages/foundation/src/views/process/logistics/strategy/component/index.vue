<template>
  <div class="w-9/12 mx-auto">
    <!-- <h2>{{ title }}</h2> -->
    <router-link
      v-if="!props.showSubmit"
      :to="{ name: 'LogisticsStrategyList' }"
      class="my-4 inline-flex items-center hover:text-blue-500 transition-colors"
    >
      <el-icon :size="24" class="mr-2">
        <Back />
      </el-icon>
      <h2 class="my-0">
        {{ title }}
      </h2>
    </router-link>
    <h2 v-else>新增物流策略</h2>
    <div v-if="initLoading">
      <el-skeleton :rows="17" animated />
    </div>
    <div v-else>
      <div>
        <el-form
          ref="formRef"
          :label-width="120"
          :rules="rules"
          :model="form"
          label-position="right"
        >
          <div class="grid grid-cols-2 gap-x-20 items-start">
            <el-form-item label="名称" prop="costStrategyName">
              <el-input
                ref="formRefName"
                v-model="form.costStrategyName"
                :disabled="isDetail"
                autofocus
                maxlength="28"
                show-word-limit
                placeholder="请输入名称"
              />
            </el-form-item>
            <el-form-item label="编码" prop="costStrategyCode">
              <el-input
                v-model="form.costStrategyCode"
                placeholder="输入名称后自动填充"
                readonly
                :disabled="isDetail || isEdit"
              >
                <template #prepend v-if="!isDetail && !isEdit">
                  {{ CODE_ENUM.LOGISTICS_STRATEGY_CODE }}-
                </template>
              </el-input>
            </el-form-item>
            <el-form-item label="分类" prop="costCateCode">
              <el-tree-select
                v-model="form.costCateCode"
                class="w-full"
                :disabled="isDetail"
                :data="categories"
                placeholder="请选择分类"
                check-strictly
                :render-after-expand="false"
              />
            </el-form-item>
            <el-form-item label="排序" prop="sortNo">
              <el-input v-model="form.sortNo" :disabled="isDetail" />
            </el-form-item>
            <!-- <el-form-item label="适用物流" prop="costStrategyRelList">
              <div
                class="flex min-h-[35px] items-center py-1 border border-solid rounded border-gray-200 w-full px-2"
              >
                <el-tag
                  v-for="dot in form.costStrategyRelList"
                  :key="dot.logisticsDotCode"
                  :closable="!isDetail"
                  class="mr-1"
                  @close="
                    form.costStrategyRelList = form.costStrategyRelList.filter(
                      (s) => s !== dot
                    )
                  "
                >
                  {{ dot.logisticsDotName }}
                </el-tag>
                <el-button
                  size="small"
                  type="primary"
                  @click="selectDot = true"
                  v-if="!isDetail"
                  >添加</el-button
                >
              </div>
            </el-form-item> -->
            <el-form-item label="状态" prop="curStatus">
              <el-radio-group
                v-model="form.curStatus"
                :disabled="isDetail"
                style="margin: -4px 20px"
              >
                <el-radio :label="0" size="large"> 启用 </el-radio>
                <el-radio :label="-1" size="large"> 禁用 </el-radio>
              </el-radio-group>
            </el-form-item>
          </div>
        </el-form>
      </div>
      <div>
        <formula :detail="null" @change="(list) => (quoteList = list)" />
      </div>
    </div>
    <select-logistics-dot
      v-if="selectDot"
      :open="selectDot"
      :default-codes="form.costStrategyRelList.map((i) => i.logisticsDotCode)"
      @close="selectDot = false"
      @add="handleSelectDot"
    />
    <div v-if="props.showSubmit" class="mt-4">
      <el-button type="primary" @click="handleSubmit"> 提交 </el-button>
    </div>
  </div>
</template>

<script setup lang="jsx">
import { useReload, usePinyin, usePageTitle } from '@qiyin/hooks'
import { CODE_ENUM } from '@/utils/enum'
import { ROUTE_NAME_ENUM, SETUP_ENUM } from '@/utils/enum'
import formula from './formula'
import { afterSubmit, useBottomBar } from '@/hooks'
import { ElButton, ElMessage } from 'element-plus'
import to from 'await-to-js'
import { LogisticsAPI } from '@api/index'
import { arrayToTree, addPropertyToTree } from '@/utils/dataProcess'
import { resolveInfinity } from '@qiyin/utils'
import selectLogisticsDot from '@/components/SelectLogisticsDot'

const useSubmit = afterSubmit()
const props = defineProps({
  showSubmit: {
    type: Boolean,
    default: false
  },
  // 只有详情时才显示日志
  isDetailLog: {
    type: Boolean,
    default: false
  }
})
const rules = reactive({
  costStrategyName: [
    {
      required: true,
      message: '缺少名称',
      trigger: 'blur'
    }
  ],
  costStrategyCode: [
    {
      required: true,
      message: '缺少编码',
      trigger: 'blur'
    }
  ],
  costCateCode: [
    {
      required: true,
      message: '缺少分类',
      trigger: 'blur'
    }
  ],
  sortNo: [
    {
      required: true,
      message: '缺少排序',
      trigger: 'blur'
    }
  ],
  curStatus: [
    {
      required: true,
      message: '缺少状态',
      trigger: 'blur'
    }
  ]
})
const quoteList = ref([])
const route = useRoute()
const router = useRouter()
const title = usePageTitle({
  [ROUTE_NAME_ENUM.LOGISTICS_STRATEGY_EDIT_ROUTE]: '物流策略编辑',
  [ROUTE_NAME_ENUM.LOGISTICS_STRATEGY_DETAIL_ROUTE]: '物流策略详情',
  [ROUTE_NAME_ENUM.LOGISTICS_STRATEGY_APPEND_ROUTE]: '新增物流策略'
})

const form = reactive({
  costStrategyCode: '',
  costStrategyName: '',
  costCateCode: route.query.cateCostCode || '',
  costStrategyRelList: [],
  curStatus: 0,
  sortNo: 0,
  isDel: 0,
  updateVersion: 0
})
const formRef = ref(null)
const categories = ref([])
const detail = ref(null)
const initLoading = ref(true)
const submitLoading2 = ref(false)
const selectDot = ref(false)
const emit = defineEmits(['on-submit'])

const isEdit = computed(
  () => route.name === ROUTE_NAME_ENUM.LOGISTICS_STRATEGY_EDIT_ROUTE
)
const isDetail = computed(
  () => route.name === ROUTE_NAME_ENUM.LOGISTICS_STRATEGY_DETAIL_ROUTE
)
provide('pageState', {
  isEdit,
  isDetail,
  detail
})

if (!isDetail.value && !props.showSubmit) {
  useBottomBar(() => {
    return (
      <div>
        <ElButton
          type="primary"
          loading={submitLoading2.value}
          onClick={submit}
        >
          提交
        </ElButton>
        <ElButton
          type="primary"
          loading={submitLoading2.value}
          onClick={() => submit(true)}
        >
          保存
        </ElButton>
      </div>
    )
  })
}

useReload('costStrategyCode', init)

const firstLetter = usePinyin(toRef(form, 'costStrategyName'))
watch(firstLetter, () => {
  if (!isEdit.value) {
    form.costStrategyCode = firstLetter.value
    formRef.value?.validateField(['costStrategyCode'])
  }
})

function getRegions(list) {
  const regions = []
  function trans(item, path = []) {
    const currentPath = [...path, item]
    if (!item.checked.length) return regions.push(currentPath)
    for (const i of item.checked) {
      trans(i, currentPath)
    }
  }
  trans(list)
  return regions
}

async function init() {
  const { data: categoryRes } = await LogisticsAPI.getStrategyCategory()
  const tree = arrayToTree(categoryRes, 'cateCostCode')
  addPropertyToTree(tree, 'cateName', 'cateCostCode')
  categories.value = tree

  if (isEdit.value || isDetail.value) {
    const code = route.query.costStrategyCode
    if (!code) return ElMessage.error('无该策略信息')
    const [err, res] = await to(
      LogisticsAPI.getStrategyDetails({
        code
      })
    )
    if (!err) {
      for (const prop in form) {
        form[prop] = res.data[prop]
      }
      detail.value = res.data
      initLoading.value = false
    }
  } else {
    initLoading.value = false
  }
}

async function handleSubmit() {
  submitLoading2.value = true
  let res, err
  ;[err, res] = await to(submit())

  submitLoading2.value = false
}

async function submit(isContinue) {
  const valid = await formRef.value?.validate()
  if (!valid) return
  if (!quoteList.value.length) return ElMessage.error('请先添加价格公式')
  submitLoading2.value = true
  const list = quoteList.value
    .map((quote) => {
      return quote.formula.map((formula) => ({
        ...formula,
        startAmount: Math.round(formula.startAmount * 100),
        quoteEachPiece: Math.round(formula.quoteEachPiece * 100),
        endNum: resolveInfinity(formula.endNum),
        insertLeft: +formula.insertLeft,
        fromQuoteStartNum: resolveInfinity(formula.fromQuoteStartNum),
        deliveryAreaRel: quote.default
          ? [
              {
                deliveryAddressId: '000000',
                deliveryAddressName: '默认'
              }
            ]
          : getRegions(quote.region).map((region) => ({
              deliveryAddressId: region.at(-1).value,
              deliveryAddressName: region
                .slice(1)
                .map((i) => i.label)
                .join('')
            }))
      }))
    })
    .flat(1)
  if (!isEdit.value) {
    const [err, res] = await to(
      LogisticsAPI.saveStrategy({
        ...form,
        costStrategyCode: `${CODE_ENUM.LOGISTICS_STRATEGY_CODE}-${form.costStrategyCode}`,
        quoteList: list
      })
    )
    if (!err) {
      ElMessage.success('添加成功')
      if (props.showSubmit) {
        emit('on-submit')
      } else {
        // router.push({ name: ROUTE_NAME_ENUM.LOGISTICS_STRATEGY_ROUTE })
        useSubmit({ to: ROUTE_NAME_ENUM.LOGISTICS_STRATEGY_ROUTE })
      }
    }
  } else {
    const [err, res] = await to(
      LogisticsAPI.updateStrategy({
        ...form,
        quoteList: list
      })
    )
    if (!err) {
      ElMessage.success('修改成功')
      // router.push({ name: ROUTE_NAME_ENUM.LOGISTICS_STRATEGY_ROUTE })
      if (!isContinue)
        useSubmit({ to: ROUTE_NAME_ENUM.LOGISTICS_STRATEGY_ROUTE })
    }
  }
  submitLoading2.value = false
}

function handleSelectDot(dots) {
  form.costStrategyRelList = dots
  selectDot.value = false
}

init()
</script>
<style></style>
