<template>
  <div class="flex relative md:flex-col">
    <div class="w-9/12 md:w-full">
      <div>
        <div class="font-sans text-2xl mb-6 flex items-center">
          <span class="text-gray-800 font-bold">系统选择</span>
          <span class="text-sm ml-3 text-gray-500">System Dashboard</span>
        </div>
        <div
          class="grid grid-cols-4 relative gap-x-6 sm:gap-x-2 gap-y-6 sm:gap-y-2 md:grid-cols-2"
        >
          <a
            :href="system.host"
            target="_blank"
            v-for="system in systems"
            class="group shadow-lg relative w-full h-44 sm:h-20 rounded-xl hover:border-none p-6 overflow-hidden cursor-pointer transition-all duration-300 hover:bg-gradient-to-br from-sky-500 to-blue-600 hover:shadow-xl hover:scale-105"
          >
            <div class="z-10 relative">
              <div
                class="group-hover:text-white font-bold text-gray-800 text-2xl sm:text-lg sm:text-right tracking-wider"
              >
                {{ system.label }}
              </div>
              <div
                class="group-hover:text-white/90 mt-2 text-lg sm:hidden text-gray-600"
              >
                {{ system.sub }}
              </div>
            </div>
            <component
              class="group-hover:text-white/20 absolute -right-8 -bottom-12 sm:relative sm:left-0 sm:-top-[44px] text-gray-200 text-[10rem] 2xl:text-[8rem] sm:text-[4rem] transition-all duration-300 z-[0]"
              :is="system.img"
            />
          </a>
        </div>
      </div>
      <div class="mt-6" v-if="isMobile">
        <MessageList :board="board" />
      </div>
      <div class="mt-8">
        <div class="font-sans text-2xl mb-6 flex items-center">
          <span class="text-gray-800 font-bold">链接列表</span>
          <span class="text-sm ml-3 text-gray-500">Hyperlink List</span>
        </div>
        <div
          class="flex flex-col items-center justify-center w-full py-4"
          v-if="!linkList.length"
        >
          <img src="@/assets/images/empty.png" />
          <div class="text-slate-400/70 text-lg">请先添加链接</div>
        </div>
        <div v-else class="grid grid-cols-7 xl:grid-cols-4">
          <a
            :title="link.shortCutName"
            :href="link.shortCutUrl"
            :key="link.shortCutId"
            target="_blank"
            v-for="link in linkList"
            class="relative mb-2 cursor-pointer border border-solid border-gray-200 rounded mr-4 px-3 py-3 flex flex-col justify-center items-center"
          >
            <svg-icon
              :icon-class="link.shortCutIcon || 'dashboard'"
              class="inline"
              style="height: 32px; width: 24px"
            />
            <div
              class="text-xs inline overflow-hidden mt-2 truncate w-full text-center"
            >
              <div class="truncate">{{ link.shortCutName }}</div>
            </div>
            <el-popover placement="right" class="!p-0">
              <template #reference
                ><div
                  class="absolute right-1 top-0.5 hover:bg-gray-100 px-1 py-0.5 rounded"
                >
                  <el-icon :size="12"><MoreFilled /></el-icon>
                </div>
              </template>
              <div class="link__item">
                <div @click="deleteLinkItem(link)">删除</div>
                <div @click="editLinkItem(link)">编辑</div>
              </div>
            </el-popover>
          </a>
        </div>
      </div>
      <!-- 手机端：在系统选择下显示消息列表 -->
    </div>
    <div class="w-3/12 ml-6 md:w-full md:ml-0 md:mb-6">
      <div
        class="bg-white shadow-lg flex items-center justify-center flex-col rounded-2xl py-8 px-4"
      >
        <div class="mb-4">
          <el-avatar :size="80" :src="user.avatar">
            <img src="@/assets/images/profile.jpg" />
          </el-avatar>
        </div>
        <div class="w-10/12">
          <div>
            <div class="text-center">
              <div class="text-black font-bold mb-2">
                <span class="text-3xl">{{ user.nickName }}</span>
                <!-- <span class="ml-2 text-gray-500 text-base">{{
                  user.diansanUsername
                }}</span> -->
              </div>
            </div>
            <div class="mb-4 flex flex-col justify-between">
              <div class="text-sm mt-2 text-center text-gray-600">
                <span v-for="(r, index) in user.roles">
                  <span>{{ r.roleName }}</span>
                  <span v-if="index !== user.roles.length - 1" class="mx-1.5"
                    >/</span
                  >
                </span>
              </div>
            </div>
            <div class="flex flex-col space-y-3">
              <div v-if="user.phonenumber" class="profile__item">
                <div
                  class="icon-[bi--phone]"
                  role="img"
                  aria-hidden="true"
                ></div>
                <div>
                  <div class="profile__item-title">联系方式</div>
                  <span>{{ user.phonenumber }}</span>
                </div>
              </div>
              <div v-if="user.email" class="profile__item">
                <div
                  class="icon-[carbon--email]"
                  role="img"
                  aria-hidden="true"
                ></div>
                <div>
                  <div class="profile__item-title">用户邮箱</div>
                  <span>{{ user.email }}</span>
                </div>
              </div>
              <div class="profile__item">
                <div
                  class="icon-[uiw--date]"
                  role="img"
                  aria-hidden="true"
                ></div>
                <div>
                  <div class="profile__item-title">创建日期</div>
                  <span>{{
                    dayjs(new Date(user.createTime)).format('YYYY-MM-DD')
                  }}</span>
                </div>
              </div>
              <div v-if="user.dept" class="profile__item">
                <div
                  class="icon-[mingcute--department-line]"
                  role="img"
                  aria-hidden="true"
                ></div>
                <div>
                  <div class="profile__item-title">所属部门</div>
                  <span>{{ user.dept.deptName }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="message-list" v-if="!isMobile">
        <MessageList :board="board" />
      </div>
      <!-- 桌面端：侧栏显示消息列表 -->
    </div>
    <!-- 添加或修改参数配置对话框 -->
    <el-dialog
      v-model="list"
      title="大版列表"
      width="72%"
      append-to-body
      @close="hideDialog"
    >
      <div v-for="(value, key) in list" :id="key">
        {{ key + 1 + ': \t' + value }}
      </div>
    </el-dialog>
  </div>
</template>

<script setup name="Index" lang="jsx">
import { getProdData, listNotice } from '@/api/system/notice'
import { getInfo } from '@/api/login'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useCreateInstance, useDevice, useFormItem } from '@qiyin/hooks'
import qyDialog from '@qiyin/components/qyDialog'
import { useStorage } from '@vueuse/core'
import to from 'await-to-js'
import { request, getSystem } from '@qiyin/utils'
import IconSelect from '@qiyin/frame/components/IconSelect'
import MessageList from '@/components/MessageList.vue'
import { Search } from '@element-plus/icons-vue'
import * as ww from '@wecom/jssdk'
import { onMounted } from 'vue'
import { getWechatClient } from '@qiyin/utils'
import { storeToRefs } from 'pinia'
import useStateStore from '@/store/modules/state'

