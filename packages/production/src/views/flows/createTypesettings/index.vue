<template>
  <div class="mt-4">
    <div v-if="initLoading" class="px-40">
      <el-skeleton :rows="17"></el-skeleton>
    </div>
    <div v-else>
      <div class="group mx-auto relative">
        <div>
          <el-tabs type="border-card" class="mt-2">
            <el-tab-pane v-for="(file, index) in files" :key="file.index">
              <template #label>
                <span v-if="file.status === 'submit'" class="text-green-400"
                  >[已提交]</span
                >
                <span>{{
                  file.fileName ? file.fileName.slice(0, 20) : ''
                }}</span>
              </template>
              <TypesetForm
                ref="typesetFormRef"
                :orders="orders"
                :widgets="widgets"
                :mapping="mapping"
                :file="file"
                :all-files="files"
                :index="index"
                :fileNameArr="fileNameArr"
                :imgSrc="imgSrc"
                @setImg="
                  (val) => {
                    console.log(val, 'setTimg')
                    imgSrc = val
                  }
                "
                @clearTypeSettingPath="clearTypeSettingPath"
                @create-file-handler="(val) => (fileHandler = val)"
                @set-typeset-name="handleSetTypesetName"
                @setData="handleSetData"
                @change-widget="
                  (data) => {
                    widgets = data
                  }
                "
              />
            </el-tab-pane>
          </el-tabs>
        </div>
      </div>
    </div>
  </div>
</template>
<script setup lang="jsx" name="AddTypesetting">
import {
  useActivated,
  useBottomBar,
  useCol,
  useCreateInstance,
  useFormItem,
  useRefresh,
  useReload
} from '@qiyin/hooks'
import { useConfig } from '@/hooks'
import { KEY_TYPE_ENUM } from '@qiyin/enum'
import {
  ElForm,
  ElTable,
  ElMessage,
  ElButton,
  ElTooltip,
  dayjs,
  ElMessageBox
} from 'element-plus'
import { TypesettingNewAPI, RequestAPI, MainAPI, ProduceAPI } from '@api/index'
import { computed, onMounted, ref, watch } from 'vue'
import { useRequest } from 'vue-request'
import to from 'await-to-js'
import tabs from './tabs'
import SelectWidget from '@/views/index/selectOrder'
import { useRoute } from 'vue-router'
import saveAs from 'file-saver'
import afterSubmit from '@/hooks/afterSubmit'
import qyDialog from '@qiyin/components/qyDialog'
import TypesetForm from './form'
import useFileStore from '@/store/modules/file'
import { uniq } from 'lodash-es'

const useSubmit = afterSubmit()

const widgets = ref([])
const initLoading = ref(false)
const typesetFormRef = ref()
const submitLoading = ref(false)
const fileHandler = ref(null)
const imgSrc = ref('')
const files = ref([
  {
    fileName: '未命名',
    form: null,
    index: 0
  }
])
const isSupported = !!window.showOpenFilePicker
const fileNameArr = ref([])
const emit = defineEmits(['select-widgets', 'set-typesetting', 'next'])
const qtData = ref()
const fileStore = useFileStore()
const route = useRoute()
const router = useRouter()
const refresh = useRefresh()
const isQt = ref(false)
const createInstance = useCreateInstance()
const { mapping, getConfig } = useConfig(2)
const { run, loading, error } = useRequest(TypesettingNewAPI.saveTypesetting)
getConfig()

const orders = computed(() => route.query.orders?.split(',') ?? [])

onMounted(() => {
  if (route.name === 'BgjFlows') {
    if (window.QObject) {
      isQt.value = true
    } else {
      isQt.value = false
    }

    if (isQt.value) {
      new QWebChannel(qt.webChannelTransport, function (channel) {
        // 获取Python端注册的名为 'pyBridge' 的对象
        window.pyBridge = channel.objects.pyBridge
        // 找到按钮并添加点击事件监听器
      })
    }

    return
  }
  if (!orders.value.length) setSelectWidget()
})

// 控制按钮显示变量定义

useBottomBar(
  (h) => {
    return (
      <div>
        {!isQt.value && (
          <ElButton
            type="primary"
            onClick={() => handleSubmit(false)}
            loading={submitLoading.value}
          >
            提交
          </ElButton>
        )}

        <ElButton
          type="primary"
          onClick={() => handleSubmit(true)}
          loading={submitLoading.value}
        >
          提交并继续
        </ElButton>

        <ElButton onClick={() => setSelectWidget()}>选择大单</ElButton>

        <ElButton
          onClick={() => {
            router.push({ name: 'Index' })
          }}
        >
          回到首页
        </ElButton>
      </div>
    )
  },
  { id: 'AddTypesetting' }
)

