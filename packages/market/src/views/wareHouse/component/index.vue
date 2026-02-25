<template>
  <div class="app-container" v-loading="submitLoading">
    <div v-if="initLoading" class="w-9/12 mx-auto">
      <el-skeleton :rows="17" animated />
    </div>
    <div v-else>
      <div class="flex items-center w-9/12 mx-auto">
        <router-link
          v-if="!props.showSubmit"
          :to="{ path: 'wareHouseList' }"
          style="display: flex"
          class="hover:text-blue-500 transition-colors"
        >
          <el-icon :size="24" style="margin: auto">
            <Back />
          </el-icon>
          <h1>{{ title[route.name] }}</h1>
        </router-link>
        <h2 v-else>新增仓库</h2>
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
              <el-form-item label="联系人名称" prop="managerName">
                <el-input
                  v-model="form.managerName"
                  placeholder="请输入联系人名称"
                  :disabled="isReadonly"
                />
              </el-form-item>

              <el-form-item label="联系人电话" prop="managerPhone">
                <el-input
                  v-model="form.managerPhone"
                  placeholder="请输入联系人电话"
                  :disabled="isReadonly"
                />
              </el-form-item>
              <el-form-item label="仓库名称" prop="warehouseName">
                <el-input
                  v-model="form.warehouseName"
                  placeholder="请输入仓库名称"
                  :disabled="isReadonly"
                />
              </el-form-item>
              <el-form-item label="仓库地址" prop="warehouseAddr">
                <el-input
                  v-model="form.warehouseAddr"
                  placeholder="请输入仓库地址"
                  :disabled="isReadonly"
                />
              </el-form-item>

              <!-- <el-form-item label="详情">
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
import { AdminAPI, CategoryAPI, WarehouseAPI } from '@api/index'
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
  upload.value.clearFiles()
}

const router = useRouter()
const title = reactive({
  AppendWareHouse: '新增仓库',
  EditWareHouse: '编辑仓库',
  DetailWareHouse: '仓库详情'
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
    id: null,
    managerName: '',
    managerPhone: '',
    warehouseName: '',
    warehouseAddr: ''
  },
  rules: {
    managerName: [
      { required: true, message: '联系人名称不能为空', trigger: 'blur' }
    ],
    managerPhone: [
      { required: true, message: '联系电话不能为空', trigger: 'blur' },
      { validator: phoneValidator, trigger: 'blur' }
    ],
    warehouseName: [
      { required: true, message: '仓库名不能为空', trigger: 'blur' }
    ],
    warehouseAddr: [
      { required: true, message: '仓库地址不能为空', trigger: 'blur' }
    ]
  }
})

const emit = defineEmits(['on-submit'])

const isEdit = computed(() => route.name === 'EditWareHouse')
const isReadonly = computed(() => route.name === 'DetailWareHouse')

const formRef = ref()

const { form, rules } = toRefs(data)
const content = ref('')

const getDefaultForm = () => ({
  id: null,
  warehouseName: '',
  warehouseAddr: '',
  managerName: '',
  managerPhone: ''
})

const resetForm = () => {
  Object.assign(form.value, getDefaultForm())
  if (formRef.value) formRef.value.clearValidate()
}

/** 提交按钮 */
function submitForm() {
  submitLoading.value = true

  formRef.value.validate((valid) => {
    if (valid) {
      const run = isEdit.value
        ? WarehouseAPI.updateWarehouse
        : WarehouseAPI.addWarehouse
      // 拷贝一份数据，避免直接修改响应式对象
      const submitData = { ...form.value }
      // submitData.detailContent = content.value

      if (!isEdit.value) {
        // 新增时不提交id
        delete submitData.id
        // submitData.createTime = new Date().toISOString()
      }
      run(submitData).then((response) => {
        ElMessage.success('提交成功')
        router.push({ name: ROUTE_NAME_ENUM.WAREHOUSE_ROUTE })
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

if (route.name !== ROUTE_NAME_ENUM.WAREHOUSE_DETAIL_ROUTE) {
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

// 4. 文件类型判断
// 修改文件类型判断，返回数字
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

async function init() {
  initLoading.value = true
  resetForm()

  await getType()
  await nextTick()

  if (
    route.name === ROUTE_NAME_ENUM.WAREHOUSE_EDIT_ROUTE ||
    route.name === ROUTE_NAME_ENUM.WAREHOUSE_DETAIL_ROUTE
  ) {
    if (route.query?.id) {
      const res = await WarehouseAPI.getWarehouseById({
        id: route.query?.id
      })
      Object.assign(form.value, res.data)
      // content.value = res.data.detailContent

      // // 处理文件回显
      // if (res.data.fileUrl) {
      //   form.value.fileUrl = res.data.fileUrl
      //   form.value.fileType = res.data.fileType

      //   // 设置预览文件
      //   previewFile.value = res.data.fileUrl

      //   // 如果有文件类型，可以设置预览
      //   if (res.data.fileType !== null) {
      //     // 文件已经上传到服务器，直接使用 URL
      //     console.log('文件回显:', res.data.fileUrl, res.data.fileType)
      //   }
      // }
    }
  } else {
    form.value = {
      id: null,
      warehouseName: '',
      warehouseAddr: '',
      managerName: '',
      managerPhone: ''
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

  // // 如果编辑器还没有初始化，则初始化编辑器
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

// function destroyQuill() {
//   if (quillEditor.value) {
//     quillEditor.value = null
//     const editorDom = document.getElementById('editorId')
//     if (editorDom) editorDom.innerHTML = ''
//   }
// }

// onDeactivated(destroyQuill)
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
