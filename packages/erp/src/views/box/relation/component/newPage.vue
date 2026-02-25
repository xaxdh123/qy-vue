<template>
  <div>
    <div v-if="initLoading">
      <el-skeleton animated :rows="16" />
    </div>
    <div v-else>
    <append
      v-bind="attrs"
      :data="data"
      :detailData="detailData"
      :isDetail="isDetail"
      :isEdit="isEdit"
          :code="route.query.code"
        ref="appendRef"
      />
    </div>
  </div>
</template>

<script setup lang="jsx">
import append from '@/components/relation/components/index.vue'
import { RelationAPI, FlowAPI, S3API } from '@api/index'
import { useRoute, useRouter } from 'vue-router'
import { useBottomBar } from '@qiyin/hooks'
import { useCol, usePageTitle, useReload } from '@qiyin/hooks'
import { afterSubmit } from '@/hooks'
import to from 'await-to-js'
const route = useRoute()
const router = useRouter()
const attrs = useAttrs()
const data = ref(null)
const useSubmit = afterSubmit()
const detailData = ref(null)
const appendRef = ref(null)
const submitLoading = ref(false)
const initLoading = ref(false)
const isDetail = computed(() => {
  return route.name === 'RelationDetail'
})
const isEdit = computed(() => {
  return route.name === 'RelationEdit'
})
const init = async () => {
  console.log(route.query.id)
  if (route.query.code) {
    initLoading.value = true
    const [err,res] = await to(FlowAPI.getDetailsByNo({ no: route.query.code }))
    if (!err) {
      data.value = res.data
    }
    initLoading.value = false
  }
  if (route.query.id) {
    console.log(route.query.id, 'route.query.id')
    initLoading.value = true
   await getDetail({id: route.query.id})
    initLoading.value = false
  }
}
async function getDetail(params) {

let [err, res] = await to(RelationAPI.getRelationDetails(params))
if (!err) {
  let data = res.data

  detailData.value = data
 
}
}
useBottomBar(
  () => {
    return !isDetail.value ? (
      <div>
        <ElButton
          type="primary"
          loading={submitLoading.value}
          onClick={() => submit()}
        >
          提交
        </ElButton>
      </div>
    ) : null
  },
  { id: 'Relation' }
)
const submit = async () => {
  submitLoading.value = true

  const data = await appendRef.value.getData()
  data.id = route.query.id
  if (route.query.id) {
    const [err, res] = await to(RelationAPI.updateRelation(data))
    if (!err) {
      ElMessage.success('修改成功')
      useSubmit({
        to: 'RelationList'
      })
    }
  } else {
    const [err, res] = await to(RelationAPI.addRelation(data))
    if (!err) {
      ElMessage.success('新增成功')
      useSubmit({
        to: 'RelationList'
      })
     
    }
  }

  submitLoading.value = false
}
init()
useReload('code', init)
useReload('id', init)
</script>
