<template>
  <qy-dialog
    :model-value="props.open"
    width="560px"
    :title="props.title"
    draggable
    align-center
    v-model:loading="loading"
    @cancel="emit('close')"
    @confirm="add"
  >
    <template #header="{ close, titleId, titleClass }">
      <div class="my-header text-center text-lg">新增加急</div>
    </template>
    <!-- <template #default="header">新增加急</template> -->
    <el-form
      ref="formRef"
      :model="form"
      :rules="rules"
      label-width="120px"
      label-position="right"
    >
      <el-form-item label="提交截止时间:" class="w-full">
        <el-input v-model="form.createTime" class="w-full" disabled>
          <template #append>时</template>
        </el-input>
      </el-form-item>
      <el-form-item label="大版号:" prop="produceTypesetNo">
        <el-input v-model="form.produceTypesetNo" />
      </el-form-item>
      <div class="flex">
        <el-form-item prop="flowCommentAt" label="提醒某人">
          <div
            v-if="tagValue.length"
            class="border border-solid border-gray-300 pr-1 w-[calc(50vw-670px)] min-h-[80px]"
          >
            <el-tag
              v-for="(iitem, index) in tagValue"
              key="index"
              class="ml-1 mb-1"
              >{{ iitem }}</el-tag
            >
          </div>
          <template v-else>
            <el-input
              type="textarea"
              rows="4"
              class="min-w-[280px]"
              placeholder="请选择人员"
            ></el-input>
          </template>
        </el-form-item>
        <el-button type="success" class="ml-2" @click="dialogOpen = true">
          选择人员
        </el-button>
      </div>
      <el-form-item label="备注:" prop="remark">
        <el-input type="textarea" :rows="4" v-model="form.remark" />
      </el-form-item>
    </el-form>
  </qy-dialog>
  <select-staff
    v-if="dialogOpen"
    :open="dialogOpen"
    @close="dialogOpen = false"
    :default-codes="
      form?.notifyUserList
        ? form.notifyUserList.split(',').map((item) => Number(item))
        : []
    "
    @add="handleAdd"
  />
</template>

<script setup>
import to from 'await-to-js'
import selectStaff from '@/components/SelectStaff/index'
import { GlobalAPI, DianSanAPI } from '@api/index'
import { ElMessage } from 'element-plus'
import qyDialog from '@qiyin/components/qyDialog/index.vue'

const props = defineProps({
  open: {
    type: Boolean,
    default: false
  },
  title: {
    type: String,
    default: '添加选值'
  },
  startTime: {
    type: String,
    default: null
  }
})

const form = reactive({
  createTime: props.startTime,
  notifyUserList: '',
  produceTypesetNo: '',
  remark: ''
})
const dialogOpen = ref(false)
const tagValue = ref([])
const formRef = ref(null)
const loading = ref(false)
const rules = reactive({
  produceTypesetNo: [
    {
      required: true,
      message: '缺少大版号',
      trigger: 'blur'
    }
  ]
})
const emit = defineEmits(['add', 'close'])
async function validate() {
  const valid = await formRef.value.validate().catch((e) => {
    console.log(e)
  })
  if (!valid) return true
}
async function add() {
  const valid = await to(validate())
  if (valid[valid.length - 1]) return
  loading.value = true
  const [err, res] = await to(DianSanAPI.addTypesetHurry(form))
  if (!err) {
    ElMessage.success('添加成功')
    emit('add')
  }
  loading.value = false
}

function handleAdd(data) {
  form.notifyUserList = data.map((item) => item.userId).join(',')
  tagValue.value = data.map((item) => item.userName)
  dialogOpen.value = false
}

function reset() {
  const { label, value, sortNo } = toRefs(form)

  value.value = ''
  sortNo.value = 1
}

// async function init() {
//   const res = await GlobalAPI.getConfig({ num: 22 })
//   form.createTime = res.data[0].globalValue
// }
// init()
</script>
<style scoped>
:deep(.el-tooltip__trigger) {
  width: 100% !important;
}
</style>
