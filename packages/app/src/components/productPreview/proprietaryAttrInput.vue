<template>
  <div class="text-center text-xs">
    <span
      v-for="(attr, index) in safeParse(
        props.product.model.proprietaryAttrList
      )"
      :key="attr.attrCode"
      :class="{
        'text-red-500': index < currentInput
      }"
      ><span v-if="index !== 0"> * </span>
      <span
        :class="{
          'text-xl font-bold': index === currentInput - 1
        }"
      >
        {{ attr.attrName }}
      </span>
    </span>
  </div>
  <el-input
    v-model="input"
    @input="handleInputChange"
    @keydown.enter="handleConfirm"
    :disabled="disabled"
  ></el-input>
</template>
<script setup name="ProprietaryAttrInput">
import { safeParse, EMITTER_EVENTS } from './utils'
import { emitter as eventBus } from './context'

const props = defineProps({
  product: {
    type: Object,
    default: () => ({})
  },
  disabled: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['inputChange'])

const input = ref('')

const currentInput = computed(() => {
  const inputs = input.value.split('*')
  return inputs.length
})

function handleInputChange() {
  emit('inputChange', input.value)
}

function handleConfirm() {
  eventBus.emit(EMITTER_EVENTS.PROPRIETARY_ATTR_INPUT_CONFIRM, input.value)
  input.value = ''
  handleInputChange()
}
</script>
<style></style>
