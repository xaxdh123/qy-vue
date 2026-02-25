<template>
  <div class="app-container">
    <!-- <div v-if="initLoading" class="w-9/12 mx-auto">
      <el-skeleton :rows="17" animated />
    </div> -->
    <div>
      <el-row justify="center" class="m-4">
        <el-col :span="18">
          <router-link
            :to="{ name: ROUTE_NAME_ENUM.IAMGE_ROUTE }"
            class="hover:text-blue-500 transition-colors"
          >
            <el-icon :size="24" style="margin: auto">
              <Back />
            </el-icon>
            <span class="text-3xl ml-2">{{ title[route.name] }}</span>
          </router-link>
        </el-col>
      </el-row>
      <el-row justify="center">
        <el-col :span="18">
          <el-form
            ref="formRef"
            :label-width="85"
            :rules="rules"
            :model="form"
            label-position="right"
          >
            <el-row>
              <el-col class="ml-4 text-lg mb-4 font-semibold">内容</el-col>
            </el-row>
            <el-row justify="space-between">
              <el-col :span="11">
                <el-form-item
                  label="分类"
                  prop="picBelongType"
                  :disabled="isReadonly"
                >
                  <el-tree-select
                    v-model="form.picBelongType"
                    class="w-full"
                    :data="categories"
                    clearable
                    placeholder="请选择分类"
                    check-strictly
                    :disabled="isReadonly"
                    :render-after-expand="false"
                  />
                  <!-- <el-select
                    v-model="form.picBelongType"
                    class="w-full"
                    placeholder="请选择处理类型"
                    check-strictly
                    clearable
                    :disabled="isReadonly"
                    :render-after-expand="false"
                  >
                    <el-option
                      v-for="iitem in categories"
                      :key="iitem.picCateCode"
                      :value="iitem.picCateCode"
                      :label="iitem.picCateName"
                    ></el-option>
                  </el-select> -->
                </el-form-item>
                <el-form-item label="排序" prop="sortNo">
                  <el-input
                    v-model="form.sortNo"
                    placeholder="请输入排序"
                    :disabled="isReadonly"
                  />
                </el-form-item>
                <el-form-item label="分销商" prop="picBelongDistributorCode">
                  <el-select
                    v-model="form.picBelongDistributorCode"
                    style="width: 100%"
                    :disabled="isReadonly"
                  >
                    <el-option
                      v-for="item in distributorList"
                      :key="item.code"
                      :label="item.value"
                      :value="item.code"
                    />
                  </el-select>
                </el-form-item>
                <el-form-item label="启用">
                  <el-radio-group
                    v-model="form.curStatus"
                    :disabled="isReadonly"
                  >
                    <el-radio
                      v-for="dict in sysNormalDisable"
                      :key="dict.value"
                      :label="dict.value"
                    >
                      {{ dict.label }}
                    </el-radio>
                  </el-radio-group>
                </el-form-item>
              </el-col>
              <el-col :span="11">
                <el-form-item label="标题" prop="picText">
                  <el-input
                    v-model="form.picText"
                    placeholder="请输入文本"
                    :disabled="isReadonly"
                  />
                </el-form-item>
                <el-form-item label="内容">
                  <el-input
                    v-model="form.value"
                    placeholder="请输入文本"
                    :disabled="isReadonly"
                  />
                </el-form-item>
                <el-form-item label="图片/视频" prop="picUrl">
                  <el-upload
                    class="avatar-uploader"
                    :action="uploadFileUrl"
                    :show-file-list="false"
                    :on-success="handleAvatarSuccess"
                    :before-upload="beforeAvatarUpload"
                    name="multipartFiles"
                    :disabled="isReadonly"
                  >
                    <div v-if="form.picUrl && !isVideo">
                      <img :src="form.picUrl" class="avatar" />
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
                        :src="form.picUrl"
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
              </el-col>
            </el-row>
            <el-row>
              <el-col class="ml-4 text-lg mb-4 font-semibold">链接跳转</el-col>
            </el-row>
            <el-row justify="space-between">
              <el-col :span="11">
                <el-form-item label="跳转类型">
                  <el-select
                    v-model="form.jump.jumpType"
                    class="w-full"
                    placeholder="请选择类型"
                    check-strictly
                    clearable
                    :disabled="isReadonly"
                    :render-after-expand="false"
                    @change="changeJumpType"
                  >
                    <el-option
                      v-for="iitem in categoriesRed"
                      :key="iitem.globalKey"
                      :value="iitem.globalKey"
                      :label="iitem.globalValue"
                    ></el-option>
                  </el-select>
                </el-form-item>

                <el-form-item label="启用">
                  <el-radio-group
                    v-model="form.jump.curStatus"
                    :disabled="isReadonly"
                  >
                    <el-radio
                      v-for="dict in sysNormalDisable"
                      :key="dict.value"
                      :label="dict.value"
                    >
                      {{ dict.label }}
                    </el-radio>
                  </el-radio-group>
                </el-form-item>
              </el-col>
              <el-col :span="11">
                <el-form-item label="跳转内容">
                  <el-input
                    :placeholder="jumpToDescription"
                    :disabled="isReadonly"
                    v-model="form.jump.jumpContent"
                    placeholder="请输入跳转内容"
                  />
                </el-form-item>
              </el-col>
            </el-row>
            <el-row class="mt-4">
              <el-col class="ml-4 text-lg mb-4 font-semibold">详情</el-col>
            </el-row>
            <el-row justify="center">
              <el-col
                :span="23"
                :class="{
                  'h-full': true,
                  'pointer-events-none': route.name === 'DetailImage'
                }"
              >
                <div id="editorId" style="min-height: 300px" />
              </el-col>
            </el-row>
          </el-form>
        </el-col>
      </el-row>
    </div>
  </div>
