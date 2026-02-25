<template>
  <quote quote-type="2" class="quote2-wrapper" />
</template>

<script setup>
import { ElMessage } from 'element-plus'
import quote from '../quotate/index.vue'

const route = useRoute()
const router = useRouter()

if (
  route.name !== 'Shuzibiao' ||
  route.query.code !== 'SW-SZTZ' ||
  !route.query.shop
) {
  router.push({ name: 'Shuzibiao', query: { code: 'SW-SZTZ', shop: 'fc' } })
}
</script>
<style lang="scss">
.quote2-wrapper {
  .material-wrapper {
    display: none;
  }
  .propertyInputWrapper {
    display: none;
  }
  .tools-bar {
    display: none;
  }
}
</style>
