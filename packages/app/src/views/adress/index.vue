<template>
  <!-- 个人中心----收货地址 -->
  <div class="bg-gradient-to-br from-gray-50 to-gray-100">
    <div class="mx-auto px-4">
      <!-- 页面标题 -->
      <div
        class="text-center bg-white rounded-lg shadow-12 border border-gray-100 p-5 mb-5"
        style="
          background: linear-gradient(-45deg, var(--app-green) 10%, #fff 90%);
        "
      >
        <h1 class="text-3xl font-bold text-gray-800 mb-2">收货地址</h1>
        <p class="text-gray-600">请完善您的收货地址，确保商品顺利送达</p>
      </div>

      <!-- 收货地址编辑 -->
      <div
        class="bg-white rounded-xl p-6 mb-8 border shadow-12 border-gray-200 min-h-[50vh]"
      >
        <div class="text-xl font-semibold text-gray-800 mb-6">收货地址管理</div>

        <div class="flex flex-wrap gap-5">
          <!-- 地址卡片 -->
          <div
            v-for="item in tableData"
            :key="item.id"
            class="group relative w-[285px] h-[180px] bg-white border border-gray-300 border-solid rounded-lg p-5 shadow-sm hover:shadow-lg transition-all duration-200 hover:border-appGreen flex justify-center items-center"
          >
            <div class="space-y-3 text-[15px] leading-[15px] w-full">
              <div class="flex">
                <span class="w-20 text-gray-500 flex-shrink-0 text-right"
                  >收件人：</span
                >
                <span class="ml-1 font-medium text-gray-800">{{
                  item.recvName
                }}</span>
              </div>

              <div class="flex">
                <span class="w-20 text-gray-500 flex-shrink-0 text-right"
                  >手机号：</span
                >
                <span class="ml-1 text-gray-700">{{ item.recvPhone }}</span>
              </div>

              <div class="flex">
                <span class="w-20 text-gray-500 flex-shrink-0 text-right"
                  >地区：</span
                >
                <span class="ml-1 text-gray-700">{{
                  removeComma(item.recvAddress)
                }}</span>
              </div>

              <div class="flex">
                <span class="w-20 text-gray-500 flex-shrink-0 text-right"
                  >详细地址：</span
                >
                <span class="ml-1 text-gray-700">{{ item.recvArea }}</span>
              </div>
            </div>

            <!-- 操作按钮 -->
            <div
              class="absolute bottom-3 right-3 flex gap-3 opacity-0 group-hover:opacity-100 transition-opacity duration-200"
            >
              <span
                class="text-[var(--app-green)] text-sm cursor-pointer hover:underline"
                @click.stop="openDialog(item)"
                >修改</span
              >
              <span
                class="text-[var(--app-green)] text-sm cursor-pointer hover:underline"
                @click.stop="del(item)"
                >删除</span
              >
            </div>
          </div>

          <!-- 新增地址按钮 -->
          <div
            class="group w-[285px] h-[180px] flex flex-col items-center justify-center bg-white border border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-appGreen transition-all duration-200"
            @click="add"
          >
            <div
              class="text-[36px] text-gray-400 mb-2 group-hover:text-appGreen transition-colors duration-200"
            >
              <el-icon><CirclePlusFilled /></el-icon>
            </div>
            <div
              class="text-gray-500 text-base group-hover:text-appGreen transition-colors duration-200"
            >
              新增地址
            </div>
          </div>
        </div>
      </div>
    </div>
    <Append
      v-if="flag"
      :open="flag"
      @close="flag = false"
      :row="row"
      @save="save"
      :title="title"
      width="500px"
    ></Append>
  </div>
</template>
<script setup>
import { reactive } from 'vue'
import Append from '@/components/Adress'
import AppAPI from '@/api/__generated__/App'
import { ElMessage, ElMessageBox } from 'element-plus'
import to from 'await-to-js'
const flag = ref(false)
const row = ref()
const tableData = ref([])
const selection = ref([])
const title = ref('')
const form = reactive({
  recvName: '',
  recvPhone: '',
  recvArea: ''
})

const openDialog = (val) => {
  flag.value = true
  row.value = val
  title.value = '修改收货地址'
}
const add = () => {
  flag.value = true
  row.value = null
  title.value = '新增收货地址'
}
const getAdressList = async () => {
  const [err, res] = await to(AppAPI.getUserAddress(form))
  if (!err) {
    tableData.value = res.data
  }
}
const save = async (body) => {
  flag.value = false
  if (row.value) {
    const [err, res] = await to(AppAPI.updateUserAddress(body))
    if (!err) {
      ElMessage.success('修改收货地址成功')
      getAdressList()
    }
  } else {
    const [err, res] = await to(AppAPI.addUserAddress(body))
    if (!err) {
      ElMessage.success('新增收货地址成功')
      getAdressList()
    }
  }
}
const upAdress = async (val, flag) => {
  val.isDefault = flag ? 0 : -1
  const [err, res] = await to(AppAPI.updateUserAddress(val))
  if (!err) {
    ElMessage({
      message: '修改默认地址成功',
      type: 'success'
    })
    getAdressList()
  }
}
const removeComma = (val) => {
  return val.replace(/,/g, '')
}
const handleSelectionChange = (val) => {
  selection.value = val
}
const del = async (val) => {
  ElMessageBox({
    title: '删除收货地址',
    message: '确认要删除这个收货地址吗？',
    type: 'warning',
    showCancelButton: true,
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    beforeClose: async (action, instance, done) => {
      if (action === 'confirm') {
        instance.confirmButtonLoading = true
        instance.confirmButtonText = '删除中...'
        // eslint-disable-next-line prefer-const

        const [err, res] = await to(AppAPI.delUserAddress([val.recvId]))
        if (!err) {
          instance.confirmButtonLoading = false
          ElMessage.success('删除成功')
          getAdressList()
          done()
        } else {
          ElMessage.error(res.msg)
        }
      } else {
        done()
      }
    }
  })
}
const delList = async () => {
  ElMessageBox({
    title: '批量删除收货地址',
    message: '确认要批量删除收货地址吗？',
    type: 'warning',
    showCancelButton: true,
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    beforeClose: async (action, instance, done) => {
      if (action === 'confirm') {
        instance.confirmButtonLoading = true
        instance.confirmButtonText = '删除中...'
        // eslint-disable-next-line prefer-const
        let arr = selection.value.map((i) => i.recvId)
        const [err, res] = await to(AppAPI.delUserAddress(arr))
        if (!err) {
          instance.confirmButtonLoading = false
          ElMessage.success('删除成功')
          getAdressList()
          done()
        } else {
          ElMessage.error(res.msg)
        }
      } else {
        done()
      }
    }
  })
}
const tableStyle = (row) => {
  if (row.columnIndex == 0) {
    return {
      background: '#278a74!important',
      borderRight: '1px solid #63aa9a',
      color: '#fff'
    }
  } else if (row.columnIndex == 5) {
    return {
      background: '#278a74!important',
      borderLeft: '1px solid #14473c',
      borderRight: '1px solid #63aa9a',
      color: '#fff'
    }
  } else {
    return {
      background: '#278a74!important',
      borderLeft: '1px solid #14473c',
      borderRight: '1px solid #63aa9a',
      color: '#fff'
    }
  }
}
getAdressList()
</script>

<style scoped lang="scss">
.table {
  background: #278a74;
  border-left: 1px solid #14473c;
  border-right: 1px solid #63aa9a;
}
.el-input {
  width: 200px;
}
.item {
  &:hover {
    .button {
      opacity: 1;
    }
  }
}
</style>