</template>
<script setup>
import {
  ref,
  reactive,
  defineProps,
  defineEmits,
  onActivated,
  nextTick,
  onUnmounted
} from 'vue'
import { arrayToTree, addPropertyToTree } from '@/utils/dataProcess'
import { ROUTE_NAME_ENUM } from '@/utils/enum'
import { useBottomBar, useReload } from '@/hooks'
import { ElMessage, ElButton } from 'element-plus'
import { useRoute, useRouter } from 'vue-router'
import to from 'await-to-js'
import Quill from 'quill'
import { request } from '@qiyin/utils'
import { AdminAPI, AppAPI } from '@/api/__generated__'
import { compressImage } from '@qiyin/utils'
import useUserStore from '@/store/modules/user'

const props = defineProps({
  open: {
    type: Boolean,
    default: false
  },
  row: {
    type: Object,
    default: null
  },
  title: {
    type: String,
    default: '修改收货地址'
  },
  defaultFlag: {
    type: Boolean,
    default: true
  }
})

const initLoading = ref(false)
const categories = ref([])
const categoriesRed = ref([])
const route = useRoute()
const content = ref('')
const jumpToDescription = ref('')
const userDistributor = ref()
const distributorList = ref([])
const quillEditor = shallowRef()
const title = reactive({
  AppendImage: '新增特征详情',
  EditImage: '编辑特征',
  DetailImage: '特征详情'
})
const isReadonly = computed(() => route.name === 'DetailImage')

