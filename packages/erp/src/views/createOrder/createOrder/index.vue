<template>
  <div>
    <query @get-detail="handleGetDetail" :form="props.form" @clearFrom="clearFrom" />
    <div class="p-4 rounded-lg bg-[#f4f7ff] shadow">
      <form-detail ref="form" :detail="data"  @getOrderNo="getNo" />
    </div>
  </div>
</template>

<script setup>
import query from './query'
import formDetail from './form'
import { useBottomBar } from '@/hooks'
import { ElButton } from 'element-plus'
const props = defineProps({
  form: {
    type: Object,
    default: () => ({})
  }
})

const data = ref({})
const form = ref(null)
const emit = defineEmits(['set-order', 'getNo'])

function handleGetDetail(detail) {
  data.value = detail
  emit('set-order', {
    order: form?.value?.modelForm,
    orderDetail: data.value
  })
}

async function validate() {
  const valid = await form?.value.validate()
  return valid
}
function getNo(e) {
  emit('getNo', e)
}
function clearFrom() {
  form.value.clearFrom()
}
watch(
  () => props.form,
  (newForm) => {
    if (newForm) {
      data.value = props.form.orderDetail
    }
  },
  { deep: true }
)

defineExpose({
  form,
  order: () => {
    return form?.value?.modelForm
  },
  setCompleteTime(date) {
    form.value.setCompleteTime(date)
  },
  orderDetail: () => {
    return data.value
  },
  validate
})

// const { destroyBottomBar } = useBottomBar(
//   (h) => {
//     return h('div', [
//       h(
//         ElButton,
//         {
//           type: 'primary',
//           plain: true,
//           onClick: () => {
//             handleNextStep(destroyBottomBar)
//           }
//         },
//         { default: () => '下一步' }
//       ),
//       h(
//         ElButton,
//         {
//           onClick() {}
//         },
//         { default: () => '保存' }
//       )
//     ])
//   },
//   { destroy: true }
// )
</script>
