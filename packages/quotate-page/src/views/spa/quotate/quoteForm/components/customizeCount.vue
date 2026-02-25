<template>
  <div class="flex items-center">
    <div
      v-for="row in recommends"
      :key="row.num"
      class="w-24 md:grow mr-1 divide-y border border-solid border-gray-200"
    >
      <div class="quote__tag">{{ row.num }}个</div>
      <div class="quote__tag">
        <el-button
          link
          size="small"
          type="primary"
          v-if="!row.quotateRes"
          :loading="props.loading"
          @click="emit('set-new-quote', row.num)"
        >
          报价
        </el-button>
        <span v-else>{{ row.quotateRes.totalPrice }}元</span>
      </div>
      <div class="quote__tag">
        <div v-if="row.quotateRes">
          <el-button
            link
            type="primary"
            size="small"
            :loading="row.detailLoading"
            @click="showDetail(row)"
            >详情</el-button
          >
          <el-button
            class="!ml-0"
            link
            type="success"
            size="small"
            @click="(e) => copyText(e, row.formatDetail)"
            >复制</el-button
          >
        </div>
        <span v-else class="text-[0.6rem] text-gray-400 mr-2">
          请获取价格
        </span>
      </div>
    </div>
    <div
      class="divide-y border border-solid border-gray-200"
      :class="[quoteType === 'number' ? 'w-24' : 'w-26']"
    >
      <div class="quote__tag px-2 relative">
        <el-input
          ref="customizedNumInputRef"
          v-model="customizedNum"
          placeholder="自定义数量"
          size="small"
          @keydown.enter.prevent="emit('set-new-quote', customizedNum)"
        ></el-input>
        <!-- <div v-else class="text-xs flex items-center">
          <span>以</span>
          <el-input
            ref="multiplesInputRef"
            class="w-10 mx-1"
            v-model="multiples.value"
            placeholder=""
            size="small"
            @keydown.enter="emit('set-new-quote-multiple', multiples.value)"
          ></el-input>
          <span>为基数阶乘</span>
        </div> -->
      </div>
      <div class="quote__tag">
        <el-button
          link
          type="primary"
          :loading="props.loading"
          @click="
            quoteType === 'number'
              ? emit('set-new-quote', customizedNum)
              : emit('set-new-quote-multiple', multiples.value)
          "
        >
          报价
        </el-button>
      </div>
      <div class="quote__tag">
        <el-button
          link
          type="primary"
          :loading="props.loading"
          @click="openQuote"
          v-if="props.pricesheetList"
        >
          生成报价单
        </el-button>
      </div>
    </div>
  </div>
  <priceSheet
    v-if="dialogOpen"
    :open="dialogOpen"
    @close="dialogOpen = false"
    :quote="pricesheetList"
  ></priceSheet>
</template>
<script setup lang="jsx">
import { useCreateInstance, useMessage } from '@qiyin/hooks'
import priceSheet from '../../priceSheet'
import { copy } from '@qiyin/utils'
import { nextTick } from 'vue'
import { useStorage } from '@vueuse/core'
import quoteDetailComp from '../quoteCaches/quoteDetail'

const props = defineProps({
  recommends: {
    type: Array,
    default: () => []
  },
  loading: {
    type: Boolean,
    default: false
  },
  pricesheetList: {
    type: Object,
    default: null
  }
})
const emit = defineEmits(['set-new-quote', 'set-new-quote-multiple'])
const createInstance = useCreateInstance()
const msg = useMessage()

const multiples = inject('multiplesGetSet')()

const multiplesInputRef = ref()
const customizedNumInputRef = ref()
const customizedNum = ref('')
const dialogOpen = ref(false)
const quoteType = ref('number')

watch(quoteType, () => {
  nextTick(() => {
    if (quoteType.value === 'mutiple') {
      multiplesInputRef.value?.focus?.()
    } else {
      customizedNumInputRef.value?.focus?.()
    }
  })
})

function copyText(e, text) {
  msg('mouse', '复制成功')
  text = removeText(text)
  copy(text)
}

const openQuote = () => {
  dialogOpen.value = true
}

function removeText(text) {
  const split = text.split('\n')
  const index = split.findIndex((i) => i.includes('--------------'))
  return split.slice(0, index).join('\n')
}

async function showDetail(row) {
  const { destroy } = createInstance(
    <quoteDetailComp
      open
      quotateRes={row.quotateRes}
      onClose={() => destroy()}
    />
  )
}
</script>
<style scoped lang="scss">
.quote__tag-title {
  @apply bg-blue-50 text-xs h-8 flex items-center justify-center border border-solid border-white;
}
.quote__tag {
  @apply h-7 flex items-center text-sm md:text-xs justify-center border-b-0 border-t-0 border-l-0 border-r-0 border-solid border-gray-200;
}
</style>
