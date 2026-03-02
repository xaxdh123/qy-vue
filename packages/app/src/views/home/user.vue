<template>
  <div
    class="p-4 flex-shrink-0 tour-target-user ml-3 w-[360px] box-border rounded-2xl"
    style="background: linear-gradient(360deg, #fef6f6, #feeeee)"
  >
    <div class="flex items-center w-full">
      <img
        v-if="user().userInfo?.userAvatar"
        class="w-[40px] h-[40px] rounded-full"
        :src="user().userInfo?.userAvatar"
        alt=""
      />
      <img
        v-else
        class="w-[40px] h-[40px] rounded-full"
        src="@/assets/images/tx.png"
        alt=""
      />
      <div class="ml-4 w-[260px]">
        <div class="flex items-center">
          <span class="el-text is-truncated"
            ><span
              class="text-[18px] font-bold mr-1 text-[#000]"
              :title="user().userInfo.userName"
              >{{ user().userInfo.userName }}</span
            ></span
          >
          <div
            data-v-5f0b573b=""
            class="box type-2"
            style="--bg-color: #ffec5a; --text-color: #333333"
          >
            <div
              data-v-5f0b573b=""
              class="icon flex justify-center items-center"
            >
              <i
                data-v-5f0b573b=""
                class="el-icon o-icon text"
                style="font-size: 14px"
                ><div class="iconhuiyuan iconfont" style="font-size: 14px"></div
              ></i>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div class="grid grid-cols-4 mt-5">
      <div v-for="item in userMenus">
        <div
          class="flex flex-col items-center cursor-pointer hover:bg-[#ffffff88] hover:rounded-lg rounded-2 py-2"
          @click="itemJump(item)"
        >
          <div class="el-image" style="width: 24px; height: 24px">
            <img :src="item.picUrl" alt="" class="el-image__inner" />
          </div>
          <span class="text-xs mt-1">{{ item.picText }}</span>
        </div>
      </div>
    </div>
  </div>
</template>
<script setup>
import user from '@/store/modules/userInfo'
import { getToken } from '@/utils/auth'
import { useRouter } from 'vue-router'
// import useAppStore from '@/store/modules/app'
import { onMounted } from 'vue'
import AppAPI from '@/api/__generated__/App'
import to from 'await-to-js'

const userMenus = ref(null)

onMounted(async () => {
  // logo.value = await useAppStore().getLogo()
  const [err, res] = await to(AppAPI.getPicList({ category: ['GC-PIC-YHLCD'] }))
  if (!err) {
    userMenus.value = res.data['GC-PIC-YHLCD']
  }
})

const router = useRouter()
const toMyOrder = (status = null) => {
  console.log(1)
  if (status) {
    router.push({
      path: '/user/myOrder',
      query: {
        status: status
      }
    })
  } else {
    router.push({ path: '/user/myOrder' })
  }
}

const itemJump = (item) => {
  if (!item?.jump) {
    return
  }
  const jump = item.jump
  switch (jump.jumpType) {
    // 路由跳转
    case 'GC-JP-LYTZ':
      // 确保以 / 开头，防止跳转错误
      router.push(
        jump.jumpContent.startsWith('/')
          ? jump.jumpContent
          : '/' + jump.jumpContent
      )
      break

    // 弹窗跳转
    case 'GC-JP-TCTZ':
      window.open(jump.jumpContent)
      break

    // 外链跳转
    case 'GC-JP-WLTZ':
      window.location.href = jump.jumpContent
      break

    default:
      break
  }
}
</script>