function handleSetTypesetName(name, index) {
  files.value[index].fileName = name
}

function setSelectWidget() {
  const { destroy } = createInstance(
    <SelectWidget
      onAdd={(rows) => {
        fileNameArr.value = []
        typeSettingPath.value = ''
        imgSrc.value = ''
        router.push({
          name: route.name === 'BgjFlows' ? 'BgjFlows' : 'AddTypesetting',
          query: {
            orders: rows.map((i) => i.productMain.flowProductId).join(',')
          }
        })
        destroy()
      }}
    />
  )
}

let oldSize

async function validateSubmission(
  formRef,
  widgets,
  file,
  form,
  rectcos,
  typePath = null
) {
  if (!widgets.length) {
    throw new Error('请选择部件')
  }
  console.log(file, 'file')
  if (!rectcos && !form.fileBody && !isQt.value && !typePath) {
    if (!file) {
      throw new Error('请上传文件')
    }

    if (oldSize && oldSize === file.size) {
      await ElMessageBox.confirm('检测到文件大小相同，是否继续提交？', '提醒', {
        confirmButtonText: '继续',
        cancelButtonText: '取消',
        type: 'warning'
      })
    }
    oldSize = file.size
  }

  const valid = await formRef.valid()
  if (!valid) {
    throw new Error('表单验证失败')
  }
}

function formatWidgetList(widgets) {
  return widgets.map(({ widget }) => {
    const widgetSizeInfo = widget.erpAttrsList
      .filter((attr) =>
        ['BA-C', 'BA-K', 'BA-G'].includes(attr.flowProductAttrCode)
      )
      .map(
        (attr) =>
          `${attr.flowProductAttrName}：${
            JSON.parse(attr.flowProductSelectedAttrValue)[0]
          }${mapping[attr.flowProductAttrUnit]}`
      )
      .join('; ')

    return {
      flowProduceNo: widget.flowProduceNo,
      typesettingWidgetId: widget.flowProductId,
      widgetCountEachTypesetting: widget.widgetCountEachTypesetting,
      widgetSizeInfo,
      typesettingWidgetName: widget.flowProductName
    }
  })
}

async function handleFileUpload(file, target, date) {
  const fileKey = `${date}/${target.form.materialId}/${target.fileName}.${
    file.name.includes('.') ? file.name.split('.').slice(-1)[0] : ''
  }`

  await fileStore.uploadTypesettingFiles(
    file,
    `[${target.form.typesetNo}]${file.name}`,
    fileKey,
    async (params) => {
      const fileBody = {
        typesetNo: target.form.typesetNo,
        typesettingNewFileList: [
          {
            fileSrcPath: fileKey,
            fileName: target.fileName,
            fileSize: file.size,
            filePath: params.Region + '/' + params.Bucket
          }
        ]
      }
      const [err] = await to(TypesettingNewAPI.saveTypesettingFile(fileBody))
      if (!err) {
        target.fileBody = fileBody
      }
    }
  )
}

