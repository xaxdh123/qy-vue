<template>
  <el-skeleton v-if="loading">
    <template #template>
      <div class="flex">
        <el-skeleton-item class="!w-64 !h-44 mr-2" variant="rect" />
        <el-skeleton :rows="4" />
      </div>
    </template>
  </el-skeleton>
  <div class="flex" v-else>
    <div>
      <el-avatar :size="200" :src="detail.avatar" shape="square">
        <div>
          <img src="../../../assets/image/profile.jpg" class="w-[90%]" />
        </div>
      </el-avatar>
    </div>
    <div class="ml-4 flex flex-col justify-between py-2">
      <div>
        <div>
          <h1 class="text-black font-bold !my-0">{{ detail.nickName }}</h1>
          <h3>{{ detail.diansanUsername }}</h3>
        </div>
        <div class="flex flex-wrap gap-1">
          <div v-if="detail.phonenumber" class="profile__item">
            <div class="icon-[bi--phone]" role="img" aria-hidden="true"></div>
            <span>{{ detail.phonenumber }}</span>
          </div>
          <div v-if="detail.email" class="profile__item">
            <div
              class="icon-[carbon--email]"
              role="img"
              aria-hidden="true"
            ></div>
            <span>{{ detail.email }}</span>
          </div>
          <div class="profile__item">
            <div class="icon-[uiw--date]" role="img" aria-hidden="true"></div>
            <span>{{ detail.createTime }}</span>
          </div>
          <div v-if="detail.dept" class="profile__item">
            <div
              class="icon-[mingcute--department-line]"
              role="img"
              aria-hidden="true"
            ></div>
            <span>{{ detail.dept.deptName }}</span>
          </div>
        </div>
      </div>
      <div class="shrink">
        <div
          class="border border-solid border-gray-200 shadow p-1 flex items-center rounded-full"
        >
          <div
            class="bg-indigo-400 p-2 rounded-full text-white h-[40px] w-[40px] flex items-center justify-center"
          >
            <div
              class="icon-[icon-park-outline--permissions] text-[1.4rem]"
              role="img"
              aria-hidden="true"
            ></div>
          </div>

          <div class="ml-2 flex flex-col justify-between">
            <div class="text-black font-bold">用户角色</div>
            <div class="text-[0.7rem]">
              <span v-for="(r, index) in detail.roles">
                <span>
                  {{ r.roleName }}
                </span>

                <span v-if="index !== detail.roles.length - 1" class="mx-1.5"
                  >/</span
                >
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup name="Profile">
import to from 'await-to-js'
import request from '@qiyin/api/__generated__/http-client'

const props = defineProps(['id'])

const loading = ref(false)
const detail = ref({})

async function getUser() {
  loading.value = true
  const [err, res] = await to(
    request({
      url: `/permission-api/system/user/${props.id}`,
      method: 'GET'
    })
  )
  if (!err) {
    detail.value = res.data
  }
  loading.value = false
}

getUser()
</script>
<style lang="scss">
.profile__item {
  @apply flex items-center mr-2;
  & > div {
    @apply mr-1 font-bold text-black;
  }
}
</style>
