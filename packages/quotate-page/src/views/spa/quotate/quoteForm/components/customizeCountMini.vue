<template>
  <div
    @click.stop.prevent="
      () => {
        if (!moreQuoteNumExpand) moreQuoteNumExpand = true
      }
    "
    class="absolute mt-0.5 ml-1 bg-white hidden mobile2XL:inline-flex group items-center border border-solid shadow border-blue-300 h-6 rounded text-xs mb-1 transition-all"
    :class="
      moreQuoteNumExpand
        ? 'h-8 px-0.5 w-[98%] left-0'
        : 'w-auto cursor-pointer px-2 hover:bg-blue-400 hover:border-blue-400 hover:text-white'
    "
  >
    <div v-if="!moreQuoteNumExpand" class="flex items-center">More</div>
    <div v-else class="w-full flex items-center justify-between pr-2">
      <div class="flex items-center w-[85%] overflow-x-hidden">
        <div class="flex items-center">
          <div
            @click.stop="moreQuoteNumExpand = false"
            class="cursor-pointer hover:bg-gray-100 rounded-full flex items-center transition-all"
          >
            <span
              class="icon-[bx--collapse-horizontal] m-1"
              role="img"
              aria-hidden="true"
            >
            </span>
          </div>
          <el-icon
            @click="quoteType = quoteType === 'number' ? 'mutiple' : 'number'"
            class="bg-white p-0.5 hover:text-blue-500 cursor-pointer"
            ><Switch
          /></el-icon>
          <el-popover
            width="auto"
            placement="top"
            trigger="click"
            v-if="quoteType === 'number'"
          >
            <template #reference>
              <input
                ref="customizedNumInputRef"
                class="outline-none border-none w-20"
                placeholder="自定义数量"
                v-model="customizedNum"
                @keydown.enter="emit('set-new-quote', customizedNum)"
              />
            </template>
            <div class="flex items-center">
              <div class="flex items-center">
                <span
                  class="icon-[f7--number]"
                  role="img"
                  aria-hidden="true"
                ></span>
                <span class="text-xs ml-1"> 推荐数量 </span>
              </div>
              <div class="flex space-x-2 ml-2">
                <div v-for="row in props.recommends">
                  <el-badge
                    is-dot
                    :hidden="!props.loadNums.includes(+row.num)"
                    type="success"
                    ><div
                      class="rounded-md flex items-center hover:bg-gray-50 transition-all px-2 cursor-pointer"
                      :class="row.loading && 'cursor-not-allowed'"
                      @click="emit('set-new-quote', row.num)"
                    >
                      <span
                        class="icon-[eos-icons--loading] mr-1"
                        v-if="row.loading"
                      ></span>
                      {{ row.num }}
                    </div></el-badge
                  >
                </div>
              </div>
            </div>
          </el-popover>
          <div v-else class="text-xs flex items-center">
            <span>以</span>
            <el-input
              ref="customizedNumInputRef"
              class="outline-none border-none w-10 mx-1"
              placeholder=""
              size="small"
              v-model="multiples.value"
              @keydown.enter="emit('set-new-quote-multiple', multiples.value)"
            />
            <span>为基数阶乘</span>
          </div>
        </div>
        <div class="flex items-center" v-if="quoteType === 'number'">
          <div v-for="num in props.quoteNumHistory">
            <el-badge
              is-dot
              :hidden="!props.loadNums.includes(+num)"
              type="success"
              ><div
                class="rounded-md flex items-center hover:bg-gray-50 transition-all px-2 cursor-pointer"
                @click="emit('set-new-quote', num)"
              >
                {{ num }}
              </div></el-badge
            >
          </div>
        </div>
      </div>

      <el-button
        link
        type="success"
        size="small"
        @click="
          (e) => {
            copyAllDetail(e)
          }
        "
        >复制结果</el-button
      >
    </div>
  </div>
</template>
<script setup lang="jsx">
import { useMessage } from '@qiyin/hooks'
import { copy } from '@qiyin/utils'
import { useStorage } from '@vueuse/core'
import { uniq } from 'lodash-es'

const props = defineProps({
  loadNums: {
    type: Array,
    default: () => []
  },
  recommends: {
    type: Array,
    default: () => []
  },
  quoteNumHistory: {
    type: Array,
    default: () => []
  },
  singleProductCaches: {
    type: Array,
    default: () => []
  }
})
const emit = defineEmits(['set-new-quote', 'set-new-quote-multiple'])
const msg = useMessage()

const customizedNum = ref('')
const moreQuoteNumExpand = ref(false)
const customizedNumInputRef = ref()
const quoteType = ref('number')
const multiples = inject('multiplesGetSet')()


watch(moreQuoteNumExpand, () => {
  if (moreQuoteNumExpand.value) {
    nextTick(() => {
      customizedNumInputRef.value.focus()
    })
  }
})

function removeText(text) {
  const split = text.split('\n')
  const index = split.findIndex((i) => i.includes('--------------'))
  return split.slice(0, index).join('\n')
}

function copyAllDetail(e) {
  const ret = []
  props.singleProductCaches.forEach((i) => {
    ret.push(removeText(i.formatDetail).split('\n'))
  })
  copy(uniq(ret.flat(1)).filter(Boolean).join('\n'))
  msg('mouse', '复制成功')
}
</script>
