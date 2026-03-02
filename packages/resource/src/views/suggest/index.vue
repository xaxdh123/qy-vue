<template>
  <div class="mx-auto w-9/12">
    <router-link
      :to="{ name: 'SuggestList' }"
      class="my-4 inline-flex items-center hover:text-blue-500 transition-colors"
    >
      <el-icon :size="24" class="mr-2">
        <Back />
      </el-icon>
      <h2 class="my-0">
        {{ route.meta.title }}
      </h2>
    </router-link>
    <div v-if="!!initLoading">
      <el-skeleton :rows="17" animated />
    </div>
    <div v-else class="mt-8">
      <el-form
        ref="formRef"
        :label-width="80"
        :rules="rules"
        :model="form"
        label-position="right"
      >
        <div class="gap-x-20 items-start">
          <el-form-item label="标题" prop="title">
            <el-input
              v-model="form.title"
              placeholder="请输入标题"
              :disabled="isDetail"
            />
          </el-form-item>
          <el-row>
            <el-col :span="11">
              <el-form-item label="接收者">
                <div class="content-wrapper">
                  <span v-if="userList.length">
                    <el-tag
                      v-for="iitem in userList"
                      :key="iitem.userId"
                      style="margin-right: 4px"
                    >
                      {{ iitem.nickName }}
                    </el-tag>
                    <el-button
                      size="small"
                      type="primary"
                      @click="dialogOpen = true"
                      :disabled="isDetail"
                      class="ml-1"
                    >
                      修改
                    </el-button>
                  </span>
                  <span v-else style="margin-right: 4px">
                    <el-tag type="info">无</el-tag>
                    <el-button
                      size="small"
                      type="primary"
                      @click="dialogOpen = true"
                      class="ml-1"
                      :disabled="isDetail"
                    >
                      添加
                    </el-button>
                  </span>
                </div>
              </el-form-item>
            </el-col>
            <el-col :span="2"></el-col>
            <el-col :span="11">
              <el-form-item label="提交类型" prop="suggestType">
                <el-radio-group v-model="form.suggestType" :disabled="isDetail">
                  <el-radio :label="0" size="large"> 意见反馈 </el-radio>
                  <el-radio :label="1" size="large"> 举报 </el-radio>
                </el-radio-group>
              </el-form-item>
            </el-col>
          </el-row>
          <el-form-item label="上传文件" prop="answerFile">
            <!-- <el-upload
              class="w-full"
              :action="uploadFileUrl"
              :show-file-list="false"
              name="files"
              :on-success="onSuccess"
              multiple
            >
              <el-input
                v-model="form.answerFile"
                placeholder="请点击上传文件"
                :disabled="isDetail"
              />
            </el-upload> -->
            <el-upload
              class="upload-demo"
              drag
              :action="uploadFileUrl"
              multiple
               name="multipartFiles"
              :on-success="onSuccess"
              :on-error="onError"
              :on-remove="removeFile"
              :disabled="isDetail"
              :show-file-list="false"
            >
              <el-icon class="el-icon--upload"><upload-filled /></el-icon>
              <div class="el-upload__text">
                拖拽文件到此处或 <em>点击上传</em>
              </div>
              <!-- <template #tip>
                <div class="el-upload__tip">
                  jpg/png files with a size less than 500kb
                </div>
              </template>-->
            </el-upload>
          </el-form-item>
          <el-upload-list
            v-if="form.fileList && form.fileList.length"
            class="el-upload-list--text"
            :files="form.fileList"
            :show-remove="!isDetail"
            :on-remove="removeFile"
          >
            <div
              class="flex items-center space-x-2 py-1 px-2 rounded hover:bg-gray-50 justify-between text-[12px] pl-[80px]"
              v-for="file in form.fileList"
            >
              <div>
                <el-icon><document /></el-icon>
                <a
                  :href="file.url"
                  class="underline ml-2 text-[#606266] hover:text-blue-500"
                  target="_blank"
                  rel="noopener"
                  :title="file.name"
                  >{{ file.name }}</a
                >
              </div>

              <el-button
                v-if="!isDetail"
                type="text"
                size="small"
                @click.stop="removeFile(file)"
                icon="el-icon-delete"
                style="color: #f56c6c"
                >删除</el-button
              >
            </div>
          </el-upload-list>
        </div>
        <el-row>
          <el-col :span="24" class="h-full">
            <h3 class="font-bold text-sm pl-[40px]">内容</h3>
            <div id="editorId" style="min-height: 200px" />
            <!-- <QuillEditor
              id="editorId"
              ref="quillEditor"
              v-model:content="form.content"
              theme="snow"
              toolbar="full"
              contentType="html"
              :readOnly="isDetail"
              style="min-height: 200px"
              @click="clickDtitor"
            /> -->
          </el-col>
        </el-row>
      </el-form>
    </div>
    <SelectUser
      v-if="dialogOpen"
      :open="dialogOpen"
      :data="userList"
      @close="dialogOpen = false"
      @save="saveUser"
    ></SelectUser>
  </div>
