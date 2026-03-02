<template>
  <div
    style="height: calc(100vh-200px); overflow-x: hidden"
    v-loading="loading"
  >
    <transition name="step-expand" mode="out-in">
      <el-steps
        :active="mainStepProgress"
        finish-status="success"
        process-status="finish"
        align-center
        class="w-full select-none top-[0px] justify-center items-center h-[100px] pt-[20px] z-[95]"
        v-if="activeStep < 1 || activeStep > 5"
      >
        <el-step v-for="item in stepList" :key="item.activeNumber">
          <template #icon>
            <span
              class="cursor-pointer select-none"
              @click="changeStep(item.activeNumber)"
              :class="[item.icon, 'text-[25px]']"
            ></span>
          </template>
          <template #title>
            <span
              class="cursor-pointer select-none text-sm font-medium"
              @click="changeStep(item.activeNumber)"
            >
              {{ item.title }}
            </span>
          </template>
        </el-step>
      </el-steps>

      <el-steps
        :active="mainStepProgress - 1"
        finish-status="success"
        process-status="finish"
        align-center
        v-else
        class="w-full select-none top-[0px] justify-center items-center h-[100px] pt-[20px] z-[95]"
      >
        <el-step v-for="item in stepList[1].children" :key="item.activeNumber">
          <template #icon>
            <span
              class="cursor-pointer select-none"
              @click="changeStep(item.activeNumber)"
              :class="[item.icon, 'text-[25px]']"
            ></span>
          </template>
          <template #title>
            <span
              class="cursor-pointer select-none text-sm font-medium"
              @click="changeStep(item.activeNumber)"
            >
              {{ item.title }}
            </span>
          </template>
        </el-step>
      </el-steps>
    </transition>

    <keep-alive>
      <component
        class="w-full h-[calc(100vh-300px)] select-none overflow-y-auto"
        :is="activeComponent.components"
        :key="activeComponent.key"
        :step="activeComponent.activeNumber"
        ref="activeComponentRef"
        @subStep="getSubStep"
      />
    </keep-alive>
  </div>
</template>

<script setup name="GuidePage">
import {
  onMounted,
  ref,
  computed,
  watch,
  onActivated,
  markRaw,
  onUnmounted
} from 'vue'
import SelectProduct from './selectProduct/index.vue'
import BindFormulaList from './bindFormulaList/index.vue'
import IsPut from './isPut/index.vue'
import BindPolicyGroup from './bindPolicyGroup/index.vue'
import { useBottomBar } from '@qiyin/hooks'
import { ElMessage, ElButton, ElLink } from 'element-plus'
import guidePageStore from '@/store/modules/guidePage'
import { debounce } from 'lodash-es'
import to from 'await-to-js'

const store = guidePageStore()

const loading = ref(false)

const activeStep = ref(0)

const activeComponentRef = ref(null)

const stepList = ref([
  {
    title: '选择产品',
    description: '',
    activeNumber: 0,
    isDone: false,
    components: markRaw(SelectProduct),
    icon: 'icon-[bi--1-circle-fill]',
    key: 'selectProduct'
  },
  {
    title: '绑定公式',
    description: '',
    activeNumber: 1,
    isDone: false,
    key: 'bindFormulaList',
    components: markRaw(BindFormulaList),
    icon: 'icon-[bi--2-circle-fill]',
    children: [
      {
        title: '建立展开方式',
        description: '',
        activeNumber: 1,
        isDone: false,
        key: 'bindFormulaList',
        components: markRaw(BindFormulaList),
        icon: 'icon-[bi--1-circle-fill]'
      },
      {
        title: '建立重量公式',
        activeNumber: 2,
        description: '',
        isDone: false,
        key: 'bindFormulaList',
        components: markRaw(BindFormulaList),
        icon: 'icon-[bi--2-circle-fill]'
      },
      {
        title: '建立体积公式',
        activeNumber: 3,
        description: '',
        isDone: false,
        key: 'bindFormulaList',
        components: markRaw(BindFormulaList),
        icon: 'icon-[bi--3-circle-fill]'
      },
      {
        title: '建立面积公式',
        activeNumber: 4,
        description: '',
        isDone: false,
        key: 'bindFormulaList',
        components: markRaw(BindFormulaList),
        icon: 'icon-[bi--4-circle-fill]'
      },
      {
        title: '绑定策略',
        activeNumber: 5,
        description: '',
        isDone: false,
        key: 'bindFormulaList',
        components: markRaw(BindFormulaList),
        icon: 'icon-[bi--5-circle-fill]'
      }
    ]
  },
  {
    title: '是否包含插拼',
    description: '',
    activeNumber: 6,
    isDone: false,
    components: markRaw(IsPut),
    icon: 'icon-[bi--3-circle-fill]',
    key: 'isPut',
    children: [
      {
        title: '选择是否包含插拼',
        description: '',
        activeNumber: 6,
        isDone: false,
        key: 'isPut',
        components: markRaw(IsPut),
        icon: 'icon-[bi--1-circle-fill]'
      },
      {
        title: '建立插拼',
        description: '',
        activeNumber: 7,
        isDone: false,
        key: 'isPut',
        components: markRaw(IsPut),
        icon: 'icon-[bi--2-circle-fill]'
      }
    ]
  },
  {
    title: '绑定策略组',
    description: '',
    activeNumber: 8,
    isDone: false,
    components: markRaw(BindPolicyGroup),
    icon: 'icon-[bi--4-circle-fill]',
    key: 'bindPolicyGroup'
  }
])