const sysNormalDisable = ref([
  { value: 0, label: '启用' },
  { value: -1, label: '禁用' }
])
const emit = defineEmits()
const form = reactive({
  picId: 0,
  picBelongType: '',
  picUrl: '',
  curStatus: 0,
  sortNo: 0,
  isDel: 0,
  picText: '',
  content: '',
  picBelongDistributorCode: '',
  value: '',
  jump: {
    jumpId: 0,
    picId: 0,
    jumpAttrValue: '',
    jumpType: '',
    jumpContent: '',
    curStatus: 0,
    sortNo: 0,
    isDel: 0
  }
})
const rules = reactive({
  picBelongType: [
    {
      required: true,
      message: '缺少所属类型',
      trigger: 'blur'
    }
  ],
  picText: [
    {
      required: true,
      message: '缺少文本',
      trigger: 'blur'
    }
  ],
  sortNo: [
    {
      required: true,
      message: '缺少排序',
      trigger: 'blur'
    }
  ],
  picUrl: [{ required: false, message: '缺少图片', trigger: 'blur' }],
  picBelongDistributorCode: [
    {
      required: true,
      message: '缺少分销商',
      trigger: 'blur'
    }
  ]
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
const router = useRouter()
const uploadFileUrl = ref(
  import.meta.env.VITE_APP_BASE_API + 'app/sellingWare/upload'
)
const formRef = ref(null)
const submitLoading = ref(false)
const lastPic = ref(route.query.picId)

if (route.name !== ROUTE_NAME_ENUM.IAMGE_DETAIL_ROUTE) {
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
            onClick: async () => {
              submitLoading.value = true
              let [err, res] = await to(add())
              if (res && res.code === 200) {
                router.push({ name: ROUTE_NAME_ENUM.IAMGE_ROUTE })
              }
              submitLoading.value = false
            }
          },
          { default: () => '提交' }
        )
      ]
    )
  })
}

async function getType() {
  const res = await AdminAPI.getCategoryList()
  const tree = arrayToTree(res.data, 'picCateCode')
  addPropertyToTree(tree, 'picCateName', 'picCateCode')
  categories.value = tree

  const res1 = await AdminAPI.getConfig({ num: 21 })
  categoriesRed.value = res1.data
}

const removePic = () => {
  form.picUrl = ''
  isVideo.value = false
}

const add = async () => {
  const vaild = await formRef.value.validate()
  if (!vaild) return

  // 处理 jump 字段逻辑
  const { jumpType, jumpContent } = form.jump || {}

  if (!jumpType && !jumpContent) {
    // 两个都没有，设为 null
    form.jump = null
  } else if ((jumpType && !jumpContent) || (!jumpType && jumpContent)) {
    // 有一个填了，另一个没填，提示错误
    ElMessage.error('跳转类型和跳转内容必须同时填写')
    return
  }

  const run =
    route.name === ROUTE_NAME_ENUM.IAMGE_EDIT_ROUTE
      ? AdminAPI.updatePic
      : AdminAPI.addPic

  const body = {
    ...form,
    content: content.value
  }
  const res = await run(body)
  if (res.code === 200) ElMessage.success('提交成功')
  return res
}

// 上传图片图片
const handleAvatarSuccess = (file, res) => {
  form.picUrl = file.urls
  ElMessage.success('上传成功')
}
const isVideo = ref(false)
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

// 添加表单重置函数
const resetForm = () => {
  Object.assign(form, {
    picId: 0,
    picBelongType: '',
    picUrl: '',
    curStatus: 0,
    sortNo: 0,
    isDel: 0,
    picText: '',
    content: '',
    picBelongDistributorCode: '',
    value: '',
    jump: {
      jumpId: 0,
      picId: 0,
      jumpAttrValue: '',
      jumpType: '',
      jumpContent: '',
      curStatus: 0,
      sortNo: 0,
      isDel: 0
    }
  })
  content.value = ''
  isVideo.value = false
  jumpToDescription.value = ''

  // 清空富文本编辑器内容
  if (quillEditor.value) {
    quillEditor.value.root.innerHTML = ''
  }
}

async function init() {
  initLoading.value = true
  console.log('执行了')
  // 先重置表单数据
  resetForm()

  await getType()
  await nextTick()
  await getDistributor()

  // 如果有 picId 参数，则加载详情数据
  if (route.query.picId) {
    const res = await AdminAPI.getPicDetails({
      picId: route.query.picId
    })
    if (res.data?.jump) {
      Object.assign(form, res.data)
    } else {
      Object.assign(form, res.data)
      form.jump = {
        jumpId: 0,
        picId: 0,
        jumpAttrValue: '',
        jumpType: '',
        jumpContent: '',
        curStatus: 0,
        sortNo: 0,
        isDel: 0
      }
    }
    content.value = res.data.content
  }
  console.log(123312132, route.query.type)

  // 如果是新增页面且有 type 参数
  if (route.name == ROUTE_NAME_ENUM.IAMGE_APPEND_ROUTE) {
    form.picBelongType = route.query.type
  }

  initLoading.value = false
}

