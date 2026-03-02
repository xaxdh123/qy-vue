<template>
  <div class="min-h-screen flex flex-col">
    <!-- 顶部导航固定 -->
    <!-- <Nav /> -->

    <!-- 中间内容区域：自动撑满剩余高度，可滚动 -->
    <div class="flex-1 mt-[70px] bg-gray-50">
      <!-- 反馈背景图 -->
      <div class="w-full h-[240px] z-0 overflow-hidden">
        <img
          :src="suggestBg?.picUrl"
          class="w-full h-[240px] select-none object-cover"
          alt=""
        />
      </div>
      <div class="relative w-[60%] mx-auto z-10 -mt-[240px]">
        <div class="my-[60px]">
          <!-- 反馈标题 -->
          <div class="mx-10 my-2 flex justify-between items-end select-none">
            <div>
              <span class="text-appGreen text-[40px]">见解宝库</span
              ><span class="text-[var(--el-color-primary-light-5)] text-[16px]">
                您的声音对我很重要
              </span>
            </div>

            <el-button type="primary" @click="onDialogOpen">我想说</el-button>
          </div>

          <!-- 反馈列表 -->
          <div class="bg-white w-full min-h-[620px] shadow rounded-lg p-8">
            <!-- 分类 -->
            <div>
              <el-radio-group
                v-model="queryForm.selfRecord"
                @change="changeType"
              >
                <el-radio label="全部" :value="0" />
                <el-radio label="我的" :value="1" />
              </el-radio-group>
            </div>

            <el-divider />

            <template v-for="item in suggestList" v-if="suggestList?.length">
              <div>
                <div class="my-4 text-[20px]">
                  {{
                    item?.userName
                      ? '****' + item.userName.slice(-2)
                      : '****用户'
                  }}
                </div>
                <div class="my-4 text-[#666]">{{ item.title }}</div>
                <div
                  class="my-4 text-[#666] flex gap-3"
                  v-if="item?.fileList?.length"
                >
                  <div v-for="item1 in item.fileList">
                    <!-- 图片预览 -->
                    <el-image
                      :src="item1"
                      fit="cover"
                      class="w-[96px] h-[96px] border-[1px] border-solid border-gray-200 rounded-md z-[130]"
                      :preview-src-list="item.fileList"
                      :initial-index="index"
                      :hide-on-click-modal="true"
                      :preview-teleported="true"
                    />
                  </div>
                </div>
                <div class="my-3 text-[12px] text-[#999] flex justify-between">
                  <span>
                    {{ parseTime(item.createTime) }}
                    <!-- <el-button
                      class="ml-5"
                      type="primary"
                      size="small"
                      v-if="userInfo.distributorCode == 'FX-ADMIN'"
                      >回复</el-button
                    > -->
                  </span>
                  <el-icon
                    v-if="
                      userInfo.userName == item.userName &&
                      userInfo.userId == item.userId
                    "
                    @click="deleteSuggest(item)"
                    class="hover:text-appGreen cursor-pointer transition-colors duration-200"
                  >
                    <Delete />
                  </el-icon>
                </div>
                <div
                  v-for="item1 in item.replyList"
                  v-if="item?.replyList?.length"
                >
                  <div
                    class="w-full bg-gray-100/80 p-2 rounded-md mb-2 h-[35px] text-sm"
                  >
                    <span class="text-appGreen">小编：</span>
                    <span>{{ item1.replyContent }}</span>
                  </div>
                </div>
              </div>
              <el-divider border-style="dashed" class="!mb-5 !mt-2" />
            </template>

            <!-- 加载更多按钮 -->
            <div v-if="hasMore" class="text-center mt-6">
              <el-button
                type="primary"
                @click="loadMore"
                :loading="loadingMore"
              >
                加载更多
              </el-button>
            </div>
            <div v-else class="text-center mt-6 text-gray-400 text-sm">
              已经到底啦~
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 底部固定在最下方（不悬浮） -->
    <!-- <bottom class="h-[235px] w-full" /> -->

    <!-- 反馈 -->
    <el-dialog
      :model-value="suggestFlag"
      title="我想说"
      @close="onDialogClose"
      width="900px"
      style="padding: 30px; border-radius: 16px"
      draggable
      align-center
    >
      <template #header>
        <div
          class="bg-[var(--el-color-primary-light-7)] text-appGreen absolute w-full h-[80px] -ml-[30px] -mt-[30px] rounded-t-2xl flex items-center"
        >
          <span class="ml-8 text-2xl font-bold"> 我想说! </span>
        </div>
      </template>
      <div
        class="bg-[var(--el-color-primary-light-8)] p-3 rounded text-appGreen my-4 mt-16"
      >
        发现了个槽点？ 快快写下来让我看！
      </div>
      <el-form ref="suggestFormRef" :rules="suggestRules" :model="suggestForm">
        <el-form-item label-position="top" label="我想说" prop="title">
          <el-input
            v-model="suggestForm.title"
            maxlength="500"
            :rows="6"
            placeholder="我想说..."
            show-word-limit
            type="textarea"
          />
        </el-form-item>
        <el-form-item label-position="top" label="上图给你看" prop="fileList">
          <div>
            <el-upload
              ref="uploadRef"
              :action="uploadImgUrl"
              :limit="5"
              :show-file-list="false"
              :before-upload="beforeUpload"
              :on-success="handleUploadSuccess"
              :on-exceed="handleExceed"
              :on-error="handleUploadError"
              name="multipartFiles"
              accept="image/*"
              :file-list="fileList"
              :multiple="true"
            >
              <template #trigger>
                <div class="w-full flex gap-3">
                  <!-- 文件预览区域 -->
                  <div
                    v-for="(url, index) in suggestForm.fileList"
                    :key="index"
                    class="border-[1px] border-gray-300 border-solid rounded-lg w-[96px] h-[96px] cursor-pointer overflow-hidden relative group"
                  >
                    <!-- 图片预览 -->
                    <el-image
                      :src="url"
                      fit="cover"
                      class="w-full h-full"
                      :preview-src-list="suggestForm.fileList"
                      :initial-index="index"
                      :hide-on-click-modal="true"
                      @click.stop
                    />
                    <!-- 删除按钮 -->
                    <div
                      class="absolute top-1 right-1 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                      @click.stop="removeFile(index)"
                    >
                      <el-icon><Close /></el-icon>
                    </div>
                  </div>

                  <!-- 上传区域 -->
                  <div
                    v-if="suggestForm.fileList.length < 5"
                    class="border-[1px] border-dashed border-gray-300 rounded-lg w-[96px] h-[96px] text-center bg-gray-50 hover:border-blue-500 hover:bg-blue-50 transition-colors cursor-pointer flex flex-col items-center justify-center"
                  >
                    <div class="text-lg text-gray-400 mb-1">
                      <el-icon><Upload /></el-icon>
                    </div>
                    <div class="text-xs text-gray-600 mb-1">上传文件</div>
                    <div class="text-xs text-gray-400">图片</div>
                  </div>
                </div>
              </template>
            </el-upload>
            <div class="text-xs text-[#999] mt-3">
              支持选择5个文件,允许的文件类型：png，jpg，gif，jpeg，且不超过1MB
            </div>
          </div>
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="flex">
          <el-button type="primary" class="w-[150px]" @click="submitSuggest">
            提交</el-button
          >
          <el-button class="w-[100px]" @click="onDialogClose">取消</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 回复 -->
    <!-- <el-dialog
      :model-value="suggestReplyFlag"
      title="回复他"
      @close="onDialogClose"
      width="900px"
      style="padding: 30px; border-radius: 16px"
      draggable
      align-center
    >
      <template #header>
        <div
          class="bg-[var(--el-color-primary-light-7)] text-appGreen absolute w-full h-[80px] -ml-[30px] -mt-[30px] rounded-t-2xl flex items-center"
        >
          <span class="ml-8 text-2xl font-bold"> 回复他~ </span>
        </div>
      </template>
      <div
        class="bg-[var(--el-color-primary-light-8)] p-3 rounded text-appGreen my-4 mt-16"
      >
        发现了个槽点？ 快快写下来让我看！
      </div>
      <el-form
        ref="suggestFormRef"
        :rules="suggestReplyRules"
        :model="suggestReplyForm"
      >
        <el-form-item label-position="top" label="回复" prop="title">
          <el-input
            v-model="suggestReplyForm.replyContent"
            maxlength="500"
            :rows="6"
            placeholder="回复内容..."
            show-word-limit
            type="textarea"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="flex">
          <el-button type="primary" class="w-[150px]" @click="submitSuggest">
            提交</el-button
          >
          <el-button class="w-[100px]" @click="onDialogClose">取消</el-button>
        </div>
      </template>
    </el-dialog> -->
  </div>
