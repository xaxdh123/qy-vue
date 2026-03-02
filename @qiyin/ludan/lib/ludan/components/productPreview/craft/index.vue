<template>
  <div class="flex flex-col" >
    <div v-for="(crafts, index) in craftSlice" class="flex flex-wrap">
      <div
        v-for="craft in crafts"
        v-show="getRegularAttr(craft)?.isShow !== 0"
        :key="craft.attrCode"
        class="flex items-center bg-[var(--product-material)] py-1 rounded pc:mr-1 pc:mb-1 mobile2XL:mr-0.5 mobile2XL:mb-1"
        :class="
          craft.attrName
            ? craft.craftVoList.length >= 2
              ? ''
              : ''
            : craft.craftVoList.length >= 2
            ? ''
            : ''
        "
        :ref="(el) => (groupRefs2[craft.attrCode] = el)"
      >
        <craft-group
          :ref="(el) => (groupRefs[craft.attrCode] = el)"
          :craft="craft"
          :craft-attr-item="
            getTargetAttr(props.product, craft.attrCode, 'craft_attr')
          "
          :default-value="getDefaultCraft(craft.attrCode)"
          :product="props.product"
          :all-select-crafts="allSelectCrafts"
          @change="handleCraftChange"
        />
      </div>
    </div>
  </div>
</template>

<script setup name="Craft">
import { h, nextTick, onMounted } from 'vue'
import { useStore } from '../context'
import { getTargetAttr } from '../utils'
import craftGroup from './craft-group'
import { EMITTER_EVENTS, PARAMS_LABEL } from '../constants'
import { groupBy } from 'lodash-es'

const props = defineProps({
  crafts: {
    type: Object,
    default: () => []
  },
  defaultValue: {
    type: Object,
    default: null
  },
  product: {
    type: Object,
    default: null
  }
})

const emit = defineEmits(['change'])
const { context } = useStore()
const groupRefs = ref({})
const groupRefs2 = ref({})

const allSelectCrafts = computed(() =>
  props.product.craft_attr.map((craftGroup, index) => {
    return {
      craftGroup,
      selectCrafts: craftGroup.select_craft_list.map((craftItem) => {
        return {
          craftItem,
          craftVo: getCraftVo(
            props.crafts[index].craftVoList,
            craftItem.effect_craft_code
          )
        }
      })
    }
  })
)

const craftSlice = computed(() => {
  return Object.values(
    groupBy(props.crafts, (craft) => Math.floor(craft.sortNo / 10))
  )
})

function getRegularAttr(attr) {
  return context.regularAttr.find(
    (i) =>
      i.finishedProductCode === props.product.prod_code &&
      i.attrCode === attr.attrCode
  )
}

function handleCraftChange(value, craftVo, craftAttrItem) {
  if (!value) return
  const refs = Object.values(groupRefs.value)
  nextTick(() => {
    refs.forEach((gref) => {
      gref.removeMutexCrafts(craftVo)
    })
  })
}

function getDefaultCraft(attrCode) {
  if (!props.defaultValue) return null
  return getTargetAttr(props.defaultValue, attrCode, 'craft_attr')
}

function getCraftVo(craftVoList, code) {
  return craftVoList.find((i) => i.effectCraftCode === code)
}

const resizeFun = async () => {
  await nextTick(() => {
    if (!groupRefs2.value || Object.keys(groupRefs2.value).length === 0) return
    const refs = Object.values(groupRefs2.value)
    const isMobile = window.matchMedia('(max-width: 700px)').matches
    const paddingLeft = isMobile ? `${15}px` : `${50}px`
    // 如果craft-item 全部都没有 工艺类型(标题) 就取消缩进
    let flag = false
    refs.map((gref) => {
      if (gref?.children[0].innerText != '') {
        flag = true
      }
    })
    if (!flag) {
      refs.map((gref) => {
        if (
          gref &&
          gref?.offsetLeft < 100 &&
          gref?.children[0].innerText == ''
        ) {
          gref.style.paddingLeft = paddingLeft
        } else {
          gref.style.paddingLeft = `${0}px`
        }
      })
      return
    } else {
      refs.forEach((gref) => {
        if (
          gref &&
          gref?.offsetLeft < 100 &&
          gref?.children[0].innerText == ''
        ) {
          gref.style.paddingLeft = paddingLeft
        } else if (gref) {
          gref.style.paddingLeft = `${0}px`
        }
      })
    }
  })
}

onMounted(async () => {
  await nextTick(() => {
    resizeFun()
    window.addEventListener('resize', resizeFun)
    setTimeout(() => {
      resizeFun()
    }, 1000)
  })
})
</script>
