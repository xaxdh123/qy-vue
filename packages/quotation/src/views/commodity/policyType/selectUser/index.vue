<template>
  <el-dialog
    v-model="props.open"
    title="绑定用户"
    @close="close"
    width="1500px"
    align-center
    append-to-body
    draggable
    z-index="2000"
  >
    <el-tabs v-model="activeName" :stretch="true" v-loading="loading">
      <el-tab-pane label="绑定用户" name="product">
        <span class="text-orange-600 text-[12px] ml-5">
          ** 提示: 当前列表数据为未绑定用户 **
        </span>
        <Product
          ref="selectWidgetRef"
          @add="handleAddWidget"
          :queryFun="RoleStrategyAPI.getUnRelUserList"
          :code="props.code"
          @close="close"
        />
      </el-tab-pane>

      <el-tab-pane label="解绑用户" name="assembly">
        <span class="text-orange-600 text-[12px] ml-5">
          ** 提示: 当前列表数据为已绑定用户 **
        </span>
        <Assembly
          ref="addWidgetRef"
          @add="handleAddWidget"
          :queryFun="RoleStrategyAPI.getRelUserList"
          :code="props.code"
          @close="close"
        />
      </el-tab-pane>
    </el-tabs>
  </el-dialog>
</template>
<script setup>
import Product from './selectUser.vue'
import Assembly from './delUser.vue'
import { ref, defineProps, defineEmits } from 'vue'
import RoleStrategyAPI from '@/api/__generated__/RoleStrategy.ts'
import { ElMessage, ElMessageBox } from 'element-plus'
const props = defineProps({
  open: {
    type: Boolean,
    default: false
  },
  code: {
    type: String,
    default: null
  }
})

const emit = defineEmits(['close', 'save'])
const activeName = ref('product')
const loading = ref(false)
const handleAddWidget = async (val, type) => {
  console.log(type)
  loading.value = true
  if (val.length === 0) {
    emit('close')
    return
  }
  try {
    if (type) {
      const body = {
        roleStrategyCode: props.code,
        userIds: val.map((i) => i.userId)
      }
      const res = await RoleStrategyAPI.userRel(body)
      if (res.code === 200) {
        ElMessage.success('绑定用户成功')
        emit('close')
      }
    } else {
      const body = {
        roleStrategyCode: props.code,
        userIds: val.map((i) => i.userId)
      }
      const res = await RoleStrategyAPI.userUnbind(body)
      if (res.code === 200) {
        ElMessage.success('用户取消绑定成功')
        emit('close')
      }
    }
    loading.value = false
  } catch (e) {
    console.log(e)
    loading.value = false
  }
}
const close = () => {
  emit('close')
}
</script>
<style scoped>
.el-tab-pane {
  width: 100%;
}
</style>
