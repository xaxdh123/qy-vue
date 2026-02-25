<template>
  <div class="px-[100px]" :style="{ backgroundColor: bottomBackgroundColor }">
    <div class="flex pt-8 pb-4 select-none justify-between">
      <div
        class="flex-shrink-1 w-[600px] flex items-start"
        style="border-right: 1px solid #333"
      >
        <!-- logo 占位处理 -->
        <img v-if="logo" :src="logo" class="w-[40px] h-[40px]" alt="logo" />
        <div
          v-else
          class="w-[40px] h-[40px] flex items-center justify-center bg-gray-200 rounded"
        >
          <span class="text-lg font-bold text-gray-500">{{ logoName }}</span>
        </div>
        <div class="text-[#666] ml-5">
          <div class="flex">
            <div class="mr-[25px]">
              <div class="flex text-nowrap">
                <span class="text-[26px] font-bold">30</span>
                <span class="text-[22px]">万＋</span>
              </div>
              <div class="text-xs">知名商家信赖之选</div>
            </div>
            <div class="mr-[25px]">
              <div class="flex text-nowrap">
                <span class="text-[26px] font-bold">30</span>
                <span class="text-[22px]">万＋</span>
              </div>
              <div class="text-xs">先进的生产线</div>
            </div>
            <div class="mr-[25px]">
              <div class="flex text-nowrap">
                <span class="text-[26px] font-bold">25</span>
                <span class="text-[22px]">年</span>
              </div>
              <div class="text-xs">{{ logoName }}专注印刷</div>
            </div>
            <div class="mr-[25px]">
              <div class="flex">
                <span class="text-[26px] font-bold">200</span>
                <span class="text-[22px]">＋</span>
              </div>
              <div class="text-xs">可配送城市</div>
            </div>
          </div>
          <div class="mt-8 text-xs">
            <div class="flex items-center">
              <el-icon size="12px"><Female /></el-icon>
              <span v-if="headOffice">总部：{{ headOffice }}</span>
            </div>
            <div class="mt-2 flex items-center">
              <el-icon size="12px"><Female /></el-icon>
              <span v-if="contactPhone">联系电话：{{ contactPhone }}</span>
            </div>
          </div>
        </div>
      </div>
      <div class="text-[#666] flex-grow flex flex-shrink-0">
        <div class="ml-20">
          <div class="font-bold text-[#999] mb-3">关于我们</div>
          <div class="text-sm hover:text-[#999] mb-1">公司简介</div>
          <div class="text-sm hover:text-[#999] mb-1">新闻公告</div>
          <div class="text-sm hover:text-[#999] mb-1">联系我们</div>
        </div>
        <div class="ml-20">
          <div class="font-bold text-[#999] mb-3">帮助支持</div>
          <div class="text-sm hover:text-[#999] mb-1">新手指南</div>
          <div class="text-sm hover:text-[#999] mb-1">常见问题</div>
          <div class="text-sm hover:text-[#999] mb-1">下载中心</div>
        </div>
        <!-- <div class="ml-20">
          <div class="font-bold text-[#999] mb-3">关联链接</div>
          <div>
            <div class="text-sm hover:text-[#999] mb-1">
              {{ logoName }}供应链
            </div>
            <div class="text-sm hover:text-[#999] mb-1">{{ logoName }}助手</div>
          </div>
        </div> -->
        <div class="ml-20">
          <div class="font-bold text-[#999] mb-3">法律信息</div>
          <div class="text-sm hover:text-[#999] mb-1">合法印刷须知</div>
          <div class="text-sm hover:text-[#999] mb-1">法律声明</div>
        </div>
      </div>
      <div class="text-[#666] flex-shrink-0 flex flex-col justify-between">
        <div class="grid grid-cols-3 gap-x-6">
          <!-- 公众号二维码 -->
          <el-tooltip
            class="box-item"
            effect="light"
            placement="top"
            :disabled="!gzhImage"
          >
            <div class="flex flex-col items-center">
              <div
                class="flex flex-col items-center el-tooltip__trigger el-tooltip__trigger"
              >
                <div
                  class="flex justify-center items-center bg-[#555] w-[46px] h-[46px] rounded-full cursor-pointer"
                >
                  <img
                    class="w-[20px] h-[20px]"
                    src="@/assets/images/sdwx.png"
                    alt=""
                  />
                </div>
              </div>
            </div>
            <template #content>
              <img
                v-if="gzhImage"
                :src="gzhImage"
                class="w-[124px] h-[124px]"
                alt="公众号二维码"
              />
            </template>
          </el-tooltip>

          <!-- 小程序二维码 -->
          <el-tooltip
            class="box-item"
            effect="light"
            placement="top"
            :disabled="!xcxImage"
          >
            <div class="flex flex-col items-center">
              <div
                class="flex flex-col items-center el-tooltip__trigger el-tooltip__trigger"
              >
                <div
                  class="flex justify-center items-center bg-[#555] w-[46px] h-[46px] rounded-full cursor-pointer"
                >
                  <img
                    class="w-[20px] h-[20px]"
                    src="@/assets/images/lj.png"
                    alt=""
                  />
                </div>
              </div>
            </div>
            <template #content>
              <img
                v-if="xcxImage"
                :src="xcxImage"
                class="w-[124px] h-[124px]"
                alt="小程序二维码"
              />
            </template>
          </el-tooltip>

          <!-- 抖音号二维码 -->
          <el-tooltip
            class="box-item"
            effect="light"
            placement="top"
            :disabled="!dyhImage"
          >
            <div class="flex flex-col items-center">
              <div
                class="flex flex-col items-center el-tooltip__trigger el-tooltip__trigger"
              >
                <div
                  class="flex justify-center items-center bg-[#555] w-[46px] h-[46px] rounded-full cursor-pointer"
                >
                  <img
                    class="w-[20px] h-[20px]"
                    src="@/assets/images/dy.png"
                    alt=""
                  />
                </div>
              </div>
            </div>
            <template #content>
              <img
                v-if="dyhImage"
                :src="dyhImage"
                class="w-[124px] h-[124px]"
                alt="抖音号二维码"
              />
            </template>
          </el-tooltip>
        </div>
        <div class="text-[#666] text-right flex-shrink-0">
          <div class="text-[34px] font-[Impact]" v-if="contactPhone">
            {{ contactPhone }}
          </div>
          <div class="text-[12px]">服务时间：08:00-22:00 (周一至周六)</div>
        </div>
      </div>
    </div>

    <div
      style="border-top: 1px solid #333"
      class="text-[12px] py-[18px] text-[#666] select-none text-center border-t"
    >
      <div>
        <span class="hover:text-appGreen cursor-pointer">
          @Copyright {{ companyName }}
        </span>
        版权所有 ======== 备案号：
        <a
          class="text-[b0b0b0] hover:text-appGreen"
          href="https://beian.miit.gov.cn/"
          target="_blank"
          >{{ record }}</a
        >
      </div>
    </div>
  </div>
