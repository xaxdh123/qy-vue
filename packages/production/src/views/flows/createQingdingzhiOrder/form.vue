<template>
  <div class="mt-4">
    <el-form ref="formRef" label-width="110" v-bind="getFormProps()">
      <div class="grid grid-cols-1 items-start">
        <form-item prop="typesetNo" />
        <div class="row-span-4">
          <el-form-item label="上传PDF：">
            <div class="flex">
              <el-checkbox
                v-model="rectcos"
                label="使用矩形pdf文件"
                size="large"
              ></el-checkbox>
              <MaterialRemark
                class="ml-2"
                :rows="1"
                size="small"
                @change="tImgChange"
              />
            </div>
            <div class="ml-2">
              <label
                v-if="rectcos"
                :ref="(el) => (dropzoneRef = el)"
                for="doc"
                class="bg-green-50 border-green-300 font-bold flex items-center w-full justify-center sm:w-full gap-3 rounded-md border border-dashed cursor-pointer"
              >
                <div
                  class="text-xs flex justify-between mx-2 items-center w-full h-[26px]"
                >
                  rect.png
                </div>
              </label>
              <label
                v-else
                :ref="(el) => (dropzoneRef = el)"
                for="doc"
                class="font-bold flex items-center w-full justify-center sm:w-full gap-3 rounded-md border border-dashed cursor-pointer"
                :class="
                  selectFiles
                    ? 'bg-green-50 border-green-300'
                    : 'bg-gray-50 border-gray-300'
                "
              >
                <div class="flex justify-center items-center w-full h-[26px]">
                  <div class="text-xs text-gray-600 truncate mx-2">
                    {{ selectFiles ? selectFiles.name : '点击选择文件' }}
                  </div>
                  <div v-if="!selectFiles" class="flex items-center ml-4">
                    <el-icon :size="16"><Files /></el-icon>
                  </div>
                </div>
                <input
                  ref="fileInput"
                  type="file"
                  id="doc"
                  name="doc"
                  hidden
                  @change="handleSelectFile"
                />
              </label>
            </div>
          </el-form-item>
        </div>
        <el-form-item
          label="尺寸[长X宽]"
          prop="LW"
          class="flex w-full justify-between"
          :rules="rulesLW"
        >
          <div class="flex w-full justify-between">
            <div class="flex items-center space-x-1" style="width: 280px">
              <el-input
                v-model="modelForm.length"
                @paste="
                  (e) => {
                    handplePaste(e)
                  }
                "
              ></el-input>
              <span>x</span>
              <el-input v-model="modelForm.width"></el-input>
              <el-button
                class="ml-1"
                @click="
                  () => {
                    modelForm.length = 297
                    modelForm.width = 420
                  }
                "
                >A3</el-button
              >
            </div>
          </div>
        </el-form-item>
        <form-item prop="materialId" />
        <form-item prop="total" />
        <form-item prop="remark" />
      </div>
    </el-form>
  </div>
</template>
<script setup lang="jsx">
import { OutgoAPI, TypesettingNewAPI } from '@/api/__generated__'
import { useFormItem } from '@qiyin/hooks'
import { useConfig } from '@/hooks'
import to from 'await-to-js'
import { onMounted } from 'vue'
import MaterialRemark from '@qiyin/components/remarkImage/index.vue'
const props = defineProps({
  material: {
    type: Object,
    default: () => []
  }
})

const emit = defineEmits(['set-size'])

const { mapping, configs } = useConfig(10, false)
const { modelForm, formItem, getFormProps, formItems, reset } = useFormItem(
  computed(() => {
    return [
      {
        label: '大版号',
        key: 'typesetNo',
        type: 'string',
        props: {},
        rules: {
          required: true,
          message: '请输入大版号',
          trigger: 'change'
        },
        render(h, { Component }) {
          return (
            <div class="relative flex w-full">
              <Component class="w-full mr-1" />
              <ElButton
                type="primary"
                plain
                class=""
                onClick={() => generateTypesetNo()}
              >
                自动生成
              </ElButton>
            </div>
          )
        }
      },
      {
        label: '原材料',
        key: 'materialId',
        type: 'select',
        value: props.material ? props.material[0]?.material_sku_name : null,
        rules: {
          required: true,
          message: '请选择原材料',
          trigger: 'change'
        },
        options: computed(() => {
          return props.material
            ? props.material.map((material) => {
                return {
                  label: material.material_sku_name,
                  value: material.material_sku_name
                }
              })
            : []
        })
      },
      {
        label: '尺寸[长]',
        key: 'length',
        value: 320,
        type: 'string',
        props: {
          onChange(val) {
            console.log(v)
          }
        },
        rules: {
          required: true,
          message: '请输入尺寸[长]',
          trigger: 'change'
        }
      },
      {
        label: '尺寸[宽]',
        key: 'width',
        type: 'string',
        value: 464,
        props: {},
        rules: {
          required: true,
          message: '请输入尺寸[宽]',
          trigger: 'change'
        }
      },
      {
        label: '订单数量',
        key: 'count',
        type: 'string',
        props: {}
      },
      {
        label: '大版数量',
        key: 'total',
        type: 'string',
        props: {}
      },
      {
        label: '备注',
        key: 'remark',
        type: 'string',
        props: {
          type: 'textarea',
          rows: 5
        }
      }
    ]
  }),
  {
    form: {
      fileBody: null,
      timg: null
    }
  }
)

watch(
  () => [modelForm.length, modelForm.width],
  (val) => {
    emit('set-size', {
      length: val[0],
      width: val[1]
    })
  },
  {
    immediate: true
  }
)
const rulesLW = reactive([
  {
    asyncValidator: (rule, value) => {
      return new Promise((resolve, reject) => {
        if (!modelForm.length || !modelForm.width) {
          reject('请输入尺寸[长 X 宽]')
        } else {
          resolve()
        }
      })
    },
    required: true,
    message: '请输入尺寸',
    trigger: 'blur'
  }
])
const dropzoneRef = ref()
const rectcos = ref(false)
const selectFiles = ref()
const formRef = ref()
const isSupported = !!window.showOpenFilePicker

defineExpose({
  clearFiles() {
    selectFiles.value = null
  },
  validate() {
    return formRef.value.validate()
  },
  getState() {
    return {
      files: selectFiles.value,
      rectcos: rectcos.value,
      modelForm
    }
  }
})

async function generateTypesetNo() {
  const [err, res] = await to(TypesettingNewAPI.creatTypesettingNo())
  if (!err) {
    modelForm.typesetNo = res.data
  }
}

function tImgChange(data) {
  modelForm.timg = data
}
function handplePaste(e) {
  const val = e.clipboardData.getData('text').toUpperCase()

  if (val.indexOf('X') != -1) {
    modelForm.length = val.split('X')[0]
    modelForm.width = val.split('X')[1]
  } else {
    modelForm.length = val
  }
}

onMounted(() => {
  bindDropEvent()
  generateTypesetNo()
})
function bindDropEvent(cb) {
  dropzoneRef.value.addEventListener('dragover', function (event) {
    event.preventDefault() // 阻止默认行为
    event.dataTransfer.dropEffect = 'copy' // 设置可视效果
  })

  dropzoneRef.value.addEventListener('drop', (e) => {
    e.stopPropagation()
    e.preventDefault()

    const files = event.dataTransfer.files
    for (let i = 0; i < files.length; i++) {
      const file = files[i]
      selectFiles.value = file
    }
  })
}

async function handleUploadInput(e) {}

function handleSelectFile(e, file) {
  selectFiles.value = e.target.files[0]
}
</script>
