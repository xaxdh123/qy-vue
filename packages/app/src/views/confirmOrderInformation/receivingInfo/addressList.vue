<template>
  <el-drawer
    v-model="props.open"
    direction="rtl"
    :size="600"
    append-to-body
    @close="emit('close')"
  >
    <template #header>
      <div class="text-[18px] text-black font-bold">选择常用地址</div>
    </template>
    <div class="min-h-[600px]">
      <div class="font-bold mb-4">固定收货地址</div>
      <div
        class="p-4 cursor-pointer hover:bg-[#f3f3f3] mb-4 rounded-2 bg-[#f8f8f8] custom-border"
      >
        <div class="flex items-center">
          <span class="mr-5">{{ user().userInfo?.userName }}</span
          ><span class="">{{ user().userInfo?.userPhone }}</span>
        </div>
        <div class="text-xs text-[#999] mt-1"></div>
      </div>
      <div class="flex items-center mb-5">
        <el-input
          @input="getAddressList"
          v-model="recvName"
          style="width: 100%"
          placeholder="关键词搜索，姓名"
        ></el-input>
      </div>
      <div class="mb-4 flex justify-between">
        <span class="font-bold">常用收货地址</span>
        <el-button
          size="small"
          :icon="Plus"
          @click="
            () => {
              addressFlag = true
            }
          "
          >新增收货地址</el-button
        >
      </div>
      <div class="max-h-[600px] overflow-y-scroll">
        <div
          class="flex items-center"
          v-for="item in addressList"
          @click="selectAddress = item"
        >
          <!---->
          <div
            class="bg-[#f8f8f8] custom-border p-4 cursor-pointer hover:bg-[#F3F3F3] rounded-2 mb-2 flex-grow group/item"
            :style="
              selectAddress?.recvId === item.recvId
                ? 'background:#f3f3f3;border:1px solid #333'
                : 'border:1px solid transparent'
            "
          >
            <div class="flex items-center justify-between">
              <div class="flex items-center">
                <span class="mr-5">{{ item.recvName }}</span
                ><span class="">{{ item.recvPhone }}</span>
              </div>
              <div class="group-hover/item:visible invisible">
                <el-button
                  :type="item.isDefault === 0 ? 'success' : ''"
                  size="small"
                  text
                  :disabled="item.isDefault === 0"
                  @click="setDefault(item)"
                >
                  {{
                    item.isDefault === 0 ? '默认地址' : '设为默认'
                  }}</el-button
                >
                <el-button text size="small" @click="upAddress(item)"
                  >编辑</el-button
                >
                <el-button text size="small" @click="delData(item)"
                  >删除</el-button
                >
              </div>
            </div>
            <div class="text-xs text-[#999] mt-1">
              {{ item.str + item.recvArea }}
            </div>
          </div>
        </div>
      </div>
    </div>
    <template #footer>
      <div class="flex justify-end">
        <el-button>取消</el-button>
        <el-button
          @click="selecData"
          type=""
          style="background: #333; border-color: #333; color: white"
          >确定</el-button
        >
      </div>
    </template>
    <Address
      v-if="addressFlag"
      :open="addressFlag"
      :data="editData"
      @close="addressFlag = false"
      @save="saveAdress"
    ></Address>
  </el-drawer>
</template>
<script setup>
import { reactive, ref, defineProps, defineEmits } from 'vue'
import AppAPI from '@/api/__generated__/App'
import user from '@/store/modules/userInfo'
import { ElMessage, ElMessageBox } from 'element-plus'
import Address from './address.vue'
import { Plus } from '@element-plus/icons-vue'
const props = defineProps({
  open: {
    type: Boolean,
    default: false
  },
  data: {
    type: Object,
    default: null
  }
})
const recvName = ref('')
const emit = defineEmits(['save', 'close'])
const addressList = ref([])
const selectAddress = ref()
const addressFlag = ref(false)
const editData = ref()
const init = async () => {
  getAddressList()
}
const getAddressList = async () => {
  const res = await AppAPI.getUserAddress({ recvName: recvName.value })
  res.data.forEach((item) => {
    let arr = item.recvAddress.split(',')
    item.str = ''
    arr.forEach((item2) => {
      item.str += item2
    })
  })
  addressList.value = res.data
}
const setDefault = async (val) => {
  ElMessageBox.confirm(`是否将【${val.recvName}】设为默认地址?`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消'
  })
    .then(async () => {
      val.isDefault = 0
      const res = await AppAPI.updateUserAddress(val)
      if (res.code === 200) {
        getAddressList()
        ElMessage.success('设置成功')
      }
    })
    .catch(() => {})
}
const delData = async (val) => {
  ElMessageBox.confirm(`是否将【${val.recvName}】删除?`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消'
  })
    .then(async () => {
      const res = await AppAPI.delUserAddress([val.recvId])
      if (res.code === 200) {
        getAddressList()
        ElMessage.success('删除成功')
      }
    })
    .catch(() => {})
}
const saveAdress = () => {
  addressFlag.value = false
  getAddressList()
}
const upAddress = (val) => {
  console.log('address', val)
  addressFlag.value = true
  editData.value = val
}
const selecData = () => {
  if (!selectAddress.value) return ElMessage.warning('请选择地址')
  emit('save', selectAddress.value)
}
init()
</script>