useBottomBar(
  (h) => {
    return activeStep.value != 8
      ? h('div', [
          h(
            ElButton,
            {
              type: 'primary',
              plain: true,
              disabled: activeStep.value === 0,
              onClick() {
                prevStep()
              }
            },
            { default: () => '上一步' }
          ),
          activeStep.value !== 0 &&
            h(
              ElButton,
              {
                type: 'primary',
                onClick() {
                  saveAndBack()
                }
              },
              { default: () => '完成并继续' }
            ),
          h(
            ElButton,
            {
              type: 'primary',
              disabled: activeStep.value === 8,
              onClick() {
                nextStep()
              }
            },
            { default: () => '下一步' }
          )
        ])
      : h('div', [
          h(
            ElButton,
            {
              type: 'primary',
              plain: true,
              disabled: activeStep.value === 0,
              onClick() {
                prevStep()
              }
            },
            { default: () => '上一步' }
          ),
          h(
            ElButton,
            {
              type: 'primary',
              onClick() {
                saveAndPrev()
              }
            },
            { default: () => '完成并继续' }
          ),
          h(
            ElButton,
            {
              type: 'primary',
              onClick() {
                nextStep()
              }
            },
            { default: () => '完成' }
          )
        ])
  },
  {
    id: 'strategyFormula/guidePage'
  }
)

watch(
  () => store.nowStep,
  (newVal) => {
    if (activeStep.value == 0) {
      if (newVal == 5 && store.productCode) {
        activeStep.value = 5
      }
    }
  },
  { immediate: true }
)

const getSubStep = (step) => {
  activeStep.value = step
}

onUnmounted(() => {
  console.log('onUnmounted')
  // store.setProductCode('')
  // store.setProductName('')
  // store.setNowStep(0)
})

const activeComponent = computed(() => {
  for (const item of stepList.value) {
    if (item.children) {
      const child = item.children.find(
        (child) => child.activeNumber === activeStep.value
      )
      if (child) return child
    }
    if (item.activeNumber === activeStep.value) {
      return item
    }
  }
  return null
})

const mainStepProgress = computed(() => {
  const stepMapping = {
    0: 0, // 选择产品
    1: 1, // 绑定公式（子步骤1-5）
    2: 2,
    3: 3,
    4: 4,
    5: 5,
    6: 2, // 是否包含插拼
    7: 2, // 是否包含插拼
    8: 3 // 绑定策略组
  }
  return stepMapping[activeStep.value] || 0
})

