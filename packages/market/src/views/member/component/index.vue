<template>
  <div class="app-container" v-loading="submitLoading">
    <div v-if="initLoading" class="w-9/12 mx-auto">
      <el-skeleton :rows="17" animated />
    </div>
    <div v-else>
      <div class="flex items-center w-9/12 mx-auto">
        <router-link
          v-if="!props.showSubmit"
          :to="{ path: 'member' }"
          style="display: flex"
          class="hover:text-blue-500 transition-colors"
        >
          <el-icon :size="24" style="margin: auto">
            <Back />
          </el-icon>
          <h1>{{ title[route.name] }}</h1>
        </router-link>
        <h2 v-else>新增会员等级</h2>
      </div>
      <el-row justify="center" class="mt-4">
        <el-col :span="16">
          <el-form
            ref="formRef"
            :label-width="120"
            :rules="rules"
            :model="form"
            label-position="right"
          >
            <el-col>
              <el-form-item label="会员等级名称" prop="memberName">
                <el-input
                  v-model="form.memberName"
                  placeholder="请输入会员等级名称"
                  :disabled="isReadonly"
                />
              </el-form-item>
              <el-form-item label="策略" prop="strategyTypeCode">
                <el-tree-select
                  v-model="form.strategyTypeCode"
                  class="w-full"
                  :data="categories"
                  clearable
                  placeholder="请选择策略"
                  check-strictly
                  :disabled="isReadonly"
                  :render-after-expand="false"
                />
              </el-form-item>
              <el-form-item label="起充金额" prop="memberAmount">
                <el-input
                  v-model="form.memberAmount"
                  placeholder="请输入起充金额"
                  :disabled="isReadonly"
                />
              </el-form-item>
              <el-form-item label="折扣" prop="discountValue">
                <el-select
                  v-model="form.discountValue"
                  filterable
                  placeholder="请输入折扣"
                  :disabled="isReadonly"
                  style="width: 240px"
                >
                  <el-option
                    v-for="num in 100"
                    :key="num"
                    :label="String(num / 10) + '折'"
                    :value="num"
                  />
                </el-select>
                <!-- <el-input v-model="form.discountValue" /> -->
              </el-form-item>
              <el-form-item label="会员等级" prop="memberLevel">
                <el-select
                  v-model="form.memberLevel"
                  placeholder="Select"
                  :disabled="isReadonly"
                >
                  <el-option
                    v-for="item in memberLevelOptions"
                    :key="item.value"
                    :label="item.label"
                    :value="item.value"
                  />
                </el-select>
              </el-form-item>

              <el-form-item label="状态">
                <el-radio-group v-model="form.curStatus" :disabled="isReadonly">
                  <el-radio :label="0"> 启用 </el-radio>
                  <el-radio :label="-1"> 禁用 </el-radio>
                </el-radio-group>
              </el-form-item>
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
import { AdminAPI, CategoryAPI, RequestAPI } from '@api/index'
import { ElMessage, ElButton } from 'element-plus'
import { useRoute, useRouter } from 'vue-router'
import Quill from 'quill'
import { ROUTE_NAME_ENUM } from '@/utils/enum'
import selectShop from '@/components/selectShop'
import { useReload, useBottomBar } from '@qiyin/hooks'
import { nextTick, onMounted, ref } from 'vue'
import { arrayToTree, addPropertyToTree } from '@/utils/dataProcess'

const router = useRouter()
const title = reactive({
  AppendMember: '新增会员等级',
  EditMember: '编辑会员等级',
  DetailMember: '会员等级详情'
})
const categories = ref([])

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

const numberValidator = (rule, value, callback) => {
  if (value === '' || value === null || value === undefined) {
    callback(new Error('起充金额不能为空'))
  } else if (isNaN(value)) {
    callback(new Error('起充金额必须为数字'))
  } else if (Number(value) < 0) {
    callback(new Error('起充金额不能为负数'))
  } else {
    callback()
  }
}

const data = reactive({
  form: {
    memberId: 0,
    memberName: '',
    curStatus: 0,
    sortNo: 0,
    isDel: 0,
    memberAmount: 0,
    strategyTypeCode: '',
    memberLevel: 0,
    strategyTypeName: ''
  },
  rules: {
    memberName: [
      { required: true, message: '会员等级名称不能为空', trigger: 'blur' }
    ],
    memberAmount: [
      { required: true, message: '起充金额不能为空', trigger: 'blur' },
      { validator: numberValidator, trigger: 'blur' }
    ],
    strategyTypeCode: [
      { required: true, message: '绑定策略不能为空', trigger: 'blur' }
    ],
    memberLevel: [
      { required: true, message: '会员等级不能为空', trigger: 'blur' }
    ],
    discountValue: [
      { required: true, message: '折扣不能为空', trigger: 'blur' }
    ]
  }
})

const emit = defineEmits(['on-submit'])

const isEdit = computed(() => route.name === 'EditMember')
const isReadonly = computed(() => route.name === 'DetailMember')

const formRef = ref()

const { form, rules } = toRefs(data)

const getDefaultForm = () => ({
  memberId: 0,
  memberName: '',
  curStatus: 0,
  sortNo: 0,
  isDel: 0,
  memberAmount: 0,
  strategyTypeCode: '',
  memberLevel: 0,
  strategyTypeName: '',
  discountValue: 0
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
      const run = isEdit.value ? AdminAPI.updateMember : AdminAPI.addMember
      // 拷贝一份数据，避免直接修改响应式对象
      const submitData = { ...form.value }
      if (!isEdit.value) {
        // 新增时不提交id
        delete submitData.memberId
      }
      run(submitData).then((response) => {
        ElMessage.success('提交成功')
        router.push('/member/member')
      })
    }
  })
  submitLoading.value = false
}

async function getType() {
  const res = await RequestAPI.getPriceRoleStrategy()
  categories.value = Object.entries(res).map(([key, value]) => ({
    label: value,
    value: key
  }))
  // console.log(21312312123, categories.value)
}

if (route.name !== ROUTE_NAME_ENUM.MEMBER_DETAIL_ROUTE) {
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

const memberLevelOptions = ref([])

async function init() {
  await getType()
  memberLevelOptions.value = Array.from({ length: 12 }, (_, i) => ({
    label: (i + 1).toString(),
    value: i + 1
  }))

  resetForm()
  initLoading.value = true
  if (
    route.name === ROUTE_NAME_ENUM.MEMBER_EDIT_ROUTE ||
    route.name === ROUTE_NAME_ENUM.MEMBER_DETAIL_ROUTE
  ) {
    if (route.query?.memberId) {
      const res = await AdminAPI.getMemberById(route.query?.memberId)
      Object.assign(form.value, res.data)
      // category.value = res.data.category
      // goodsList.value = res.data.sellingWareList
    }
  } else {
    form.value = {
      memberId: 0,
      memberName: '',
      curStatus: 0,
      sortNo: 0,
      isDel: 0,
      memberAmount: 0,
      strategyTypeCode: '',
      memberLevel: 0,
      strategyTypeName: '',
      discountValue: 0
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
  //   await initQuillEditor()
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