</template>
<script setup>
import AppAPI from '@/api/__generated__/App'
import { ref, reactive, onMounted } from 'vue'

const form = reactive({
  category: [
    'GC-PIC-GS',
    'GC-PIC-GZH',
    'GC-PIC-FWDH',
    'GC-PIC-LOGO',
    'GC-PIC-GSDZ',
    'GC-PIC-HZRX',
    'GC-PIC-BAH',
    'GC-PIC-GSQC',
    'GC-PIC-DBJSLBJS',
    'GC-PIC-XCXEWM',
    'GC-PIC-DYHEWM'
  ]
})

const data = ref({})
const bottomBackgroundColor = ref('#222')
const logo = ref(null)
const record = ref('')
const companyName = ref('')
const headOffice = ref('')
const contactPhone = ref('')
const logoName = ref('') // 默认英文简称
const gzhImage = ref('')
const xcxImage = ref('')
const dyhImage = ref('')

function isValidColor(str) {
  if (!str) return false
  const s = new Option().style
  s.color = str
  return s.color !== ''
}

const init = async () => {
  const res = await AppAPI.getPicList(form)

  data.value = res.data

  // 底部介绍栏背景色
  const color = data.value['GC-PIC-DBJSLBJS']?.[0]?.picText
  bottomBackgroundColor.value = isValidColor(color) ? color : '#222'

  // logo
  logo.value = data.value['GC-PIC-LOGO']?.[0]?.picUrl || null

  // 简称
  logoName.value =
    data.value['GC-PIC-LOGO']?.[0]?.picText?.trim() ||
    data.value['GC-PIC-GSQC']?.[0]?.picText?.trim() ||
    'qiyin'

  // 备案号
  record.value = data.value['GC-PIC-BAH']?.[0]?.picText || ''

  // 公司全称
  companyName.value = data.value['GC-PIC-GSQC']?.[0]?.picText || ''

  // 总部
  headOffice.value = data.value['GC-PIC-GSDZ']?.[0]?.picText || ''

  // 联系电话
  contactPhone.value = data.value['GC-PIC-HZRX']?.[0]?.picText || ''

  // 公众号二维码
  gzhImage.value = data.value['GC-PIC-GZH']?.[0]?.picUrl || ''

  // 微信小程序二维码
  xcxImage.value = data.value['GC-PIC-XCXEWM']?.[0]?.picUrl || ''

  // 抖音号二维码
  dyhImage.value = data.value['GC-PIC-DYHEWM']?.[0]?.picUrl || ''
}

onMounted(() => {
  init()
})
</script>