const nextStep = debounce(async () => {
  try {
    loading.value = true

    if (activeStep.value == 0) {
      await new Promise((resolve) => setTimeout(resolve, 350))
    }

    if (!guidePageStore().productCode) {
      ElMessage.warning('请先选择产品')
      return
    }

    if (activeStep.value > 1 || activeStep.value < 6) {
      if (!activeComponentRef.value) return
    }

    if (activeComponent.value.key == 'bindFormulaList') {
      const [err, res] = await to(activeComponentRef.value.handleSave())
      console.log('err, res', err, res)

      if (!res.isSuccess) {
        return
      }
      // await new Promise((resolve) => setTimeout(resolve, 350))
    }

    if (activeComponent.value.key == 'isPut') {
      if (activeComponentRef.value.isIncludeSplicing === null) {
        ElMessage.warning('请选择是否包含插拼')
        return
      }
      if (activeComponentRef.value.isIncludeSplicing === 0) {
        activeStep.value = 8
        return
      }
      if (activeComponentRef.value.isIncludeSplicing === 1) {
        const [err, res] = await to(activeComponentRef.value.submit())
        if (!res.isSuccess) {
          return
        }
        await new Promise((resolve) => setTimeout(resolve, 350))
      }
    }

    if (activeComponent.value.key == 'bindPolicyGroup') {
      const [err, res] = await to(activeComponentRef.value.save())
      if (!res.isSuccess) {
        return
      }
      await new Promise((resolve) => setTimeout(resolve, 350))
    }

    if (activeStep.value === 8) {
      return
    }

    activeStep.value++
    store.setNowStep(activeStep.value)
  } finally {
    loading.value = false
  }
}, 350)

const saveAndPrev = debounce(async () => {
  if (activeComponent.value.key == 'bindPolicyGroup') {
    const [err, res] = await to(activeComponentRef.value.save())
    console.log('err, res', err, res)
    if (!res.isSuccess) {
      return
    } else {
      store.setProductCode('')
      store.setProductName('')
      activeStep.value = 0
      store.setNowStep(activeStep.value)
    }
  }
}, 350)

const saveAndBack = debounce(async () => {
  try {
    loading.value = true
    if (activeStep.value == 0) {
      await new Promise((resolve) => setTimeout(resolve, 350))
    }

    if (!guidePageStore().productCode) {
      ElMessage.warning('请先选择产品')
      return
    }

    if (activeStep.value > 1 || activeStep.value < 6) {
      if (!activeComponentRef.value) return
    }

    if (activeComponent.value.key == 'bindFormulaList') {
      const [err, res] = await to(activeComponentRef.value.handleSave())
      console.log('err, res', err, res)

      if (!res?.isSuccess) {
        return
      }
      // await new Promise((resolve) => setTimeout(resolve, 350))
    }

    if (activeComponent.value.key == 'isPut') {
      if (activeComponentRef.value.isIncludeSplicing === null) {
        ElMessage.warning('请选择是否包含插拼')
        return
      }
      if (activeComponentRef.value.isIncludeSplicing === 0) {
        activeStep.value = 8
        return
      }
      if (activeComponentRef.value.isIncludeSplicing === 1) {
        const [err, res] = await to(activeComponentRef.value.submit())
        if (!res.isSuccess) {
          return
        }
        await new Promise((resolve) => setTimeout(resolve, 350))
      }
    }

    if (activeComponent.value.key == 'bindPolicyGroup') {
      const [err, res] = await to(activeComponentRef.value.save())
      if (!res.isSuccess) {
        return
      }
      await new Promise((resolve) => setTimeout(resolve, 350))
    }

    if (activeStep.value === 8) {
      return
    }
    activeStep.value = 0
  } finally {
    loading.value = false
  }
}, 350)

const prevStep = debounce(() => {
  if (activeStep.value == 8) {
    activeStep.value = 6
    store.setNowStep(activeStep.value)
    return
  }
  if (activeStep.value === 0) return
  activeStep.value--
  store.setNowStep(activeStep.value)
}, 350)

const changeStep = async (index) => {
  console.log(index, activeStep.value)
  if (!guidePageStore().productCode) {
    ElMessage.warning('请先选择产品')
    return
  }
  if (activeComponent.value.key == 'bindFormulaList') {
    const [err, res] = await to(activeComponentRef.value.handleSave())
    if (!res.isSuccess) {
      return
    }
    activeStep.value = index
    store.setNowStep(activeStep.value)
    return
  }
  if (index - 1 > activeStep.value) {
    ElMessage.warning('请先完成上一步')
    return
  }
  activeStep.value = index
  store.setNowStep(activeStep.value)
}
</script>

<style lang="scss" scoped>
:deep(.el-step__icon.is-icon) {
  width: auto;
}
:deep(.is-success) {
  .el-step__line {
    background-color: var(--el-color-success);
  }
}

.step-expand-enter-active,
.step-expand-leave-active {
  transition: all 0.5s ease;
}
.step-expand-enter-from,
.step-expand-leave-to {
  opacity: 0;
  transform: scaleX(1.2);
}
</style>
