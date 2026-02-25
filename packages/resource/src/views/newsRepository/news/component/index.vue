<template>
  <div class="mx-auto w-9/12">
    <router-link
      :to="{ name: 'NewsRepository' }"
      class="my-4 inline-flex items-center hover:text-blue-500 transition-colors"
    >
      <el-icon :size="24" class="mr-2">
        <Back />
      </el-icon>
      <h2 class="my-0">
        {{ title }}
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
          <el-form-item label="分类" prop="knowCate">
            <div style="display: flex" class="w-full">
              <el-select
                v-model="form.knowCate"
                class="w-full"
                placeholder="请选择分类"
                value-key="knowledgeCateId"
                @change="changeForm"
              >
                <el-option
                  v-for="item in categories"
                  :label="item.knowledgeCateName"
                  :value="item"
                  :key="item"
                  :disabled="isDetail"
                ></el-option>
              </el-select>
            </div>
          </el-form-item>
          <el-form-item label="上传文件" prop="answerFile">
            <el-upload
              class="w-full"
              :action="uploadFileUrl"
              :show-file-list="false"
              name="files"
              :on-success="onSuccess"
            >
              <el-input
                v-model="form.answerFile"
                placeholder="请点击上传文件"
                :disabled="isDetail"
              />
            </el-upload>
          </el-form-item>
          <el-form-item label="文件描述" prop="answerFileDesc">
            <el-input
              type="textarea"
              :rows="3"
              v-model="form.answerFileDesc"
              placeholder="请输入文件描述"
              :disabled="isDetail"
            />
          </el-form-item>
          <el-form-item label="问题" prop="askInfo">
            <el-autocomplete
              class="w-full"
              placeholder="请输入问题关键词"
              v-model="form.askInfo"
              :fetch-suggestions="querySearch"
              value-key="ask"
              clearable
              @select="handleSelect"
            ></el-autocomplete>
          </el-form-item>
        </div>
        <el-row>
          <el-col :span="24" class="h-full">
            <h3 class="font-bold text-sm pl-[40px]">回答</h3>
           <QullView :qullData="form.answerContent" editorHeight="300px" :readOnly="isDetail" ref="quillEditor" />
            <!-- <QuillEditor
              id="editorId"
              ref="quillEditor"
              v-model:content="form.answerContent"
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
  </div>
</template>
<script setup>
import { KnowledgeAPI } from '@api/index'
import { useReload, usePageTitle, afterSubmit, useBottomBar } from '@/hooks'
// import { getPostcode } from '@/utils/postcode'
import { useRequest } from 'vue-request'
import { ElButton, ElMessage } from 'element-plus'
// import logItem from '@/components/Log'
import to from 'await-to-js'
import { onActivated } from 'vue'
import Quill from 'quill'
import QullView from '@qiyin/components/QullView/index.vue'
const useSubmit = afterSubmit()
const submitLoading = ref(false)

const title = usePageTitle({
  ['NewsEdit']: '知识编辑',
  ['NewsDetail']: '知识详情',
  ['NewsAppend']: '新增知识'
})
const categories = ref([])
const router = useRouter()
const route = useRoute()
const isEdit = computed(() => route.name === 'NewsEdit')
const isDetail = computed(() => route.name === 'NewsDetail')

const uploadFileUrl = ref(
  `${location.protocol}//${location.hostname}/permission-api/common/uploads`
)
const { run, data, error } = useRequest(
  isEdit.value ? KnowledgeAPI.updateKnowledge : KnowledgeAPI.saveKnowledge
)
let quill
const asks = ref([])
const quillEditor = ref()
const content = ref('ces')
const initLoading = ref(true)
const detail = ref(null)
const formRef = ref(null)
const form = reactive({
  askInfo: '',
  answerInfo: '',
  answerContent: '',
  answerFile: '',
  answerFileDesc: '',
  createTime: '',
  isDel: 0,
  cateId: 0,
  knowCate: {
    knowledgeCateId: '',
    knowledgeCateName: '',
    isDel: 0
  }
})

const rules = reactive({
  knowCate: [
    {
      validator: (rule, value) => {
        if (form.knowCate.knowledgeCateId === '') {
          return false
        } else {
          return true
        }
      },
      required: true,
      message: '缺少分类',
      trigger: 'blur'
    }
  ],
  answerFile: [
    {
      required: true,
      message: '缺少文件',
      trigger: ['blur', 'change']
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

defineExpose({
  valid: async () => {
    return formRef.value?.validate()
  },
  getForm: () => ({
    ...form,
    craftProcessCode: `${CODE_ENUM.PROCESS_CODE}-${form.craftProcessCode}`,
    craftProcessCateCode: form.craftProcessCateCode.at(-1),
    answerContent: quillEditor.value.getQullData()
  })
})

function clickDtitor() {
  quillEditor.value.focus()
}

function onSuccess(file) {
  form.answerFile = file.urls
}

const querySearch = async (queryString, cb) => {
  if (queryString !== '') {
    const res = await to(
      KnowledgeAPI.getKnowAskList({
        ask: queryString
      })
    )
    asks.value = res[1].data
    const results = queryString
      ? asks.value.filter(createFilter(queryString))
      : asks.value
    cb(results)
  } else {
    const res = await to(
      KnowledgeAPI.getKnowAskList({
        ask: queryString
      })
    )
    asks.value = res[1].data
    cb(asks.value)
  }
}

const createFilter = (queryString) => {
  return (ask) => {
    return ask.ask.indexOf(queryString) === 0
  }
}

const handleSelect = (item) => {
  form.askInfo = item.ask
}

function changeForm() {
  form.cateId = form.knowCate.knowledgeCateId
}

async function init() {
  const [errCate, resCate] = await to(KnowledgeAPI.getKnowCateList())
  categories.value = resCate.data
  if (route.query.knowledgeCateId) {
    form.knowCate = categories.value.find(
      (val) => val.knowledgeCateId == route.query.knowledgeCateId
    )
    changeForm()
  }

  if (isEdit.value || isDetail.value) {
    if (!route.query.knowledgeId) return ElMessage.error('未找到知识ID')
    const res = await KnowledgeAPI.getKnowledgeDetails({
      knowledgeId: route.query.knowledgeId
    })
    const target = res.data
    if (!target) return ElMessage.error('未找到对应地址')
    detail.value = target
    for (const key in form) {
      form[key] = target[key]
    }
    form.knowledgeId = target.knowledgeId
  }
  initLoading.value = false
}
const emit = defineEmits(['on-submit'])

async function submit() {
  if (!formRef.value) return
  const valid = await formRef.value.validate()
  if (!valid) return
  submitLoading.value = true
  const res = await run({
    ...form,
    answerContent: quillEditor.value.getQullData()
  })

  if (error.value) return
  ElMessage.success('提交成功')
  useSubmit({ to: 'NewsRepository' })
  // router.push({ name: ROUTE_NAME_ENUM.FACTORY_ADDRESS_ROUTE })
}

init()
// useReload('knowledgeId',init)
</script>
<style scoped>
:deep(.el-upload) {
  width: 100%;
}
/* :deep(.ql-editor p) {
  min-height: 200px !important;
} */
</style>
