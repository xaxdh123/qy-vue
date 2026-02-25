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
        {{ supportInfoList[0]?.picText ? supportInfoList[0].picText : '' }}
      </div>
      <div class="text-[14px] text-[#999] mt-[24px]">
        {{ supportInfoList[0]?.value ? supportInfoList[0].value : '' }}
      </div>
    </div>
    <div class="flex-grow pt-[40px] pl-[40px] pr-[100px] pb-[40px]">
      <div class="el-row" style="margin-left: -20px; margin-right: -20px">
        <div
          v-for="(item, index) in supportInfoList.slice(1)"
          :key="item.cateCode || index"
          :class="[
            'el-col is-guttered min-w-65',
            getColumnClass(supportInfoList.slice(1).length)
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
            class="h-[120px] bg-[#fafafd] rounded-[8px] p-[20px] text-[#333] box-content"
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
import { arrayToTree, addPropertyToTree } from '@/utils/dataProcess'
import to from 'await-to-js'
import { useRouter } from 'vue-router'

const router = useRouter()
const companyInfoList = ref([])
const supportInfoList = ref([])
onMounted(async () => {
  const [err, res] = await to(AppAPI.getCategoryList('companyInfo'))
  if (!err) {
    const tree = arrayToTree(res.data, 'cateCode')
    addPropertyToTree(tree, 'cateName', 'cateCode')

    companyInfoList.value = tree.find(
      (item) => item.cateCode === 'CO-LJYZC'
    ).children
  }

  const [err1, res1] = await to(
    AppAPI.getPicList({ category: ['GC-PIC-LJYZC'] })
  )

  if (!err1) {
    const data = res1.data
    supportInfoList.value = (data['GC-PIC-LJYZC'] || [])
      .slice()
      .sort((a, b) => (a.sortNo ?? 0) - (b.sortNo ?? 0))
  }
})

function handleTo(item) {
  router.push({
    name: 'About',
    query: {
      cateCode: item.cateCode
    }
  })
}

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
      return 'el-col-12' // 默认 50% 宽度
  }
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
