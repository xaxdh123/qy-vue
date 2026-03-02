<template>
  <div class="flex h-full">
    <div
      class="w-[380px] line-bg border-right pl-[100px] pt-[40px] pb-[20px] pr-[40px] box-border flex flex-col animate__faster"
      style="
        background: radial-gradient(
          circle at bottom left,
          var(--el-color-primary-light-2),
          transparent 60%
        );
      "
    >
      <div class="text-[24px] font-bold">
        {{
          serviceSupportList[0]?.picText
            ? serviceSupportList[0].picText
            : '服务与支持'
        }}
      </div>
      <div class="text-[14px] text-[#999] mt-[24px]">
        {{
          serviceSupportList[0]?.value
            ? serviceSupportList[0].value
            : '我们始终以客户满意为最高追求，提供全方位、专业化的服务支持。无论您在产品使用中遇到任何问题，我们的团队都将快速响应，为您提供高效解决方案，确保无忧体验。'
        }}
      </div>
      <!-- <div>
        <button
          aria-disabled="false"
          type="button"
          style="background: #333; border-color: #333"
          class="el-button el-button--primary mt-[32px]"
        >
          <span class=""> 查看详情 </span>
        </button>
      </div> -->
    </div>
    <div class="flex-grow pt-[40px] pl-[40px] pr-[100px] pb-[40px]">
      <div class="el-row" style="margin-left: -20px; margin-right: -20px">
        <div
          v-for="(item, index) in serviceSupportList.slice(1)"
          :key="item.cateCode || index"
          :class="[
            'el-col is-guttered min-w-65',
            getColumnClass(serviceSupportList.slice(1).length)
          ]"
          style="padding-right: 20px; padding-left: 20px"
        >
          <div class="min-h-20">
            <div class="flex flex-items-start">
              <div class="w-10 h-10 flex items-center justify-center mr-3">
                <template v-if="item?.picUrl">
                  <img
                    class="w-10 h-10 rounded object-cover flex-shrink-0"
                    :src="item.picUrl"
                    alt=""
                    loading="lazy"
                  />
                </template>
                <template v-else>
                  <div
                    class="w-10 h-10 rounded bg-gray-100 flex items-center justify-center text-xs text-gray-400 select-none flex-shrink-0"
                  >
                    暂无图片
                  </div>
                </template>
              </div>
              <div>
                <div class="text-[18px] font-bold">
                  {{ item?.picText || '' }}
                </div>
                <div class="text-[14px] text-[#999]">
                  {{ item?.value || '' }}
                </div>
              </div>
            </div>
          </div>
          <div
            class="h-[160px] bg-[#fafafd] rounded-[8px] p-[20px] text-[#333]"
            v-if="companyInfoList?.[index]?.children?.length > 0"
          >
            <template v-for="subItem in companyInfoList[index].children">
              <div class="py-[10px] cursor-pointer items-item">
                <div class="items-item-content" @click="handleTo(subItem)">
                  {{ subItem.cateName }}
                </div>
              </div>
            </template>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
<script setup>
import { onMounted, ref } from 'vue'
import AppAPI from '@/api/__generated__/App'
import to from 'await-to-js'
import { arrayToTree, addPropertyToTree } from '@/utils/dataProcess'
import { useRouter } from 'vue-router'

const router = useRouter()
const companyInfoList = ref([])
const serviceSupportList = ref([])
onMounted(async () => {
  // logo.value = await useAppStore().getLogo()
  const [err, res] = await to(AppAPI.getCategoryList('companyInfo'))
  if (!err) {
    const tree = arrayToTree(res.data, 'cateCode')
    addPropertyToTree(tree, 'cateName', 'cateCode')

    companyInfoList.value = tree.find(
      (item) => item.cateCode === 'CO-FWYZC'
    ).children
  }
  // console.log(companyInfoList.value)

  const [err1, res1] = await to(
    AppAPI.getPicList({ category: ['GC-PIC-FWYZC'] })
  )

  if (!err1) {
    const data = res1.data
    serviceSupportList.value = (data['GC-PIC-FWYZC'] || [])
      .slice()
      .sort((a, b) => (a.sortNo ?? 0) - (b.sortNo ?? 0))
  }
})

// 根据项目数量返回对应的列宽类
const getColumnClass = (count) => {
  switch (count) {
    case 1:
      return 'el-col-12' // 100% 宽度
    case 2:
      return 'el-col-12' // 50% 宽度
    case 3:
      return 'el-col-8' // 33.33% 宽度
    case 4:
      return 'el-col-6' // 25% 宽度
    case 5:
      return 'el-col-4' // 20% 宽度
    case 6:
      return 'el-col-4' // 20% 宽度
    default:
      return 'el-col-6' // 默认 25% 宽度
  }
}

function handleTo(item) {
  router.push({
    name: 'Service',
    query: {
      cateCode: item.cateCode
    }
  })
}
</script>
<style lang="scss" scoped>
.items-item-content {
  border-left: 2px solid transparent;
  padding-left: 0;
  transition: all 0.3s ease;
  line-height: 1;
  &:hover {
    border-left: 2px solid #333;
    padding-left: 10px;
    color: #333;
  }
}
</style>
