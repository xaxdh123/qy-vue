<template>
  <div>
    <append ref="appendRef" v-bind="attrs">
      <slot />
    </append>
  </div>
</template>

<script setup name="WidgetEdit">
import append from '../component/index'

const appendRef = ref(null)
const attrs = useAttrs()

defineExpose({
  getForm: () => appendRef.value.form,
  formValid: () => appendRef.value.formValid()
})
</script>