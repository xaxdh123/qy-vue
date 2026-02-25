<template>
  <div>
    <div v-if="initLoading">
      <el-skeleton animated :rows="16" />
    </div>
    <div v-else class="space-y-8">
      <div>
        <div class="orders-title mb-6">详情信息</div>
        <Form ref="formRef" :detail="detail" :isDetail="isDetail" />
        <div class="orders-title mb-6">关联规则</div>
        <Condition
          ref="conditionRef"
          :conditionList="detail?.conditionList || []"
        />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRoute } from 'vue-router'
import { ElButton, ElMessage } from 'element-plus'
import to from 'await-to-js'
import { S3API } from '@api/index'
import Form from './form.vue'
import Condition from './condition.vue'
import afterSubmit from '@/hooks/afterSubmit'
import { useBottomBar, usePageTitle, useReload } from '@qiyin/hooks'

// Refs
const conditionRef = ref()
const formRef = ref()
const detail = ref(null)
const initLoading = ref(false)
const submitLoading = ref(false)

// Hooks
const route = useRoute()
const useSubmit = afterSubmit()
const isEdit = computed(() => route.name === 'DsOrdersRulesEdit')
const isDetail = computed(() => route.name === 'DsOrdersRulesDetail')
const title = usePageTitle({
  DsOrdersRulesEdit: '规则-编辑',
  DsOrdersRulesDetail: '规则-详情',
  DsOrdersRulesAppend: '规则-新增'
})

// 提交处理
async function handleSubmit() {
  try {
    submitLoading.value = true
    const formData = await formRef.value?.modelForm()
    formData.conditionList = conditionRef.value.list()

    const apiCall = isEdit.value
      ? S3API.updateS3FlagRule({ ...formData, id: route.query.id })
      : S3API.addS3FlagRule(formData)

    const [err] = await to(apiCall)
    if (!err) {
      ElMessage.success(isEdit.value ? '更新成功' : '新增成功')
      useSubmit({ to: 'DsOrdersRules' })
    }
  } finally {
    submitLoading.value = false
  }
}

// 初始化数据
async function init() {
  try {
    initLoading.value = true
    if (isEdit.value || isDetail.value) {
      const [err, res] = await to(
        S3API.getS3FlagRuleDetails({ id: route.query.id })
      )
      if (!err) {
        detail.value = res.data
      }
    }
  } finally {
    initLoading.value = false
  }
}

// 底部操作栏
if (!isDetail.value) {
  useBottomBar((h) =>
    h(
      ElButton,
      {
        type: 'primary',
        loading: submitLoading.value,
        onClick: handleSubmit
      },
      { default: () => '提交' }
    )
  )
}

useReload('id', init)
init()
</script>

<style lang="postcss" scoped>
.orders-title {
  @apply border-blue-500 border-l-[6px] pl-2 border-solid
      border-t-0 border-b-0 border-r-0
      text-2xl;
}
</style>
