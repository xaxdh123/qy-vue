<template>
  <div class="app-container" v-loading="submitLoading">
    <div v-if="initLoading" class="w-9/12 mx-auto">
      <el-skeleton :rows="17" animated />
    </div>
    <div v-else>
      <div class="flex items-center w-9/12 mx-auto">
        <router-link
          v-if="!props.showSubmit"
          :to="{ path: 'news' }"
          style="display: flex"
          class="hover:text-blue-500 transition-colors"
        >
          <el-icon :size="24" style="margin: auto">
            <Back />
          </el-icon>
          <h1>{{ title[route.name] }}</h1>
        </router-link>
        <h2 v-else>新增新闻</h2>
      </div>
      <el-row justify="center" class="mt-4">
        <el-col :span="16">
          <el-form
            ref="formRef"
            :label-width="100"
            :rules="rules"
            :model="form"
            label-position="right"
          >
            <el-col>
              <el-form-item label="标题" prop="title">
                <el-input
                  v-model="form.title"
                  placeholder="请输入新闻标题"
                  :disabled="isReadonly"
                />
              </el-form-item>
              <el-form-item label="分类" prop="companyInfoCateCode">
                <el-tree-select
                  v-model="form.companyInfoCateCode"
                  class="w-full"
                  :data="categories"
                  clearable
                  placeholder="请选择分类"
                  check-strictly
                  :disabled="isReadonly"
                  :render-after-expand="false"
                />
              </el-form-item>
              <el-form-item label="内容" prop="content">
                <el-input
                  v-model="form.content"
                  placeholder="请输入新闻内容"
                  :disabled="isReadonly"
                />
              </el-form-item>
              <el-form-item label="文件" prop="fileUrl">
                <el-upload
                  ref="upload"
                  :action="uploadImgUrl"
                  :limit="1"
                  :show-file-list="false"
                  :auto-upload="false"
                  :on-exceed="handleExceed"
                  :on-change="handleFileChange"
                  :before-upload="beforeUpload"
                  :disabled="isReadonly"
                  accept=".pdf,.mp4,.avi,.mov,.jpg,.jpeg,.png,.gif,.webp"
                >
                  <template #trigger>
                    <div class="w-full">
                      <!-- 上传区域 -->
                      <div
                        v-if="!previewFile"
                        class="border-[1px] border-dashed border-gray-300 rounded-lg w-[128px] h-[128px] text-center bg-gray-50 transition-colors flex flex-col items-center justify-center"
                        :class="
                          isReadonly
                            ? ''
                            : 'hover:border-blue-500 hover:bg-blue-50 cursor-pointer'
                        "
                      >
                        <div class="text-lg text-gray-400 mb-1">
                          <el-icon><Upload /></el-icon>
                        </div>
                        <div class="text-xs text-gray-600 mb-1">上传文件</div>
                        <div class="text-xs text-gray-400">
                          (PDF、视频、图片)
                        </div>
                      </div>

                      <!-- 文件预览区域 -->
                      <div
                        v-else
                        class="border-[1px] border-gray-300 rounded-lg w-[128px] h-[128px] cursor-pointer overflow-hidden relative group"
                      >
                        <!-- 图片预览 -->
                        <el-image
                          v-if="form.fileType === 2"
                          :src="previewFile"
                          class="w-full h-full"
                          :preview-src-list="[previewFile]"
                          fit="cover"
                          @click.stop
                        />

                        <!-- PDF 预览 -->
                        <div
                          v-else-if="form.fileType === 1"
                          @click.stop="showPreview"
                          class="w-full h-full flex items-center justify-center bg-gray-100"
                        >
                          <div class="text-center">
                            <div class="text-2xl text-red-500 mb-1">
                              <el-icon><Document /></el-icon>
                            </div>
                            <div class="text-xs text-gray-600">PDF文件</div>
                            <div class="text-xs text-gray-400">点击预览</div>
                          </div>
                        </div>

                        <!-- 视频预览 -->
                        <div
                          v-else-if="form.fileType === 0"
                          @click.stop="showPreview"
                          class="w-full h-full relative"
                        >
                          <video
                            :src="previewFile"
                            class="w-full h-full object-cover"
                            preload="metadata"
                          ></video>
                          <div
                            class="absolute inset-0 bg-black bg-opacity-30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <div class="text-white text-2xl">
                              <el-icon><VideoPlay /></el-icon>
                            </div>
                          </div>
                        </div>

                        <!-- 删除按钮 -->
                        <div
                          class="absolute top-1 right-1 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                          @click.stop="removeFile"
                          v-if="!isReadonly"
                        >
                          <el-icon><Close /></el-icon>
                        </div>
                      </div>
                    </div>
                  </template>
                </el-upload>
              </el-form-item>
              <el-form-item label="状态">
                <el-radio-group v-model="form.curStatus" :disabled="isReadonly">
                  <el-radio :label="0"> 启用 </el-radio>
                  <el-radio :label="-1"> 禁用 </el-radio>
                </el-radio-group>
              </el-form-item>
              <el-form-item label="详情">
                <el-row justify="center">
                  <el-col
                    :span="24"
                    :class="{
                      'h-full': true,
                      'pointer-events-none': route.name === 'DetailNews'
                    }"
                  >
                    <div id="editorId" style="min-height: 300px" />
                  </el-col>
                </el-row>
              </el-form-item>
            </el-col>
          </el-form>
        </el-col>
      </el-row>
    </div>
  </div>
  <!-- 非图片文件预览弹窗 -->
  <el-dialog
    v-model="previewVisible"
    width="80%"
    :before-close="closePreview"
    align-center="true"
  >
    <!-- PDF 预览 -->
    <iframe
      v-if="form.fileType === 1"
      :src="previewFile"
      class="w-full h-[80vh] border-0"
      title="PDF预览"
    ></iframe>

    <!-- 视频预览 -->
    <video
      v-else-if="form.fileType === 0"
      :src="previewFile"
      controls
      class="w-full h-[80vh] border-0"
      preload="metadata"
    ></video>
  </el-dialog>
