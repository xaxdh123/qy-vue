<template>
  <div v-if="loading" v-loading.fullscreen.lock="loading"></div>
  <div v-else>
    <div v-if="isQuoter">
      <template v-for="(result, index) in quoteDetail.firstResult">
        <el-divider>
          <div class="font-bold mb-2 text-xl text-blue-500">
            报价结果 {{ index + 1 }}
          </div>
        </el-divider>
        <detail :data="result"></detail>
      </template>
    </div>
    <div v-else>
      <detail-quoter
        :data="
          quoteDetail.reduce(
            (acc, cur) => ({
              ...acc,
              ...cur
            }),
            {}
          )
        "
      />
    </div>
  </div>
</template>
<script setup lang="jsx">
import { QuoteAPI } from '@/api/__generated__'
import to from 'await-to-js'
import { ElMessage } from 'element-plus'
import { useRoute } from 'vue-router'
import { usePermission } from '@qiyin/hooks'
import detail from '../quotate/ownProductQuote/detail'
import detailQuoter from '../quotate/ownProductQuote/detail-quoter'

const route = useRoute()
const { hasRole } = usePermission()
const isQuoter = hasRole('quoter') || hasRole('admin')
const loading = ref(false)
const quoteDetail = ref()

init()

async function init() {
  if (!route.query.quoteOrder) return ElMessage.error('未找到报价单号')
  loading.value = true

  const [err, res] = await to(
    QuoteAPI.getQuoteOrderDetail({ quoteOrderCode: route.query.quoteOrder })
  )

  if (!err && res.code === 200) {
    quoteDetail.value = isQuoter
      ? res.data.quoteOrderManageDetail
      : res.data.quoteOrderDetail
  }
  loading.value = false
}
</script>
