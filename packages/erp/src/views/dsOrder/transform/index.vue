<template>
  <div id="ludan" v-if="isLudanInstalled">
    <LudanComponent />
  </div>
</template>

<script setup lang="jsx" name="ErpTansformOrder">
import {
  defineAsyncComponent,
  getCurrentInstance,
  onMounted,
  resolveComponent
} from 'vue'

const isLudanInstalled = ref(false)
const instance = getCurrentInstance()
onMounted(async () => {
  await waitLudanInstalled()
  isLudanInstalled.value = true
})
// const ready = computed(() => {
//   const Ludan = resolveComponent('LudanComponent')
//   console.log(Ludan, typeof Ludan)
//   return !!window.ludan
// })

function waitLudanInstalled() {
  return new Promise((resolve) => {
    let timer = setInterval(() => {
      if (window.ludan && instance.appContext.components.LudanComponent) {
        clearInterval(timer)
        timer = null
        resolve()
      }
    }, 50)
  })
}
// const LudanComponent = defineAsyncComponent(() => {
//   return new Promise(async (resolve) => {

//     await waitLudanInstalled(() => {
//       console.log(123)
//       const Ludan = resolveComponent('LudanComponent')
//       console.log(Ludan, 222)
//       resolve(Ludan)
//     })

//   })
// })
// import LudanComponent from '@qiyinlib/ludan'
// const Ludan = resolveComponent('LudanComponent')
// console.log(Ludan, 444)
</script>
<style scoped></style>