</template>

<script setup>
import { AdminAPI, CategoryAPI } from '@api/index'
import { ElMessage, ElButton } from 'element-plus'
import { useRoute, useRouter } from 'vue-router'
import Quill from 'quill'
import { ROUTE_NAME_ENUM } from '@/utils/enum'
import selectShop from '@/components/selectShop'
import to from 'await-to-js'
import { request } from '@qiyin/utils'
import { useReload, useBottomBar } from '@qiyin/hooks'
import { nextTick, onMounted, ref } from 'vue'
import { arrayToTree, addPropertyToTree } from '@/utils/dataProcess'

// 文件预览相关
const baseUrl = import.meta.env.VITE_APP_BASE_API
const uploadImgUrl = ref(import.meta.env.VITE_APP_BASE_API + '/common/upload') // 上传的图片服务器地址
const previewFile = ref(null)
const fileType = ref('')
const upload = ref()

// 预览相关
const previewVisible = ref(false)

// 显示预览
const showPreview = () => {
  previewVisible.value = true
}

// 关闭预览
const closePreview = () => {
  previewVisible.value = false
}

// 删除文件
const removeFile = () => {
  previewFile.value = null
  fileType.value = ''
  form.value.fileUrl = null
  form.value.fileType = null
  upload.value.clearFiles()
}

const router = useRouter()
const title = reactive({
  AppendNews: '新增新闻',
  EditNews: '编辑新闻',
  DetailNews: '新闻详情'
})
const categories = ref([])

const route = useRoute()
const initLoading = ref(false)
const submitLoading = ref(false)
const quillEditor = shallowRef()
const props = defineProps({
  showSubmit: {
    type: Boolean,
    default: false
  }
})

const data = reactive({
  form: {
    companyNewsId: 0,
    title: '',
    content: '',
    companyInfoCateCode: '',
    createTime: '',
    curStatus: 0,
    isDel: 0,
    detailContent: '',
    fileUrl: '',
    fileType: null
  },
  rules: {
    title: [{ required: true, message: '标题不能为空', trigger: 'blur' }],
    companyInfoCateCode: [
      { required: true, message: '分类不能为空', trigger: 'blur' }
    ],
    content: [{ required: true, message: '内容不能为空', trigger: 'blur' }]
  }
})

const emit = defineEmits(['on-submit'])

const isEdit = computed(() => route.name === 'EditNews')
const isReadonly = computed(() => route.name === 'DetailNews')

const formRef = ref()

const { form, rules } = toRefs(data)
const content = ref('')

// 上传超过数量时
const handleExceed = (files) => {
  upload.value.clearFiles()
  const file = files[0]
  upload.value.handleStart(file)

  // 更新预览
  handleFileChange({ raw: file, status: 'ready' })
}

