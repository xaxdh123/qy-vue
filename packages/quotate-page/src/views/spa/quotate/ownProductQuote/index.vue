<template>
  <div class="fixed right-2 top-0 [&_span]:text-white mt-1.5 hidden sm:block">
    <el-button link @click="handleTrigger">其他报价</el-button>
  </div>

  <div
    id="quote-wrapper"
    :class="[
      'right-pos shadow-xl border border-solid border-gray-200 bg-indigo-50 quote-wrapper cursor-pointer',
      'z-50 p-8 rounded h-[calc(100vh-64px-1rem)] top-[0.25rem] absolute w-[calc(60vw-10%)] sm:w-[100vw] sm:p-2'
    ]"
    @click="handleTrigger"
  >
    <span
      class="flex items-center cursor-pointer"
      @click.stop="handleUntrigger"
    >
      <el-icon v-if="title !== '其他数量报价'" class="mr-2"
        ><DArrowRight
      /></el-icon>
      {{ title }}
      <el-icon v-if="title === '其他数量报价'" class="ml-2"
        ><DArrowLeft
      /></el-icon>
    </span>
    <div class="w-9/12 mx-auto mt-8 flex space-x-2">
      <el-input
        placeholder="添加自定义报价，请输入商品数量，按[回车]完成"
        @keydown.enter="setQuote"
        v-model.number="custom"
      >
      </el-input>
      <el-button type="primary" @click="setQuote">报价</el-button>
    </div>
    <div class="mt-10">
      <el-table
        v-if="trigger"
        height="50%"
        :data="quotes"
        border
        v-loading="loading"
        style="width: 100%"
      >
        <el-table-column type="index" />
        <el-table-column prop="priceNum" label="数量" />
        <el-table-column prop="totalPrice" label="金额" />
        <el-table-column prop="totalPrice" label="操作">
          <template #default="{ row }">
            <div>
              <el-button
                link
                type="primary"
                :loading="detailLoading"
                @click="showDetail(row)"
                >详情</el-button
              >
              <el-button link type="success" @click="copyText(row.priceDetail)"
                >复制</el-button
              >
            </div>
          </template>
        </el-table-column>
      </el-table>
    </div>
  </div>
  <qy-dialog
    title="详情"
    v-model="detailDialog"
    :layout="false"
    top="25px"
    show-fullscreen
    append-to-body
    align-center
    width="90vw"
  >
    <div v-if="detailDialog">
      <el-divider>
        <div class="font-bold mb-2 text-xl">首款</div>
      </el-divider>
      <detail :data="result.firstResult[0]" />
      <div v-if="result.nextResult" class="mt-2">
        <el-divider>
          <div class="font-bold mb-2 text-xl">续款</div>
        </el-divider>

        <div class="space-y-2">
          <detail v-for="r in result.nextResult" :data="r"></detail>
        </div>
      </div>
    </div>
  </qy-dialog>
</template>
<script setup>
import { QuoteAPI } from '@api/index'
import to from 'await-to-js'
import { ElMessage } from 'element-plus'
import { useClipboard } from '@vueuse/core'
import detail from './detail'
import qyDialog from '@qiyin/components/qyDialog'

const isTablet = inject('isTablet', false)
const rightPosition = computed(() => (isTablet.value ? '-100%' : '-40%'))

const props = defineProps({
  productRef: {
    type: Object,
    default: null
  },
  formParams: {
    type: Object,
    default: null
  }
})
const title = ref('其他数量报价')
const loading = ref(false)
const quotes = ref()
const custom = ref()
const trigger = ref(false)
const detailDialog = ref(false)
const detailLoading = ref(false)
const result = ref(null)
const { text, copy, copied, isSupported } = useClipboard()

function handleUntrigger() {
  const div = document.querySelector('#quote-wrapper')
  if (!trigger.value) {
    if (!loading.value) getQuotes()

    title.value = '隐藏'
    div.classList.remove('cursor-pointer', 'quote-slide-out', 'right-pos')
    div.classList.add('quote-slide-in', 'center-pos')
    trigger.value = true
  } else {
    div.classList.remove('quote-slide-in', 'center-pos')
    div.classList.add('cursor-pointer', 'quote-slide-out', 'right-pos')
    title.value = '其他数量报价'
    trigger.value = false
  }
}

function handleTrigger() {
  const div = document.querySelector('#quote-wrapper')
  if (!trigger.value) {
    if (!quotes.value && !loading.value) getQuotes()
    title.value = '隐藏'
    div.classList.remove('cursor-pointer', 'quote-slide-out', 'right-pos')
    div.classList.add('quote-slide-in', 'center-pos')
    trigger.value = true
  }
}

async function showDetail(row) {
  detailLoading.value = true
  const [err, res] = await to(
    QuoteAPI.getProductQuoteInfo({
      cacheKey: row.priceDetail
    })
  )
  if (!err) {
    result.value = res.data
    detailDialog.value = true
  }
  detailLoading.value = false
}

function copyText(text) {
  copy(text)
  ElMessage.success('复制成功')
}

async function getQuotes() {
  loading.value = true
  const form = props.productRef.getRealForm()

  const [err, res] = await to(
    QuoteAPI.systemProductQuotes({ ...form[0], ...props.formParams })
  )
  if (!err) {
    quotes.value = res.data
  } else {
    handleUntrigger()
  }
  loading.value = false
}

async function setQuote() {
  if (loading.value) return
  const [form] = props.productRef.getRealForm()
  const num = form.own_attr.find((attr) => attr.attr_code === 'BA-SL')
  if (!num) {
    return ElMessage.error('未找到数量属性')
  }

  num.attr_value = custom.value + ''
  custom.value = ''
  loading.value = true
  const [err, res] = await to(QuoteAPI.productQuotes([form]))
  if (!err) {
    quotes.value.push(res.data)
  }
  loading.value = false
}
</script>
<style>
#quote-wrapper {
  top: 5%;
  position: fixed;
}
.right-pos {
  right: v-bind(rightPosition);
}
.center-pos {
  right: 1%;
}

.quote-slide-in {
  animation: slide-in 0.2s linear;
}

.quote-slide-out {
  animation: slide-out 0.2s linear;
}

@keyframes slide-in {
  0% {
    right: v-bind(rightPosition);
  }
  100% {
    right: 1%;
  }
}

@keyframes slide-out {
  0% {
    right: 1%;
  }
  100% {
    right: v-bind(rightPosition);
  }
}
</style>
