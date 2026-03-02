<template>
  <div class="mx-auto w-9/12">
    <router-link
      :to="{ name: 'AskList' }"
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
          <el-form-item label="ask" prop="ask">
            <el-input
              ref="formRefName"
              v-model="form.ask"
              :disabled="isDetail"
              autofocus
              maxlength="28"
              show-word-limit
              placeholder="请输入名称"
            />
          </el-form-item>
          <!-- <el-form-item label="创建人" prop="createUser">
            <SelectStaffInput
              @add="
                (data) => {
                  handleAdd(data, false)
                }
              "
              :isAutoOption="isAutoOption"
              placeholder="请选择实际跟单人"
              :defaultValue="form.createUser"
            />
          </el-form-item> -->

          <el-form-item label="状态" prop="askStatus">
            <el-radio-group
              v-model="form.askStatus"
              :disabled="isDetail"
              style="margin: -4px 20px"
            >
              <el-radio :label="0" size="large"> 启用 </el-radio>
              <el-radio :label="-1" size="large"> 禁用 </el-radio>
            </el-radio-group>
          </el-form-item>
          <el-form-item label="问题回答">
            <!-- <el-input
              v-model="form.knowledge"
              :rows="4"
              :disabled="isDetail"
              type="textarea"
              maxlength="100"
              show-word-limit
              placeholder="请输入备注，可不填"
              @click="dialogOpen.open = true"
            /> -->
            <el-tag v-if="form?.knowledge?.askInfo" class="mr-2">{{ form.knowledge.askInfo }}</el-tag>
            <ElButton type="primary" size="small" @click="dialogOpen.open = true">请选择回答</ElButton>
          </el-form-item>
        </div>
      </el-form>
    </div>
    <selectNew
      v-if="dialogOpen.open"
      :open="dialogOpen.open"
      single
      title="选择回答"
      @close="dialogOpen.open = false"
      @add-answer="handleAnswer"
    />
  </div>
</template>
<script setup name="">
import { KnowledgeAPI } from '@api/index'
import { useReload, usePageTitle, afterSubmit, useBottomBar } from '@/hooks'
import { regionData, CodeToText, TextToCode } from 'element-china-area-data'
import { useRequest } from 'vue-request'
import { ElButton, ElMessage } from 'element-plus'
import to from 'await-to-js'
import { onActivated, reactive } from 'vue'
import SelectStaffInput from '@/components/SelectStaff/index.vue'
import selectNew from '@/components/selectNew/index.vue'

const useSubmit = afterSubmit()

const dialogOpen = reactive({
  open: false
})
const submitLoading = ref(false)
const defaultCodes = ref('')
const title = usePageTitle({
  ['AskEdit']: '问题编辑',
  ['AskDetail']: '问题详情',
  ['AskAppend']: '新增问题'
})
const isAutoOption = ref(false)
const router = useRouter()
const route = useRoute()
const isEdit = computed(() => route.name === 'AskEdit')
const isDetail = computed(() => route.name === 'AskDetail')

console.log(route.name, 90)

const { loading, run, data, error } = useRequest(
  isEdit.value ? KnowledgeAPI.updateAsk : KnowledgeAPI.saveAsk
)

const initLoading = ref(true)
const detail = ref(null)
const formRef = ref(null)
const form = reactive({
  id: '',
  createUser: '',
  createUserName: null,
  ask: '',
  knowledge: {
    knowledgeId: 0,
    askInfo: '',
    answerInfo: '',
    answerContent: '',
    answerFile: '',
    answerFileDesc: '',
    createTime: '',
    isDel: 0,
    cateId: 0,
    knowCate: {
      knowledgeCateId: 0,
      knowledgeCateName: '',
      isDel: 0
    }
  },
  knowledgeRel: 0,
  askStatus: 0,
  createTime: ''
})

const rules = reactive({
  // createUser: [
  //   {
  //     required: true,
  //     message: '缺少负责人',
  //     trigger: 'blur'
  //   }
  // ],
  ask: [
    {
      required: true,
      message: '缺少问题名称',
      trigger: ['blur', 'change']
    }
  ],
  askStatus: [
    {
      required: true,
      message: '缺少状态',
      trigger: ['blur', 'change']
    }
  ],
  knowledgeRel: [
    {
      message: '缺少备注',
      trigger: 'blur'
    }
  ]
})

defineExpose({
  valid: async () => {
    return formRef.value?.validate()
  },
  getForm: () => ({
    ...form,
    craftProcessCode: `${CODE_ENUM.PROCESS_CODE}-${form.craftProcessCode}`,
    craftProcessCateCode: form.craftProcessCateCode.at(-1)
  })
})

if (!isDetail.value) {
  console.log(23)
  useBottomBar((h) => {
    return h(
      ElButton,
      {
        type: 'primary',
        onClick: () => {
          submit()
        }
      },
      { default: () => '提交' }
    )
  })
}

function handleAnswer(data){
  form.knowledge = data[0]
  dialogOpen.open = false
  console.log(form.knowledge,90);
}

async function init() {
  if (isEdit.value || isDetail.value) {
    if (!route.query.id) return ElMessage.error('未找到问题ID')
    const res = await KnowledgeAPI.getAskDetails({
      id: route.query.id
    })
    const target = res.data
    if (!target) return ElMessage.error('未找到对应地址')
    detail.value = target
    for (const key in form) {
      form[key] = target[key]
    }
    form.id = target.id
  }
  initLoading.value = false
}
const emit = defineEmits(['on-submit'])

async function submit() {
  if (!formRef.value) return
  const valid = await formRef.value.validate()
  if (!valid) return
  submitLoading.value = true

  const res = await run(form)

  if (error.value) return
  ElMessage.success('提交成功')
  useSubmit({ to: 'AskList' })
}

useReload('id', init)

init()
</script>
