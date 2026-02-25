<template>
  <el-sub-menu
    :style="{
      '--el-menu-level-padding': '5px'
    }"
    v-if="props.item.cateName"
    :index="props.item.sellingWareCateCode"
  >
    <template #title>
      <div class="text-sm">
        {{ props.item.cateName }}
      </div>
    </template>
    <menu-item
      v-for="item in props.item.children"
      :item="item"
      :key="item.sellingWareCateCode"
      :openCode="props.openCode"
    ></menu-item>
    <template v-if="item.sellingWare">
      <menu-item
        v-for="(item, index) in item.sellingWare"
        :item="item"
        :key="item.sellingWareCode"
        :openCode="props.openCode"
        :index="index"
      ></menu-item>
    </template>
  </el-sub-menu>
  <el-menu-item v-else :index="props.item.sellingWareCode">
    <template #title>
      <div class="flex justify-between w-full items-center">
        <div>
          <el-popover
            placement="right"
            :width="350"
            trigger="click"
            v-if="imgflag"
          >
            <template #reference>
              <el-image
                class="w-[32px] h-[32px] mr-2 img inline-block shrink-0"
                :src="props.item.displayImage"
                @click.stop="() => {}"
              >
                <template #error>
                  <div
                    class="image-slot bg-gray-50 flex justify-center items-center h-[30px] w-[30px]"
                  >
                    <el-icon><Picture /></el-icon>
                  </div>
                </template>
                <template #placeholder>
                  <div class="bg-gray-800 w-[32px] h-[32px]"></div>
                </template>
              </el-image>
            </template>
            <el-image
              :src="props.item.displayImage"
              class="w-[310px] h-[200px]"
            >
              <template #error>
                <div
                  class="flex flex-col image-slot bg-red-50 justify-center items-center h-[100px] w-[320px]"
                >
                  <el-icon size="20" class=""><Picture /></el-icon>
                  <div class="mt-2 text-gray-400">加载失败</div>
                </div>
              </template>
            </el-image>
          </el-popover>
          <div
            v-else
            class="w-[32px] h-[32px] mr-2 inline-block bg-gray-200"
          ></div>
          <span class="text-[0.8rem]">
            {{ props.item.sellingWareName }}
          </span>
        </div>

        <el-icon
          v-if="props.item.sellingWareExternalLinks"
          @click="handleClick(props.item.sellingWareExternalLinks)"
          ><Link
        /></el-icon>
      </div>
    </template>
  </el-menu-item>
</template>
<script setup>
import { Picture } from '@element-plus/icons-vue'
import { watch } from 'vue'

const props = defineProps({
  item: {
    type: Object,
    default: null
  },
  index: {
    type: Number,
    default: 0
  },
  openCode: {
    type: String,
    default: ''
  }
})
const imgflag = ref(false)

watch(
  () => props.openCode,
  () => {
    if (props.openCode == props.item.sellingWareCateCode) {
      setTimeout(
        () => {
          imgflag.value = true
        },
        (props.index + 3) * 200
      )
    }
  },
  {
    immediate: true
  }
)
const handleClick = (url) => {
  window.open(url, '_blank')
}
const route = useRoute()
</script>