// 修改 handleFileChange
const handleFileChange = async (file) => {
  if (file.status === 'ready') {
    const type = getFileType(file.raw)
    form.value.fileType = type // 保存数字类型
    previewFile.value = URL.createObjectURL(file.raw)

    // 上传文件到服务器
    const formData = new FormData()
    formData.append('files', file.raw)

    try {
      const [err, res] = await to(
        request({
          url: '/permission-api/common/uploads',
          method: 'POST',
          data: formData
        })
      )

      if (!err) {
        // 上传成功，保存返回的 URL
        form.value.fileUrl = res.urls
        console.log('文件上传成功:', res)
      } else {
        ElMessage.error('文件上传失败')
        // 上传失败，清除预览和数据
        previewFile.value = null
        form.value.fileType = null
        form.value.fileUrl = null
        upload.value.clearFiles()
      }
    } catch (error) {
      ElMessage.error('文件上传失败')
      previewFile.value = null
      form.value.fileType = null
      form.value.fileUrl = null
      upload.value.clearFiles()
    }
  }
}

const beforeUpload = (file) => {
  const type = getFileType(file)

  // 检查文件格式
  if (type === null) {
    ElMessage.error('只支持 PDF、视频、图片格式')
    return false
  }

  // 检查文件大小（50MB）
  const isLt50M = file.size / 1024 / 1024 < 50
  if (!isLt50M) {
    ElMessage.error('文件大小不能超过 50MB')
    return false
  }

  return true
}
// 4. 文件类型判断 修改文件类型判断，返回数字
const getFileType = (file) => {
  const fileName = file.name.toLowerCase()
  if (fileName.endsWith('.pdf')) return 1 // PDF
  if (
    ['.mp4', '.avi', '.mov', '.webm', '.mkv'].some((ext) =>
      fileName.endsWith(ext)
    )
  )
    return 0 // 视频
  if (
    ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.bmp'].some((ext) =>
      fileName.endsWith(ext)
    )
  )
    return 2 // 图片
  return null // 未知类型
}

const getDefaultForm = () => ({
  companyNewsId: 0,
  title: '',
  content: '',
  companyInfoCateCode: '',
  createTime: '',
  curStatus: 0,
  isDel: 0,
  detailContent: '',
  fileUrl: '',
  fileType: null
})

const resetForm = () => {
  Object.assign(form.value, getDefaultForm())
  previewFile.value = null
  if (formRef.value) formRef.value.clearValidate()
}

/** 提交按钮 */
function submitForm() {
  submitLoading.value = true

  formRef.value.validate((valid) => {
    if (valid) {
      const run = isEdit.value ? AdminAPI.upNews : AdminAPI.saveNews
      // 拷贝一份数据，避免直接修改响应式对象
      const submitData = { ...form.value }
      submitData.detailContent = content.value

      if (!isEdit.value) {
        // 新增时不提交id
        delete submitData.companyNewsId
        submitData.createTime = new Date().toISOString()
      }
      run(submitData).then((response) => {
        ElMessage.success('提交成功')
        router.push({ name: ROUTE_NAME_ENUM.NEWS_ROUTE })
      })
    }
  })
  submitLoading.value = false
}

async function getType() {
  const res = await CategoryAPI.getCategoryList('companyInfo')
  const tree = arrayToTree(res.data, 'cateCode')
  addPropertyToTree(tree, 'cateName', 'cateCode')
  categories.value = tree
}

if (route.name !== ROUTE_NAME_ENUM.NEWS_DETAIL_ROUTE) {
  useBottomBar((h) => {
    return h(
      'div',
      {
        style: {
          paddingLeft: '30px'
        }
      },
      [
        h(
          ElButton,
          {
            type: 'primary',
            loading: submitLoading.value,
            onClick: () => {
              submitForm()
            }
          },
          { default: () => '提交' }
        )
      ]
    )
  })
}

