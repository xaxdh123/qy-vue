<template>
  <view class="p-4 bg-white min-h-screen">
    <!-- 用户协议部分 -->
    <view class="mb-8">
      <view class="text-xl font-bold text-gray-800 mb-4">用户协议</view>
      <view class="text-sm leading-7 text-gray-600">
        <text>欢迎使用本应用！在您使用本应用之前，请仔细阅读以下用户协议：</text>
        <view class="mt-3">
          1. 本应用提供的所有服务均受本协议约束。
        </view>
        <view class="mt-3">
          2. 用户在使用本应用时，应遵守国家相关法律法规。
        </view>
        <view class="mt-3">
          3. 本应用有权根据业务需要调整服务内容，恕不另行通知。
        </view>
        <view class="mt-3">
          4. 用户不得利用本应用从事任何非法活动。
        </view>
        <view class="mt-3">
          5. 用户应妥善保管账号信息，对账号下所有行为负责。
        </view>
        <view class="mt-3">
          6. 本应用保留对违规用户进行处罚的权利。
        </view>
      </view>
    </view>

    <!-- 隐私政策部分 -->
    <view class="mb-8">
      <view class="text-xl font-bold text-gray-800 mb-4">隐私政策</view>
      <view class="text-sm leading-7 text-gray-600">
        <text>我们非常重视您的隐私，以下是我们的隐私政策：</text>
        <view class="mt-3">
          1. 我们仅收集必要的个人信息以提供服务。
        </view>
        <view class="mt-3">
          2. 我们不会将您的个人信息出售给第三方。
        </view>
        <view class="mt-3">
          3. 我们采取合理的安全措施保护您的个人信息。
        </view>
        <view class="mt-3">
          4. 您有权随时查看、修改或删除您的个人信息。
        </view>
        <view class="mt-3">
          5. 我们可能会根据法律要求披露您的信息。
        </view>
      
        <view class="mt-3">
          6. 本政策可能会随业务发展进行更新，请定期查看。
        </view>
      </view>
    </view>

    <!-- 确认按钮 -->
    <view class="fixed bottom-0 left-0 right-0 p-4 bg-white shadow-lg">
      <button 
        class="w-full bg-blue-500 text-white py-3 rounded-lg h-[80rpx] flex items-center justify-center"
        @click="handleAgree"
      >
        我已阅读并同意
      </button>
    </view>
  </view>
</template>

<script setup>
const handleAgree = () => {
  uni.showToast({
    title: '已同意协议',
    icon: 'success'
  });
  uni.navigateBack({
    delta:1,
    success:()=>{
      uni.$emit('agree')
    }
  });
};
</script>