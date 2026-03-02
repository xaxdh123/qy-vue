<template>
  <div class="app-container" v-loading="submitLoading">
    <div v-if="initLoading" class="w-9/12 mx-auto">
      <el-skeleton :rows="17" animated />
    </div>
    <div v-else>
      <div class="flex items-center w-9/12 mx-auto">
        <router-link
          v-if="!props.showSubmit"
          :to="{ path: 'address' }"
          style="display: flex"
          class="hover:text-blue-500 transition-colors"
        >
          <el-icon :size="24" style="margin: auto">
            <Back />
          </el-icon>
          <h1>{{ title[route.name] }}</h1>
        </router-link>
        <h2 v-else>新增地址</h2>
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
              <el-form-item label="公式标题" prop="companyTitle">
                <el-input
                  v-model="form.companyTitle"
                  placeholder="请输入公式标题"
                  :disabled="isReadonly"
                />
              </el-form-item>
              <!-- <el-form-item label="分类" prop="companyInfoCateCode">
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
              </el-form-item> -->
              <el-form-item label="公司地址" prop="companyAddr">
                <el-input
                  v-model="form.companyAddr"
                  placeholder="请输入公司地址"
                  :disabled="isReadonly"
                />
              </el-form-item>
              <el-form-item label="联系电话" prop="companyPhone">
                <el-input
                  v-model="form.companyPhone"
                  placeholder="请输入联系电话"
                  :disabled="isReadonly"
                />
              </el-form-item>
              <el-form-item
                label="公司图标"
                prop="companyIcon"
                class="font-bold"
              >
                <el-upload
                  class="avatar-uploader"
                  :action="uploadFileUrl"
                  :show-file-list="false"
                  :on-success="handleAvatarSuccess"
                  :on-error="handleAvatarError"
                  :before-upload="beforeAvatarUpload"
                  name="multipartFiles"
                  :disabled="isReadonly"
                >
                  <div v-if="form.companyIcon && !isVideo">
                    <img :src="form.companyIcon" class="avatar" />
                    <span
                      class="icon-[icon-park-outline--close-one] absolute top-1 right-1 w-5 h-5 text-red-500 close-btn"
                      role="img"
                      aria-hidden="true"
                      @click.stop="removePic"
                    ></span>
                  </div>
                  <div v-else-if="isVideo">
                    <video
                      class="avatar h-full w-full"
                      :src="form.companyIcon"
                    ></video>
                    <span
                      class="icon-[icon-park-outline--close-one] absolute top-1 right-1 w-5 h-5 text-red-500 close-btn"
                      role="img"
                      aria-hidden="true"
                      @click.stop="removePic"
                    ></span>
                  </div>
                  <el-icon v-else class="avatar-uploader-icon">
                    <Plus />
                  </el-icon>
                </el-upload>
              </el-form-item>
              <!-- <el-form-item label="状态">
                <el-radio-group v-model="form.curStatus" :disabled="isReadonly">
                  <el-radio :label="0"> 启用 </el-radio>
                  <el-radio :label="-1"> 禁用 </el-radio>
                </el-radio-group>
              </el-form-item> -->
              <!-- <el-form-item label="详情" class="font-bold">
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
              </el-form-item> -->
            </el-col>
          </el-form>
        </el-col>
      </el-row>
    </div>
  </div>
</template>

<script setup>
import { AdminAPI, CategoryAPI } from '@api/index'
import { ElMessage, ElButton } from 'element-plus'
import { useRoute, useRouter } from 'vue-router'
import Quill from 'quill'
import { ROUTE_NAME_ENUM } from '@/utils/enum'
import selectShop from '@/components/selectShop'
import { useReload, useBottomBar } from '@qiyin/hooks'
import { nextTick, onMounted, ref } from 'vue'
import { arrayToTree, addPropertyToTree } from '@/utils/dataProcess'
import { compressImage } from '@qiyin/utils'

const router = useRouter()
const title = reactive({
  AppendAddress: '新增地址',
  EditAddress: '编辑地址',
  DetailAddress: '地址详情'
})
const categories = ref([])
const uploadFileUrl = ref(
  import.meta.env.VITE_APP_BASE_API + 'app/sellingWare/upload'
)
const route = useRoute()
const dialogFlag = ref(false)
const goodsList = ref([])
const initLoading = ref(false)
const submitLoading = ref(false)
const quillEditor = ref(null)
const props = defineProps({
  showSubmit: {
    type: Boolean,
    default: false
  }
})

const detailContent = ref('')
const phoneValidator = (rule, value, callback) => {
  if (!value) {
    callback(new Error('联系电话不能为空'))
  } else if (
    // 手机号
    !/^1[3-9]\d{9}$/.test(value) &&
    // 座机号（区号可带或不带“-”，3-4位区号+7-8位号码，可选分机号）
    !/^0\d{2,3}-?\d{7,8}(-\d{1,4})?$/.test(value)
  ) {
    callback(new Error('请输入正确的手机号或座机号'))
  } else {
    callback()
  }
}
const data = reactive({
  form: {
    id: 0,
    companyIcon: '',
    companyTitle: '',
    companyPhone: '',
    companyAddr: ''
  },
  rules: {
    companyTitle: [
      { required: true, message: '公司标题不能为空', trigger: 'blur' }
    ],
    companyIcon: [
      { required: true, message: '公司图标不能为空', trigger: 'blur' }
    ],
    companyPhone: [
      { required: true, message: '联系电话不能为空', trigger: 'blur' },
      { validator: phoneValidator, trigger: 'blur' }
    ],
    companyAddr: [{ required: true, message: '地址不能为空', trigger: 'blur' }]
  }
})

