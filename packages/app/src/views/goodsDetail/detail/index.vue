<template>
  <!-- 个人中心----我的主页 -->
  <div class="bg-gradient-to-br from-gray-50 to-gray-100">
    <div class="mx-auto px-4">
      <!-- 页面标题 -->
      <div
        class="text-center bg-white rounded-lg shadow-12 border border-gray-100 p-5 mb-5"
        style="
          background: linear-gradient(-45deg, var(--app-green) 10%, #fff 90%);
        "
      >
        <h1 class="text-3xl font-bold text-gray-800 mb-2">我的主页</h1>
        <p class="text-gray-600">欢迎来到个人主页，开启高效便捷的服务体验</p>
      </div>
      <!-- 用户信息卡片 -->
      <div
        class="bg-white rounded-lg shadow-12 border border-gray-100 p-5 mb-5"
      >
        <div class="flex items-center justify-between">
          <div class="gap-8 flex w-full">
            <!-- 用户名、手机号区域 -->
            <div class="flex flex-col space-y-4 flex-1">
              <div class="flex items-center text-base">
                <span class="whitespace-nowrap font-medium text-gray-700"
                  >用户名：</span
                >
                <!-- 宽度固定，避免切换时影响右侧 -->
                <div class="flex items-center">
                  <template v-if="!upUserName">
                    <span class="mr-2 text-gray-900 truncate flex-1">{{
                      userInfo?.userName
                    }}</span>
                    <el-icon
                      class="ml-1 cursor-pointer hover:text-blue-500 transition-colors"
                      @click="upUserInfo"
                    >
                      <Edit />
                    </el-icon>
                  </template>
                  <template v-else>
                    <el-input
                      v-model="userInfo.userName"
                      class="w-[160px] mr-2"
                      size="small"
                      autofocus
                      placeholder="请输入用户名"
                    />
                    <el-button size="small" @click="saveUser">确定</el-button>
                    <el-button size="small" @click="cancelSaveUser"
                      >取消</el-button
                    >
                  </template>
                </div>
              </div>

              <!-- 手机号 -->
              <div class="text-base">
                <span class="font-medium text-gray-700">手机号：</span>
                <span class="text-gray-900">{{ userInfo?.userPhone }}</span>
              </div>
            </div>

            <!-- 账户余额、积分区域 -->
            <div class="flex flex-col space-y-4 flex-shrink-0 w-[320px]">
              <div class="flex items-center text-base">
                <span class="font-medium text-gray-700">账户余额（元）：</span>
                <!-- 有会员余额则悬浮提示会员余额 -->
                <el-tooltip
                  class="box-item"
                  effect="dark"
                  :disabled="!userInfo?.userMemberVOList?.[0]?.memberLeftAmount"
                  :content="
                    '会员余额：￥' +
                    (
                      (userInfo?.userMemberVOList?.[0]?.memberLeftAmount || 0) /
                      100
                    ).toFixed(2)
                  "
                  placement="top"
                >
                  <span class="text-[var(--app-green)] ml-1">
                    ￥{{ ((userInfo?.userAmount || 0) / 100).toFixed(2) }}
                  </span>
                </el-tooltip>

                <!-- 没有会员余额则正常显示账户余额 -->
                <!-- <span v-else class="text-[var(--app-green)] ml-1">
                  ￥{{ ((userInfo?.userAmount || 0) / 100).toFixed(2) }}
                </span> -->
                <el-button @click="upPassword" size="small" class="ml-2"
                  >支付密码</el-button
                >
              </div>
              <div class="text-base">
                <span class="font-medium text-gray-700">积分：</span>
                <span class="text-[var(--app-green)]">{{
                  userInfo?.userIntegral
                }}</span>
              </div>
            </div>

            <!-- <div class="text-gray-600 mb-4">
    默认收货地址：{{
      defaultAdress?.recvAddress + defaultAdress?.recvArea || '无'
    }}
  </div>

  <div class="flex space-x-4">
    <el-button
      class="!rounded-button whitespace-nowrap bg-orange-50 text-orange-500 border-orange-100 hover:bg-orange-100"
      @click="upUserInfo"
    >
      修改用户信息
    </el-button>
    <el-button
      class="!rounded-button whitespace-nowrap bg-green-50 text-green-500 border-green-100 hover:bg-green-100"
      @click="pushAdress"
    >
      管理收货地址
    </el-button>
  </div> -->
          </div>

          <!-- 头像上传 -->
          <div class="flex flex-col items-center justify-center mr-8">
            <el-upload
              :action="uploadFileUrl"
              :show-file-list="false"
              :on-success="handleAvatarSuccess"
              :before-upload="beforeAvatarUpload"
              name="multipartFiles"
              :on-error="onError"
            >
              <el-avatar :size="80" class="relative">
                <img
                  v-if="userInfo?.userAvatar"
                  :src="userInfo?.userAvatar"
                  alt="用户头像"
                />
                <img v-else src="@/assets/images/tx.png" alt="用户头像" />
                <div
                  class="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity cursor-pointer"
                >
                  <span class="text-white text-sm">修改头像</span>
                </div>
              </el-avatar>
            </el-upload>
            <!-- <div
              class="absolute bottom-0 right-0 w-6 h-6 bg-white rounded-full flex items-center justify-center cursor-pointer shadow-12"
            >
              <el-icon><Edit /></el-icon>
            </div> -->
          </div>
        </div>
      </div>

      <!-- 订单状态统计 -->
      <div
        class="bg-white rounded-lg shadow-12 border border-gray-100 p-5 py-10 mb-5"
      >
        <div class="grid grid-cols-5 gap-4">
          <div
            class="text-center cursor-pointer"
            v-for="(item, index) in orderStatusItems"
            :key="index"
            @click="goOrder(index)"
          >
            <div class="text-2xl font-medium text-[var(--app-green)]">
              {{ userInfo?.[item.key] }}
            </div>
            <div class="text-gray-500 mt-2">{{ item.label }}</div>
          </div>
        </div>
      </div>
      <!-- 最近订单 -->
      <div
        class="bg-white rounded-lg shadow-12 border border-gray-100 p-5 pb-10 mb-5 min-h-[30vh]"
      >
        <div class="flex items-center justify-between mb-4">
          <div class="text-xl font-semibold text-gray-800">最近订单</div>
          <el-button
            class="!rounded-button whitespace-nowrap bg-orange-50 text-orange-500 border-orange-100 hover:bg-orange-100"
            @click="pushOrderList"
          >
            查看全部
            <!-- <el-icon class="ml-1"><ArrowRight /></el-icon> -->
          </el-button>
        </div>
        <el-table :data="tableData" style="width: 100%" border>
          <el-table-column
            prop="systemOrderNo"
            label="订单编号"
            align="center"
          />
          <el-table-column prop="createTime" label="下单时间" align="center"
            ><template #default="{ row }">
              {{ formatDateTime(row.createTime) }}
            </template></el-table-column
          >
          <el-table-column
            prop="orderActualPayAmount"
            label="订单金额"
            align="center"
            ><template #default="{ row }">
              {{ (row.orderAdvancePayAmount / 100).toFixed(2) }} 元
            </template>
          </el-table-column>
          <el-table-column prop="status" label="订单状态" align="center">
            <template #default="scope">
              <el-tag :type="geystatus(scope.row.systemOrderStatus)">
                {{ orderStatus[scope.row.systemOrderStatus] }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" align="center">
            <template #default="scope">
              <span
                class="text-blue-500 cursor-pointer"
                @click="checkLogistics(scope.row)"
              >
                查看详情
              </span>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </div>

    <!-- 订单状态卡片 -->
    <!-- <div class="bg-white rounded-md shadow-lg p-6">
      <div class="grid grid-cols-5 gap-6">
        <div
          v-for="(item, index) in orderStatusItems"
          :key="index"
          @click="goOrder(index)"
          class="flex flex-col items-center p-4 rounded-md hover:bg-gray-100 cursor-pointer transition-colors"
        >
          <span class="text-gray-600 text-lg">{{ item.label }}</span>
          <span class="text-4xl font-light text-appGreen mt-2">
            {{ userInfo?.[item.key] }}
          </span>
        </div>
      </div>
    </div> -->

    <!-- 修改用户信息弹窗 -->
    <Password
      v-if="passwordFlag"
      :open="passwordFlag"
      :remember="rememberFlag"
      @close="passwordFlag = false"
      @save="
        () => {
          getUser()
          passwordFlag = false
        }
      "
    />
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import AppAPI from '@/api/__generated__/App'
import { ElMessage, ElMessageBox } from 'element-plus'
import user from '@/store/modules/userInfo'
import to from 'await-to-js'
import Password from '@/components/password'
const router = useRouter()
const uploadFileUrl = ref(
  import.meta.env.VITE_APP_BASE_API + 'app/sellingWare/upload'
)
const upUserName = ref(false)
const userName = ref(null)
const upImgUrl = ref('')
const userNameInfo = ref()
const userInfo = ref({})
const defaultAdress = ref()
const tableData = ref([])
const upuserName2 = ref('')
const title = ref('')
const rememberFlag = ref(false)
const passwordFlag = ref(false)

// 订单状态项
const orderStatusItems = [
  { label: '当天订单数', key: 'orderTodayCount' },
  { label: '待付款', key: 'toBePaidCount' },
  { label: '已付款', key: 'toBeProducedCount' },
  { label: '生产中', key: 'inProductionCount' },
  { label: '待收货', key: 'shippedCount' }
]
const orderStatus = {
  1: '待付款',
  2: '已付款',
  3: '生产中',
  4: '已发货',
  5: '已收货',
  6: '已取消',
  7: '售后处理中',
  8: '已完成'
}

// 跳转到订单页面
const goOrder = (val) => {
  router.push({
    path: 'myOrder',
    query: {
      status: val
    }
  })
}

// 获取用户信息
const getUser = async () => {
  const [err, res] = await to(AppAPI.getMarketUser())
  if (!err) {
    user().getUserInfo(res.data)
    userInfo.value = user().userInfo
  }
}

// 获取默认地址
const getDefaultAdress = async () => {
  const [err, res] = await to(AppAPI.getUserAddress(queryForm))
  if (!err) {
    defaultAdress.value = res.data.find((i) => i.isDefault == 0)
  }
}

// 打开修改用户信息弹窗
const upUserInfo = async () => {
  upUserName.value = true
  upuserName2.value = userInfo.value.userName
}

// 保存用户信息
const saveUser = async () => {
  if (!userInfo.value.userName || userInfo.value.userName.trim() == '') {
    ElMessage.error('用户名不能为空')
    return
  }
  const [err, res] = await to(AppAPI.updateMarketUser(userInfo.value))
  if (!err) {
    ElMessage.success('修改用户信息成功')
    upUserName.value = false
  }
  upUserName.value = false
}
// 取消编辑用户
const cancelSaveUser = async () => {
  upUserName.value = false
  userInfo.value.userName = upuserName2.value
}
const upPassword = () => {
  if (userInfo.value.password) {
    ElMessageBox.confirm('您是否记得支付密码', '支付密码', {
      confirmButtonText: '记得',
      cancelButtonText: '不记得',
      type: 'warning',
      distinguishCancelAndClose: true
    })
      .then(() => {
        rememberFlag.value = true
        passwordFlag.value = true
      })
      .catch((action) => {
        if (action === 'cancel') {
          rememberFlag.value = false
          passwordFlag.value = true
        }
      })
  } else {
    ElMessageBox.confirm('您还未设置支付密码，是否前往设置', '支付密码', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
      .then(() => {
        passwordFlag.value = true
      })
      .catch(() => {})
  }
}
// 初始化
const init = () => {
  getUser()
  getDefaultAdress()
  getOrderList()
}

// 图片上传前的验证
const beforeAvatarUpload = (rawFile) => {
  const allowedTypes = ['pdf', 'png', 'jpeg', 'gif', 'bmp', 'psd', 'jpg']
  const fileExtension = rawFile.name.split('.').pop()
  if (!allowedTypes.includes(fileExtension)) {
    ElMessage.error('请上传图片')
    return false
  }
  return true
}

// 图片上传成功处理
const handleAvatarSuccess = async (response) => {
  userInfo.value.userAvatar = response.urls
  const [err, res] = await to(AppAPI.updateMarketUser(userInfo.value))
  if (!err) {
    ElMessage({
      message: '修改用户名成功',
      type: 'success'
    })

    getUser()
  }
}

// 图片上传失败处理
const onError = () => {
  ElMessage.error('上传失败')
}

const pushAdress = () => {
  router.push({ path: '/user/adressList' })
}
const pushOrderList = () => {
  router.push({ path: '/user/myOrder' })
}
const queryForm = reactive({
  page: 1,
  type: '',
  pageSize: 10,
  category: [],
  conditions: '',
  userId: 1,
  isDefault: 0
})
const getOrderList = async () => {
  const [err, res] = await to(
    AppAPI.getOrderMainList({
      ...queryForm,
      pageSize: 5
    })
  )
  if (!err) {
    tableData.value = res.data.records
  }
}
function formatDateTime(dateTimeString) {
  const dateTime = new Date(dateTimeString)
  const year = dateTime.getFullYear()
  const month = String(dateTime.getMonth() + 1).padStart(2, '0') // Month is 0-based
  const day = String(dateTime.getDate()).padStart(2, '0')
  const hours = String(dateTime.getHours()).padStart(2, '0')
  const minutes = String(dateTime.getMinutes()).padStart(2, '0')
  const seconds = String(dateTime.getSeconds()).padStart(2, '0')

  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`
}
const checkLogistics = (val) => {
  router.push({
    path: 'detail',
    query: {
      code: val.systemOrderNo
    }
  })
}
const geystatus = (num) => {
  let str = 'info'
  if (num == 2) {
    str = 'success'
  }
  if (num == 3 || num == 4 || num == 5 || num == 1) {
    str = 'warning'
  }
  if (num == 6) {
    str = 'danger'
  }
  return str
}

init()
</script>

<style scoped lang="scss">
/* 自定义样式 */
.bg-lightGreen {
  background-color: #f0fdf4;
}
</style>
