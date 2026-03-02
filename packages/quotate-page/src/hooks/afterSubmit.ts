import afterSubmit from '@qiyin/hooks/afterSubmit'
import useTagsViewStore from '@/store/modules/tagsView'
import { useRoute, useRouter } from 'vue-router'

export default function () {
 
  return afterSubmit(useTagsViewStore)
}