const fileType = ref([
  'png',
  'jpeg',
  'jpg',
  'gif',
  'bmp',
  'tiff',
  'svg',
  'webp',
  'heic'
])
const allFileType = ref([
  'png',
  'jpeg',
  'jpg',
  'gif',
  'bmp',
  'tiff',
  'svg',
  'webp',
  'heic',
  'mp4',
  'avi',
  'rmvb'
])

const emit = defineEmits(['on-submit'])

const isEdit = computed(() => route.name === 'EditAddress')
const isReadonly = computed(() => route.name === 'DetailAddress')
const isVideo = ref(false)
const formRef = ref()

const { form, rules } = toRefs(data)

const getDefaultForm = () => ({
  id: 0,
  companyIcon: '',
  companyTitle: '',
  companyPhone: '',
  companyAddr: ''
})

const resetForm = () => {
  Object.assign(form.value, getDefaultForm())
  if (formRef.value) formRef.value.clearValidate()
}

const removePic = () => {
  form.value.companyIcon = ''
  isVideo.value = false
}
// 上传图片图片
const handleAvatarSuccess = (file, res) => {
  console.log(file, res)

  form.value.companyIcon = file.urls

  ElMessage.success('上传成功')
}

const handleAvatarError = (file) => {
  ElMessage.error('上传失败')
}

const beforeAvatarUpload = async (file) => {
  if (fileType.value.length) {
    const fileName = file.name.split('.')
    const fileExt = fileName[fileName.length - 1]
    if (!(allFileType.value.indexOf(fileExt) >= 0)) {
      ElMessage.error('格式错误')
      return false
    }
    const isTypeOk = fileType.value.indexOf(fileExt) >= 0
    if (!isTypeOk) {
      isVideo.value = true
    } else {
      file = await compressImage(file, {}, 1500)
      isVideo.value = false
    }
  }
}

/** 提交按钮 */
function submitForm() {
  submitLoading.value = true

  formRef.value.validate((valid) => {
    if (valid) {
      const run = isEdit.value ? AdminAPI.upAddr : AdminAPI.saveAddr
      // 拷贝一份数据，避免直接修改响应式对象
      const submitData = { ...form.value }
      if (!isEdit.value) {
        // 新增时不提交id
        delete submitData.id
      }
      run(submitData).then((response) => {
        ElMessage.success('提交成功')
        router.push({ name: ROUTE_NAME_ENUM.ADDRESS_ROUTE })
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

if (route.name !== ROUTE_NAME_ENUM.ADDRESS_DETAIL_ROUTE) {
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
  if (quillEditor.value) return // 已初始化不再重复
  await nextTick()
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

  // 2. 监听内容变化，实时同步到 content
  quillEditor.value.on('text-change', function () {
    form.value.detailContent = quillEditor.value.root.innerHTML
  })

  console.log(123122, form.value.detailContent)
  // 设置 quillEditor 的默认值为
  if (form.value.detailContent) {
    quillEditor.value.root.innerHTML = form.value.detailContent
  }
}

async function init() {
  await getType()
  resetForm()
  initLoading.value = true
  if (route.name === ROUTE_NAME_ENUM.ADDRESS_EDIT_ROUTE) {
    if (route.query?.address) {
      console.log(route.query?.address)
      Object.assign(form.value, JSON.parse(route.query?.address))
      console.log(form.value)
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
      detailContent: ''
    }
  }

  await nextTick()
  // if (quillEditor.value) {
  //   quillEditor.value.root.innerHTML = form.value.detailContent
  // }

  initLoading.value = false
}

onActivated(async () => {
  await init()
  // 如果编辑器还没有初始化，则初始化编辑器
  // if (!quillEditor.value) {
  //   await nextTick()
  //   // await initQuillEditor()
  // } else {
  //   // 如果编辑器已存在，更新内容
  //   if (content.value) {
  //     quillEditor.value.root.innerHTML = content.value
  //   } else {
  //     // 如果没有内容，确保编辑器是空的
  //     quillEditor.value.root.innerHTML = ''
  //   }
  // }
})
</script>
<style scoped>
:deep(.avatar-uploader .el-upload) {
  border: 1px dashed var(--el-border-color);
  border-radius: 6px;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  transition: var(--el-transition-duration-fast);
}

.avatar-uploader .el-upload:hover {
  border-color: var(--el-color-primary);
}

.el-icon.avatar-uploader-icon {
  font-size: 28px;
  color: #8c939d;
  width: 128px;
  height: 128px;
  text-align: center;
}

.avatar-uploader .avatar {
  width: 128px;
  height: 128px;
  display: block;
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
