<template>
  <el-radio-group v-model="ys" class="w-full !block">
    <div class="flex justify-between">
      <div
        class="createtypesetting__tab"
        :class="[ys === '印刷版' && 'createtypesetting__tab--active']"
      >
        <div class="createtypesetting__tab-title">
          <el-radio size="large" label="印刷版">印刷版</el-radio>
        </div>
        <div class="h-full flex items-center flex-col w-full justify-center">
          <el-input
            class="w-full mb-8"
            v-model="typesettingNo"
            :disabled="ys !== '印刷版'"
            placeholder="请输入大版号"
          >
          </el-input>
          <div class="createtypesetting__tab-btns">
            <el-button
              @click="getTypesettingInfo"
              :loading="getTypesetLoading"
              :disabled="ys !== '印刷版' || !typesettingNo"
              type="primary"
              >查找大版信息</el-button
            >
            <div class="!text-sm">或</div>
            <el-button :disabled="ys !== '印刷版'" @click="uploadPrintFile"
              >上传大版文件</el-button
            >
          </div>
        </div>
      </div>
      <div
        class="createtypesetting__tab"
        :class="[ys === '非印刷版' && 'createtypesetting__tab--active']"
      >
        <div class="createtypesetting__tab-title">
          <el-radio :value="2" size="large" label="非印刷版"
            >非印刷版
          </el-radio>
        </div>
        <div>
          <el-input
            :placeholder="`请输入非印刷版信息:分隔标志: 空格 或 换行 或 制表 或 - 或 +\n模板数据: [版号:XXXX][分隔][店铺:XXXX][分隔][客户:XXXX][分隔][材料:XXXX][分隔][工艺:XXX][分隔][数量:XXX][分隔][规格:XXX][分隔][切割尺寸:XXXxXXX]\n或 [版号:XXXX][分隔][店铺:XXXX][分隔][客户:XXXX] [分隔][产品:XXXX][分隔][备注:XXX][分隔][数量:XXX][分隔][材料:XXX][分隔][尺寸:XXXxXXX]`"
            :disabled="ys !== '非印刷版'"
            :rows="5"
            v-model="info"
            type="textarea"
          ></el-input>
        </div>
        <div class="createtypesetting__tab-btns">
          <div class="!text-sm">先</div>
          <el-button
            type="primary"
            :disabled="ys !== '非印刷版'"
            @click="reconize(info)"
            >内容识别</el-button
          >
          <div class="!text-sm">再</div>

          <el-button
            :disabled="ys !== '非印刷版' || !props.forms[0]?.form?.typesetNo"
            @click="uploadNoPrintFile"
            >上传大版文件</el-button
          >
        </div>
      </div>
    </div>
  </el-radio-group>
</template>
<script setup lang="jsx">
import { ProduceAPI, TypesettingNewAPI } from '@/api/__generated__'
import { useCreateInstance } from '@qiyin/hooks'
import to from 'await-to-js'
import qyDialog from '@qiyin/components/qyDialog'
import { ElDivider, ElInput, ElMessage, dayjs } from 'element-plus'
import Produce from '@/api/system/produce'
import { useConfig } from '@/hooks'
import clsx from 'clsx'
import { KEY_TYPE_ENUM } from '@qiyin/enum'

const props = defineProps({
  forms: Array
})

const typesettingNo = ref('')
const getTypesetLoading = ref(false)
const dropzoneRef = ref()
const machineTypes = ref(['UV', '对开机', '卷标', '六开机', '四开机UV', '外单'])
const files = ref(null)
const filePath = ref('')
const fileNames = ref([])
const fileName = ref('')

const noPrintFiles = ref(null)
const noPrintFilePath = ref('')
const typesetIndex = ref(1)
const machineType = ref('')
const info = ref('')
const printFileLoading = ref(false)
const noPrintFileLoading = ref(false)
const ys = ref('印刷版')

const emit = defineEmits(['typeset'])

const createInstance = useCreateInstance()

