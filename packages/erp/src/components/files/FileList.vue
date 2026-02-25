<template>
  <div>
    <div class="text-3xl my-2">
      <div class="bg-gray-300 align-middle h-10">
        <i
          v-if="path && path !== '/'"
          @click="navigateUp"
          class="col-1 px-0 btn btn-default bi-arrow-90deg-left"
        >
        </i>
        <PathSegments
          class="col my-2"
          :path="path"
          @newPath="(newPath) => emit('newPath', newPath)"
        />
        <div class="col-auto px-0"></div>
      </div>
      <div class="card-body">
        <div v-if="loading">loading...</div>
        <div v-else>
          <table class="w-full text-left">
            <thead>
              <tr class="text-lg">
                <th></th>
                <th>文件名</th>
                <th class="d-none d-md-table-cell">修改日期</th>
                <th class="d-none d-md-table-cell">类型</th>
                <th class="d-none d-sm-table-cell">大小</th>
              </tr>
            </thead>
            <tbody>
              <component
                v-for="file in files"
                :key="file"
                :is="file.type === 'file' ? FileListElement : FolderListElement"
                :file="file"
                :client="client"
              />
            </tbody>
          </table>
        </div>
        {{ error }}
      </div>
    </div>
  </div>
</template>

<script setup>
import FileListElement from './FileListElement.vue'
import FolderListElement from './FolderListElement.vue'
import PathSegments from '@/components/files/PathSegments.vue'
import { useWebdavStore } from '@/store/modules/webdav'

import { ref, defineProps, watch, defineEmits } from 'vue'

const props = defineProps({
  path: String,
  requestUrl:{
    type:Object,
    default:null
  }
})

const emit = defineEmits(['newPath'])

const files = ref([])
const loading = ref(true)
const error = ref('')
const store = useWebdavStore()

const client = store.currentSession?.client

const fetchLocation = async () => {
  try {
    loading.value = true
    const click = await store.getFile(props.requestUrl)
    files.value = await click.getDirectoryContents(props.path ?? '/')
    loading.value = false
    error.value = ''
  } catch (e) {
    files.value = []
    loading.value = false
    error.value = e
  }
}

watch(()=>props.requestUrl.webdavPath,()=>{
  fetchLocation()
})

const navigateUp = () => {
  const newPath = (props.path ?? '/').split('/')
  newPath.pop()
  emit('newPath', newPath.join('/') || '/')
}

watch(
  () => props.path,
  () => {
    fetchLocation()
  }
)

fetchLocation()
</script>