</template>
<script setup>
import Nav from '@/components/sdNav'
import bottom from '@/components/sdBottom/index.vue'
import { Delete, DeleteFilled } from '@element-plus/icons-vue'
import { ref, nextTick, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import { AppAPI, CategoryAPI } from '@/api/__generated__'
import to from 'await-to-js'
import { arrayToTree, addPropertyToTree } from '@/utils/dataProcess'
import { ElMessageBox, ElMessage } from 'element-plus'
import user from '@/store/modules/userInfo'

// 列表相关
const suggestList = ref([])
const loadingMore = ref(false)
const hasMore = ref(true)
const userInfo = ref({})

const form = reactive({
  category: [
    'GC-PIC-FK' // 反馈背景图
  ]
})
const suggestFormRef = ref()
const suggestBg = ref(null)
const suggestFlag = ref(false)
const suggestForm = ref({
  title: '',
  content: '',
  suggestType: 0,
  fileList: []
})

const suggestReplyForm = ref({
  // suggestReplyId: 0,
  suggestId: 0,
  replyContent: ''
  // replyTime: '',
  // replyUserId: 0,
  // replyUserName: ''
})

// 0所有 1是自己的
const queryForm = ref({
  page: 1,
  pageSize: 20,
  code: '',
  conditions: '',
  category: [],
  type: '',
  required: '',
  startTime: '',
  endTime: '',
  selfRecord: 0
})

const suggestRules = {
  title: [
    {
      required: true,
      message: '打哑谜可不算，要说，要大声说，并且最好是中文！',
      trigger: 'blur'
    }
  ],
  content: [
    {
      required: false,
      message: '请输入内容',
      trigger: 'blur'
    }
  ]
}
const suggestReplyRules = {
  replyContent: [
    {
      required: true,
      message: '打哑谜可不算，要说，要大声说，并且最好是中文！',
      trigger: 'blur'
    }
  ]
}

// 上传相关
const fileList = ref([])
const uploadRef = ref()
const uploadImgUrl = ref(
  import.meta.env.VITE_APP_BASE_API + 'app/sellingWare/upload'
)

// 文件大小限制 & 类型限制
const beforeUpload = (file) => {
  const isImage = [
    'image/jpeg',
    'image/png',
    'image/gif',
    'image/webp'
  ].includes(file.type)
  if (!isImage) {
    ElMessage.error('只能上传图片文件')
    return false
  }
  const isLt1M = file.size / 1024 / 1024 < 1
  if (!isLt1M) {
    ElMessage.error('文件大小不能超过 1MB')
    return false
  }
  return true
}

// 上传成功后，更新对应文件的 url 和 fileList，确保预览为后端真实地址
const handleUploadSuccess = (response, file, files) => {
  file.url = response.urls
  fileList.value = files
  suggestForm.value.fileList = files.map((f) => f.url)
}

const handleUploadError = (err, file, fileList) => {
  console.error('上传失败:', err, file)
  ElMessage.error(`文件 "${file.name}" 上传失败，请重试`)
}

const handleExceed = (exceedFiles, fileListCurrent) => {
  const limit = 5 // 限制最大文件数，根据el-upload limit设置
  const currentCount = fileListCurrent.length // 当前已选数量（不含本次）
  const exceedCount = exceedFiles.length // 本次超出数量
  const totalCount = currentCount + exceedCount // 总共选了多少个

  ElMessage.warning(
    `当前限制选择${limit}个文件，本次选择了${exceedCount}个文件，共选择了${totalCount}个文件，超出部分已被拒绝上传。`
  )
}

// 删除单个文件
const removeFile = (index) => {
  suggestForm.value.fileList.splice(index, 1)
  fileList.value.splice(index, 1)
}

const submitSuggest = async () => {
  const valid = await suggestFormRef.value.validate()
  if (!valid) return false
  console.log(suggestForm.value)
  const [err, res] = await to(AppAPI.createSuggestRecord(suggestForm.value))
  if (!err) {
    ElMessage.success('已添加反馈!')
    suggestFlag.value = false
    await nextTick()
    getList()
  }
}

const changeType = () => {
  queryForm.value.page = 1
  getList()
}

const getList = async (append = false) => {
  const [err, res] = await to(AppAPI.getSuggestRecordsByPage(queryForm.value))
  if (!err) {
    const records = res.data.records || []

    // 如果是追加模式，则拼接到原有列表
    if (append) {
      suggestList.value.push(...records)
    } else {
      suggestList.value = records
      suggestList.value.forEach((item) => {
        item.userName = null
      })
    }
    
    // 判断是否还有更多
    if (records.length < queryForm.value.pageSize) {
      hasMore.value = false
    } else {
      hasMore.value = true
    }
  }
}

// 加载更多
const loadMore = async () => {
  if (!hasMore.value) return
  loadingMore.value = true
  queryForm.value.page++
  await getList(true)
  loadingMore.value = false
}

// 获取用户信息
const getUser = async () => {
  const [err, res] = await to(AppAPI.getMarketUser())
  if (!err) {
    user().getUserInfo(res.data)
    userInfo.value = user().userInfo
  }
}

const init = async () => {
  const [err, res] = await to(AppAPI.getPicList(form))

  if (!err) {
    const data = res.data
    if (data['GC-PIC-FK']) {
      suggestBg.value = data['GC-PIC-FK'][0]
    }
  }

  await nextTick()
  await getList()
  await getUser()
}

const onDialogOpen = () => {
  if (suggestFormRef.value) {
    suggestFormRef.value.resetFields()
  }
  // 手动清空文件列表
  suggestForm.value.fileList = []
  fileList.value = []
  suggestFlag.value = true
}

const onDialogClose = () => {
  suggestFlag.value = false
}

const deleteSuggest = (val) => {
  ElMessageBox.confirm('确认删除删除该建议吗', '系统提示', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'warning'
  })
    .then(async () => {
      const [err, res] = await to(AppAPI.deleteSuggestRecord([val.suggestId]))
      if (!err) {
        ElMessage.success('删除反馈成功~')
        getList()
      }
    })
    .catch(() => {})
}
onMounted(() => {
  init()
})
</script>
<style scoped lang="scss">
:deep(.el-form-item__label) {
  font-weight: 500;
}

:deep(.rich-content img) {
  @apply max-w-full h-auto block rounded-md;
}

:deep(.rich-content iframe) {
  @apply w-full block rounded-md;
  aspect-ratio: 16/9; /* 16:9 宽高比 */
}
</style>