</template>
<script setup>
import { SuggestAPI } from '@api/index'
import { useReload, usePageTitle, afterSubmit, useBottomBar } from '@/hooks'
// import { getPostcode } from '@/utils/postcode'
import { useRequest } from 'vue-request'
import { ElButton, ElMessage } from 'element-plus'
// import logItem from '@/components/Log'
import to from 'await-to-js'
import { onActivated } from 'vue'
import SelectUser from './components/selectUser.vue'
import { nextTick, onMounted, shallowRef } from 'vue'
import Quill from 'quill'
const useSubmit = afterSubmit()
const submitLoading = ref(false)
const dialogOpen = ref(false)

const title = usePageTitle({
  ['EditSuggest']: '编辑建议记录',
  ['DetailSuggest']: '建议记录详情',
  ['AppendSuggest']: '新增建议记录'
})
const userList = ref([])
const router = useRouter()
const route = useRoute()
const isEdit = computed(() => route.name === 'EditSuggest')
const isDetail = computed(() => route.name === 'DetailSuggest')

const uploadFileUrl = ref(
  import.meta.env.VITE_APP_BASE_API +'upload'
)
const { run, data, error } = useRequest(
  isEdit.value ? SuggestAPI.updateSuggestRecord : SuggestAPI.createSuggestRecord
)
const asks = ref([])
const quillEditor = shallowRef()
const content = ref('ces')
const initLoading = ref(true)
const detail = ref(null)
const formRef = ref(null)
const isCopyValue = ref(route.query.code)
const form = reactive({
  title: '',
  content: '',
  suggestType: 0,
  recvUserId: '',
  fileList: []
})

const rules = reactive({
  title: [
    {
      required: true,
      message: '缺少标题',
      trigger: 'blur'
    }
  ]
})

useBottomBar((h) => {
  return (
    !isDetail.value &&
    h(
      ElButton,
      {
        type: 'primary',
        loading: submitLoading.value,
        onClick() {
          submit()
        }
      },
      { default: () => '提交' }
    )
  )
})

function clickDtitor() {
  quillEditor.value.focus()
}

function onSuccess(file) {
  if(file.code==200){
    form.fileList.push(file.urls)
  form.fileList = form.fileList.map((item, idx) => ({
    name: typeof item === 'string' ? item.split('/').pop() : item.name,
    url: typeof item === 'string' ? item : item.url,
    status: 'success',
    uid: idx
  }))
  ElMessage.success('上传成功')
  }else{
    ElMessage.error(file.msg?file.msg:'上传失败') 
  }
 
}
const onError = (err) => {
  ElMessage.error(err)
}
async function init() {
  initLoading.value = false
  if (route.query.code) {
    isCopyValue.value = route.query.code
    const res = await SuggestAPI.getSuggestRecordDetail({
      suggestId: route.query.code
    })
    Object.assign(form, res.data)
    userList.value = [
      { nickName: res.data.recvUserName, userId: res.data.recvUserId }
    ]
    form.fileList = form.fileList.map((item, idx) => ({
      name: typeof item === 'string' ? item.split('/').pop() : item.name,
      url: typeof item === 'string' ? item : item.url,
      status: 'success',
      uid: idx
    }))
  }
}
const emit = defineEmits(['on-submit'])