function uploadDialog(destroy) {
  const statusMappings = {
    waiting: {
      label: '等待上传',
      color: 'text-gray-600'
    },
    uploading: {
      label: '上传中',
      color: 'text-blue-500'
    },
    compelete: {
      label: '上传完成',
      color: 'text-green-500'
    },
    error: {
      label: '上传失败',
      color: 'text-red-500'
    }
  }
  return () => (
    <qyDialog
      title="上传文件"
      model-value={true}
      append-to-body
      align-center
      width="500px"
      confirmProps={{
        loading: printFileLoading.value,
        disabled: !files.value || !machineType.value
      }}
      onOpened={() => {
        bindDropEvent(beforeUploadFile)
      }}
      onConfirm={() => handleUploadFile(destroy)}
      onCancel={() => destroy()}
    >
      <div>
        <el-select
          v-model={machineType.value}
          placeholder="请选择机器类型"
          class="w-6/12"
          onChange={(val) => {
            filePath.value = `G:\\出版文件\\${dayjs().format('YYYY-M-D')}\\${val}\\已出\\`
          }}
        >
          {machineTypes.value.map((type) => {
            return <el-option label={type} value={type}></el-option>
          })}
        </el-select>
        <ElInput
          class="mt-1"
          placeholder="上传路径"
          v-model={filePath.value}
        ></ElInput>
      </div>

      <div
        ref={(el) => (dropzoneRef.value = el)}
        class="border border-dashed border-gray-200 flex items-center justify-center text-gray-500 h-32 my-2"
      >
        文件拖拽上传
      </div>
      <el-upload
        class="w-full [&_.el-upload]:w-full mb-2"
        on-change={(file) => {
          beforeUploadFile(file)
        }}
        auto-upload={false}
        show-file-list={false}
      >
        <div class="flex w-full space-x-2">
          <el-input
            value={fileName.value}
            placeholder="点击或拖拽上传文件"
          ></el-input>
          <el-button type="primary">
            上传
            <el-icon class="el-icon--right">
              <Upload />
            </el-icon>
          </el-button>
        </div>
      </el-upload>
      <ElDivider>创建副本</ElDivider>
      <div>
        <span
          class="mb-6 text-center border border-solid border-blue-400 text-blue-500 rounded px-4 py-2 cursor-pointer"
          onClick={() => {
            const checked = fileNames.value.some((i) => {
              return i.name === ''
            })
            if (checked) {
              ElMessage.warning('格式有误')
            } else {
              fileNames.value.push({
                status: 'waiting',
                name: ''
              })
            }
          }}
        >
          创建文件副本
        </span>
        <div class="space-y-2 mt-4">
          {fileNames.value.map((path, index) => {
            return (
              <div class="flex space-x-2 items-center">
                <ElInput
                  placeholder="文件副本名"
                  modelValue={fileNames.value[index].name}
                  onInput={(val) => {
                    fileNames.value[index].name = val
                  }}
                ></ElInput>
                <div
                  class={clsx(
                    'w-16 text-xs text-center',
                    statusMappings[fileNames.value[index].status].color
                  )}
                >
                  {statusMappings[fileNames.value[index].status].label}
                </div>
                <ElButton
                  link
                  type="danger"
                  onClick={() => {
                    fileNames.value.splice(index, 1)
                  }}
                  class=""
                >
                  删除
                </ElButton>
              </div>
            )
          })}
        </div>
      </div>
    </qyDialog>
  )
}

function uploadNoPrintDialog(destroy) {
  const types = [
    '宏锐刀模',
    '宏泰刀模',
    '华浦刀版',
    '精英刀模',
    '永邦',
    '渝龙刀版',
    '灰板或内衬'
  ]
  return () => (
    <qyDialog
      title="上传文件"
      model-value={true}
      append-to-body
      align-center
      width="500px"
      confirmProps={{
        loading: noPrintFileLoading.value,
        disabled: !noPrintFiles.value
      }}
      onOpened={() => {
        bindDropEvent(beforeUploadNoPrintFile)
      }}
      onConfirm={() => handleUploadNoPrintFile(destroy)}
      onCancel={() => destroy()}
    >
      <div>
        <div>
          <el-select
            v-model={machineType.value}
            placeholder="请选择类型"
            class="w-6/12"
            onChange={(val) => {
              filePath.value = `H:\\新城打样\\${val}\\${dayjs().format('YYYY-M')}\\`
            }}
          >
            {types.map((type) => {
              return <el-option label={type} value={type}></el-option>
            })}
          </el-select>
          <ElInput
            class="mt-1"
            placeholder="上传路径"
            v-model={filePath.value}
          ></ElInput>
        </div>
        <div
          ref={(el) => (dropzoneRef.value = el)}
          class="border border-dashed border-gray-200 flex items-center justify-center text-gray-700 h-32 my-2"
        >
          文件拖拽上传
        </div>
        <el-upload
          class="w-full [&_.el-upload]:w-full mb-2"
          on-change={(file) => {
            beforeUploadNoPrintFile(file)
          }}
          auto-upload={false}
          show-file-list={false}
        >
          <div class="flex w-full space-x-2">
            <el-input
              value={noPrintFilePath.value}
              placeholder="点击上传文件"
            ></el-input>
            <el-button type="primary">
              上传
              <el-icon class="el-icon--right">
                <Upload />
              </el-icon>
            </el-button>
          </div>
        </el-upload>
      </div>
    </qyDialog>
  )
}

function uploadPrintFile() {
  const { destroy } = createInstance(
    uploadDialog(() => {
      files.value = null
      filePath.value = ''
      machineType.value = ''
      destroy()
    })
  )
}

function uploadNoPrintFile() {
  const { destroy } = createInstance(
    uploadNoPrintDialog(() => {
      noPrintFiles.value = null
      noPrintFilePath.value = ''
      destroy()
    })
  )
}

function beforeUploadFile(file) {
  fileName.value = file.name
  files.value = file.raw
}

function beforeUploadNoPrintFile(file) {
  noPrintFiles.value = file.raw
  noPrintFilePath.value = file.name
}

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
      cb({ name: file.name, raw: file })
    }
  })
}