async function handleSubmit(continueAfterSubmit) {
  console.log(typesetFormRef.value, 555555)
  try {
    const formRef = typesetFormRef.value[typesetFormRef.value.length - 1]
    const form = files.value[0]
    const widgets = formRef.getWidgets() || []
    console.log(widgets, 555555)
    const file = isSupported
      ? await fileHandler.value?.getFile()
      : formRef?.getFile()
    const email = formRef.getEmail()
    const rectcos = formRef.getRectcos()
    const typePath = rectcos ? '' : typeSettingPath.value
    console.log(typePath, 555555)
    await validateSubmission(formRef, widgets, file, form, rectcos, typePath)
    submitLoading.value = true
    const run =
      route.name === 'BgjFlows'
        ? TypesettingNewAPI.savePzTypesetting
        : TypesettingNewAPI.saveTypesettingBatch
    const body = {
      ...form.form,
      timg: form.form.timg
        ? form.form.timg.replace(/.*url:/, '').replace(/\]$/, '')
        : null,
      craft: form.form.craft.join(','),
      typesettingNewFileList: form.typesettingNewFileList,
      typesettingWidgetList: formatWidgetList(widgets)
    }
    const [err, res] = await to(run(route.name == 'BgjFlows' ? body : [body]))

    if (err) throw err

    const date = dayjs().format('YYYY-MM-DD')
    ElMessage.success('创建成功')
    files.value[0].status = 'submit'

    // 处理邮件发送
    if (email.send) {
      await handleEmailSend(email, res.data)
    }
    if (isQt.value && typePath) {
      // 将共享盘路径字符串转为指定的对象格式
      function parseSharedFilePath(sharedPath) {
        // 统一分隔符
        const unixPath = sharedPath.replace(/\\\\/g, '/').replace(/\\/g, '/')
        // 例如：//192.168.22.252/g/出版文件/2025-12-22/xxx/xxx/[xxxxxx].pdf
        // 提取路径各部分
        const pathPattern = /^\/{0,2}([^/]+)\/([^/]+)\/(.*\/)([^/]+)\.([^./]+)$/
        const match = unixPath.match(pathPattern)
        if (!match) return null
        const server = match[1]
        const share = match[2]
        const fileFolder = match[3]
        const fileBaseName = match[4]
        const extension = match[5]
        return {
          fileSrcPath: `${fileFolder}${fileBaseName}.${extension}`,
          fileName: fileBaseName,
          filePath: `${server}/${share}`
        }
      }

      // 例：let fileObj = parseSharedFilePath(typePath)
      const fileObj = parseSharedFilePath(typePath)
      if (!fileObj) throw new Error('文件路径解析失败')
      const fileRes = await TypesettingNewAPI.saveTypesettingFileV2({
        typesetNo: form.form.typesetNo,
        typesettingNewFileList: [
          {
            ...fileObj
          }
        ]
      })
    } else {
      if (!rectcos) {
        const { fileBody } = form.form
        if (fileBody) {
          await TypesettingNewAPI.saveTypesettingFile({
            typesetNo: form.form.typesetNo,
            typesettingNewFileList: fileBody.typesettingNewFileList
          })
        } else {
          await handleFileUpload(file, files.value[0], date)
        }
      } else {
        await TypesettingNewAPI.saveTypesettingFile({
          typesetNo: form.form.typesetNo,
          typesettingNewFileList: [
            {
              fileSrcPath: 'rect.png',
              fileName: 'rect.png',
              fileSize: 1500,
              filePath: 'ap-nanjing/typeset-1324665643'
            }
          ]
        })
      }
    }
    // 处理文件上传

    if (!continueAfterSubmit) {
      useSubmit({ to: 'Index' })
    } else {
      const { form, widget } = files.value[0]
      files.value.unshift({
        fileName: '未命名',
        form: null,
        widget,
        file: isSupported ? file : null,
        index: files.value[0].index + 1
      })
    }
  } catch (error) {
    ElMessage.error(error.message || '提交失败')
  } finally {
    submitLoading.value = false
  }
}

async function handleEmailSend(email, data) {
  for (const key in data) {
    email.typesettingId = data[key]
    email.type = key
    const [err] = await to(
      TypesettingNewAPI.sendEmailRecords({
        typesettingId: email.typesettingId,
        recvEmail: email.emaiAddress,
        sendTitle: '',
        sendContent: email.emailcontent
      })
    )
    if (err) {
      ElMessage.error('大版号' + email.type + '失败')
    }
  }
}

async function getProductAttr() {
  if (!orders.value.length) return
  files.value = [
    {
      fileName: '未命名',
      form: null,
      index: 0
    }
  ]
  initLoading.value = true
  const [err, res] = await to(MainAPI.getProductByFlow(orders.value))
  const rootWidgets = res.data
  const [err2, res2] = await to(
    ProduceAPI.getDetailsList(uniq(rootWidgets.map((i) => i.produceFlowNo)))
  )
  if (err2) {
    initLoading.value = false
    throw new Error('获取货品详情错误')
  }
  widgets.value = rootWidgets.map((i) => ({
    ...i,
    widgetCountEachTypesetting: 1,
    flow: res2.data.find((i1) => i1.flowProduceNo == i.produceFlowNo)
  }))

  initLoading.value = false
}
const typeSettingPath = ref('')
const handleSetData = async (
  data,
  fileName = null,
  index = null,
  fileNameList = null,
  path = null
) => {
  files.value = [
    {
      fileName: '未命名',
      form: null,
      index: 0
    }
  ]
  initLoading.value = true
  const [err2, res2] = await to(
    ProduceAPI.getDetailsList(uniq(data.map((i) => i.produceFlowNo)))
  )
  if (err2) {
    initLoading.value = false
    throw new Error('获取货品详情错误')
  }
  widgets.value = data.map((i) => ({
    ...i,
    widgetCountEachTypesetting: 1,
    flow: res2.data.find((i1) => i1.flowProduceNo == i.produceFlowNo)
  }))

  if (fileName) {
    files.value[0].file = {
      name: fileName
    }
  }
  if (fileNameList) {
    fileNameArr.value = fileNameList
  }
  if (path) {
    typeSettingPath.value = path
  }
  initLoading.value = false
}
const clearTypeSettingPath = () => {
  typeSettingPath.value = ''
}
useReload(
  'orders',
  () => {
    getProductAttr()
  },
  { immediate: true }
)
</script>
