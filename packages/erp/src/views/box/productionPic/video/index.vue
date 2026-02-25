<template>
    <div @click="handleClick"> 
        <div class="w-[64px] h-[64px] bg-gray-50 rounded-md cursor-pointer flex items-center justify-center">
            <!-- <video class="w-[100px] h-[100px] z-100" :loop="true" muted>
                <source :src="videoItem.prodImg" type="video/mp4" />
            </video> -->
            <span class="w-[24px] h-[24px] icon-[icon-park-twotone--video] text-[#0284c7]"></span>
            
        </div>
        <qyDialog 
         v-model="dialogOpen" 
         title="视频" >
            <video class="w-full h-[600px] z-100" controls :loop="true" muted>
                <source :src="videoItem.prodImg" type="video/mp4" />
            </video>
        </qyDialog>
        <!-- <el-icon class="cursor-pointer absolute top-[50%] left-[50%] position-self" size="60"><VideoPlay /></el-icon> -->
    </div>
</template>
<script setup lang="jsx">
import qyDialog from '@qiyin/components/qyDialog'
import { ref } from 'vue'
const dialogOpen = ref(false)
const props = defineProps({
    videoItem: {
        type: Object,
        default: () => {}
    }
})
const flag = ref(true)
function handleClick() {
    console.log(props.videoItem, 222)
    dialogOpen.value = true
}
</script>
<style scoped>
.position-self{
    transform: translate(-50%, -50%);
}
</style>

