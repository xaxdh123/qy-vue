<template>
  <div class="flex h-full">
    <div
      class="w-[380px] h-[100%] pl-[100px] pt-[40px] pb-[20px] pr-[40px] line-bg box-border flex flex-col animate__faster"
      style="
        background: radial-gradient(
          circle at bottom left,
          var(--el-color-primary-light-2),
          transparent 60%
        );
      "
    >
      <div>
        <div class="text-[24px] font-bold">供应链</div>
      </div>

      <div class="text-[14px] text-[#999] mt-[24px]">
        我们始终以客户满意为最高追求，提供全方位、专业化的服务支持。无论您在产品使用中遇到任何问题，我们的团队都将快速响应，为您提供高效解决方案，确保无忧体验。
      </div>
      <div>
        <button
          aria-disabled="false"
          type="button"
          style="background: #333; border-color: #333"
          class="el-button el-button--primary mt-[32px]"
        >
          <!--v-if--><span class=""> 进入供应链专区 </span>
        </button>
      </div>
    </div>
    <div class="flex-grow pt-[40px] pl-[40px] pr-[100px] pb-[40px]">
      <div class="flex">
        <div class="flex flex-col flex-items-center flex-1">
          <span
            class="text-[#333] font-medium text-[14px] leading-[22px] text-center"
            >全类覆盖 · 印刷场景全适配</span
          ><span class="text-[#999] text-[12px] leading-5 text-center"
            >覆盖印刷原材料、耗材、器材、辅助工具全链条核心品类</span
          >
        </div>
        <div class="flex flex-col flex-items-center flex-1">
          <span
            class="text-[#333] font-medium text-[14px] leading-[22px] text-center"
            >小批定制 · 灵活生产无库存</span
          ><span class="text-[#999] text-[12px] leading-5 text-center"
            >无需担心多余库存，灵活生产让你随心定制！</span
          >
        </div>
        <div class="flex flex-col flex-items-center flex-1">
          <span
            class="text-[#333] font-medium text-[14px] leading-[22px] text-center"
            >快速响应 · 全国响应超迅速</span
          ><span class="text-[#999] text-[12px] leading-5 text-center"
            >从下单到配送，我们用速度为你节省每一分时间！</span
          >
        </div>
      </div>
      <div class="goods_container position-relative">
        <div
          class="grid relative bg-[#F8F8F8] gap-4 py-4 px-[18px] mt-2 rounded-lg"
          style="grid-template-columns: repeat(6, minmax(120px, 1fr))"
        >
          <div
            class="bg-white h-10 min-w-[120px] box-border flex items-center cursor-pointer gap-2 p-1 hover:bg-[var(--el-color-primary-light-6)] rounded hover:text-[#333] text-[#666]"
            style="transition: all 0.3s"
          >
            <img
              class="w-8 h-8 bg-[#f2f2f2] rounded flex-shrink-0"
              src="@/assets/images/h1.jpg"
            /><span class="goods-name text-xs leading-5">数码铜</span>
          </div>
          <div
            class="bg-white h-10 min-w-[120px] box-border flex items-center cursor-pointer gap-2 p-1 hover:bg-[var(--el-color-primary-light-6)] rounded hover:text-[#333] text-[#666]"
            style="transition: all 0.3s"
          >
            <img
              class="w-8 h-8 bg-[#f2f2f2] rounded flex-shrink-0"
              src="@/assets/images/h2.jpg"
            /><span class="goods-name text-xs leading-5">精品纸</span>
          </div>
          <div
            class="bg-white h-10 min-w-[120px] box-border flex items-center cursor-pointer gap-2 p-1 hover:bg-[var(--el-color-primary-light-6)] rounded hover:text-[#333] text-[#666]"
            style="transition: all 0.3s"
          >
            <img
              class="w-8 h-8 bg-[#f2f2f2] rounded flex-shrink-0"
              src="@/assets/images/h3.jpg"
            /><span class="goods-name text-xs leading-5">不干胶</span>
          </div>
          <div
            class="bg-white h-10 min-w-[120px] box-border flex items-center cursor-pointer gap-2 p-1 hover:bg-[var(--el-color-primary-light-6)] rounded hover:text-[#333] text-[#666]"
            style="transition: all 0.3s"
          >
            <img
              class="w-8 h-8 bg-[#f2f2f2] rounded flex-shrink-0"
              src="@/assets/images/h4.jpg"
            />
            <div>
              <span class="goods-name text-xs leading-5">复印纸</span>
            </div>
          </div>
          <div
            class="bg-white h-10 min-w-[120px] box-border flex items-center cursor-pointer gap-2 p-1 hover:bg-[var(--el-color-primary-light-6)] rounded hover:text-[#333] text-[#666]"
            style="transition: all 0.3s"
          >
            <img
              class="w-8 h-8 bg-[#f2f2f2] rounded flex-shrink-0"
              src="@/assets/images/h5.jpg"
            /><span class="goods-name text-xs leading-5">打包带</span>
          </div>
          <div
            class="bg-white h-10 min-w-[120px] box-border flex items-center cursor-pointer gap-2 p-1 hover:bg-[var(--el-color-primary-light-6)] rounded hover:text-[#333] text-[#666]"
            style="transition: all 0.3s"
          >
            <img
              class="w-8 h-8 bg-[#f2f2f2] rounded flex-shrink-0"
              src="@/assets/images/h6.jpg"
            /><span class="goods-name text-xs leading-5">缠绕膜</span>
          </div>
          <div
            class="bg-white h-10 min-w-[120px] box-border flex items-center cursor-pointer gap-2 p-1 hover:bg-[var(--el-color-primary-light-6)] rounded hover:text-[#333] text-[#666]"
            style="transition: all 0.3s"
          >
            <img
              class="w-8 h-8 bg-[#f2f2f2] rounded flex-shrink-0"
              src="@/assets/images/h7.jpg"
            /><span class="goods-name text-xs leading-5">透明胶带</span>
          </div>
          <div
            class="bg-white h-10 min-w-[120px] box-border flex items-center cursor-pointer gap-2 p-1 hover:bg-[var(--el-color-primary-light-6)] rounded hover:text-[#333] text-[#666]"
            style="transition: all 0.3s"
          >
            <img
              class="w-8 h-8 bg-[#f2f2f2] rounded flex-shrink-0"
              src="@/assets/images/h8.jpg"
            /><span class="goods-name text-xs leading-5">胶装热熔胶</span>
          </div>
          <div
            class="bg-white h-10 min-w-[120px] box-border flex items-center cursor-pointer gap-2 p-1 hover:bg-[var(--el-color-primary-light-6)] rounded hover:text-[#333] text-[#666]"
            style="transition: all 0.3s"
          >
            <img
              class="w-8 h-8 bg-[#f2f2f2] rounded flex-shrink-0"
              src="@/assets/images/h9.jpg"
            /><span class="goods-name text-xs line-height-5"
              >适用佳能NPG71碳粉</span
            >
          </div>
          <div
            class="bg-white h-10 min-w-[120px] box-border flex items-center cursor-pointer gap-2 p-1 hover:bg-[var(--el-color-primary-light-6)] rounded hover:text-[#333] text-[#666]"
            style="transition: all 0.3s"
          >
            <img
              class="w-8 h-8 bg-[#f2f2f2] rounded flex-shrink-0"
              src="@/assets/images/h10.jpg"
            /><span class="goods-name text-xs line-height-5"
              >适用柯美223碳粉</span
            >
          </div>
        </div>
        <!----><!---->
      </div>
      <!---->
    </div>
  </div>
</template>
<script setup></script>