async function handleUploadFile(destroy) {
  const ret = []
  if (fileNames.value.some((i) => i === '')) {
    return ElMessage.error('请检查文件副本名格式')
  }
  printFileLoading.value = true
  const formData = new FormData()
  formData.append('multipartFiles', files.value)
  formData.append('path', filePath.value)
  let err, res
  ;[err, res] = await to(Produce.printUploadFile(formData))

  if (!err) {
    ret.push({
      fileName: fileName.value,
      form: res.data,
      index: typesetIndex.value++
    })
  }

  ;[err, res] = await to(
    Promise.all(
      fileNames.value.map((file) => {
        file.status = 'uploading'
        return new Promise(async (resolve, reject) => {
          const [err, res] = await to(
            ProduceAPI.printCopyFile({
              src: fileName.value,
              path: filePath.value,
              dest: file.name
            })
          )
          if (err) {
            file.status = 'error'
          } else {
            file.status = 'compelete'
          }
          resolve(res)
        })
      })
    )
  )

  const typesets = res
    .map((i, index) => {
      if (!i) return
      return {
        fileName: fileNames.value[index].name,
        form: i.data,
        index: typesetIndex.value++
      }
    })
    .filter(Boolean)
  emit('typeset', [...ret, ...typesets])
  printFileLoading.value = false
  destroy()
}

async function handleUploadNoPrintFile(destroy) {
  noPrintFileLoading.value = true
  const name = noPrintFilePath.value.split('.')
  const extension = name[name.length - 1]
  const { form } = props.forms[0]
  const formData = new FormData()
  formData.append('multipartFiles', noPrintFiles.value)
  formData.append(
    'path',
    `${filePath.value}${form.typesetNo}-${form.materialId}-[开槽]-${form.length}x${form.width}-${form.total}张-${form.warehouseInfo}.${extension}`
  )

  const [err, res] = await to(Produce.noPrintUploadFile(formData))
  if (!err) {
    emit('files', res.data.files)
    destroy()
  }
  noPrintFileLoading.value = false
}

async function getTypesettingInfo() {
  getTypesetLoading.value = true
  const [err, res] = await to(
    TypesettingNewAPI.getTTypeset({
      typesetNo: typesettingNo.value
    })
  )
  if (!err) {
    emit('typeset', [
      {
        fileName: '默认',
        form: res.data,
        index: typesetIndex.value++
      }
    ])
    // emit('files', res.data.typesettingNewFileList)
  }
  getTypesetLoading.value = false
}

function reconize(str) {
  if (!str) return

  let form = {
    remark: str
  }
  try {
    const divider = /([\n\t\s\-\+])/
    const ret = []
    let step = 0
    let last = -1
    for (let i = 0; i < str.length; i++) {
      const match = str[i].match(divider)
      if (match) {
        step++
        ret.push(str.substring(last + 1, i).trim())
        last = i
      }
    }
    ret.push(str.substring(last + 1))
    const type = str.includes('内衬') ? 2 : 1
    if (type === 1) {
      const reg1 = /(\d+)/
      const reg2 = /(\d+)x(\d+)/
      const material = ret.slice(4, -1)
      const last = ret[ret.length - 1]
      form = {
        typesetNo: `${ret[0]}-${ret[1]}`,
        warehouseInfo: `${ret[2]}-${ret[3]}`,
        total: `${last.match(reg1)[0]}`,
        length: `${last.match(reg2)[1]}`,
        width: `${last.match(reg2)[2]}`,
        materialId: `${material.join('-')}`,
        remark: str
      }
    } else {
      const sizeReg = /([\d\.]+)\*([\d\.]+)/
      const dateIndex = ret.findIndex((i) => i.includes('交货'))
      const totalStrIndex = ret.findIndex((i) => i.match(/实数(\d+)/))
      const material = ret.slice(totalStrIndex).join('')
      const length = material.match(sizeReg)[1]
      const lengthIndexOf = material.indexOf(length)
      form = {
        typesetNo: `${ret[0]}-${ret[1]}`,
        warehouseInfo: `${ret[2]}-${ret[3]}-${ret[dateIndex]}`,
        total: `${ret[totalStrIndex].match(/实数(\d+)/)[1]}`,
        length: length,
        width: `${material.match(sizeReg)[2]}`,
        materialId: `${material.substring(0, lengthIndexOf).replaceAll(/\(\)\[\]\{\}/g, '')}`,
        remark: str
      }
    }
  } catch (e) {
    console.error(e)
    ElMessage.error('格式有误，请确认分隔符: ' + e.message)
  }
  emit('typeset', [
    {
      fileName: '默认',
      form: form,
      index: typesetIndex.value++
    }
  ])
}
</script>
<style lang="scss">
.createtypesetting__tab {
  @apply border border-solid border-gray-300 w-5/12 p-8;

  &--active {
    @apply bg-blue-50;
  }
  &-title {
    @apply text-center text-xl font-bold mb-2;
  }

  &-btns {
    @apply w-full mt-4 flex justify-around items-center;
  }
}
</style>
