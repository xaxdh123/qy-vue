<template>
  <view class="p-6">
    <uni-forms
      ref="formRef"
      label-position="top"
      :model-value="formData"
      :rules="rules"
      class="mx-auto w-[80vw]">
      <uni-forms-item label="姓名" name="sysExpoName" required>
        <uni-easyinput
          class="w-[60%]"
          focus
          v-model="formData.sysExpoName"
          placeholder="请输入姓名" />
      </uni-forms-item>
      <uni-forms-item label="性别" name="sysExpoSex" required>
        <uni-data-checkbox v-model="formData.sysExpoSex" :localdata="actions" />
      </uni-forms-item>
      <uni-forms-item label="企业名称" name="sysExpoCompanyName" required>
        <uni-easyinput
          v-model="formData.sysExpoCompanyName"
          placeholder="请输入企业名称" />
      </uni-forms-item>
      <uni-forms-item label="行业选择" name="sysExpoIndustry" required>
        <uni-data-picker
          v-model="selectIndustry"
          :localdata="industry"
          @change="change"
          popup-title="请选择行业"
          placeholder="请选择行业"></uni-data-picker>
      </uni-forms-item>
      <uni-forms-item label="采购设备" name="remark" required>
        <uni-easyinput v-model="formData.remark" placeholder="请输入设备名字" />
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
  sysExpoName: {
    rules: [{ required: true, errorMessage: '请输入姓名' }]
  },
  sysExpoSex: {
    rules: [{ required: true, errorMessage: '请选择性别' }]
  },
  sysExpoCompanyName: {
    rules: [{ required: true, errorMessage: '请输入企业名称' }]
  },
  sysExpoIndustry: {
    rules: [{ required: true, errorMessage: '请选择行业' }]
  },
  sysExpoPhone: {
    rules: [{ required: true, errorMessage: '请输入手机号' }]
  },
  remark: {
    rules: [{ required: true, errorMessage: '请输入采购设备' }]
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
const selectIndustry = ref('')
const industry = [
  {
    text: '参展商',
    value: '参展商',
    children: [
      {
        text: '印前设备',
        value: '印前设备'
      },
      {
        text: '胶印设备',
        value: '胶印设备'
      },
      {
        text: '数码设备',
        value: '数码设备'
      },
      {
        text: '印后设备',
        value: '印后设备'
      },
      {
        text: '礼盒设备',
        value: '礼盒设备'
      },
      {
        text: '书刊设备',
        value: '书刊设备'
      },
      {
        text: '标签设备',
        value: '标签设备'
      },
      {
        text: '瓦楞设备',
        value: '瓦楞设备'
      },
      {
        text: '油墨耗材',
        value: '油墨耗材'
      },
      {
        text: '其他设备',
        value: '其他设备'
      }
    ]
  },
  {
    text: '个体',
    value: '个体',
    children: [
      {
        text: '数码设备',
        value: '数码设备'
      },
      {
        text: '印刷设备',
        value: '印刷设备'
      },
      {
        text: '印后设备',
        value: '印后设备'
      },
      {
        text: '装订设备（书刊、画册、笔记本等）',
        value: '装订设备（书刊、画册、笔记本等）'
      },
      {
        text: '礼盒设备',
        value: '礼盒设备'
      },
      {
        text: '其他设备',
        value: '其他设备'
      }
    ]
  },
  {
    text: '印刷厂',
    value: '印刷厂',
    children: [
      {
        text: '纸包装',
        value: '纸包装'
      },
      {
        text: '食品包装',
        value: '食品包装'
      },
      {
        text: '标签、贴纸',
        value: '标签、贴纸'
      },
      {
        text: '礼盒',
        value: '礼盒'
      },
      {
        text: '书刊',
        value: '书刊'
      },
      {
        text: '无纺布袋',
        value: '无纺布袋'
      },
      {
        text: '其他',
        value: '其他'
      }
    ]
  },
  {
    text: '贸易公司',
    value: '贸易公司',
    children: [
      {
        text: '成品',
        value: '成品'
      },
      {
        text: '设备',
        value: '设备'
      }
    ]
  }
]
const actions = [
  {
    value: '先生',
    text: '先生'
  },
  {
    value: '女士',
    text: '女士'
  }
]

function getPhoneNumber(e) {
  console.log('get phone number', e);
  uni.request({
    url: 'https://admin.qiyinbz.com/erp-api/expo/getUserPhoneNumber',
    method: 'POST',
    data: {
      code: e.detail.code
    },
    success: (res) => {
      console.log('got phone number', res);
      formData.sysExpoPhone = res.data.data.phone_info.phoneNumber
      uni.setStorageSync('token', res.token)
    },
    fail: (err) => {
      console.log('got phone error', err);
    }
  })
}

async function getPass() {
  const [err, res] = await to(formRef.value.validate())
  if (err) return
  uni.showLoading()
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

function change({ detail }) {
  formData.sysExpoIndustry = detail.value.map((i) => i.value).join('/')
}
</script>

<style></style>
