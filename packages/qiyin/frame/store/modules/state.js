import to from 'await-to-js'
import PermissionApi from '@qiyin/api/__generated__/PermissionApi'
import { ElMessage } from 'element-plus'

export default {
  state: {
    config: {},
    instances: new Map(),
    linkList: []
  },
  actions: {
    setConfig(id, val) {
      this.config[id] = val
    },
    setInstance(name, vnode) {
      this.instances.set(name, vnode)
    },
    destroyInstance(name) {
      this.instances.delete(name)
    },
    async getLinkList() {
      const [err, res] = await to(PermissionApi.getUserShortCut())
      if (!err) {
        this.linkList = res.data.sort((a, b) => a.sortNo - b.sortNo)
      }
    },
    async delLink(link) {
      const [err, res] = await to(
        PermissionApi.delShortCut({
          shortCutId: link.shortCutId
        })
      )
      if (!err) {
        this.linkList = this.linkList.filter((i) => i.shortCutId !== link.shortCutId)
        ElMessage.success('删除成功')
      }
    }
  }
}
