<template>
  <view class="p-6">
    <uni-forms
      ref="formRef"
      label-position="top"
      :model-value="formData"
      :rules="rules"
      class="mx-auto w-[80vw]">
      <view class="mb-6 flex space-x-2">
        <view
          :class="['tab-button', type === 'company' ? 'active' : '']"
          @click="type = 'company'">
          企业
        </view>
        <view
          :class="['tab-button', type === 'person' ? 'active' : '']"
          @click="type = 'person'">
          个人
        </view>
      </view>
      <uni-forms-item
        v-if="type === 'person'"
        label="个人姓名"
        name="sysExpoName"
        required>
        <uni-easyinput
          v-model="formData.sysExpoName"
          focus
          placeholder="请输入名称" />
      </uni-forms-item>
      <uni-forms-item
        v-else
        label="企业名称"
        name="sysExpoCompanyName"
        required>
        <uni-easyinput
          v-model="formData.sysExpoCompanyName"
          focus
          placeholder="请输入名称" />
      </uni-forms-item>
      <uni-forms-item label="手机号" name="sysExpoPhone" required>
        <view class="flex items-center space-x-2">
          <uni-easyinput
            v-model="formData.sysExpoPhone"
            class="w-[65%]"
            disabled
            placeholder="请输入手机号" />
          <view class="!h-[35px] w-[30%] ml-[5%]">
            <button
              class="u-reset-button flex h-[37px] w-full items-center justify-center border border-solid border-gray-200"
              open-type="getPhoneNumber"
              @getphonenumber="getPhoneNumber">
              获取手机号
            </button>
          </view>
        </view>
      </uni-forms-item>
    </uni-forms>

    <button
      class="rounded-full border border-solid border-blue-200 bg-blue-400 text-white font-bold"
      @click="getPass">
      获取通行证
    </button>
  </view>
</template>

<script setup>
import to from 'await-to-js'

const showSex = ref(false)
const formRef = ref()
const rules = reactive({
  sysExpoIndustry: {
    rules: [{ required: true, errorMessage: '请选择行业' }]
  },
  sysExpoPhone: {
    rules: [{ required: true, errorMessage: '请输入手机号' }]
  }
})
const formData = reactive({
  sysExpoName: '',
  sysExpoCompanyName: '',
  sysExpoSex: '先生',
  sysExpoIndustry: '',
  sysExpoPhone: '',
  remark: ''
})

const type = ref('company')

function getPhoneNumber(e) {
  uni.request({
    url: 'https://admin.qiyinbz.com/erp-api/expo/getUserPhoneNumber',
    method: 'POST',
    data: {
      code: e.detail.code
    },
    success: (res) => {
      formData.sysExpoPhone = res.data.data.phone_info.phoneNumber
      uni.setStorageSync('token', res.token)
    }
  })
}

async function getPass() {
  const [err, res] = await to(formRef.value.validate())
  if (err) return
  uni.showLoading()
  if (type.value === 'company') {
    formData.sysExpoName = ''
  } else {
    formData.sysExpoCompanyName = ''
  }
  uni.request({
    url: 'https://admin.qiyinbz.com/erp-api/expo/saveErpExpoUser',
    method: 'POST',
    data: {
      ...formData
    },
    success: (res) => {
      uni.navigateTo({
        url: `/pages/success/index`
      })
    },
    complete() {
      uni.hideLoading()
    }
  })
}
</script>

<style lang="scss">
.tab-button {
  @apply w-6/12 rounded border border-solid border-gray-200 py-4 text-center transition-all;
}
.active {
  @apply border-blue-500 bg-blue-400 text-white;
}
</style>