const router = useRouter()
const createInstance = useCreateInstance()
const stateStore = useStateStore()
const setPhoneDialog = useStorage('phone-dialog', true)
const { isMobile } = useDevice()
const hostName = {
  1: getSystem('quotate-page'),
  2: getSystem('foundation'),
  3: getSystem('erp'),
  4: getSystem('production'),
  5: getSystem('repository'),
  6: getSystem('market'),
  7: getSystem('quotation'),
  8: getSystem('resource')
}
const systems = ref([
  {
    label: '报价页面',
    sub: 'Price',
    img: (
      <div
        class="icon-[material-symbols--calculate-outline]"
        role="img"
        aria-hidden="true"
      ></div>
    ),
    host: hostName[1]
  },
  {
    label: '数据管理',
    sub: 'Data',
    img: (
      <div
        class="icon-[material-symbols-light--data-thresholding-outline]"
        role="img"
        aria-hidden="true"
      ></div>
    ),
    host: hostName[2]
  },
  {
    label: '订单管理',
    sub: 'Erp',
    img: (
      <div
        class="icon-[material-symbols--control-camera]"
        role="img"
        aria-hidden="true"
      ></div>
    ),
    host: hostName[3]
  },
  {
    label: '生产流程',
    sub: 'Produce',
    img: (
      <div
        class="icon-[fluent-mdl2--processing]"
        role="img"
        aria-hidden="true"
      ></div>
    ),
    host: hostName[4]
  },
  {
    label: '库存管理',
    sub: 'Repository',
    img: (
      <div
        class="icon-[material-symbols--warehouse-outline]"
        role="img"
        aria-hidden="true"
      ></div>
    ),
    host: hostName[5]
  },
  {
    label: '分销商城',
    sub: 'Store',
    img: (
      <div class="icon-[fluent-mdl2--shop]" role="img" aria-hidden="true"></div>
    ),
    host: hostName[6]
  },
  {
    label: '产品报价',
    sub: 'Quote',
    img: <div class="icon-[carbon--chat]" role="img" aria-hidden="true"></div>,
    host: hostName[7]
  },
  {
    label: '资源管理',
    sub: 'Resource',
    img: (
      <div
        class="icon-[grommet-icons--resources]"
        role="img"
        aria-hidden="true"
      ></div>
    ),
    host: hostName[8]
  }
])

const version = ref('3.8.4')
const user = ref({
  createBy: null,
  loginDate: null,
  phonenumber: null,
  createTime: null,
  dept: {
    deptName: null
  }
})
const board = ref()
const prodData = ref()
const now = new Date().getMonth() + '月' + new Date().getDate() + '日'
const list = ref(null)
const wechatClient = getWechatClient(ww)
const client = wechatClient.getWW()
const { linkList } = storeToRefs(stateStore)
onMounted(() => {
  window.getWW = () => client
})
async function getGroupId() {
  const res = await client.getCurExternalChat()
}