const getDistributor = async () => {
  // 获取分销商列表
  const queryForm1 = reactive({
    page: 1,
    pageSize: 10,
    category: [],
    conditions: ''
  })
  const res = await AdminAPI.getDistributorPage(queryForm1)

  const arr = res.data.records
  const array = arr.map((item) => ({
    code: item.distributorCode,
    value: item.distributorName
  }))

  // 获取当前用户信息
  const userName = useUserStore().name
  const userRole = useUserStore().roles

  if (userRole.includes('admin')) {
    distributorList.value = array
    form.picBelongDistributorCode = 'FX-ADMIN'
    form.picBelongDistributorName = '系统分销商'
    return
  }

  // 🚀 并发获取所有分销商的用户列表
  const promises = array.map((li1) =>
    AdminAPI.getDistributorRelList({ code: li1.code }).then((res) => ({
      code: li1.code,
      value: li1.value,
      userList: res.data
    }))
  )

  const results = await Promise.allSettled(promises)

  // 找到当前用户所在分销商
  const matchDistributor = results.find((result) => {
    if (result.status === 'fulfilled') {
      const { code, value, userList } = result.value
      if (userList && Object.values(userList).includes(userName)) {
        userDistributor.value = { code, value }
        return true
      }
    }
    return false
  })

  if (!matchDistributor) {
    ElMessage.error('未找到该用户所在分销商！')
    return
  }

  distributorList.value = array.filter(
    (item) => item.code === userDistributor.value.code
  )
  form.picBelongDistributorCode = userDistributor.value.code
}

const changeJumpType = (val) => {
  switch (val) {
    // 外链跳转
    case 'GC-JP-WLTZ':
      jumpToDescription.value = '请填写完整的地址'
      break
    // 分类索引
    case 'GC-JP-TYPE':
      jumpToDescription.value = '商品分类的序号'
      break
    // 路由跳转
    case 'GC-JP-LYTZ':
      jumpToDescription.value = '填写网址斜杠后的内容'
      break
    // 弹窗跳转
    case 'GC-JP-TCTZ':
      jumpToDescription.value = '请填写完整的地址'
      break
    default:
      break
  }
}

const initQuillEditor = async () => {
  console.log('执行了')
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
    content.value = quillEditor.value.root.innerHTML
  })

  // 设置 quillEditor 的默认值为
  if (content.value) {
    quillEditor.value.root.innerHTML = content.value
  }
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

// useReload('picId', () => {
//   init()
// })
</script>
<style scoped>
:deep(.el-input-number .el-input-number__decrease) {
  display: none;
}

.avatar-uploader .avatar {
  width: 178px;
  height: 178px;
  display: block;
}

.append-header {
  display: flex;
  align-items: center;

  .el-icon {
    font-size: 1.3rem;
    margin-right: 8px;
    cursor: pointer;
  }
}

.attribute-type-container {
  border: 1px solid #cccccc;
  padding: 14px 40px;
}

.table-wrapper {
  width: 100%;
}

.append-header {
  display: flex;
  align-items: center;

  h2 {
    margin-left: 6px;
  }
}

.content-wrapper {
  border: 1px solid #dfdfdf;
  width: 100%;
  border-radius: 4px;
  padding: 0px 8px 3px;
}

.table-btn {
  width: 100%;
  text-align: right;
  margin-bottom: 6px;
}

:deep(.attribute-type-container) {
  border: 1px solid #dfdfdf;
  padding: 12px;
}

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

.close-btn {
  transition: transform 0.2s;
  cursor: pointer;
}
.close-btn:hover {
  transform: scale(1.2);
}
</style>
