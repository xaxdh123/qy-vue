<template>
  <input-wrapper
    v-slot="{ focus, blur }"
    :title="props.label"
    :show="value !== ''"
  >
    <el-input
      v-model="value"
      :placeholder="props.label"
      :disabled="props.disabled"
      v-bind="$attrs"
      @focus="focus"
      @blur="blur"
      @input="handleChange"
    >
      <template
        v-if="props.suffix"
        #suffix
      >
        <div>
          {{ props.suffix }}
        </div>
      </template>
    </el-input>
  </input-wrapper>
</template>

<script setup>
import inputWrapper from './input-wrapper'
const props = defineProps({
  label: {
    type: String,
    default: ''
  },
  suffix: {
    type: String,
    default: ''
  },
  value: {
    type: [String, Number],
    default: ''
  },
  disabled: {
    type: Boolean,
    default: false
  }
})

const value = ref(props.value)

const emit = defineEmits(['change'])

function handleChange (val) {
  emit('change', val)
}

</script>