async function getList() {
  getInfo().then((res) => {
    res.user.phone = res.user.phonenumber
      ? res.user.phonenumber.replace(/^(.{3})(?:\d+)(.{4})$/, '$1****$2')
      : ''
    res.user.dsPassword = res.user.diansanPassword
      ? res.user.diansanPassword.replace(/^(.{2})(?:\d+)(.{2})$/, '$1****$2')
      : ''
    user.value = res.user

    if (!user.value.phonenumber && setPhoneDialog.value) {
      const { destroy } = createInstance(
        <qyDialog
          title="手机号未填写"
          onCancel={() => destroy()}
          onConfirm={() => {
            router.push('/user/profile')
            destroy()
          }}
          show-fullscreen={false}
          width="550"
        >
          {{
            default() {
              return (
                <div>
                  <span>
                    若要使用账号登录，请填写手机号。点击"确认" 立即前往个人中心
                  </span>
                  <div>点击"确认" 立即前往个人中心</div>
                </div>
              )
            },
            footer({ layouts, layoutsNode }) {
              return (
                <div>
                  <el-button
                    link
                    onClick={() => {
                      setPhoneDialog.value = false
                      destroy()
                    }}
                  >
                    不再提示
                  </el-button>
                  {layoutsNode}
                </div>
              )
            }
          }}
        </qyDialog>
      )
    }
  })
}

function deleteLinkItem(link) {
  ElMessageBox.confirm('确定删除该链接吗？', '提醒', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'warning'
  })
    .then(async () => {
      stateStore.delLink(link)
    })
    .catch(() => {})
}

function editLinkItem(link) {
  const loading = ref(false)
  const icon = ref('dashboard')

  const { formItems, modelForm } = useFormItem([
    {
      label: '链接名称',
      key: 'shortCutName',
      value: link.shortCutName
    },
    {
      label: '链接地址',
      key: 'shortCutUrl',
      value: link.shortCutUrl
    },
    {
      label: '排序',
      key: 'sortNo',
      value: link.sortNo
    }
  ])
  const { destroy } = createInstance(
    <qyDialog
      width="400px"
      title="保存链接"
      onCancel={() => destroy()}
      confirmProps={computed(() => {
        return {
          loading: loading.value
        }
      })}
      onConfirm={async () => {
        await save()
      }}
    >
      <ElForm labelPosition="top">
        <ElFormItem label="图标">
          <ElPopover placement="bottom-start" width={540} trigger="click">
            {{
              reference() {
                return (
                  <ElInput
                    placeholder="点击选择图标"
                    readonly
                    modelValue={icon.value}
                  >
                    {{
                      prefix() {
                        return icon.value ? (
                          <svg-icon
                            v-if="form.icon"
                            icon-class={icon.value}
                            class="el-input__icon"
                            style="height: 32px; width: 16px"
                          />
                        ) : (
                          <ElIcon style="height: 32px; width: 16px">
                            <Search />
                          </ElIcon>
                        )
                      }
                    }}
                  </ElInput>
                )
              },
              default() {
                return (
                  <IconSelect
                    ref="iconSelectRef"
                    onSelected={(name) => (icon.value = name)}
                  />
                )
              }
            }}
          </ElPopover>
        </ElFormItem>
        <formItems />
      </ElForm>
    </qyDialog>
  )

  async function save() {
    const [err, res] = await to(
      request({
        url: '/system/user/updateShortCut',
        method: 'POST',
        data: {
          shortCutId: link.shortCutId,
          shortCutIcon: icon.value ?? 'dashboard',
          ...modelForm
        }
      })
    )
    if (!err) {
      ElMessage.success('保存成功')
      destroy()
    }
    loading.value = false
  }
}

/** 查询公告列表 */
function getList1() {
  // loading.value = true
  listNotice().then((response) => {
    // eslint-disable-next-line array-callback-return
    response.rows.map((item) => {
      const i = item.noticeTitle.split('：')
      item.title = i[0]
      item.content = i[1]
      if (item.title === '温馨提醒') {
        item.type = 'success'
      } else if (item.title === '维护通知') {
        item.type = 'warning'
      } else {
        item.type = 'info'
      }
    })
    board.value = response.rows
  })
}

getList()
getList1()

function hideDialog() {
  list.value = null
}
</script>
<style lang="scss" scoped>
.profile__item {
  @apply mb-3 bg-gray-50 rounded-lg px-4 py-2.5 flex items-center transition-all duration-200 hover:bg-gray-100;

  & > div:nth-child(1) {
    @apply text-xl mr-3 text-gray-600;
  }

  &-title {
    @apply text-xs font-bold text-gray-800 mb-0.5;
  }

  &-title + span {
    @apply text-sm text-gray-600;
  }
}
.dashboard-icon {
  @apply flex items-center justify-center rounded-lg p-2.5 text-2xl mr-4;
}
.link__item {
  & > div {
    @apply py-2.5 cursor-pointer hover:bg-gray-50 transition-all px-4 text-sm;
  }
}
</style>
