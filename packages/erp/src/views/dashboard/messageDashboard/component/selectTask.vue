<template>
  <qy-dialog
    :model-value="props.open"
    width="600px"
    top="20px"
    destroy-on-close
    draggable
    @opened="init"
    @confirm="submitForm"
    @cancel="handleClosed"
  >
    <div class="px-10">
      <el-form
        ref="formRef"
        :label-width="100"
        :rules="rules"
        :model="form"
        label-position="right"
      >
        <el-form-item label="文件名称" prop="fileName">
          <el-input
            v-model="form.fileName"
            placeholder="请输入文件名称"
            :disabled="isReadonly"
          />
        </el-form-item>
        <el-form-item
          label="设计图"
          prop="fileImage"
          tooltip-effect="dark"
          show-overflow-tooltip
        >
          <el-upload
            class="avatar-uploader w-[128px] h-[128px] border border-dashed border-gray-300"
            :show-file-list="false"
            :http-request="(file)=>uploadImage(file,'fileImage')"
          >
            <img
              v-if="form.fileImage"
              :src="form.fileImage"
              class="avatar w-full h-full"
            />
            <div v-else class="w-[128px] h-[128px] text-center leading-[140px]">
              <span
                class="icon-[lets-icons--add-light] w-[30px] h-[30px]"
                style="color: #8c939d"
              ></span>
            </div>
          </el-upload>
        </el-form-item>
        <el-form-item
          label="备注图"
          prop="remarkImage"
          tooltip-effect="dark"
          show-overflow-tooltip
        >
          <el-upload
            class="avatar-uploader w-[128px] h-[128px] border border-dashed border-gray-300"
            :show-file-list="false"
            :http-request="(file)=>uploadImage(file,'remarkImage')"
          >
            <img
              v-if="form.remarkImage"
              :src="form.remarkImage"
              class="avatar w-full h-full"
            />
            <div v-else class="w-[128px] h-[128px] text-center leading-[140px]">
              <span
                class="icon-[lets-icons--add-light] w-[30px] h-[30px]"
                style="color: #8c939d"
              ></span>
            </div>
          </el-upload>
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input
            :disabled="isReadonly"
            v-model="form.remark"
            placeholder="请输入备注"
            type="textarea"
            rows="6"
          />
        </el-form-item>

        <div></div>
      </el-form>
    </div>
  </qy-dialog>
</template>

<script setup name="User" lang="ts">
import to from 'await-to-js'
import { BoardAPI } from '@api/index'
import { reactive, ref, computed } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { RootAPI } from '@/api/system'
import qyDialog from '@qiyin/components/qyDialog/index.vue'

type PropsType = {
  open: boolean
  /**
   * 是否单选
   */
  isEidt?: boolean
  isData?: Object
  boardId?: number
}

const props = withDefaults(defineProps<PropsType>(), {
  open: false,
  isData: () => ({}),
  isEidt: false,
  boardId: null
})

const route = useRoute()

const form = reactive({
  recordId: 0,
  boardId: 0,
  fileName: '',
  remark: '',
  fileImage:'',
  remarkImage: '',
  state: '',
  createTime: '',
  createUser: null,
  completeTime: '',
  completeUser: 0
})

const tagValue = ref([])
const tagValueStatus = ref([])
const formRef = ref(null)
const rules = reactive({
  fileName: [
    {
      required: true,
      message: '缺少文件名',
      trigger: 'blur'
    }
  ]
})
const isReadonly = computed(() => (route.name === 'WhiteDetail' ? true : false))
const emit = defineEmits(['add', 'close'])

function handleClosed() {
  emit('close')
}

async function uploadImage(opts,file) {
  const [err, res] = await to(RootAPI.upload(opts.file))
  if (err) return
  form[file] = res.urls
}

async function submitForm() {
  const valid = await formRef.value?.validate()
  if (!valid) return
  if (form.fileName === '') return ElMessage.warning('请输入文件')

  // const run = props.isEidt
  //   ? BoardAPI.updateBoardRecord
  //   : BoardAPI.createBoardRecord
  let body = {
    ...form,
    completeUser: tagValue.value.map((item) => item.userId).join(','),
    state: tagValueStatus.value.map((item) => item.globalKey).join(',')
  }

  const isCreate = await to(
    BoardAPI.checkBoardRecord({
      fileName: form.fileName
    })
  )

  if (isCreate[1].data === '') {
    const res = await BoardAPI.createBoardRecord(body)
    if (res.code === 200) {
      props.isEidt
        ? ElMessage.success('编辑成功')
        : ElMessage.success('新增成功')
      emit('add')
    }
  } else {
    ElMessageBox({
      title: `该文件已绑定${isCreate[1].data}大版`,
      message: `是否继续创建`,
      type: 'warning',
      showCancelButton: true,
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      beforeClose: async (action, instance, done) => {
        if (action === 'confirm') {
          instance.confirmButtonLoading = true
          instance.confirmButtonText = '创建中...'
          instance.confirmButtonLoading = false
          const [err,res] = await to(BoardAPI.createBoardRecord(body))
          if (!err) {
            ElMessage.success('复制成功')
            emit('add')
            done()
          }
        } else {
          emit('add')
          done()
        }
      }
    })
  }
}

async function init() {
  if (props.isData) {
    Object.assign(form, props.isData)
  }
  form.boardId = props.boardId
}
init()
</script>
<style scoped>
:deep(.el-tooltip__trigger) {
  width: 100% !important;
}
:deep(.el-upload--text) {
  height: 100% !important;
  width: 100% !important;
}
</style>
