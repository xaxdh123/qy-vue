<template>
  <div>
    <div v-if="initLoading">
      <el-skeleton animated :rows="16" />
    </div>
    <div class="space-y-8" v-else>
      <div>
        <div class="orders-title mb-6">详情信息</div>
        <Form ref="formRef" :detail="detail" :isDetail="isDetail" />
      </div>
    </div>
  </div>
</template>

<script setup lang="jsx">
import to from 'await-to-js'
import { ErpAfterSalesStatisticsAPI, ShopAPI, S3API } from '@api/index'
import Form from './form.vue'
import { computed } from 'vue'
import { useBottomBar, usePageTitle, useReload } from '@qiyin/hooks'
import { useRoute, useRouter } from 'vue-router'
import afterSubmit from '@/hooks/afterSubmit'
const formRef = ref()
const route = useRoute()
const detail = ref(null)
const submitLoading = ref(false)
const initLoading = ref(false)
const useSubmit = afterSubmit()
const isEdit = computed(() => route.name === 'DsOrdersStrategyEdit')
const isDetail = computed(() => route.name === 'DsOrdersStrategyDetail')
const title = usePageTitle({
  DsOrdersStrategyEdit: '策略-编辑',
  DsOrdersStrategyDetail: '策略-详情',
  DsOrdersStrategyAppend: '策略-新增'
})
if (!isDetail.value) {
  useBottomBar((h) => {
    return h('div', {}, [
      h(
        ElButton,
        {
          type: 'primary',
          loading: submitLoading.value,
          onClick() {
            if (isEdit.value) {
              updateRule()
            } else {
              save()
            }
          }
        },
        { default: () => '提交' }
      )
    ])
  })
}
async function save() {
  let formData = await formRef.value?.modelForm()
  if (Array.isArray(formData.strategyCode)) {
    formData.strategyCode = formData.strategyCode.join(',')
  }
  let [err, res] = await to(S3API.addS3Mapping(formData))
  if (!err) {
    // console.log({ res })
    useSubmit({ to: 'DsOrdersStrategy' })
    ElMessage.success('新增成功')
  }
}
async function updateRule(params) {
  let formData = await formRef.value?.modelForm()
  formData.id = route.query.id
  if (formData.strategyCode)
    formData.strategyCode = formData.strategyCode.join(',')
  let [err, res] = await to(S3API.updateS3Mapping(formData))
  if (!err) {
    // console.log({ res })
    useSubmit({ to: 'DsOrdersStrategy' })
    ElMessage.success('更新成功')
  }
}
async function init() {
  initLoading.value = true
  if (isEdit.value || isDetail.value) {
    await getDetail({
      id: route.query.id
    })
  }
  initLoading.value = false
}
async function getDetail(params) {
  let [err, res] = await to(S3API.getS3MappingDetails(params))
  if (!err) {
    console.log(res.data)
    detail.value = res.data
  }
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