const initQuillEditor = async () => {
  quillEditor.value = new Quill('#editorId', {
    theme: 'snow',
    modules: {
      toolbar: {
        container: [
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
        ],
        handlers: {
          video: function () {
            const input = document.createElement('input')
            input.setAttribute('type', 'file')
            input.setAttribute('accept', 'video/*')
            input.click()
            input.onchange = async () => {
              const file = input.files[0]
              if (!file) return
              // 这里调用你的上传接口
              // const url = await // 这里用 FormData 上传到你的后端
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
                let range = quillEditor.value.getSelection()
                if (!range) {
                  const length = quillEditor.value.getLength()
                  range = { index: length, length: 0 }
                }
                quillEditor.value.insertEmbed(
                  range.index,
                  'video',
                  res.urls,
                  Quill.sources.USER
                )
                quillEditor.value.setSelection(range.index + 1)
              } else {
                ElMessage.error('上传失败')
              }
            }
          }
        }
      }
    }
  })
  await nextTick()
  quillEditor.value.getModule('toolbar').addHandler('image', async function () {
    quillEditor.value.focus()

    let range = quillEditor.value.getSelection()
    if (!range) {
      const length = quillEditor.value.getLength()
      range = { index: length, length: 0 }
    }

    const input = document.createElement('input')
    input.setAttribute('type', 'file')
    input.setAttribute('accept', 'image/*')
    input.setAttribute('multiple', true)
    input.click()

    input.onchange = async function () {
      const files = Array.from(input.files)
      if (!files.length) return

      const validTypes = ['png', 'jpg', 'jpeg', 'gif', 'webp']
      const maxSizeMB = 5
      const uploadQueue = files.filter((file) => {
        const ext = file.name.split('.').pop().toLowerCase()
        if (!validTypes.includes(ext)) {
          ElMessage.warning(`文件 ${file.name} 类型不合法`)
          return false
        }
        if (file.size / 1024 / 1024 > maxSizeMB) {
          ElMessage.warning(`文件 ${file.name} 超过 ${maxSizeMB}MB`)
          return false
        }
        return true
      })

      let insertIndex = range.index

      for (const file of uploadQueue) {
        const formData = new FormData()
        formData.append('files', file)

        try {
          const [err, res] = await to(
            request({
              url: '/permission-api/common/uploads',
              method: 'POST',
              data: formData
            })
          )

          if (!err) {
            // 插入图片
            quillEditor.value.insertEmbed(insertIndex, 'image', res.urls)
            insertIndex += 1
          }
        } catch (err) {
          ElMessage.error(`上传 ${file.name} 失败`)
        }

        // 等待一下再处理下一个，避免触发服务端限流（可选加延迟）
        await new Promise((resolve) => setTimeout(resolve, 300)) // 300ms 间隔
      }

      quillEditor.value.setSelection(insertIndex)
    }
  })

  await nextTick()

  // 2. 监听内容变化，实时同步到 content
  quillEditor.value.on('text-change', function () {
    content.value = quillEditor.value.root.innerHTML
  })

  // 设置 quillEditor 的默认值为
  if (form?.value?.detailContent) {
    quillEditor.value.root.innerHTML = content.value
  }
}

async function init() {
  initLoading.value = true
  resetForm()

  await getType()
  await nextTick()

  if (
    route.name === ROUTE_NAME_ENUM.NEWS_EDIT_ROUTE ||
    route.name === ROUTE_NAME_ENUM.NEWS_DETAIL_ROUTE
  ) {
    if (route.query?.newId) {
      const res = await AdminAPI.getNewsDetail(route.query?.newId)
      Object.assign(form.value, res.data)
      content.value = res.data.detailContent
      // 处理文件回显
      if (res.data.fileUrl) {
        form.value.fileUrl = res.data.fileUrl
        form.value.fileType = res.data.fileType

        // 设置预览文件
        previewFile.value = res.data.fileUrl

        // 如果有文件类型，可以设置预览
        if (res.data.fileType !== null) {
          // 文件已经上传到服务器，直接使用 URL
          console.log('文件回显:', res.data.fileUrl, res.data.fileType)
        }
      }
    }
  } else {
    form.value = {
      companyNewsId: 0,
      title: '',
      content: '',
      companyInfoCateCode: '',
      createTime: '',
      curStatus: 0,
      isDel: 0,
      detailContent: '',
      fileUrl: '',
      fileType: null
    }
  }

  // await nextTick()
  // if (quillEditor.value) {
  //   quillEditor.value.root.innerHTML = form.value.detailContent
  // }

  initLoading.value = false
}

onActivated(async () => {
  await init()

  // 如果编辑器还没有初始化，则初始化编辑器
  if (!quillEditor.value) {
    await nextTick()
    await initQuillEditor()
  } else {
    // 如果编辑器已存在，更新内容
    if (content.value) {
      quillEditor.value.root.innerHTML = content.value
    } else {
      // 如果没有内容，确保编辑器是空的
      quillEditor.value.root.innerHTML = ''
    }
  }
})

function destroyQuill() {
  if (quillEditor.value) {
    quillEditor.value = null
    const editorDom = document.getElementById('editorId')
    if (editorDom) editorDom.innerHTML = ''
  }
}

onDeactivated(destroyQuill)
</script>
<style scoped>
.el-icon.avatar-uploader-icon {
  font-size: 28px;
  color: #8c939d;
  width: 128px;
  height: 128px;
  text-align: center;
}
.ware {
  text-align: center;
  font-size: 12px;
  position: relative;
  margin-right: 10px;

  .del {
    right: -10px;
    top: -10px;
  }

  .desc {
    margin-left: 5px;
    padding-right: 5px;
    width: 98%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    /* 或 nowrap, 这取决于你想要省略的文本是否换行 */
  }
}
</style>
