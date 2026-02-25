<template>
  <qyDialog
    width="600px"
    @cancel="
      () => {
        hotkeySetting = false
        hotkeyClearSetting = false
        fillQuoteOrderHotkeySetting = false
        emit('cancel')
      }
    "
    @confirm="
      () => {
        emit('set', currentHotkeyClear)
      }
    "
    title="修改热键"
  >
    <div>
      <div>
        <div
          v-if="
            !hotkeySetting &&
            !hotkeyClearSetting &&
            !fillQuoteOrderHotkeySetting
          "
          class="text-center"
        >
          <span
            @click="hotkeySetting = true"
            class="p-2 border border-solid border-blue-100 text-blue-400 rounded cursor-pointer"
            >点击修改重置热键</span
          >
          <span
            @click="hotkeyClearSetting = true"
            class="p-2 border border-solid border-blue-100 text-blue-400 rounded cursor-pointer ml-2"
            >点击修改清空热键</span
          >
          <span
            @click="fillQuoteOrderHotkeySetting = true"
            class="p-2 border border-solid border-blue-100 text-blue-400 rounded cursor-pointer ml-2"
            >点击修改回填单号热键</span
          >
        </div>
        <div v-else class="text-center">
          请按下任意键
          <el-button
            size="small"
            class="ml-1"
            @click="
              () => {
                if (hotkeySetting) {
                  setCache('hotkey_reset', [currentHotkey])
                } else if (hotkeyClearSetting) {
                  setCacheClear('hotkey_clear', [currentHotkeyClear])
                } else if (fillQuoteOrderHotkeySetting) {
                  setCacheFillQuoteOrder('hotkey_fillQuoteOrder', [
                    currentHotkeyFillQuoteOrder
                  ])
                }
                ElMessage.success('设置热键成功')
                hotkeySetting = false
                hotkeyClearSetting = false
                fillQuoteOrderHotkeySetting = false
              }
            "
            >确认</el-button
          >
        </div>
      </div>

      <div class="text-center mt-5" v-if="hotkeySetting">
        <span class="p-2 rounded text-blue-500 bg-blue-50">
          {{ currentHotkey }}
        </span>
      </div>
      <div class="text-center mt-5" v-if="hotkeyClearSetting">
        <span class="p-2 rounded text-blue-500 bg-blue-50">
          {{ currentHotkeyClear }}
        </span>
      </div>
      <div class="text-center mt-5" v-if="fillQuoteOrderHotkeySetting">
        <span class="p-2 rounded text-blue-500 bg-blue-50">
          {{ currentHotkeyFillQuoteOrder }}
        </span>
      </div>
    </div>
  </qyDialog>
</template>
<script setup lang="jsx">
import { useCreateInstance, useUserCache } from '@qiyin/hooks'
import { useMagicKeys } from '@vueuse/core'
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
const emit = defineEmits(['set', 'cancel'])

const props = defineProps({
  hotkey: {
    type: String,
    default: ''
  },
  hotkeyClear: {
    type: String,
    default: 'F4'
  },
  fillQuoteOrderHotkey: {
    type: String,
    default: 'F3'
  }
})

const currentHotkey = ref(props.hotkey)
const currentHotkeyClear = ref(props.hotkeyClear)
const currentHotkeyFillQuoteOrder = ref(props.fillQuoteOrderHotkey)
const hotkeySetting = ref(false)
const hotkeyClearSetting = ref(false)
const fillQuoteOrderHotkeySetting = ref(false)

const { current } = useMagicKeys({
  passive: false,
  onEventFired(e) {
    if (hotkeySetting.value) {
      e.preventDefault()
      e.stopPropagation()
      currentHotkey.value = [...current.values()][0] ?? currentHotkey.value
    }
    if (hotkeyClearSetting.value) {
      e.preventDefault()
      e.stopPropagation()
      currentHotkeyClear.value =
        [...current.values()][0] ?? currentHotkeyClear.value
    }
    if (fillQuoteOrderHotkeySetting.value) {
      e.preventDefault()
      e.stopPropagation()
      currentHotkeyFillQuoteOrder.value =
        [...current.values()][0] ?? currentHotkeyFillQuoteOrder.value
    }
  }
})
const { setCache } = useUserCache('hotkey_reset', {
  manual: true,
  onLoad(data) {
    currentHotkey.value = data[0] ?? 'F1'
  }
})

const { setCache: setCacheClear } = useUserCache('hotkey_clear', {
  manual: true,
  onLoad(data) {
    currentHotkeyClear.value = data[0] ?? 'F4'
  }
})

const { setCache: setCacheFillQuoteOrder } = useUserCache(
  'hotkey_fillQuoteOrder',
  {
    manual: true,
    onLoad(data) {
      currentHotkeyFillQuoteOrder.value = data[0] ?? 'F3'
    }
  }
)
</script>