async function submit() {
  if (userList.value.length == 0) return ElMessage.error('请选择接收者')
  if (!formRef.value) return
  const valid = await formRef.value.validate()
  if (!valid) return
  submitLoading.value = true
  try {
    const body = {
      ...form,
      fileList: form.fileList.map((i) => i.url),
      recvUserId: userList.value[0].userId,
      content:quillEditor.value.getSemanticHTML()
    }
    const res = await run(body)
    submitLoading.value = false
    if (error.value) return
    ElMessage.success('提交成功')
    useSubmit({ to: 'SuggestList' })
  } catch (err) {
    submitLoading.value = false
  }

  // router.push({ name: ROUTE_NAME_ENUM.FACTORY_ADDRESS_ROUTE })
}
const removeFile = (file) => {
  if (isDetail.value) return
  form.fileList = form.fileList.filter((i) => i.url != file.url)
}
const saveUser = (val) => {
  dialogOpen.value = false
  userList.value = val
}
onActivated(() => {
  if (route.name !== 'AppendSuggest') {
    if (isCopyValue.value !== route.query.code) {
      isCopyValue.value = route.query.code
      init()
    }
  } else {
    if (route.query.category) {
      form.bookCateCode = route.query.category
    }
  }
})
onMounted(async () => {
 await init()
  quillEditor.value = new Quill('#editorId', {
    theme: 'snow',
    modules: {
      toolbar: [
        ['bold', 'italic', 'underline', 'strike'], // 加粗，斜体，下划线，删除线
        ['blockquote', 'code-block'], // 引用，代码块

        [{ header: 1 }, { header: 2 }], // 标题级别
        [{ list: 'ordered' }, { list: 'bullet' }], // 有序列表，无序列表
        [{ script: 'sub' }, { script: 'sup' }], // 下标，上标
        [{ indent: '-1' }, { indent: '+1' }], // 减少缩进，增加缩进
        [{ direction: 'rtl' }], // 文字方向

        [{ size: ['small', false, 'large', 'huge'] }], // 字号
        [{ header: [1, 2, 3, 4, 5, 6, false] }], // 标题级别

        [{ color: [] }, { background: [] }], // 文字颜色，背景颜色
        [{ font: [] }], // 字体
        [{ align: [] }], // 对齐方式

        ['clean'], // 清除格式

        ['link', 'video', 'image'] // 链接，图片，视频
      ]
    }
  })
  await nextTick()
  quillEditor.value.getModule('toolbar').addHandler('image', async function () {
    // 确保编辑器获得焦点
    quillEditor.value.focus()

    // 获取当前选区，如果没有则设置为文档末尾
    let range = quillEditor.value.getSelection()
    if (!range) {
      const length = quillEditor.value.getLength()
      range = { index: length, length: 0 }
    }

    const input = document.createElement('input')
    input.setAttribute('type', 'file')
    input.setAttribute('accept', 'image/*')
    input.click()

    input.onchange = async function () {
      const file = input.files[0]
      if (!file) return

      // 验证文件类型
      const fileName = file.name.split('.')
      const fileExt = fileName[fileName.length - 1].toLowerCase()
      const validTypes = ['png', 'jpg', 'jpeg', 'gif', 'webp']
      if (!validTypes.includes(fileExt)) {
        ElMessage.error('请上传图片格式文件!')
        return
      }

      // 验证文件大小 (5MB)
      if (file.size / 1024 / 1024 > 5) {
        ElMessage.error('上传文件大小不能超过5MB!')
        return
      }

      const formData = new FormData()
      formData.append('files', file)

      const [err, res] = await to(
        request({
          url: '/permission-api/common/uploads',
          method: 'POST',
          data: formData
        })
      )

      if (!err) {
        quillEditor.value.insertEmbed(range.index, 'image', res.urls)
        quillEditor.value.setSelection(range.index + 1)
      } else {
        ElMessage.error('上传失败')
      }
    }
  })
  await nextTick()
  // 设置 quillEditor 的默认值为 props.detail?.sellingWareIntroduce
  if (form.content) {
    quillEditor.value.root.innerHTML =form.content
  }
})



// useReload('knowledgeId',init)
</script>
<style scoped langg="scss">
:deep(.el-upload) {
  width: 100%;
}
/* :deep(.ql-editor p) {
  min-height: 200px !important;
} */
.content-wrapper {
  border: 1px solid #dfdfdf;
  width: 100%;
  border-radius: 4px;
  padding: 0px 8px 3px;
}
:deep(.upload-demo) {
  width: 100%;
}
:deep(.el-radio-group .el-radio) {
  display: flex;
  align-items: center;
  height: 30px;
}
</style>
